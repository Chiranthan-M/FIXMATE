import json

from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta
from rest_framework.test import APIClient
from api.testing_utils import isolate_gemini
from api.serializers import DeviceSummarySerializer
from api.models import (
    DeviceCategory, Manufacturer, Device, DeviceComponent,
    RepairGuide, RepairStep, SafetyInstruction, DiagnosticTest,
    DiagnosisCase, DiagnosticEvidence, RepairCase, DeviceImage, AdminAuditLog,
    StaffLoginThrottle
)

class UniversalDeviceRepairAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        # Hermetic: never call the live Gemini provider from the test suite.
        isolate_gemini(self)

        self.category = DeviceCategory.objects.create(
            id='smartphones',
            name='Smartphones',
            icon='Smartphone',
            order=1
        )
        self.mfg = Manufacturer.objects.create(
            id='samsung',
            name='Samsung',
            country='South Korea'
        )
        self.device = Device.objects.create(
            id='samsung-galaxy-m31s',
            manufacturer=self.mfg,
            category=self.category,
            model_name='Galaxy M31s',
            series='Galaxy M',
            model_number='SM-M317F',
            release_year=2020,
            repairability_score=8.0,
            verification_status='DEVICE_VERIFIED',
            specifications={
                'battery': '6,000 mAh Mega Li-ion Battery',
                'processor': 'Samsung Exynos 9611'
            }
        )
        self.component = DeviceComponent.objects.create(
            device=self.device,
            component_key='m31s-battery',
            name='6,000 mAh Li-Ion Battery Pack',
            subsystem='battery',
            is_serviceable=True,
            common_failure_symptoms=['Swollen battery', 'Rapid discharge'],
            diagnostic_test_ids=['batt-capacity-check']
        )
        self.diag_test = DiagnosticTest.objects.create(
            id='batt-capacity-check',
            subsystem='battery',
            name='Battery Capacity & Impedance Check',
            applicable_categories=['smartphones'],
            procedure='Query fuel gauge IC and check voltage sag.',
            expected_result='Capacity >= 80%',
            failure_indication='Capacity < 80% or sags below 3.3V',
            is_technician_only=False
        )
        self.safety = SafetyInstruction.objects.create(
            id='lithium-battery-fire',
            hazard_type='lithium_battery',
            severity='danger',
            title='Lithium Battery Safety Protocol',
            content='Discharge below 25% prior to disassembly.',
            required_ppe=['Safety Glasses', 'Nitrile Gloves']
        )
        self.guide = RepairGuide.objects.create(
            id='galaxy-m31s-battery-replacement',
            device=self.device,
            title='Galaxy M31s Battery Replacement',
            summary='Test repair guide summary',
            difficulty='Moderate',
            estimated_time_minutes=35,
            target_component_key='m31s-battery'
        )
        self.guide.safety_instructions.add(self.safety)

        self.step = RepairStep.objects.create(
            guide=self.guide,
            step_number=1,
            title='Eject SIM Tray & Soften Adhesive',
            instructions='Use SIM pin to remove tray.',
            target_component_key='m31s-battery',
            teardown_progress_sync=0.15
        )

    def test_categories_api(self):
        res = self.client.get('/api/categories/')
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['id'], 'smartphones')

    def test_device_detail_api(self):
        res = self.client.get(f'/api/devices/{self.device.id}/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['model_name'], 'Galaxy M31s')
        self.assertEqual(res.data['manufacturer']['name'], 'Samsung')
        self.assertEqual(len(res.data['components']), 1)
        self.assertEqual(res.data['components'][0]['component_key'], 'm31s-battery')

    def test_universal_search_api(self):
        res = self.client.get('/api/search/?q=m31s')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['count'], 1)
        self.assertEqual(res.data['results'][0]['id'], 'samsung-galaxy-m31s')

    def test_repair_guide_3d_sync(self):
        res = self.client.get(f'/api/repair-guides/{self.guide.id}/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data['steps']), 1)
        step = res.data['steps'][0]
        self.assertEqual(step['target_component_key'], 'm31s-battery')
        self.assertEqual(step['teardown_progress_sync'], 0.15)

    def test_ai_diagnosis_retrieval(self):
        payload = {
            'device_id': self.device.id,
            'query': 'battery is overheating and draining fast',
            'component_key': 'm31s-battery'
        }
        res = self.client.post('/api/ai/diagnose/', payload, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertIn('Samsung Galaxy M31s', res.data['device_name'])
        self.assertGreater(len(res.data['probable_causes']), 0)
        self.assertIn('6,000 mAh', res.data['probable_causes'][0])
        self.assertGreater(len(res.data['safety_precautions']), 0)
        self.assertEqual(res.data['safety_precautions'][0]['title'], 'Lithium Battery Safety Protocol')

    def test_ai_chat_stream_emits_progressive_sse_events(self):
        payload = {
            'device_id': self.device.id,
            'query': 'battery is overheating and draining fast',
            'component_key': 'm31s-battery'
        }
        res = self.client.post('/api/ai/chat/stream/', payload, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res['Content-Type'].startswith('text/event-stream'))

        body = b''.join(res.streaming_content).decode('utf-8')
        events = [
            json.loads(line[6:])
            for line in body.splitlines()
            if line.startswith('data: ')
        ]

        self.assertEqual(events[0]['type'], 'start')
        self.assertEqual(events[1]['type'], 'delta')
        deltas = [event['text'] for event in events if event['type'] == 'delta']
        self.assertGreaterEqual(len(deltas), 2)
        self.assertIn('6,000 mAh', ''.join(deltas))
        self.assertEqual(events[-1]['type'], 'done')
        self.assertIn('m31s-battery', events[-1]['component_ids'])

    def test_ai_chat_stream_resolves_device_without_chat_scope(self):
        payload = {
            'query': 'my Samsung Galaxy M31s battery is overheating and draining fast'
        }
        res = self.client.post('/api/ai/chat/stream/', payload, format='json')
        self.assertEqual(res.status_code, 200)

        body = b''.join(res.streaming_content).decode('utf-8')
        events = [
            json.loads(line[6:])
            for line in body.splitlines()
            if line.startswith('data: ')
        ]

        self.assertEqual(events[0]['type'], 'start')
        self.assertEqual(events[0]['device_id'], self.device.id)
        self.assertEqual(events[-1]['type'], 'done')
        self.assertEqual(events[-1]['device_id'], self.device.id)
        self.assertIn('m31s-battery', events[-1]['component_ids'])

    def test_ai_chat_stream_answers_without_device_scope(self):
        payload = {
            'query': 'Which laptops are easiest to repair?'
        }
        res = self.client.post('/api/ai/chat/stream/', payload, format='json')
        self.assertEqual(res.status_code, 200)

        body = b''.join(res.streaming_content).decode('utf-8')
        events = [
            json.loads(line[6:])
            for line in body.splitlines()
            if line.startswith('data: ')
        ]

        self.assertEqual(events[0]['type'], 'start')
        self.assertIsNone(events[0]['device_id'])
        self.assertTrue(any(event['type'] == 'delta' for event in events))
        self.assertEqual(events[-1]['type'], 'done')
        self.assertIsNone(events[-1]['device_id'])

    def test_ai_chat_stream_requires_input(self):
        res = self.client.post(
            '/api/ai/chat/stream/',
            {'device_id': self.device.id},
            format='json'
        )
        self.assertEqual(res.status_code, 400)

    def test_diagnostic_tests_api(self):
        res = self.client.get('/api/diagnostic-tests/')
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['id'], 'batt-capacity-check')

        # Test device-specific diagnostic-tests action
        res2 = self.client.get(f'/api/devices/{self.device.id}/diagnostic-tests/')
        self.assertEqual(res2.status_code, 200)
        self.assertGreaterEqual(res2.data['total_tests'], 1)

    def test_diagnosis_evaluate_no_false_confirmed(self):
        """Zero false confirmations: Symptoms alone MUST NEVER assign CONFIRMED_FAILED."""
        payload = {
            'device_id': self.device.id,
            'symptom': 'Battery draining rapidly and shutting down',
            'tests_conducted': []
        }
        res = self.client.post('/api/diagnoses/evaluate/', payload, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data['overall_status'], 'SUSPECTED')
        
        candidates = res.data['candidate_components']
        batt = next((c for c in candidates if c['component_key'] == 'm31s-battery'), None)
        self.assertIsNotNone(batt)
        self.assertEqual(batt['status'], 'SUSPECTED')
        self.assertNotEqual(batt['status'], 'CONFIRMED_FAILED')

    def test_diagnosis_evaluate_confirmed_with_failed_test(self):
        """Status elevates to CONFIRMED_FAILED only when physical diagnostic test fails."""
        payload = {
            'device_id': self.device.id,
            'symptom': 'Battery draining rapidly and shutting down',
            'tests_conducted': [
                {
                    'test_id': 'batt-capacity-check',
                    'status': 'FAIL',
                    'value': '64.2% Max Capacity',
                    'observation': 'Fuel gauge reports 64.2% capacity with severe voltage sag to 3.1V.'
                }
            ]
        }
        res = self.client.post('/api/diagnoses/evaluate/', payload, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data['overall_status'], 'CONFIRMED_FAILED')

        candidates = res.data['candidate_components']
        batt = next((c for c in candidates if c['component_key'] == 'm31s-battery'), None)
        self.assertIsNotNone(batt)
        self.assertEqual(batt['status'], 'CONFIRMED_FAILED')
        self.assertIn('FAILED TEST: Battery Capacity & Impedance Check', batt['supporting_evidence'][0])

        # Verify evidence record was persisted in database
        self.assertEqual(len(res.data['evidence_records']), 1)
        evidence = res.data['evidence_records'][0]
        self.assertEqual(evidence['measurement_value'], '64.2% Max Capacity')

    def test_diagnosis_evaluate_healthy_passed(self):
        """Status marks component HEALTHY_PASSED when relevant diagnostic test succeeds."""
        payload = {
            'device_id': self.device.id,
            'symptom': 'Periodic charging check',
            'tests_conducted': [
                {
                    'test_id': 'batt-capacity-check',
                    'status': 'PASS',
                    'value': '98.5% Max Capacity',
                    'observation': 'Nominal capacity verified.'
                }
            ]
        }
        res = self.client.post('/api/diagnoses/evaluate/', payload, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data['overall_status'], 'HEALTHY_PASSED')

        candidates = res.data['candidate_components']
        batt = next((c for c in candidates if c['component_key'] == 'm31s-battery'), None)
        self.assertIsNotNone(batt)
        self.assertEqual(batt['status'], 'HEALTHY_PASSED')

    def test_repair_case_lifecycle(self):
        """Signed-in technician workbench repair case creation and retrieval."""
        user = get_user_model().objects.create_user(
            username='repair-tech@example.com', password='TestPass2026!'
        )
        self.client.force_authenticate(user=user)
        payload = {
            'device': self.device.id,
            'technician_name': 'Senior Bench Technician',
            'customer_issue': 'Device shuts down under 25% charge.',
            'target_component_key': 'm31s-battery',
            'status': 'TRIAGE'
        }
        res = self.client.post('/api/repair-cases/', payload, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertTrue(res.data['case_number'].startswith('RC-'))
        self.assertEqual(res.data['status'], 'TRIAGE')

    def test_repair_case_writes_require_signed_in_account(self):
        """Anonymous API callers can read but cannot create or update cases."""
        case = RepairCase.objects.create(
            case_number='RC-TEST-AUTH',
            device=self.device,
            customer_issue='Authentication boundary test.',
        )
        payload = {
            'device': self.device.id,
            'customer_issue': 'Anonymous create attempt.',
            'status': 'TRIAGE',
        }
        anonymous = APIClient()
        created = anonymous.post('/api/repair-cases/', payload, format='json')
        self.assertIn(created.status_code, (401, 403))
        updated = anonymous.patch(f'/api/repair-cases/{case.case_number}/', {'status': 'IN_REPAIR'}, format='json')
        self.assertIn(updated.status_code, (401, 403))
        deleted = anonymous.delete(f'/api/repair-cases/{case.case_number}/')
        self.assertIn(deleted.status_code, (401, 403))
        self.assertTrue(RepairCase.objects.filter(case_number=case.case_number).exists())
        readable = anonymous.get(f'/api/repair-cases/{case.case_number}/')
        self.assertEqual(readable.status_code, 200)

    def test_signed_in_repair_case_write_passes_csrf(self):
        """A signed-in browser session can create and update with its CSRF token."""
        user = get_user_model().objects.create_user(
            username='repair-session@example.com', password='TestPass2026!'
        )
        client = APIClient(enforce_csrf_checks=True)
        client.force_login(user)
        csrf_token = client.get('/api/auth/session/').data['csrfToken']
        payload = {
            'device': self.device.id,
            'customer_issue': 'Signed-in browser save.',
            'status': 'TRIAGE',
        }
        created = client.post('/api/repair-cases/', payload, format='json', HTTP_X_CSRFTOKEN=csrf_token)
        self.assertEqual(created.status_code, 201)
        updated = client.patch(
            f"/api/repair-cases/{created.data['case_number']}/",
            {'status': 'IN_REPAIR'},
            format='json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.data['status'], 'IN_REPAIR')

        unsigned = APIClient(enforce_csrf_checks=True)
        unsigned.force_login(user)
        blocked = unsigned.post('/api/repair-cases/', payload, format='json')
        self.assertEqual(blocked.status_code, 403)

    def test_signed_in_repair_case_delete_passes_csrf(self):
        """A signed-in browser session can delete a case, and still needs its CSRF token."""
        user = get_user_model().objects.create_user(
            username='repair-delete@example.com', password='TestPass2026!'
        )
        client = APIClient(enforce_csrf_checks=True)
        client.force_login(user)
        csrf_token = client.get('/api/auth/session/').data['csrfToken']
        created = client.post(
            '/api/repair-cases/',
            {
                'device': self.device.id,
                'customer_issue': 'Case queued for deletion.',
                'status': 'TRIAGE',
            },
            format='json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(created.status_code, 201)
        case_number = created.data['case_number']

        unsigned_delete = client.delete(f'/api/repair-cases/{case_number}/')
        self.assertEqual(unsigned_delete.status_code, 403)
        self.assertTrue(RepairCase.objects.filter(case_number=case_number).exists())

        deleted = client.delete(
            f'/api/repair-cases/{case_number}/', HTTP_X_CSRFTOKEN=csrf_token
        )
        self.assertEqual(deleted.status_code, 204)
        self.assertFalse(RepairCase.objects.filter(case_number=case_number).exists())

    def test_ai_visual_hardware_inspection(self):
        """AI Photo Hardware Problem Detection & Guidelines."""
        payload = {
            'device_id': 'samsung-galaxy-m31s',
            'image': 'data:image/jpeg;base64,sample_cracked_screen_photo_bytes',
            'defect_hint': 'display cracked',
            'notes': 'Dropped on concrete, front glass shattered'
        }
        res = self.client.post('/api/ai/visual-inspect/', payload, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['status'], 'SUCCESS')
        self.assertEqual(res.data['defect_type'], 'CRACKED_DISPLAY')
        self.assertEqual(res.data['component_key'], 'm31s-display')
        self.assertEqual(res.data['repairability_verdict'], 'REPLACE_RECOMMENDED')
        self.assertGreaterEqual(len(res.data['step_by_step_solution']), 4)
        self.assertGreaterEqual(len(res.data['required_tools']), 1)
        self.assertGreaterEqual(len(res.data['safety_guidelines']), 1)
        self.assertTrue(res.data['recommended_action']['isolate_in_3d'])



class PhotoProvenanceReviewTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.staff = get_user_model().objects.create_user(
            username='reviewer', password='correct-horse-battery-staple', is_staff=True
        )
        self.client.force_authenticate(self.staff)
        self.category = DeviceCategory.objects.create(id='smartphones', name='Smartphones', order=1)
        self.mfg = Manufacturer.objects.create(id='samsung', name='Samsung')
        self.device = Device.objects.create(
            id='samsung-galaxy-m31s',
            manufacturer=self.mfg,
            category=self.category,
            model_name='Galaxy M31s',
            model_number='SM-M317F',
            release_year=2020,
            repairability_score=8.0,
        )
        self.local_image = DeviceImage.objects.create(
            device=self.device,
            image_type='hero',
            url='/devices/samsung-galaxy-m31s/front.jpg',
            source='',
            license='',
            attribution='',
        )
        self.stock_image = DeviceImage.objects.create(
            device=self.device,
            image_type='rear',
            url='https://images.unsplash.com/photo-example',
            source='Unsplash',
            license='Unsplash License',
            attribution='Someone',
        )

    def test_new_photos_start_unverified_and_unreviewed(self):
        self.assertFalse(self.local_image.is_verified)
        self.assertEqual(self.local_image.review_status, 'unreviewed')

    def test_concept_render_is_served_but_never_a_verified_photo(self):
        concept = DeviceImage.objects.create(
            device=self.device,
            image_type='hero',
            url='/devices/samsung-galaxy-m31s/hero.svg',
            caption='2D concept render',
            source='FixMate 2D concept illustration',
            license='CONCEPT_RENDER - generated illustration, not a photograph',
            attribution='FixMate design team',
            is_verified=False,
        )

        detail = self.client.get(f'/api/devices/{self.device.id}/')
        self.assertEqual(detail.status_code, 200)
        concept_payload = next(
            image for image in detail.data['images'] if image['id'] == concept.id
        )
        self.assertEqual(concept_payload['availability'], 'CONCEPT')
        self.assertEqual(concept_payload['url'], concept.url)

        listing = self.client.get('/api/devices/')
        row = next(item for item in listing.data if item['id'] == self.device.id)
        self.assertEqual(row['hero_image_kind'], 'CONCEPT')
        self.assertEqual(row['hero_image'], concept.url)
        self.assertFalse(row['has_real_images'])

    def test_queue_lists_provenance_and_counts(self):
        response = self.client.get('/api/admin/photo-review/')
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload['counts']['total'], 2)
        self.assertEqual(payload['counts']['unreviewed'], 2)
        first = payload['images'][0]
        self.assertIn('source', first)
        self.assertIn('is_local', first)
        self.assertTrue(any(item['is_local'] for item in payload['images']))

    def test_verify_requires_provenance(self):
        response = self.client.post(
            f'/api/admin/photo-review/{self.local_image.id}/',
            {'action': 'verify', 'reviewed_by': 'Reviewer'},
            format='json',
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn('source', response.json()['error'])

    def test_external_photo_cannot_be_verified(self):
        response = self.client.post(
            f'/api/admin/photo-review/{self.stock_image.id}/',
            {
                'action': 'verify',
                'reviewed_by': 'Reviewer',
                'source': 'Unsplash',
                'license': 'Unsplash License',
                'attribution': 'Someone',
            },
            format='json',
        )
        self.assertEqual(response.status_code, 400)
        self.assertFalse(DeviceImage.objects.get(pk=self.stock_image.pk).is_verified)

    def test_verify_local_photo_updates_device_and_audit(self):
        response = self.client.post(
            f'/api/admin/photo-review/{self.local_image.id}/',
            {
                'action': 'verify',
                'reviewed_by': 'Reviewer',
                'source': 'Studio capture, FixMate bench',
                'license': 'FixMate owned',
                'attribution': 'FixMate',
                'original_source_url': 'https://example.com/photo',
            },
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        self.local_image.refresh_from_db()
        self.device.refresh_from_db()
        self.assertTrue(self.local_image.is_verified)
        self.assertEqual(self.local_image.review_status, 'verified')
        self.assertEqual(self.local_image.reviewed_by, 'Reviewer')
        self.assertTrue(self.device.has_real_images)
        self.assertEqual(response.json()['device_has_real_images'], True)
        summary = DeviceSummarySerializer(self.device).data
        self.assertEqual(summary['hero_image'], '/devices/samsung-galaxy-m31s/front.jpg')
        self.assertTrue(summary['has_real_images'])
        self.assertTrue(AdminAuditLog.objects.filter(action='VERIFY_DEVICE_PHOTO').exists())

    def test_audit_log_lists_verify_and_reject_decisions(self):
        self.client.post(
            f'/api/admin/photo-review/{self.local_image.id}/',
            {
                'action': 'verify',
                'reviewed_by': 'Reviewer One',
                'source': 'FixMate bench capture',
                'license': 'FixMate owned',
                'attribution': 'FixMate',
            },
            format='json',
        )
        self.client.post(
            f'/api/admin/photo-review/{self.stock_image.id}/',
            {
                'action': 'reject',
                'reviewed_by': 'Reviewer Two',
                'review_notes': 'Stock photo, not this device',
            },
            format='json',
        )

        response = self.client.get('/api/admin/audit/photo-review/')
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload['counts']['verified'], 1)
        self.assertEqual(payload['counts']['rejected'], 1)
        self.assertEqual(len(payload['entries']), 2)

        newest = payload['entries'][0]
        self.assertEqual(newest['decision'], 'rejected')
        self.assertEqual(newest['reviewer'], 'Reviewer Two')
        self.assertEqual(newest['device_name'], 'Galaxy M31s')
        self.assertTrue(newest['timestamp'])

        verified_only = self.client.get('/api/admin/audit/photo-review/?decision=verify')
        self.assertEqual(verified_only.status_code, 200)
        self.assertEqual(len(verified_only.json()['entries']), 1)
        self.assertEqual(verified_only.json()['entries'][0]['decision'], 'verified')
        self.assertEqual(verified_only.json()['entries'][0]['reviewer'], 'Reviewer One')

    def test_reject_requires_note_and_records_state(self):
        missing_note = self.client.post(
            f'/api/admin/photo-review/{self.local_image.id}/',
            {'action': 'reject', 'reviewed_by': 'Reviewer'},
            format='json',
        )
        self.assertEqual(missing_note.status_code, 400)

        response = self.client.post(
            f'/api/admin/photo-review/{self.local_image.id}/',
            {'action': 'reject', 'reviewed_by': 'Reviewer', 'review_notes': 'Wrong device model'},
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        self.local_image.refresh_from_db()
        self.assertFalse(self.local_image.is_verified)
        self.assertEqual(self.local_image.review_status, 'rejected')
        self.assertFalse(self.device.has_real_images)


class StaffAuthenticationTests(TestCase):
    def setUp(self):
        self.staff = get_user_model().objects.create_user(
            username='staff', password='a-long-staff-password', is_staff=True
        )
        self.non_staff = get_user_model().objects.create_user(
            username='visitor', password='a-long-visitor-password'
        )
        self.category = DeviceCategory.objects.create(id='smartphones', name='Smartphones', order=1)
        self.mfg = Manufacturer.objects.create(id='samsung', name='Samsung')
        self.device = Device.objects.create(
            id='samsung-galaxy-m31s',
            manufacturer=self.mfg,
            category=self.category,
            model_name='Galaxy M31s',
            model_number='SM-M317F',
            release_year=2020,
            repairability_score=8.0,
        )
        self.image = DeviceImage.objects.create(
            device=self.device,
            image_type='hero',
            url='/devices/samsung-galaxy-m31s/front.jpg',
            source='Studio capture',
            license='FixMate owned',
            attribution='FixMate',
        )

    def test_admin_endpoints_reject_anonymous_requests(self):
        client = APIClient()
        queue = client.get('/api/admin/photo-review/')
        self.assertIn(queue.status_code, (401, 403))
        audit = client.get('/api/admin/audit/photo-review/')
        self.assertIn(audit.status_code, (401, 403))
        decision = client.post(
            f'/api/admin/photo-review/{self.image.id}/',
            {'action': 'verify', 'reviewed_by': 'Anonymous'},
            format='json',
        )
        self.assertIn(decision.status_code, (401, 403))
        self.image.refresh_from_db()
        self.assertFalse(self.image.is_verified)

    def test_admin_endpoints_reject_non_staff(self):
        client = APIClient()
        client.force_authenticate(self.non_staff)
        self.assertEqual(client.get('/api/admin/photo-review/').status_code, 403)

    def test_staff_password_sign_in_starts_session_without_second_factor(self):
        """Staff sign in with email/username and password; no TOTP challenge is issued."""
        client = APIClient(enforce_csrf_checks=True)
        token = client.get('/api/auth/session/').json()['csrfToken']

        missing_csrf = client.post(
            '/api/auth/login/',
            {'username': 'staff', 'password': 'a-long-staff-password'},
            format='json',
        )
        self.assertEqual(missing_csrf.status_code, 403)

        login = client.post(
            '/api/auth/login/',
            {'username': 'staff', 'password': 'a-long-staff-password'},
            format='json',
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(login.status_code, 200)
        payload = login.json()
        self.assertTrue(payload['authenticated'])
        self.assertTrue(payload['user']['is_staff'])
        self.assertNotIn('two_factor_required', payload)
        self.assertNotIn('two_factor_enrollment_required', payload)

        authenticated = client.get('/api/auth/session/').json()
        self.assertTrue(authenticated['authenticated'])
        self.assertEqual(authenticated['user']['username'], 'staff')
        self.assertEqual(client.get('/api/admin/photo-review/').status_code, 200)

    def test_customer_password_sign_in_still_works(self):
        client = APIClient(enforce_csrf_checks=True)
        token = client.get('/api/auth/session/').json()['csrfToken']
        login = client.post(
            '/api/auth/login/',
            {'username': 'visitor', 'password': 'a-long-visitor-password'},
            format='json',
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(login.status_code, 200)
        self.assertTrue(login.json()['authenticated'])
        self.assertFalse(login.json()['user']['is_staff'])

    def test_logout_clears_staff_session(self):
        client = APIClient(enforce_csrf_checks=True)
        token = client.get('/api/auth/session/').json()['csrfToken']
        client.post(
            '/api/auth/login/',
            {'username': 'staff', 'password': 'a-long-staff-password'},
            format='json',
            HTTP_X_CSRFTOKEN=token,
        )
        token = client.get('/api/auth/session/').json()['csrfToken']
        logout = client.post('/api/auth/logout/', {}, format='json', HTTP_X_CSRFTOKEN=token)
        self.assertEqual(logout.status_code, 200)
        self.assertFalse(client.get('/api/auth/session/').json()['authenticated'])
        self.assertIn(client.get('/api/admin/photo-review/').status_code, (401, 403))


class StaffLoginThrottleTests(TestCase):
    def setUp(self):
        self.staff = get_user_model().objects.create_user(
            username='throttled', password='the-real-staff-password', is_staff=True
        )
        self.client = APIClient(enforce_csrf_checks=True)

    def _token(self):
        return self.client.get('/api/auth/session/').json()['csrfToken']

    def _attempt(self, username, password):
        return self.client.post(
            '/api/auth/login/',
            {'username': username, 'password': password},
            format='json',
            HTTP_X_CSRFTOKEN=self._token(),
        )

    def test_five_failures_lock_username_and_ip(self):
        for _ in range(5):
            response = self._attempt('throttled', 'wrong-password')
            self.assertEqual(response.status_code, 403)

        locked = self._attempt('throttled', 'the-real-staff-password')
        self.assertEqual(locked.status_code, 429)
        self.assertGreater(int(locked['Retry-After']), 0)

        # The IP is also locked, so a different username from this client is blocked.
        other_user = self._attempt('someone-else', 'whatever')
        self.assertEqual(other_user.status_code, 429)

        self.assertTrue(
            StaffLoginThrottle.objects.filter(key='user:throttled', locked_until__gt=timezone.now()).exists()
        )
        self.assertTrue(AdminAuditLog.objects.filter(action='STAFF_LOGIN_LOCKED').exists())

    def test_successful_login_clears_failure_window(self):
        for _ in range(4):
            self.assertEqual(self._attempt('throttled', 'wrong-password').status_code, 403)

        success = self._attempt('throttled', 'the-real-staff-password')
        self.assertEqual(success.status_code, 200)
        self.assertFalse(StaffLoginThrottle.objects.filter(key='user:throttled').exists())

        # A fresh budget of failures is available after the successful sign-in.
        self.client.post('/api/auth/logout/', {}, format='json', HTTP_X_CSRFTOKEN=self._token())
        for _ in range(4):
            self.assertEqual(self._attempt('throttled', 'wrong-password').status_code, 403)
        self.assertEqual(self._attempt('throttled', 'the-real-staff-password').status_code, 200)

    def test_expired_lock_allows_login(self):
        for _ in range(5):
            self._attempt('throttled', 'wrong-password')

        StaffLoginThrottle.objects.filter(key__in=['user:throttled', 'ip:127.0.0.1']).update(
            locked_until=timezone.now() - timedelta(seconds=1)
        )
        response = self._attempt('throttled', 'the-real-staff-password')
        self.assertEqual(response.status_code, 200)
        self.assertFalse(StaffLoginThrottle.objects.filter(key='user:throttled').exists())

    def test_unknown_username_is_throttled_without_enumeration(self):
        for _ in range(5):
            response = self._attempt('no-such-user', 'wrong-password')
            self.assertEqual(response.status_code, 403)
            self.assertEqual(
                response.json()['error'],
                'Invalid email or password'
            )
        self.assertEqual(self._attempt('no-such-user', 'wrong-password').status_code, 429)


class Phase2To4BenchTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        isolate_gemini(self)
        self.cat = DeviceCategory.objects.create(id='smartphones', name='Smartphones', icon='Smartphone', order=1)
        self.mfg = Manufacturer.objects.create(id='samsung', name='Samsung', country='South Korea')
        self.device = Device.objects.create(
            id='samsung-galaxy-m31s',
            manufacturer=self.mfg,
            category=self.cat,
            model_name='Galaxy M31s',
            model_number='SM-M317F',
            release_year=2020,
            repairability_score=8.0,
            specifications={'processor': 'Exynos 9611', 'battery': '6,000 mAh Li-ion'},
        )
        DeviceComponent.objects.create(
            device=self.device,
            component_key='m31s-motherboard',
            name='Exynos 9611 Logic Board',
            subsystem='motherboard',
            is_serviceable=True,
        )

    def test_boardview_and_quirk_graph_end_to_end(self):
        res = self.client.get('/api/boardview/samsung-galaxy-m31s/')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data['board_code'], 'SM-M317F-MAIN-REV04')
        self.assertGreaterEqual(len(data['rails_data']), 4)
        self.assertGreaterEqual(len(data['pads_data']), 4)

        post_res = self.client.post('/api/community-posts/', {
            'device': 'samsung-galaxy-m31s',
            'author_name': 'Bench Tech',
            'title': 'Cold Exynos 9611 SoC BGA joint',
            'content': 'Reballing resolves boot loop.',
            'fault_symptom': 'No power / boot loop',
            'board_revision': 'REV04',
            'failing_ic': 'UCP100',
            'verified_fix_rate': 91.0,
            'recommended_fix': 'Check VBAT_SYS ~0.385V then reball UCP100.',
        }, format='json')
        self.assertEqual(post_res.status_code, 201)
        pid = post_res.json()['id']

        filtered = self.client.get('/api/community-posts/?device=samsung-galaxy-m31s&failing_ic=UCP100')
        self.assertEqual(filtered.status_code, 200)
        self.assertEqual(len(filtered.json()), 1)

        up_res = self.client.post(f'/api/community-posts/{pid}/upvote/')
        self.assertEqual(up_res.status_code, 200)
        self.assertEqual(up_res.json()['upvotes'], 1)

        diag_res = self.client.post('/api/ai/diagnose/', {
            'device_id': 'samsung-galaxy-m31s',
            'problem': 'Device has no power and short on main rail',
        }, format='json')
        self.assertEqual(diag_res.status_code, 200)
        diag = diag_res.json()
        joined = ' '.join(diag.get('recommended_checks', []) + diag.get('probable_causes', []))
        self.assertIn('VBAT_SYS', joined)
        self.assertIn('UCP100', joined)

    def test_repair_case_dual_signature_handover(self):
        User = get_user_model()
        tech = User.objects.create_user(username='tech-bench', password='password123')
        self.client.force_authenticate(user=tech)
        res = self.client.post('/api/repair-cases/', {
            'device': 'samsung-galaxy-m31s',
            'customer_name': 'Priya Sharma',
            'customer_issue': 'USB-C port loose',
            'service_channel': 'DOORSTEP',
            'estimated_cost_usd': 65.0,
            'intake_signature_data': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
            'release_signature_data': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        }, format='json')
        self.assertEqual(res.status_code, 201)
        body = res.json()
        self.assertEqual(body['service_channel'], 'DOORSTEP')
        self.assertEqual(body['customer_name'], 'Priya Sharma')
        self.assertEqual(body['estimated_cost_usd'], 65.0)
        self.assertTrue(body['intake_signature_data'].startswith('data:image/png;base64,'))

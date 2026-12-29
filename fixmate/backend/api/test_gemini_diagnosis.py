import io
import json
import base64
from unittest.mock import MagicMock, patch
from PIL import Image
from django.test import TestCase, Client
from django.core.files.uploadedfile import SimpleUploadedFile
from api.models import Device, DeviceComponent, RepairGuide, Manufacturer, DeviceCategory
from api.gemini_service import (
    validate_and_process_image, resolve_device,
    run_deterministic_fallback_diagnosis, ImageValidationError,
    get_device_knowledge_manifest, call_gemini_diagnosis
)
from api.testing_utils import isolate_gemini


class GeminiDiagnosisTestCase(TestCase):
    """
    Automated test suite verifying the Gemini AI image & text hardware diagnosis engine.
    Covers:
      - Text-only diagnosis
      - Image-only diagnosis
      - Text + image multimodal diagnosis
      - Invalid/corrupt image handling (HTTP 400)
      - Unsupported image format handling (HTTP 400)
      - Missing device parameter handling (HTTP 400)
      - Non-existent device handling (HTTP 404)
      - Grounding & Anti-hallucination component key filtering
      - Deterministic fallback engine schema compliance
      - Samsung Galaxy M31s end-to-end diagnosis
    """

    def setUp(self):
        self.client = Client()
        # Hermetic: never call the live Gemini provider from the test suite.
        isolate_gemini(self)

        # Create or ensure test manufacturer and category
        self.manufacturer, _ = Manufacturer.objects.get_or_create(
            id='samsung',
            defaults={'name': 'Samsung', 'country': 'South Korea'}
        )
        self.category, _ = DeviceCategory.objects.get_or_create(
            id='smartphones',
            defaults={'name': 'Smartphones', 'icon': 'Smartphone'}
        )

        # Create or ensure Samsung Galaxy M31s reference device
        self.device, _ = Device.objects.get_or_create(
            id='samsung-galaxy-m31s',
            defaults={
                'model_name': 'Galaxy M31s',
                'model_number': 'SM-M317F',
                'manufacturer': self.manufacturer,
                'category': self.category,
                'release_year': 2020,
                'repairability_score': 8.0,
                'specifications': {
                    'battery': '6,000 mAh (23.1 Wh) Mega Li-ion Battery with 25W Fast Charging',
                    'display': '6.5-inch Super AMOLED Infinity-O (2400x1080 at 405 ppi, Gorilla Glass 3)',
                    'processor': 'Exynos 9611 (10nm Octa-Core)'
                }
            }
        )

        # Ensure verified components
        self.battery_comp, _ = DeviceComponent.objects.get_or_create(
            device=self.device,
            component_key='m31s-battery',
            defaults={
                'name': '6,000 mAh Li-Ion Battery Pack (EB-BM317ABY)',
                'subsystem': 'battery',
                'replacement_difficulty': 'MODERATE',
                'oem_part_number': 'GH82-23577A',
                'estimated_cost_usd': 29.00
            }
        )
        self.screen_comp, _ = DeviceComponent.objects.get_or_create(
            device=self.device,
            component_key='m31s-screen',
            defaults={
                'name': '6.5-inch Super AMOLED Display & Touch Assembly',
                'subsystem': 'display',
                'replacement_difficulty': 'DIFFICULT',
                'oem_part_number': 'GH82-23578A',
                'estimated_cost_usd': 75.00
            }
        )

        # Ensure verified guide
        self.guide, _ = RepairGuide.objects.get_or_create(
            id='galaxy-m31s-battery-replacement',
            defaults={
                'device': self.device,
                'title': 'Samsung Galaxy M31s 6000mAh Battery Replacement',
                'difficulty': 'Moderate',
                'estimated_time_minutes': 45,
                'target_component_key': 'm31s-battery'
            }
        )

        # Create small valid test JPEG
        im_jpeg = Image.new('RGB', (100, 100), color='green')
        buf_jpeg = io.BytesIO()
        im_jpeg.save(buf_jpeg, format='JPEG')
        self.valid_jpeg_bytes = buf_jpeg.getvalue()

        # Create valid test PNG
        im_png = Image.new('RGBA', (100, 100), color='blue')
        buf_png = io.BytesIO()
        im_png.save(buf_png, format='PNG')
        self.valid_png_bytes = buf_png.getvalue()

    def test_01_text_only_diagnosis(self):
        """Test text-only diagnosis query for Samsung Galaxy M31s overheating."""
        response = self.client.post(
            '/api/diagnosis/',
            data={'device_id': 'samsung-galaxy-m31s', 'problem': 'Phone overheating and rapid battery discharge'},
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['device_id'], 'samsung-galaxy-m31s')
        self.assertEqual(data['device'], 'Samsung Galaxy M31s')
        self.assertIn('m31s-battery', data['relevant_component_ids'])
        self.assertIn('galaxy-m31s-battery-replacement', data['repair_guide_ids'])
        self.assertTrue(len(data['possible_causes']) > 0)
        self.assertTrue(len(data['recommended_checks']) > 0)
        self.assertTrue(len(data['safety_warnings']) > 0)
        self.assertIn(data['diagnosis_status'], ['possible_cause_found', 'needs_more_information', 'confirmed'])

    def test_02_image_only_diagnosis(self):
        """Test image-only upload without text description."""
        image_file = SimpleUploadedFile('crack.jpg', self.valid_jpeg_bytes, content_type='image/jpeg')
        response = self.client.post(
            '/api/diagnosis/',
            data={'device_id': 'samsung-galaxy-m31s', 'image': image_file}
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['device_id'], 'samsung-galaxy-m31s')
        self.assertTrue(len(data['image_observations']) > 0)
        self.assertTrue(len(data['possible_causes']) > 0)

    def test_03_text_and_image_multimodal_diagnosis(self):
        """Test multimodal diagnosis with both problem description and uploaded image."""
        image_file = SimpleUploadedFile('shattered_screen.png', self.valid_png_bytes, content_type='image/png')
        response = self.client.post(
            '/api/diagnosis/',
            data={
                'device_id': 'samsung-galaxy-m31s',
                'problem': 'Screen shattered after impact with ground',
                'image': image_file
            }
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['device_id'], 'samsung-galaxy-m31s')
        self.assertIn('m31s-screen', data['relevant_component_ids'])
        self.assertTrue(any('screen' in c['cause'].lower() or 'fracture' in c['cause'].lower() or 'glass' in c['cause'].lower() for c in data['possible_causes']))

    def test_04_base64_image_diagnosis(self):
        """Test diagnosis with base64 data URL string payload."""
        b64_str = 'data:image/jpeg;base64,' + base64.b64encode(self.valid_jpeg_bytes).decode('utf-8')
        response = self.client.post(
            '/api/diagnosis/',
            data={
                'device_id': 'samsung-galaxy-m31s',
                'problem': 'Battery draining from 100% to 0% in 2 hours',
                'images': [b64_str]
            },
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['device_id'], 'samsung-galaxy-m31s')
        self.assertIn('m31s-battery', data['relevant_component_ids'])

    def test_05_invalid_corrupt_image_rejection(self):
        """Test that corrupted image bytes are rejected with HTTP 400."""
        corrupt_file = SimpleUploadedFile('fake.jpg', b'corrupted_header_data_not_an_image', content_type='image/jpeg')
        response = self.client.post(
            '/api/diagnosis/',
            data={'device_id': 'samsung-galaxy-m31s', 'image': corrupt_file}
        )
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertIn('error', data)
        self.assertIn('Corrupt or invalid image', data['error'])

    def test_06_unsupported_image_format_rejection(self):
        """Test that unsupported formats (e.g. BMP or TIFF) are rejected with HTTP 400."""
        # Create BMP image
        im_bmp = Image.new('RGB', (50, 50), color='yellow')
        buf_bmp = io.BytesIO()
        im_bmp.save(buf_bmp, format='BMP')
        bmp_file = SimpleUploadedFile('sample.bmp', buf_bmp.getvalue(), content_type='image/bmp')
        response = self.client.post(
            '/api/diagnosis/',
            data={'device_id': 'samsung-galaxy-m31s', 'image': bmp_file}
        )
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertIn('error', data)
        self.assertIn('Allowed formats', data['error'])

    def test_07_missing_device_id_rejection(self):
        """Test that requests missing device_id or device are rejected with HTTP 400."""
        response = self.client.post(
            '/api/diagnosis/',
            data={'problem': 'Phone won\'t turn on'},
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertIn('error', data)
        self.assertIn('device_id or device parameter is required', data['error'])

    def test_08_nonexistent_device_handling(self):
        """Test that requests for unknown devices return HTTP 404."""
        response = self.client.post(
            '/api/diagnosis/',
            data={'device_id': 'unknown-alien-phone-99', 'problem': 'Overheating'},
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 404)
        data = response.json()
        self.assertIn('error', data)

    def test_09_anti_hallucination_manifest_grounding(self):
        """Test that device knowledge manifest strictly contains only real registered components."""
        manifest = get_device_knowledge_manifest(self.device)
        self.assertEqual(manifest['device_id'], 'samsung-galaxy-m31s')
        self.assertIn('m31s-battery', manifest['valid_component_keys'])
        self.assertIn('galaxy-m31s-battery-replacement', manifest['valid_guide_ids'])
        self.assertNotIn('invented-fake-component-xyz', manifest['valid_component_keys'])

    def test_10_endpoint_alias_ai_diagnose(self):
        """Test that legacy route /api/ai/diagnose/ functions identically."""
        response = self.client.post(
            '/api/ai/diagnose/',
            data={'device_id': 'samsung-galaxy-m31s', 'query': 'Overheating'},
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['device_id'], 'samsung-galaxy-m31s')
        self.assertIn('relevant_component_ids', data)
        self.assertIn('possible_causes', data)

    def test_11_gemini_request_path_is_mocked(self):
        """The SDK path parses a mocked provider response and filters invented IDs."""
        try:
            import google.genai  # noqa: F401
        except ImportError:
            self.skipTest('google-genai SDK is not installed')

        fake_payload = {
            'device': 'Samsung Galaxy M31s',
            'problem': 'Battery drains quickly',
            'image_observations': ['No visible damage to the enclosure'],
            'possible_causes': [
                {'cause': 'Aged lithium-ion cell', 'confidence': 0.8,
                 'evidence': ['Cycle count above 800']}
            ],
            'relevant_component_ids': ['m31s-battery', 'invented-component'],
            'recommended_checks': ['Measure capacity under load'],
            'repair_guide_ids': ['galaxy-m31s-battery-replacement', 'invented-guide'],
            'required_tools': ['USB power meter'],
            'safety_warnings': ['Discharge the pack below 25% before service'],
            'missing_information': [],
            'diagnosis_status': 'possible_cause_found'
        }
        fake_response = MagicMock()
        fake_response.text = json.dumps(fake_payload)

        with patch('api.gemini_service.get_gemini_api_key', return_value='test-key'), \
                patch('google.genai.Client') as client_cls:
            client_cls.return_value.models.generate_content.return_value = fake_response
            result = call_gemini_diagnosis(
                self.device, 'Battery drains quickly', [], 'm31s-battery'
            )

        client_cls.return_value.models.generate_content.assert_called_once()
        self.assertEqual(result['device_id'], 'samsung-galaxy-m31s')
        self.assertIn('m31s-battery', result['relevant_component_ids'])
        self.assertNotIn('invented-component', result['relevant_component_ids'])
        self.assertIn('galaxy-m31s-battery-replacement', result['repair_guide_ids'])
        self.assertNotIn('invented-guide', result['repair_guide_ids'])
        self.assertEqual(result['possible_causes'][0]['cause'], 'Aged lithium-ion cell')

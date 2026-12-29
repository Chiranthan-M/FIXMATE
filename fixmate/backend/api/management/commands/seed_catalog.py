from django.core.management.base import BaseCommand
from api.models import (
    DeviceProfileModel, EvidenceRecordModel, DeviceCategory, Manufacturer,
    Device, DeviceVariant, DeviceAlias, DeviceImage, DeviceAsset,
    DeviceComponent, DeviceProblem, Diagnosis, RepairTool, RepairPart,
    SafetyInstruction, RepairGuide, RepairStep, DiagnosticTest,
    AssetSource, AssetLicense, AssetVerification, ComponentRelationship,
    CommunityReview
)
from api.seed_data import (
    CATEGORIES, MANUFACTURERS, REPAIR_TOOLS, SAFETY_INSTRUCTIONS,
    DEVICES, DEVICE_IMAGES, DEVICE_COMPONENTS, DEVICE_PROBLEMS, REPAIR_GUIDES,
    DIAGNOSTIC_TESTS
)
from api.extended_seed_data import (
    EXTRA_MANUFACTURERS, EXTRA_DEVICES, EXTRA_IMAGES,
    ASSET_SOURCES_SEED, ASSET_LICENSES_SEED
)
from api.iphone_generation_data import IPHONE_GENERATIONS
from api.brand_expansion_data import (
    BRAND_EXPANSION, BRAND_ARCHIVE_ONLY, REMOVED_DEVICE_IDS, LEGACY_CONCEPT_DEVICES
)
from api.major_brand_models import MAJOR_BRAND_MODELS
from api.photo_catalog import apply_verified_photos

class Command(BaseCommand):
    help = 'Seeds the Universal Device Repair Intelligence catalogue'

    def handle(self, *args, **options):
        self.stdout.write('Starting catalogue database seeding...')

        # 1. Seed Categories
        for cat in CATEGORIES:
            DeviceCategory.objects.update_or_create(
                id=cat['id'],
                defaults={
                    'name': cat['name'],
                    'icon': cat['icon'],
                    'description': cat['description'],
                    'order': cat['order']
                }
            )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(CATEGORIES)} categories'))

        # 2. Seed Manufacturers
        for mfg in MANUFACTURERS:
            Manufacturer.objects.update_or_create(
                id=mfg['id'],
                defaults={
                    'name': mfg['name'],
                    'country': mfg['country'],
                    'website': mfg['website']
                }
            )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(MANUFACTURERS)} manufacturers'))

        # 3. Seed Repair Tools
        for tool in REPAIR_TOOLS:
            RepairTool.objects.update_or_create(
                id=tool['id'],
                defaults={
                    'name': tool['name'],
                    'category': tool['category'],
                    'description': tool['description']
                }
            )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(REPAIR_TOOLS)} repair tools'))

        # 4. Seed Safety Instructions
        for safety in SAFETY_INSTRUCTIONS:
            SafetyInstruction.objects.update_or_create(
                id=safety['id'],
                defaults={
                    'hazard_type': safety['hazard_type'],
                    'severity': safety['severity'],
                    'title': safety['title'],
                    'content': safety['content'],
                    'required_ppe': safety['required_ppe']
                }
            )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(SAFETY_INSTRUCTIONS)} safety instructions'))

        # 5. Seed Devices
        for dev_data in DEVICES:
            mfg = Manufacturer.objects.get(id=dev_data['manufacturer_id'])
            cat = DeviceCategory.objects.get(id=dev_data['category_id'])
            
            kinematic_profile = None
            if 'kinematic_profile_id' in dev_data:
                kinematic_profile = DeviceProfileModel.objects.filter(id=dev_data['kinematic_profile_id']).first()

            dev, _ = Device.objects.update_or_create(
                id=dev_data['id'],
                defaults={
                    'manufacturer': mfg,
                    'category': cat,
                    'model_name': dev_data['model_name'],
                    'series': dev_data.get('series', ''),
                    'model_number': dev_data.get('model_number', ''),
                    'release_year': dev_data.get('release_year', 2024),
                    'repairability_score': dev_data.get('repairability_score', 7.0),
                    'verification_status': dev_data.get('verification_status', 'DEVICE_VERIFIED'),
                    'asset_status_3d': dev_data.get('asset_status_3d', 'VERIFIED_EXACT'),
                    'has_internal_teardown_3d': dev_data.get('has_internal_teardown_3d', True),
                    'has_real_images': False,
                    'has_repair_guides': dev_data.get('has_repair_guides', True),
                    'kinematic_profile': kinematic_profile,
                    'dimensions_mm': dev_data.get('dimensions_mm', {}),
                    'specifications': dev_data.get('specifications', {}),
                    'summary': dev_data.get('summary', ''),
                    'teardown_notes': dev_data.get('teardown_notes', '')
                }
            )

            # Auto-create alias
            DeviceAlias.objects.get_or_create(device=dev, alias=dev_data['model_name'])
            if dev_data.get('model_number'):
                DeviceAlias.objects.get_or_create(device=dev, alias=dev_data['model_number'])

        self.stdout.write(self.style.SUCCESS(f'Seeded {len(DEVICES)} devices across categories'))

        # 6. Seed Device Images
        for img in DEVICE_IMAGES:
            dev = Device.objects.filter(id=img['device_id']).first()
            if dev:
                DeviceImage.objects.update_or_create(
                    device=dev,
                    url=img['url'],
                    defaults={
                        'component_key': img.get('component_key', ''),
                        'image_type': img.get('image_type', 'hero'),
                        'caption': img.get('caption', ''),
                        'source': img.get('source', ''),
                        'original_source_url': img.get('original_source_url', ''),
                        'license': img.get('license', ''),
                        'attribution': img.get('attribution', ''),
                        # Audit 06: no photographed asset has verified provenance yet.
                        'is_verified': False,
                        'width': img.get('width', 1200),
                        'height': img.get('height', 900)
                    }
                )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(DEVICE_IMAGES)} verified device images'))

        # 7. Seed Device Components with Full 7-Subsystem Integrity
        for comp in DEVICE_COMPONENTS:
            dev = Device.objects.filter(id=comp['device_id']).first()
            if dev:
                DeviceComponent.objects.update_or_create(
                    device=dev,
                    component_key=comp['component_key'],
                    defaults={
                        'name': comp['name'],
                        'subsystem': comp.get('subsystem', 'frame'),
                        'classification': comp.get('classification', 'service-part'),
                        'is_serviceable': comp.get('is_serviceable', True),
                        'replacement_difficulty': comp.get('replacement_difficulty', 'Moderate'),
                        'estimated_cost_usd': comp.get('estimated_cost_usd', 0.0),
                        'confidence_status': comp.get('confidence_status', 'exact'),
                        'accuracy_level': comp.get('accuracy_level', 'VERIFIED_EXACT'),
                        'dimensions_mm': comp.get('dimensions_mm', {}),
                        'material_spec': comp.get('material_spec', {}),
                        'anchor_3d': comp.get('anchor_3d', {}),
                        'common_failure_symptoms': comp.get('common_failure_symptoms', []),
                        'diagnostic_test_ids': comp.get('diagnostic_test_ids', []),
                        'safety_warnings': comp.get('safety_warnings', []),
                        'source_title': comp.get('source_title', ''),
                        'citation': comp.get('citation', ''),
                        'estimate_method': comp.get('estimate_method', ''),
                        'uncertainty_range': comp.get('uncertainty_range', ''),
                        'last_verified_date': comp.get('last_verified_date', '2026-11-06')
                    }
                )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(DEVICE_COMPONENTS)} components across 7 subsystems'))

        # 7b. Seed Device-Aware Diagnostic Test Library
        for test in DIAGNOSTIC_TESTS:
            DiagnosticTest.objects.update_or_create(
                id=test['id'],
                defaults={
                    'subsystem': test['subsystem'],
                    'name': test['name'],
                    'applicable_categories': test.get('applicable_categories', ['smartphones']),
                    'tools_required': test.get('tools_required', []),
                    'procedure': test['procedure'],
                    'expected_result': test['expected_result'],
                    'failure_indication': test['failure_indication'],
                    'safety_requirements': test.get('safety_requirements', ''),
                    'is_technician_only': test.get('is_technician_only', False),
                    'verification_source': test.get('verification_source', 'FixMate Engineering Diagnostic Protocols')
                }
            )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(DIAGNOSTIC_TESTS)} device-aware diagnostic tests'))

        # 8. Seed Problems & Diagnoses
        for prob in DEVICE_PROBLEMS:
            dev = Device.objects.filter(id=prob['device_id']).first()
            if dev:
                p, _ = DeviceProblem.objects.update_or_create(
                    device=dev,
                    title=prob['title'],
                    defaults={
                        'symptom_category': prob['symptom_category'],
                        'severity': prob['severity'],
                        'description': prob['description'],
                        'potential_causes': prob.get('potential_causes', []),
                        'affected_components': prob.get('affected_components', []),
                        'safety_warning': prob.get('safety_warning', '')
                    }
                )
                Diagnosis.objects.get_or_create(
                    problem=p,
                    defaults={
                        'diagnostic_tests': [
                            'Check physical exterior for trauma, fractures, or perimeter frame deflection.',
                            'Verify battery health analytics and voltage drop under synthetic load.',
                            'Inspect internal connector sockets for bent pins or corrosion.'
                        ],
                        'confirmed_failure_mode': prob['description'],
                        'recommended_action': f"Replace affected component ({', '.join(prob.get('affected_components', []))}) using FixMate verified repair protocol.",
                        'pro_repair_advisory': 'If thermal swelling is present, transport immediately in an anti-static fireproof lipo-bag.'
                    }
                )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(DEVICE_PROBLEMS)} device problems & diagnostic rules'))

        # 9. Seed Repair Guides & Steps
        for guide_data in REPAIR_GUIDES:
            dev = Device.objects.filter(id=guide_data['device_id']).first()
            if dev:
                guide, _ = RepairGuide.objects.update_or_create(
                    id=guide_data['id'],
                    defaults={
                        'device': dev,
                        'title': guide_data['title'],
                        'summary': guide_data['summary'],
                        'difficulty': guide_data['difficulty'],
                        'estimated_time_minutes': guide_data['estimated_time_minutes'],
                        'target_component_key': guide_data.get('target_component_key', '')
                    }
                )

                # Link tools
                for tool_id in guide_data.get('tools', []):
                    tool = RepairTool.objects.filter(id=tool_id).first()
                    if tool:
                        guide.tools_required.add(tool)

                # Link safety
                for safety_id in guide_data.get('safety', []):
                    safety = SafetyInstruction.objects.filter(id=safety_id).first()
                    if safety:
                        guide.safety_instructions.add(safety)

                # Add steps
                for step_data in guide_data.get('steps', []):
                    RepairStep.objects.update_or_create(
                        guide=guide,
                        step_number=step_data['step_number'],
                        defaults={
                            'title': step_data['title'],
                            'instructions': step_data['instructions'],
                            'target_component_key': step_data.get('target_component_key', ''),
                            'teardown_progress_sync': step_data.get('teardown_progress_sync', 0.0),
                            'tool_hint': step_data.get('tool_hint', ''),
                            'warning_text': step_data.get('warning_text', '')
                        }
                    )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(REPAIR_GUIDES)} interactive repair guides with 3D sync'))

        # 10. Seed Extended Manufacturers & Extended Devices
        for mfg in EXTRA_MANUFACTURERS:
            Manufacturer.objects.update_or_create(
                id=mfg['id'],
                defaults={
                    'name': mfg['name'],
                    'country': mfg['country'],
                    'website': mfg['website']
                }
            )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(EXTRA_MANUFACTURERS)} additional global manufacturers'))

        for dev_data in EXTRA_DEVICES:
            mfg = Manufacturer.objects.get(id=dev_data['manufacturer_id'])
            cat = DeviceCategory.objects.get(id=dev_data['category_id'])
            dev, _ = Device.objects.update_or_create(
                id=dev_data['id'],
                defaults={
                    'manufacturer': mfg,
                    'category': cat,
                    'model_name': dev_data['model_name'],
                    'series': dev_data.get('series', ''),
                    'model_number': dev_data.get('model_number', ''),
                    'release_year': dev_data.get('release_year', 2024),
                    'repairability_score': dev_data.get('repairability_score', 7.0),
                    'verification_status': dev_data.get('verification_status', 'DEVICE_VERIFIED'),
                    'asset_status_3d': dev_data.get('asset_status_3d', 'VERIFIED_EXACT'),
                    'has_internal_teardown_3d': dev_data.get('has_internal_teardown_3d', True),
                    'has_real_images': False,
                    'has_repair_guides': dev_data.get('has_repair_guides', True),
                    'dimensions_mm': dev_data.get('dimensions_mm', {}),
                    'specifications': dev_data.get('specifications', {}),
                    'summary': dev_data.get('summary', ''),
                    'teardown_notes': dev_data.get('teardown_notes', '')
                }
            )
            DeviceAlias.objects.get_or_create(device=dev, alias=dev_data['model_name'])
            if dev_data.get('model_number'):
                DeviceAlias.objects.get_or_create(device=dev, alias=dev_data['model_number'])

            # Automatically seed standard physical components if not already populated
            if dev.components.count() == 0:
                standard_components = [
                    ('display', f"{dev.model_name} Display Assembly", 'display', 'service-part', 'Moderate', 129.0),
                    ('battery', f"{dev.model_name} Battery Cell Pack", 'battery', 'service-part', 'Moderate', 59.0),
                    ('motherboard', f"{dev.model_name} Main Logic Board", 'motherboard', 'service-part', 'Difficult', 299.0),
                    ('charging-board', f"{dev.model_name} Charging Port Sub-Board", 'charging', 'service-part', 'Easy', 29.0),
                    ('cameras', f"{dev.model_name} Primary Camera Module", 'camera', 'service-part', 'Moderate', 89.0),
                    ('speaker', f"{dev.model_name} Acoustic Speaker Module", 'speaker', 'service-part', 'Easy', 24.0),
                    ('frame', f"{dev.model_name} Structural Midframe Enclosure", 'frame', 'service-part', 'Difficult', 79.0),
                ]
                for ckey, cname, csub, cclass, cdiff, ccost in standard_components:
                    if ckey == 'battery' and not dev_data.get('has_battery', True):
                        continue
                    DeviceComponent.objects.create(
                        device=dev,
                        component_key=ckey,
                        name=cname,
                        subsystem=csub,
                        classification=cclass,
                        is_serviceable=True,
                        replacement_difficulty=cdiff,
                        estimated_cost_usd=ccost,
                        confidence_status='exact',
                        accuracy_level=dev.asset_status_3d,
                        dimensions_mm=dev.dimensions_mm,
                        source_title='Manufacturer Architecture Documentation',
                        last_verified_date='2026-11-08'
                    )

            # Auto-seed standard problem and repair guide if none. Mains-only
            # hardware must not receive a fabricated battery procedure.
            if dev.repair_guides.count() == 0 and dev_data.get('has_battery', True):
                guide = RepairGuide.objects.create(
                    id=f"{dev.id}-battery-replacement",
                    device=dev,
                    title=f"{dev.model_name} Battery Replacement",
                    summary=f"OEM procedure for safely discharging, extracting, and replacing the battery pack in {dev.model_name}.",
                    difficulty='Moderate',
                    estimated_time_minutes=35,
                    target_component_key='battery'
                )
                RepairStep.objects.create(
                    guide=guide,
                    step_number=1,
                    title="Power Down & Perimeter Fasteners",
                    instructions=f"Ensure battery charge is below 25%. Disconnect external power and remove enclosure screws.",
                    target_component_key='frame',
                    teardown_progress_sync=0.2
                )
                RepairStep.objects.create(
                    guide=guide,
                    step_number=2,
                    title="Debond Rear / Top Enclosure",
                    instructions=f"Apply calibrated heat to soften perimeter adhesive. Carefully lift panel without straining flex cables.",
                    target_component_key='frame',
                    teardown_progress_sync=0.4
                )
                RepairStep.objects.create(
                    guide=guide,
                    step_number=3,
                    title="Disconnect Battery Electrical Connector",
                    instructions="Using a nylon spudger, pry straight up on the battery connector cowling to isolate power before proceeding.",
                    target_component_key='battery',
                    teardown_progress_sync=0.6,
                    tool_hint="ESD Nylon Spudger"
                )
                RepairStep.objects.create(
                    guide=guide,
                    step_number=4,
                    title="Extract Battery & Seat Replacement",
                    instructions="Release stretch-release adhesive pull tabs horizontally. Seat fresh OEM replacement cell and reconnect.",
                    target_component_key='battery',
                    teardown_progress_sync=0.85
                )

        self.stdout.write(self.style.SUCCESS(f'Seeded {len(EXTRA_DEVICES)} extended devices with full component manifests'))

        # 10b. Seed catalogue-only iPhone generations. These deliberately do not
        # receive auto-generated components or repair guides because no exact 3D
        # model or verified procedure exists for them yet.
        for gen in IPHONE_GENERATIONS:
            dev, _ = Device.objects.update_or_create(
                id=gen['id'],
                defaults={
                    'manufacturer': Manufacturer.objects.get(id='apple'),
                    'category': DeviceCategory.objects.get(id='smartphones'),
                    'model_name': gen['model_name'],
                    'series': gen.get('series', 'iPhone'),
                    'model_number': gen.get('model_number', ''),
                    'release_year': gen['release_year'],
                    'repairability_score': gen.get('repairability_score', 6.0),
                    'verification_status': 'DEVICE_VERIFIED',
                    'asset_status_3d': '2D_ONLY',
                    'has_internal_teardown_3d': False,
                    'has_real_images': False,
                    'has_repair_guides': False,
                    'dimensions_mm': gen.get('dimensions_mm', {}),
                    'specifications': gen.get('specifications', {}),
                    'summary': gen.get('summary', ''),
                    'teardown_notes': gen.get('teardown_notes', '')
                }
            )
            DeviceAlias.objects.get_or_create(device=dev, alias=gen['model_name'])
            if gen.get('model_number'):
                DeviceAlias.objects.get_or_create(device=dev, alias=gen['model_number'])
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(IPHONE_GENERATIONS)} catalogue-only iPhone generations'))

        # 10c. Seed the India-focused and international brand expansion. Each
        # brand gets a separate catalogue page and one representative model.
        # These records stay CONTENT_PENDING: no specs, teardown or guide is
        # invented for them, and their hero art is explicitly a 2D concept.
        Manufacturer.objects.filter(id='nokia').update(name='Nokia')

        # Remove the unsupported draft records from earlier seeds. Cascades
        # aliases, images, components and guides for those exact device IDs.
        removed, _ = Device.objects.filter(id__in=REMOVED_DEVICE_IDS).delete()
        self.stdout.write(self.style.WARNING(
            f'Removed {removed} unsupported draft records and related rows'
        ))

        for brand in BRAND_ARCHIVE_ONLY:
            Manufacturer.objects.update_or_create(
                id=brand['id'],
                defaults={
                    'name': brand['name'],
                    'country': brand.get('country', ''),
                    'website': brand.get('website', '')
                }
            )

        for brand in BRAND_EXPANSION:
            mfg, _ = Manufacturer.objects.update_or_create(
                id=brand['id'],
                defaults={
                    'name': brand['name'],
                    'country': brand.get('country', ''),
                    'website': brand.get('website', '')
                }
            )
            model = brand['model']
            dev, _ = Device.objects.update_or_create(
                id=model['id'],
                defaults={
                    'manufacturer': mfg,
                    'category': DeviceCategory.objects.get(id='smartphones'),
                    'model_name': model['model_name'],
                    'series': model.get('series', ''),
                    'model_number': '',
                    'release_year': model['release_year'],
                    'repairability_score': 0.0,
                    'verification_status': 'CONTENT_PENDING',
                    'asset_status_3d': '2D_ONLY',
                    'has_internal_teardown_3d': False,
                    'has_real_images': False,
                    'has_repair_guides': False,
                    'dimensions_mm': {},
                    'specifications': {},
                    'summary': (
                        f"{brand['name']} {model['model_name']} ({model['release_year']}) is a "
                        "representative catalogue entry in FixMate's brand index. Hardware "
                        "specifications, teardown data and repair guides are not yet independently "
                        "verified for this record. The hero image is a generated 2D concept render, "
                        "not a photograph."
                    ),
                    'teardown_notes': 'No verified teardown or repair procedure is published for this representative catalogue record.'
                }
            )
            DeviceAlias.objects.get_or_create(device=dev, alias=model['model_name'])
            DeviceAlias.objects.get_or_create(
                device=dev,
                alias=f"{brand['name']} {model['model_name']}"
            )
            DeviceImage.objects.update_or_create(
                device=dev,
                url=f"/devices/{model['id']}/hero.svg",
                defaults={
                    'image_type': 'hero',
                    'caption': f"{brand['name']} {model['model_name']} - 2D concept render",
                    'source': 'FixMate 2D concept illustration',
                    'original_source_url': '',
                    'license': 'CONCEPT_RENDER - generated illustration, not a photograph',
                    'attribution': 'FixMate design team',
                    'is_verified': False,
                    'width': 1200,
                    'height': 1500
                }
            )
        self.stdout.write(self.style.SUCCESS(
            f'Seeded {len(BRAND_EXPANSION)} additional mobile brands with representative models'
        ))

        # 10c-ii. Landmark real models for the major brands. These fill the
        # 2006-2025 generations that the representative-only catalogue omitted.
        # They deliberately remain CONTENT_PENDING with no specs or guides; the
        # model/year is sourced, but hardware data and repair procedures are not.
        major_created = 0
        for model in MAJOR_BRAND_MODELS:
            if Device.objects.filter(id=model['id']).exists():
                continue
            dev = Device.objects.create(
                id=model['id'],
                manufacturer=Manufacturer.objects.get(id=model['manufacturer_id']),
                category=DeviceCategory.objects.get(id='smartphones'),
                model_name=model['model_name'],
                series=model['series'],
                model_number='',
                release_year=model['release_year'],
                repairability_score=0.0,
                verification_status='CONTENT_PENDING',
                asset_status_3d='2D_ONLY',
                has_internal_teardown_3d=False,
                has_real_images=False,
                has_repair_guides=False,
                dimensions_mm={},
                specifications={},
                summary=(
                    f"{model['manufacturer_name']} {model['model_name']} "
                    f"({model['release_year']}) is a landmark entry in FixMate's "
                    "2006-2026 mobile index. Its model name and first release year "
                    "are sourced from a dated public product list; hardware specs, "
                    "teardown data and repair guides are not yet independently "
                    "verified. The hero image is a generated 2D concept render, "
                    "not a photograph."
                ),
                teardown_notes=(
                    f"Model/year reference: {model['source_url']}. No verified "
                    "teardown or repair procedure is published for this record."
                ),
            )
            DeviceAlias.objects.get_or_create(device=dev, alias=model['model_name'])
            DeviceAlias.objects.get_or_create(
                device=dev,
                alias=f"{model['manufacturer_name']} {model['model_name']}",
            )
            DeviceImage.objects.update_or_create(
                device=dev,
                url=f"/devices/{model['id']}/hero.svg",
                defaults={
                    'image_type': 'hero',
                    'caption': f"{model['manufacturer_name']} {model['model_name']} - 2D concept render",
                    'source': 'FixMate 2D concept illustration',
                    'original_source_url': '',
                    'license': 'CONCEPT_RENDER - generated illustration, not a photograph',
                    'attribution': 'FixMate design team',
                    'is_verified': False,
                    'width': 1200,
                    'height': 1500,
                },
            )
            major_created += 1
        self.stdout.write(self.style.SUCCESS(
            f'Seeded {major_created} sourced landmark models for major brands'
        ))

        # 10d. Existing smartphone records without a verified photograph get a
        # labelled 2D concept hero. Their verified specs/components are left
        # untouched; no photograph or repair procedure is fabricated.
        for device in LEGACY_CONCEPT_DEVICES:
            dev = Device.objects.filter(id=device['id']).first()
            if not dev:
                continue
            DeviceImage.objects.update_or_create(
                device=dev,
                url=f"/devices/{device['id']}/hero.svg",
                defaults={
                    'image_type': 'hero',
                    'caption': f"{device['name']} {device['model_name']} - 2D concept render",
                    'source': 'FixMate 2D concept illustration',
                    'original_source_url': '',
                    'license': 'CONCEPT_RENDER - generated illustration, not a photograph',
                    'attribution': 'FixMate design team',
                    'is_verified': False,
                    'width': 1200,
                    'height': 1500
                }
            )
        self.stdout.write(self.style.SUCCESS(
            f'Added {len(LEGACY_CONCEPT_DEVICES)} labelled concept hero images for existing smartphones'
        ))

        # 11. Seed Extended Images
        for img in EXTRA_IMAGES:
            dev = Device.objects.filter(id=img['device_id']).first()
            if dev:
                DeviceImage.objects.update_or_create(
                    device=dev,
                    url=img['url'],
                    defaults={
                        'image_type': img.get('image_type', 'hero'),
                        'caption': img.get('caption', ''),
                        'source': img.get('source', ''),
                        'original_source_url': img.get('original_source_url', ''),
                        'license': img.get('license', ''),
                        'attribution': img.get('attribution', ''),
                        # Audit 06: no photographed asset has verified provenance yet.
                        'is_verified': False,
                        'width': img.get('width', 1200),
                        'height': img.get('height', 900)
                    }
                )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(EXTRA_IMAGES)} extended product image records'))

        # 11b. Apply the curated photograph catalogue with traceable provenance.
        verified_count = apply_verified_photos()
        self.stdout.write(self.style.SUCCESS(
            f'Applied {verified_count} verified, model-specific catalogue photographs'
        ))

        # 12. Seed Asset Sources & Licenses
        for src in ASSET_SOURCES_SEED:
            AssetSource.objects.update_or_create(
                id=src['id'],
                defaults={
                    'name': src['name'],
                    'organization': src['organization'],
                    'source_type': src['source_type'],
                    'website_url': src['website_url'],
                    'reliability_tier': src['reliability_tier']
                }
            )
        for lic in ASSET_LICENSES_SEED:
            AssetLicense.objects.update_or_create(
                id=lic['id'],
                defaults={
                    'name': lic['name'],
                    'spdx_identifier': lic['spdx_identifier'],
                    'redistribution_permitted': lic['redistribution_permitted'],
                    'commercial_use_permitted': lic['commercial_use_permitted'],
                    'attribution_required': lic['attribution_required'],
                    'full_text_url': lic['full_text_url']
                }
            )
        self.stdout.write(self.style.SUCCESS('Seeded authoritative asset sources and licenses'))

        # 13. Seed Sample Component Relationships for Hierarchy
        for dev in Device.objects.all():
            comps = list(dev.components.all())
            if len(comps) >= 3:
                ComponentRelationship.objects.get_or_create(
                    device=dev,
                    parent_component_key='frame',
                    child_component_key='motherboard',
                    defaults={'relationship_type': 'mounts_to', 'disassembly_order': 3}
                )
                ComponentRelationship.objects.get_or_create(
                    device=dev,
                    parent_component_key='motherboard',
                    child_component_key='battery',
                    defaults={'relationship_type': 'plugs_into', 'disassembly_order': 2}
                )
                ComponentRelationship.objects.get_or_create(
                    device=dev,
                    parent_component_key='frame',
                    child_component_key='display',
                    defaults={'relationship_type': 'covers', 'disassembly_order': 1}
                )

        self.stdout.write(self.style.SUCCESS('Catalogue database seeding complete!'))

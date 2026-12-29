from rest_framework import serializers
from .models import (
    DeviceProfileModel, EvidenceRecordModel, DeviceCategory, Manufacturer,
    Device, DeviceVariant, DeviceAlias, DeviceImage, DeviceAsset,
    DeviceComponent, DeviceProblem, Diagnosis, RepairTool, RepairPart,
    SafetyInstruction, RepairGuide, RepairStep, UserRepair, Bookmark, AdminAuditLog,
    DiagnosticTest, DiagnosisCase, DiagnosticEvidence, RepairCase,
    AssetSource, AssetLicense, AssetVerification, ComponentRelationship,
    RepairProgress, CommunityReview, RepairCommunityPost, BoardLayout
)

# -----------------------------------------------------------------------------
# KINEMATIC SIMULATOR SERIALIZERS (PRESERVED)
# -----------------------------------------------------------------------------

class EvidenceRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = EvidenceRecordModel
        fields = [
            'id', 'component_id', 'component_name', 'subsystem',
            'confidence_status', 'source_title', 'citation',
            'estimate_method', 'uncertainty_range', 'created_at',
        ]


class DeviceProfileSummarySerializer(serializers.ModelSerializer):
    component_count = serializers.SerializerMethodField()

    class Meta:
        model = DeviceProfileModel
        fields = [
            'id', 'sku', 'name', 'brand', 'regional_variant',
            'regional_variant_label', 'has_physical_sim', 'nominal_width_mm',
            'nominal_height_mm', 'nominal_thickness_mm', 'mass_grams',
            'component_count', 'version', 'updated_at',
        ]

    def get_component_count(self, obj):
        return len(obj.components_data) if obj.components_data else 0


class DeviceProfileDetailSerializer(serializers.ModelSerializer):
    evidence_records = EvidenceRecordSerializer(many=True, read_only=True)

    class Meta:
        model = DeviceProfileModel
        fields = [
            'id', 'sku', 'name', 'brand', 'regional_variant',
            'regional_variant_label', 'has_physical_sim', 'nominal_width_mm',
            'nominal_height_mm', 'nominal_thickness_mm', 'mass_grams',
            'chassis_wall_thickness_mm', 'midplate_thickness_mm', 'hand_checks',
            'bending_physics', 'components_data', 'evidence_records',
            'version', 'created_at', 'updated_at',
        ]


# -----------------------------------------------------------------------------
# UNIVERSAL DEVICE REPAIR INTELLIGENCE SERIALIZERS
# -----------------------------------------------------------------------------

class DeviceCategorySerializer(serializers.ModelSerializer):
    device_count = serializers.SerializerMethodField()

    class Meta:
        model = DeviceCategory
        fields = ['id', 'name', 'icon', 'description', 'order', 'device_count']

    def get_device_count(self, obj):
        return obj.devices.count()


class ManufacturerSerializer(serializers.ModelSerializer):
    device_count = serializers.SerializerMethodField()

    class Meta:
        model = Manufacturer
        fields = ['id', 'name', 'country', 'website', 'logo_url', 'device_count']

    def get_device_count(self, obj):
        return obj.devices.count()


class DeviceImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeviceImage
        fields = [
            'id', 'component_key', 'image_type', 'url', 'caption',
            'source', 'original_source_url', 'license', 'attribution',
            'is_verified', 'width', 'height', 'uploaded_at'
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        is_concept = (instance.license or '').startswith('CONCEPT_RENDER')
        has_verified_provenance = instance.is_verified and 'images.unsplash.com' not in (instance.url or '')
        if is_concept:
            # Concept art is intentionally served, but clearly separated from
            # photographic evidence. It is never counted as a verified photo.
            data['availability'] = 'CONCEPT'
        elif not has_verified_provenance:
            # Never hand a stock or unverified URL to a presentation layer.
            data['url'] = ''
            data['source'] = 'No verified photograph on record'
            data['license'] = 'UNAVAILABLE'
            data['attribution'] = ''
            data['availability'] = 'UNVERIFIED'
        else:
            data['availability'] = 'VERIFIED'
        return data


class DeviceAssetSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeviceAsset
        fields = [
            'id', 'asset_type', 'component_key', 'format', 'file_url',
            'accuracy_level', 'source', 'license', 'attribution',
            'is_verified', 'created_at'
        ]


class DeviceComponentSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeviceComponent
        fields = [
            'id', 'component_key', 'name', 'subsystem', 'classification',
            'is_serviceable', 'replacement_difficulty', 'oem_part_number',
            'estimated_cost_usd', 'confidence_status', 'accuracy_level',
            'dimensions_mm', 'material_spec', 'anchor_3d',
            'common_failure_symptoms', 'diagnostic_test_ids', 'safety_warnings',
            'source_title', 'citation', 'estimate_method', 'uncertainty_range',
            'last_verified_date'
        ]


class RepairToolSerializer(serializers.ModelSerializer):
    class Meta:
        model = RepairTool
        fields = ['id', 'name', 'category', 'description', 'image_url']


class RepairPartSerializer(serializers.ModelSerializer):
    class Meta:
        model = RepairPart
        fields = ['id', 'name', 'component_key', 'oem_number', 'estimated_cost_usd', 'is_oem', 'description']


class SafetyInstructionSerializer(serializers.ModelSerializer):
    class Meta:
        model = SafetyInstruction
        fields = ['id', 'hazard_type', 'severity', 'title', 'content', 'required_ppe']


class RepairStepSerializer(serializers.ModelSerializer):
    class Meta:
        model = RepairStep
        fields = [
            'id', 'step_number', 'title', 'instructions', 'target_component_key',
            'teardown_progress_sync', 'camera_focus_anchor', 'tool_hint',
            'warning_text', 'image_url'
        ]


class RepairGuideSummarySerializer(serializers.ModelSerializer):
    step_count = serializers.SerializerMethodField()

    class Meta:
        model = RepairGuide
        fields = [
            'id', 'title', 'summary', 'difficulty', 'estimated_time_minutes',
            'target_component_key', 'step_count', 'author', 'last_verified_date'
        ]

    def get_step_count(self, obj):
        return obj.steps.count()


class RepairGuideDetailSerializer(serializers.ModelSerializer):
    steps = RepairStepSerializer(many=True, read_only=True)
    tools_required = RepairToolSerializer(many=True, read_only=True)
    parts_required = RepairPartSerializer(many=True, read_only=True)
    safety_instructions = SafetyInstructionSerializer(many=True, read_only=True)
    device_name = serializers.CharField(source='device.model_name', read_only=True)
    manufacturer_name = serializers.CharField(source='device.manufacturer.name', read_only=True)
    device_hero_image = serializers.SerializerMethodField()
    device_hero_image_kind = serializers.SerializerMethodField()

    class Meta:
        model = RepairGuide
        fields = [
            'id', 'device', 'device_name', 'manufacturer_name', 'title', 'summary',
            'difficulty', 'estimated_time_minutes', 'target_component_key',
            'device_hero_image', 'device_hero_image_kind',
            'tools_required', 'parts_required', 'safety_instructions',
            'steps', 'author', 'last_verified_date', 'created_at'
        ]

    # Reuse the catalogue's verification rules so guide cards show the same photo
    # (and only the same verified/concept photo) as the device record.
    def get_device_hero_image(self, obj):
        return DeviceSummarySerializer().get_hero_image(obj.device)

    def get_device_hero_image_kind(self, obj):
        return DeviceSummarySerializer().get_hero_image_kind(obj.device)


class DiagnosisSerializer(serializers.ModelSerializer):
    class Meta:
        model = Diagnosis
        fields = ['id', 'diagnostic_tests', 'confirmed_failure_mode', 'recommended_action', 'pro_repair_advisory']


class DeviceProblemSerializer(serializers.ModelSerializer):
    diagnoses = DiagnosisSerializer(many=True, read_only=True)

    class Meta:
        model = DeviceProblem
        fields = [
            'id', 'title', 'symptom_category', 'severity', 'description',
            'potential_causes', 'affected_components', 'safety_warning', 'diagnoses'
        ]


class DeviceSummarySerializer(serializers.ModelSerializer):
    manufacturer_name = serializers.CharField(source='manufacturer.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    hero_image = serializers.SerializerMethodField()
    hero_image_kind = serializers.SerializerMethodField()

    class Meta:
        model = Device
        fields = [
            'id', 'model_name', 'series', 'model_number', 'release_year',
            'manufacturer', 'manufacturer_name', 'category', 'category_name',
            'repairability_score', 'verification_status', 'asset_status_3d',
            'has_internal_teardown_3d', 'has_real_images', 'has_repair_guides',
            'hero_image', 'hero_image_kind'
        ]

    def _hero_for(self, obj):
        images = list(obj.images.all())
        verified = [
            image for image in images
            if image.is_verified and 'images.unsplash.com' not in (image.url or '')
        ]
        concept = [
            image for image in images
            if (image.license or '').startswith('CONCEPT_RENDER')
        ]
        hero = next((image for image in verified if image.image_type == 'hero'), None)
        hero = hero or (verified[0] if verified else None)
        if hero:
            return hero, 'VERIFIED'
        concept_hero = next((image for image in concept if image.image_type == 'hero'), None)
        concept_hero = concept_hero or (concept[0] if concept else None)
        if concept_hero:
            return concept_hero, 'CONCEPT'
        return None, 'UNAVAILABLE'

    def get_hero_image(self, obj):
        hero, _kind = self._hero_for(obj)
        return hero.url if hero else ''

    def get_hero_image_kind(self, obj):
        _hero, kind = self._hero_for(obj)
        return kind


class DeviceDetailSerializer(serializers.ModelSerializer):
    manufacturer = ManufacturerSerializer(read_only=True)
    category = DeviceCategorySerializer(read_only=True)
    images = DeviceImageSerializer(many=True, read_only=True)
    assets_3d = DeviceAssetSerializer(many=True, read_only=True)
    components = DeviceComponentSerializer(many=True, read_only=True)
    problems = DeviceProblemSerializer(many=True, read_only=True)
    repair_guides = RepairGuideSummarySerializer(many=True, read_only=True)

    class Meta:
        model = Device
        fields = [
            'id', 'model_name', 'series', 'model_number', 'release_year',
            'manufacturer', 'category', 'repairability_score', 'verification_status',
            'asset_status_3d', 'has_internal_teardown_3d', 'has_real_images',
            'has_repair_guides', 'kinematic_profile_id', 'dimensions_mm',
            'specifications', 'summary', 'teardown_notes',
            'images', 'assets_3d', 'components', 'problems', 'repair_guides',
            'created_at', 'updated_at'
        ]


class UserRepairSerializer(serializers.ModelSerializer):
    device_name = serializers.CharField(source='device.model_name', read_only=True)
    guide_title = serializers.CharField(source='guide.title', read_only=True, allow_null=True)

    class Meta:
        model = UserRepair
        fields = [
            'id', 'user_id', 'device', 'device_name', 'guide', 'guide_title',
            'status', 'current_step', 'notes', 'started_at', 'completed_at'
        ]


class BookmarkSerializer(serializers.ModelSerializer):
    device_summary = serializers.SerializerMethodField()

    class Meta:
        model = Bookmark
        fields = ['id', 'user_id', 'device', 'device_summary', 'created_at']

    def get_device_summary(self, obj):
        return DeviceSummarySerializer(obj.device).data


# -----------------------------------------------------------------------------
# EVIDENCE-BASED DIAGNOSTICS & TECHNICIAN WORKBENCH SERIALIZERS
# -----------------------------------------------------------------------------

class DiagnosticTestSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiagnosticTest
        fields = [
            'id', 'subsystem', 'name', 'applicable_categories',
            'tools_required', 'procedure', 'expected_result',
            'failure_indication', 'safety_requirements',
            'is_technician_only', 'verification_source', 'created_at'
        ]


class DiagnosticEvidenceSerializer(serializers.ModelSerializer):
    test_name = serializers.CharField(source='test.name', read_only=True, allow_null=True)

    class Meta:
        model = DiagnosticEvidence
        fields = [
            'id', 'session', 'component_key', 'test', 'test_name',
            'status', 'observation', 'measurement_value', 'measurement_unit',
            'photo_url', 'recorded_by', 'timestamp'
        ]


class DiagnosisCaseSerializer(serializers.ModelSerializer):
    evidence_records = DiagnosticEvidenceSerializer(many=True, read_only=True)
    device_name = serializers.CharField(source='device.model_name', read_only=True)
    manufacturer_name = serializers.CharField(source='device.manufacturer.name', read_only=True)

    class Meta:
        model = DiagnosisCase
        fields = [
            'id', 'device', 'device_name', 'manufacturer_name', 'device_variant',
            'user_id', 'reported_symptom', 'overall_status', 'candidate_components',
            'safety_advisories', 'evidence_records', 'created_at', 'updated_at'
        ]


class BoardLayoutSerializer(serializers.ModelSerializer):
    device_name = serializers.CharField(source='device.model_name', read_only=True)

    class Meta:
        model = BoardLayout
        fields = [
            'id', 'device', 'device_name', 'board_code', 'revision',
            'width_mm', 'height_mm', 'layer_count',
            'rails_data', 'components_data', 'pads_data', 'power_sequence',
            'verified_source', 'created_at', 'updated_at',
        ]


class RepairCaseSerializer(serializers.ModelSerializer):
    device_name = serializers.CharField(source='device.model_name', read_only=True)
    manufacturer_name = serializers.CharField(source='device.manufacturer.name', read_only=True)

    class Meta:
        model = RepairCase
        fields = [
            'case_number', 'device', 'device_name', 'manufacturer_name',
            'variant_code', 'customer_name', 'technician_name', 'customer_issue',
            'diagnostic_session', 'target_component_key', 'status',
            'service_channel', 'estimated_cost_usd', 'replaced_parts',
            'intake_signature_data', 'release_signature_data',
            'final_qa_passed', 'technician_notes',
            'created_at', 'completed_at'
        ]
        extra_kwargs = {
            'case_number': {'required': False},
        }


# -----------------------------------------------------------------------------
# ASSET PROVENANCE, COMMUNITY & PROGRESS SERIALIZERS
# -----------------------------------------------------------------------------

class AssetSourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetSource
        fields = '__all__'


class AssetLicenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetLicense
        fields = '__all__'


class AssetVerificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetVerification
        fields = '__all__'


class ComponentRelationshipSerializer(serializers.ModelSerializer):
    class Meta:
        model = ComponentRelationship
        fields = '__all__'


class RepairProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = RepairProgress
        fields = '__all__'


class CommunityReviewSerializer(serializers.ModelSerializer):
    device_name = serializers.CharField(source='device.model_name', read_only=True)

    class Meta:
        model = CommunityReview
        fields = '__all__'


class RepairCommunityPostSerializer(serializers.ModelSerializer):
    device_name = serializers.CharField(source='device.model_name', read_only=True)

    class Meta:
        model = RepairCommunityPost
        fields = '__all__'



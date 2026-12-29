from django.conf import settings
from django.db import models
from django.utils import timezone

# ==============================================================================
# EXISTING KINEMATIC SIMULATOR MODELS (PRESERVED & UNBROKEN)
# ==============================================================================

class DeviceProfileModel(models.Model):
    id = models.CharField(max_length=64, primary_key=True)
    sku = models.CharField(max_length=64)
    name = models.CharField(max_length=128)
    brand = models.CharField(max_length=64)
    regional_variant = models.CharField(max_length=64)
    regional_variant_label = models.CharField(max_length=128)
    has_physical_sim = models.BooleanField(default=True)
    
    nominal_width_mm = models.FloatField()
    nominal_height_mm = models.FloatField()
    nominal_thickness_mm = models.FloatField()
    mass_grams = models.FloatField(default=199.0)
    
    chassis_wall_thickness_mm = models.FloatField(default=1.6)
    midplate_thickness_mm = models.FloatField(default=0.6)
    
    hand_checks = models.JSONField(default=dict)
    bending_physics = models.JSONField(default=dict)
    components_data = models.JSONField(default=list)
    
    version = models.IntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.sku}) v{self.version}"


class EvidenceRecordModel(models.Model):
    profile = models.ForeignKey(DeviceProfileModel, related_name='evidence_records', on_delete=models.CASCADE)
    component_id = models.CharField(max_length=64)
    component_name = models.CharField(max_length=128)
    subsystem = models.CharField(max_length=32)
    confidence_status = models.CharField(max_length=32) # exact, derived, measured, estimated, unknown
    source_title = models.CharField(max_length=256)
    citation = models.TextField()
    estimate_method = models.TextField(blank=True, default='')
    uncertainty_range = models.CharField(max_length=64, blank=True, default='')
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.confidence_status.upper()}] {self.component_name} - {self.source_title}"


# ==============================================================================
# UNIVERSAL DEVICE REPAIR INTELLIGENCE & CATALOGUE MODELS
# ==============================================================================

class DeviceCategory(models.Model):
    id = models.CharField(max_length=64, primary_key=True) # smartphones, tablets, laptops, etc.
    name = models.CharField(max_length=128)
    icon = models.CharField(max_length=64, default='Smartphone')
    description = models.TextField(blank=True, default='')
    order = models.IntegerField(default=0)

    class Meta:
        ordering = ['order', 'name']
        verbose_name_plural = 'Device Categories'

    def __str__(self):
        return self.name


class Manufacturer(models.Model):
    id = models.CharField(max_length=64, primary_key=True) # apple, samsung, google, etc.
    name = models.CharField(max_length=128)
    country = models.CharField(max_length=64, blank=True, default='')
    website = models.URLField(blank=True, default='')
    logo_url = models.CharField(max_length=256, blank=True, default='')

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class Device(models.Model):
    STATUS_CHOICES = [
        ('DEVICE_VERIFIED', 'Device Verified'),
        ('IMAGE_VERIFIED', 'Image Verified'),
        ('CONTENT_PENDING', 'Content Pending'),
        ('COMMUNITY_DRAFT', 'Community Draft'),
    ]

    ASSET_STATUS_CHOICES = [
        ('VERIFIED_EXACT', 'Verified Exact 3D Model'),
        ('VERIFIED_APPROXIMATION', 'Verified Approximation'),
        ('PARTIAL_HARDWARE', 'Partial Hardware Model'),
        ('2D_ONLY', '2D Hardware Only'),
        ('ASSET_PENDING', 'Asset Pending'),
        ('UNAVAILABLE', 'Unavailable'),
    ]

    id = models.CharField(max_length=128, primary_key=True) # e.g. apple-iphone-16-pro, samsung-galaxy-m31s
    manufacturer = models.ForeignKey(Manufacturer, related_name='devices', on_delete=models.CASCADE)
    category = models.ForeignKey(DeviceCategory, related_name='devices', on_delete=models.CASCADE)
    
    model_name = models.CharField(max_length=128) # e.g. iPhone 16 Pro, Galaxy M31s, Steam Deck OLED
    series = models.CharField(max_length=128, blank=True, default='') # e.g. Pro, Galaxy M, ThinkPad X1
    model_number = models.CharField(max_length=64, blank=True, default='') # e.g. A3297, SM-M317F
    release_year = models.IntegerField(default=2024)
    
    repairability_score = models.FloatField(default=6.5) # out of 10
    verification_status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='DEVICE_VERIFIED')
    
    # 3D and Media Asset status flags
    asset_status_3d = models.CharField(max_length=32, choices=ASSET_STATUS_CHOICES, default='VERIFIED_EXACT')
    has_internal_teardown_3d = models.BooleanField(default=True)
    has_real_images = models.BooleanField(default=False)
    has_repair_guides = models.BooleanField(default=True)
    
    # Link to existing high-precision kinematic profile if available
    kinematic_profile = models.ForeignKey(DeviceProfileModel, null=True, blank=True, on_delete=models.SET_NULL, related_name='catalog_device')
    
    # Hardware Specifications
    specifications = models.JSONField(default=dict)
    # Common dimensions in mm
    dimensions_mm = models.JSONField(default=dict) # width, height, thickness, weight_grams
    
    # Overview and teardown notes
    summary = models.TextField(blank=True, default='')
    teardown_notes = models.TextField(blank=True, default='')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-release_year', 'model_name']
        indexes = [
            models.Index(fields=['manufacturer', 'category']),
            models.Index(fields=['model_number']),
            models.Index(fields=['release_year']),
        ]

    def __str__(self):
        return f"{self.manufacturer.name} {self.model_name} ({self.release_year})"


class DeviceVariant(models.Model):
    device = models.ForeignKey(Device, related_name='variants', on_delete=models.CASCADE)
    variant_code = models.CharField(max_length=64) # A3081, SM-M317F/DS
    region = models.CharField(max_length=64) # US, Global, EU, India, China
    sim_type = models.CharField(max_length=64, blank=True, default='Nano-SIM')
    notes = models.TextField(blank=True, default='')

    def __str__(self):
        return f"{self.device.model_name} - {self.variant_code} ({self.region})"


class DeviceAlias(models.Model):
    device = models.ForeignKey(Device, related_name='aliases', on_delete=models.CASCADE)
    alias = models.CharField(max_length=128, db_index=True)

    class Meta:
        verbose_name_plural = 'Device Aliases'

    def __str__(self):
        return f"{self.alias} -> {self.device.id}"


class DeviceImage(models.Model):
    IMAGE_TYPE_CHOICES = [
        ('hero', 'Product Hero Presentation'),
        ('front', 'Front Orthographic View'),
        ('rear', 'Rear Orthographic View'),
        ('side', 'Lateral Side Profile'),
        ('camera_module', 'Camera Array Detail'),
        ('internal_teardown', 'Open Internal Hardware'),
        ('battery', 'Battery Pack Isolated'),
        ('motherboard', 'Motherboard / Logic Board'),
        ('charging_board', 'Charging Port Sub-Board'),
        ('speaker', 'Loudspeaker / Acoustics'),
        ('display', 'Display Panel Disassembled'),
        ('xray', 'Internal X-Ray Scan'),
    ]

    device = models.ForeignKey(Device, related_name='images', on_delete=models.CASCADE)
    component_key = models.CharField(max_length=64, blank=True, default='') # optional link to component
    image_type = models.CharField(max_length=32, choices=IMAGE_TYPE_CHOICES, default='hero')
    url = models.CharField(max_length=512)
    caption = models.CharField(max_length=256, blank=True, default='')
    
    # Provenance and License Traceability (Section 05 Requirement)
    source = models.CharField(max_length=256) # e.g. Manufacturer Media Kit, FCC ID BCGA2848, iFixit Teardown CC-BY-SA
    original_source_url = models.URLField(blank=True, default='')
    license = models.CharField(max_length=128, default='Manufacturer Press / Educational Fair Use')
    attribution = models.CharField(max_length=256, blank=True, default='')
    is_verified = models.BooleanField(default=False)
    REVIEW_STATUS_CHOICES = [
        ('unreviewed', 'Unreviewed'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
    ]
    review_status = models.CharField(max_length=16, choices=REVIEW_STATUS_CHOICES, default='unreviewed')
    reviewed_by = models.CharField(max_length=128, blank=True, default='')
    reviewed_at = models.DateTimeField(null=True, blank=True)
    review_notes = models.TextField(blank=True, default='')
    width = models.IntegerField(default=1200)
    height = models.IntegerField(default=900)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.device.model_name} - {self.image_type} ({self.source})"


class DeviceAsset(models.Model):
    ASSET_TYPE_CHOICES = [
        ('exterior_3d', 'Exterior 3D Shell'),
        ('exploded_3d', 'Complete Kinematic Teardown'),
        ('chassis_frame', 'Structural Chassis / Frame'),
        ('subsystem_3d', 'Subsystem Assembly'),
        ('component_3d', 'Isolated Component Model'),
    ]

    FORMAT_CHOICES = [
        ('glb', 'GLB Binary glTF'),
        ('gltf', 'glTF JSON + Buffers'),
        ('draco_glb', 'Draco-Compressed GLB'),
        ('procedural_threejs', 'Procedural Physical Three.js Model'),
    ]

    device = models.ForeignKey(Device, related_name='assets_3d', on_delete=models.CASCADE)
    asset_type = models.CharField(max_length=32, choices=ASSET_TYPE_CHOICES, default='exploded_3d')
    component_key = models.CharField(max_length=64, blank=True, default='')
    format = models.CharField(max_length=32, choices=FORMAT_CHOICES, default='procedural_threejs')
    file_url = models.CharField(max_length=512, blank=True, default='')
    
    accuracy_level = models.CharField(max_length=32, choices=Device.ASSET_STATUS_CHOICES, default='VERIFIED_EXACT')
    source = models.CharField(max_length=256)
    license = models.CharField(max_length=128, default='FixMate CAD Laboratory / Open Sourced')
    attribution = models.CharField(max_length=256, blank=True, default='')
    is_verified = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.device.model_name} - {self.asset_type} [{self.accuracy_level}]"


class DeviceComponent(models.Model):
    CLASSIFICATION_CHOICES = [
        ('service-part', 'Independently Serviceable Component'),
        ('inspection-layer', 'Inspection Layer (Non-Separable)'),
        ('fastener', 'Fastener / Screw'),
    ]

    SUBSYSTEM_CHOICES = [
        ('display', 'Display & Digitizer'),
        ('battery', 'Battery & Power'),
        ('camera', 'Camera System'),
        ('motherboard', 'Motherboard / Processor'),
        ('charging', 'Charging Port & Flex'),
        ('speaker', 'Speakers & Haptics'),
        ('sensors', 'Sensors & TrueDepth'),
        ('cooling', 'Cooling & Thermals'),
        ('frame', 'Frame & Structural Housing'),
        ('storage', 'Storage & Expansion'),
    ]

    device = models.ForeignKey(Device, related_name='components', on_delete=models.CASCADE)
    component_key = models.CharField(max_length=64, db_index=True) # e.g. battery, front-glass, oled-panel
    name = models.CharField(max_length=128)
    subsystem = models.CharField(max_length=32, choices=SUBSYSTEM_CHOICES, default='frame')
    classification = models.CharField(max_length=32, choices=CLASSIFICATION_CHOICES, default='service-part')
    
    is_serviceable = models.BooleanField(default=True)
    replacement_difficulty = models.CharField(max_length=32, default='Moderate') # Easy, Moderate, Difficult, Pro Only
    oem_part_number = models.CharField(max_length=64, blank=True, default='')
    estimated_cost_usd = models.FloatField(null=True, blank=True)
    
    # Sourced mechanical provenance
    confidence_status = models.CharField(max_length=32, default='exact') # exact, measured, derived, estimated, unknown
    accuracy_level = models.CharField(max_length=32, choices=Device.ASSET_STATUS_CHOICES, default='VERIFIED_EXACT')
    dimensions_mm = models.JSONField(default=dict) # width, height, thickness, mass_grams
    material_spec = models.JSONField(default=dict)
    
    # 3D anchors for guide step highlighting
    anchor_3d = models.JSONField(default=dict) # seated x,y,z and exploded x,y,z

    # Failure Modes & Diagnostic Metadata
    common_failure_symptoms = models.JSONField(default=list)
    diagnostic_test_ids = models.JSONField(default=list)
    safety_warnings = models.JSONField(default=list)
    source_title = models.CharField(max_length=256, blank=True, default='')
    citation = models.TextField(blank=True, default='')
    estimate_method = models.TextField(blank=True, default='')
    uncertainty_range = models.CharField(max_length=64, blank=True, default='')
    last_verified_date = models.CharField(max_length=32, default='2026-11-06')

    class Meta:
        ordering = ['subsystem', 'name']
        unique_together = ('device', 'component_key')

    def __str__(self):
        return f"{self.device.model_name} -> {self.name} ({self.subsystem})"


class DeviceProblem(models.Model):
    SEVERITY_CHOICES = [
        ('low', 'Low / Cosmetic'),
        ('medium', 'Medium / Degraded Performance'),
        ('high', 'High / Non-Functional Subsystem'),
        ('critical', 'Critical / Device Inoperable or Safety Hazard'),
    ]

    device = models.ForeignKey(Device, related_name='problems', on_delete=models.CASCADE)
    title = models.CharField(max_length=256)
    symptom_category = models.CharField(max_length=64) # battery_power, display_touch, thermal, charging, camera
    severity = models.CharField(max_length=32, choices=SEVERITY_CHOICES, default='medium')
    description = models.TextField()
    
    potential_causes = models.JSONField(default=list) # array of strings
    affected_components = models.JSONField(default=list) # array of component_keys
    safety_warning = models.TextField(blank=True, default='')

    def __str__(self):
        return f"{self.device.model_name}: {self.title}"


class Diagnosis(models.Model):
    problem = models.ForeignKey(DeviceProblem, related_name='diagnoses', on_delete=models.CASCADE)
    diagnostic_tests = models.JSONField(default=list) # ordered checklist of troubleshooting steps
    confirmed_failure_mode = models.TextField()
    recommended_action = models.TextField()
    pro_repair_advisory = models.TextField(blank=True, default='')

    def __str__(self):
        return f"Diagnosis for: {self.problem.title}"


class RepairTool(models.Model):
    id = models.CharField(max_length=64, primary_key=True)
    name = models.CharField(max_length=128)
    category = models.CharField(max_length=64) # driver, prying, heating, esd, adhesive
    description = models.TextField(blank=True, default='')
    image_url = models.CharField(max_length=256, blank=True, default='')

    def __str__(self):
        return self.name


class RepairPart(models.Model):
    id = models.CharField(max_length=128, primary_key=True)
    name = models.CharField(max_length=128)
    device = models.ForeignKey(Device, related_name='parts', on_delete=models.CASCADE)
    component_key = models.CharField(max_length=64)
    oem_number = models.CharField(max_length=64, blank=True, default='')
    estimated_cost_usd = models.FloatField(default=0.0)
    is_oem = models.BooleanField(default=True)
    description = models.TextField(blank=True, default='')

    def __str__(self):
        return f"{self.name} (${self.estimated_cost_usd})"


class SafetyInstruction(models.Model):
    SEVERITY_CHOICES = [
        ('caution', 'Caution (Equipment Damage Risk)'),
        ('warning', 'Warning (Personal Injury Risk)'),
        ('danger', 'Danger (High Risk / Fire / Mains Shock)'),
    ]

    id = models.CharField(max_length=64, primary_key=True)
    hazard_type = models.CharField(max_length=64) # lithium_battery, high_voltage, laser, glass, esd
    severity = models.CharField(max_length=32, choices=SEVERITY_CHOICES, default='warning')
    title = models.CharField(max_length=256)
    content = models.TextField()
    required_ppe = models.JSONField(default=list) # Safety glasses, ESD wristband, heat-resistant gloves

    def __str__(self):
        return f"[{self.severity.upper()}] {self.title}"


class RepairGuide(models.Model):
    DIFFICULTY_CHOICES = [
        ('Beginner', 'Beginner (Simple tool use)'),
        ('Moderate', 'Moderate (Adhesive debonding, delicate flex cables)'),
        ('Difficult', 'Difficult (Micro-screws, heat application, fragile layers)'),
        ('Master Technician', 'Master Technician (Micro-soldering, board rework)'),
    ]

    id = models.CharField(max_length=128, primary_key=True) # e.g. iphone-16-pro-battery-replacement
    device = models.ForeignKey(Device, related_name='repair_guides', on_delete=models.CASCADE)
    title = models.CharField(max_length=256)
    summary = models.TextField()
    difficulty = models.CharField(max_length=32, choices=DIFFICULTY_CHOICES, default='Moderate')
    estimated_time_minutes = models.IntegerField(default=45)
    
    target_component_key = models.CharField(max_length=64, blank=True, default='')
    
    tools_required = models.ManyToManyField(RepairTool, blank=True)
    parts_required = models.ManyToManyField(RepairPart, blank=True)
    safety_instructions = models.ManyToManyField(SafetyInstruction, blank=True)
    
    author = models.CharField(max_length=128, default='FixMate Engineering Laboratory')
    last_verified_date = models.CharField(max_length=32, default='2026-11-04')
    published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['difficulty', 'title']

    def __str__(self):
        return f"{self.device.model_name}: {self.title}"


class RepairStep(models.Model):
    guide = models.ForeignKey(RepairGuide, related_name='steps', on_delete=models.CASCADE)
    step_number = models.IntegerField()
    title = models.CharField(max_length=256)
    instructions = models.TextField()
    
    # 3D Synchronization Fields (Section 18 Requirement)
    target_component_key = models.CharField(max_length=64, blank=True, default='')
    teardown_progress_sync = models.FloatField(default=0.0) # 0.0 to 1.0 progress in 3D viewer
    camera_focus_anchor = models.JSONField(default=dict) # x, y, z camera pose
    
    tool_hint = models.CharField(max_length=128, blank=True, default='')
    warning_text = models.TextField(blank=True, default='')
    image_url = models.CharField(max_length=512, blank=True, default='')

    class Meta:
        ordering = ['guide', 'step_number']
        unique_together = ('guide', 'step_number')

    def __str__(self):
        return f"{self.guide.title} - Step {self.step_number}: {self.title}"


class UserRepair(models.Model):
    user_id = models.CharField(max_length=64, default='guest-tech-01')
    device = models.ForeignKey(Device, on_delete=models.CASCADE)
    guide = models.ForeignKey(RepairGuide, null=True, blank=True, on_delete=models.SET_NULL)
    status = models.CharField(max_length=32, default='in_progress') # in_progress, completed, paused
    current_step = models.IntegerField(default=1)
    notes = models.TextField(blank=True, default='')
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-started_at']

    def __str__(self):
        return f"Repair {self.id}: {self.device.model_name} ({self.status})"


class Bookmark(models.Model):
    user_id = models.CharField(max_length=64, default='guest-tech-01')
    device = models.ForeignKey(Device, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user_id', 'device')


class AdminAuditLog(models.Model):
    action = models.CharField(max_length=64)
    entity_type = models.CharField(max_length=64)
    entity_id = models.CharField(max_length=128)
    details = models.JSONField(default=dict)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']


class AssetSource(models.Model):
    SOURCE_TIERS = [
        ('tier1_authoritative', 'Tier 1 — Official Manufacturer / Regulatory (FCC)'),
        ('tier2_verified', 'Tier 2 — Verified Open Lab / Authorized Partner'),
        ('tier3_community', 'Tier 3 — Verified Community / User Submission'),
    ]

    id = models.CharField(max_length=64, primary_key=True)
    name = models.CharField(max_length=128)
    organization = models.CharField(max_length=128, blank=True, default='')
    source_type = models.CharField(max_length=64, default='manufacturer')
    website_url = models.URLField(blank=True, default='')
    reliability_tier = models.CharField(max_length=32, choices=SOURCE_TIERS, default='tier1_authoritative')
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} [{self.reliability_tier}]"


class AssetLicense(models.Model):
    id = models.CharField(max_length=64, primary_key=True)
    name = models.CharField(max_length=128)
    spdx_identifier = models.CharField(max_length=64, blank=True, default='')
    redistribution_permitted = models.BooleanField(default=True)
    commercial_use_permitted = models.BooleanField(default=False)
    attribution_required = models.BooleanField(default=True)
    full_text_url = models.URLField(blank=True, default='')

    def __str__(self):
        return self.name


class AssetVerification(models.Model):
    asset_id = models.CharField(max_length=128, db_index=True)
    device_id = models.CharField(max_length=128)
    verified_by = models.CharField(max_length=128, default='Lead 3D Metrology Engineer')
    verification_date = models.DateTimeField(auto_now_add=True)
    accuracy_classification = models.CharField(
        max_length=32,
        choices=Device.ASSET_STATUS_CHOICES,
        default='VERIFIED_EXACT'
    )
    geometric_fidelity_score = models.FloatField(default=9.8) # 0 to 10
    verification_notes = models.TextField(blank=True, default='')
    approved = models.BooleanField(default=True)

    class Meta:
        ordering = ['-verification_date']

    def __str__(self):
        return f"Audit {self.asset_id}: {self.accuracy_classification} (Score {self.geometric_fidelity_score}/10)"


class ComponentRelationship(models.Model):
    RELATIONSHIP_TYPES = [
        ('mounts_to', 'Physically Mounts To Frame / Chassis'),
        ('plugs_into', 'Board-to-Board Ribbon Mates To Connector'),
        ('covers', 'Shields / Covers Internal Subsystem'),
        ('fastened_by', 'Secured In Place By Fastener Set'),
        ('thermal_interface', 'Conducts Heat via Thermal Gel / Vapor Chamber'),
    ]

    device = models.ForeignKey(Device, related_name='component_relationships', on_delete=models.CASCADE)
    parent_component_key = models.CharField(max_length=64, db_index=True)
    child_component_key = models.CharField(max_length=64, db_index=True)
    relationship_type = models.CharField(max_length=32, choices=RELATIONSHIP_TYPES, default='mounts_to')
    disassembly_order = models.IntegerField(default=1)

    class Meta:
        ordering = ['device', 'disassembly_order']

    def __str__(self):
        return f"{self.device.model_name}: {self.child_component_key} {self.relationship_type} {self.parent_component_key}"


class RepairProgress(models.Model):
    user_repair = models.ForeignKey(UserRepair, related_name='step_progress', on_delete=models.CASCADE)
    step_number = models.IntegerField()
    step_title = models.CharField(max_length=256, blank=True, default='')
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    technician_notes = models.TextField(blank=True, default='')

    class Meta:
        ordering = ['user_repair', 'step_number']
        unique_together = ('user_repair', 'step_number')

    def __str__(self):
        return f"Repair {self.user_repair.id} - Step {self.step_number}: {'DONE' if self.completed else 'PENDING'}"


class CommunityReview(models.Model):
    device = models.ForeignKey(Device, related_name='reviews', on_delete=models.CASCADE)
    user_id = models.CharField(max_length=64, default='tech-enthusiast')
    user_name = models.CharField(max_length=128, default='Verified Hardware Tech')
    rating = models.IntegerField(default=5) # 1 to 5
    repair_difficulty_rating = models.CharField(max_length=32, default='Moderate')
    title = models.CharField(max_length=256)
    comment = models.TextField()
    verified_repair = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.device.model_name} review by {self.user_name} ({self.rating}/5)"


class RepairCommunityPost(models.Model):
    device = models.ForeignKey(Device, related_name='community_posts', on_delete=models.CASCADE)
    guide = models.ForeignKey(RepairGuide, null=True, blank=True, on_delete=models.SET_NULL, related_name='posts')
    author_name = models.CharField(max_length=128)
    author_role = models.CharField(max_length=64, default='Master Technician')
    title = models.CharField(max_length=256)
    content = models.TextField()
    fault_symptom = models.CharField(max_length=128, blank=True, default='', db_index=True)
    board_revision = models.CharField(max_length=64, blank=True, default='')
    failing_ic = models.CharField(max_length=64, blank=True, default='', db_index=True)
    verified_fix_rate = models.FloatField(default=0.0)
    recommended_fix = models.TextField(blank=True, default='')
    upvotes = models.IntegerField(default=0)
    resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Post: {self.title} ({self.device.model_name})"


# ==============================================================================
# EVIDENCE-BASED HARDWARE FAILURE DETECTION & TECHNICIAN WORKBENCH MODELS
# ==============================================================================

class DiagnosticTest(models.Model):
    id = models.CharField(max_length=64, primary_key=True) # e.g. 'batt-swelling-inspect', 'usbc-vbus-amp-draw'
    subsystem = models.CharField(max_length=32, choices=DeviceComponent.SUBSYSTEM_CHOICES, default='battery')
    name = models.CharField(max_length=128)
    applicable_categories = models.JSONField(default=list) # ['smartphones', 'tablets']
    tools_required = models.JSONField(default=list) # ['USB-C Power Multimeter', 'Anti-static Spudger']
    procedure = models.TextField()
    expected_result = models.TextField()
    failure_indication = models.TextField()
    safety_requirements = models.TextField(blank=True, default='')
    is_technician_only = models.BooleanField(default=False)
    verification_source = models.CharField(max_length=256, default='FixMate Engineering Diagnostic Protocols')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['subsystem', 'name']

    def __str__(self):
        return f"[{self.subsystem.upper()}] {self.name} {'(PRO)' if self.is_technician_only else '(USER)'}"


class DiagnosisCase(models.Model):
    STATUS_CHOICES = [
        ('CONFIRMED_FAILED', 'Confirmed Failed (Verified by Test)'),
        ('SUSPECTED', 'Suspected (Symptom Indicated)'),
        ('HEALTHY_PASSED', 'Healthy / Passed (Test Passed)'),
        ('NOT_TESTED', 'Not Tested'),
        ('INCONCLUSIVE', 'Inconclusive Evidence'),
    ]

    id = models.CharField(max_length=64, primary_key=True) # e.g. 'diag-20261106-001'
    device = models.ForeignKey(Device, related_name='diagnostic_sessions', on_delete=models.CASCADE)
    device_variant = models.CharField(max_length=64, blank=True, default='')
    user_id = models.CharField(max_length=64, default='tech-lead-01')
    reported_symptom = models.TextField()
    overall_status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='NOT_TESTED')
    candidate_components = models.JSONField(default=list) # [{component_key, status, rationale, recommended_tests}]
    safety_advisories = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Case {self.id}: {self.device.model_name} [{self.overall_status}]"


class DiagnosticEvidence(models.Model):
    session = models.ForeignKey(DiagnosisCase, related_name='evidence_records', on_delete=models.CASCADE)
    component_key = models.CharField(max_length=64, db_index=True)
    test = models.ForeignKey(DiagnosticTest, null=True, blank=True, on_delete=models.SET_NULL, related_name='evidence_entries')
    status = models.CharField(max_length=32, choices=DiagnosisCase.STATUS_CHOICES, default='NOT_TESTED')
    observation = models.TextField()
    measurement_value = models.CharField(max_length=64, blank=True, default='') # e.g. '0.02A @ 5.0V', '3.12V', '0 Ohms'
    measurement_unit = models.CharField(max_length=32, blank=True, default='')
    photo_url = models.CharField(max_length=512, blank=True, default='')
    recorded_by = models.CharField(max_length=64, default='technician')
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"{self.session.id} -> {self.component_key} [{self.status}]"


class BoardLayout(models.Model):
    """2D PCB boardview layout, netlist rails, golden diode-mode baselines & power sequence."""
    device = models.ForeignKey(Device, related_name='board_layouts', on_delete=models.CASCADE)
    board_code = models.CharField(max_length=64)
    revision = models.CharField(max_length=32, default='REV-1.0')
    width_mm = models.FloatField(default=72.0)
    height_mm = models.FloatField(default=44.0)
    layer_count = models.IntegerField(default=10)
    rails_data = models.JSONField(default=list)
    components_data = models.JSONField(default=list)
    pads_data = models.JSONField(default=list)
    power_sequence = models.JSONField(default=list)
    verified_source = models.CharField(max_length=256, default='FixMate PCB Netlist & Diode Golden Table')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['device', 'board_code']

    def __str__(self):
        return f"{self.device.model_name} Board ({self.board_code} {self.revision})"


class RepairCase(models.Model):
    STATUS_CHOICES = [
        ('TRIAGE', 'Triage & Diagnostic Intake'),
        ('IN_REPAIR', 'In Progress / Component Disassembly'),
        ('TESTING', 'Bench Testing & Verification'),
        ('COMPLETED', 'Repaired & Verified (Ready for Delivery)'),
        ('CANCELLED', 'Cancelled / Beyond Economical Repair'),
    ]
    SERVICE_CHANNELS = [
        ('DIY', 'DIY Self-Service'),
        ('SHOP_BENCH', 'Repair Shop Bench'),
        ('DOORSTEP', 'Doorstep Technician Dispatch'),
    ]

    case_number = models.CharField(max_length=64, primary_key=True) # e.g. 'RC-2026-0042'
    device = models.ForeignKey(Device, related_name='repair_cases', on_delete=models.CASCADE)
    variant_code = models.CharField(max_length=64, blank=True, default='')
    customer_name = models.CharField(max_length=128, blank=True, default='')
    technician_name = models.CharField(max_length=128, default='Lead Diagnostic Technician')
    customer_issue = models.TextField()
    diagnostic_session = models.ForeignKey(DiagnosisCase, null=True, blank=True, on_delete=models.SET_NULL, related_name='repair_case')
    target_component_key = models.CharField(max_length=64, blank=True, default='')
    status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='TRIAGE')
    service_channel = models.CharField(max_length=24, choices=SERVICE_CHANNELS, default='SHOP_BENCH')
    estimated_cost_usd = models.FloatField(default=0.0)
    replaced_parts = models.JSONField(default=list) # [{component_key, oem_number, serial, cost_usd}]
    intake_signature_data = models.TextField(blank=True, default='')
    release_signature_data = models.TextField(blank=True, default='')
    final_qa_passed = models.BooleanField(default=False)
    technician_notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.case_number}: {self.device.model_name} [{self.status}]"



class PlatformEvent(models.Model):
    """Lightweight product analytics used by the admin console."""

    EVENT_CHOICES = [
        ('search', 'Device Search'),
        ('guide_view', 'Repair Guide View'),
        ('ai_chat', 'AI Chat Request'),
    ]

    kind = models.CharField(max_length=32, choices=EVENT_CHOICES, db_index=True)
    key = models.CharField(max_length=128, blank=True, default='', db_index=True)
    label = models.CharField(max_length=256, blank=True, default='')
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.kind}: {self.label or self.key}"


class StaffTwoFactor(models.Model):
    """Encrypted TOTP enrollment and one-time recovery codes for staff accounts."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='two_factor',
    )
    secret_encrypted = models.CharField(max_length=256)
    enabled = models.BooleanField(default=False)
    confirmed_at = models.DateTimeField(null=True, blank=True)
    last_used_counter = models.BigIntegerField(null=True, blank=True)
    recovery_codes = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"2FA for {self.user.get_username()} ({'enabled' if self.enabled else 'pending'})"


class StaffLoginThrottle(models.Model):
    """Failure window and lockout state for one staff-login key (user or IP)."""

    key = models.CharField(max_length=300, unique=True)
    failures = models.PositiveIntegerField(default=0)
    window_started_at = models.DateTimeField(default=timezone.now)
    locked_until = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f"{self.key} ({self.failures} failures)"

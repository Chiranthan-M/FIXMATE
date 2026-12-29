from django.contrib import admin
from .models import (
    DeviceProfileModel, EvidenceRecordModel, DeviceCategory, Manufacturer,
    Device, DeviceVariant, DeviceAlias, DeviceImage, DeviceAsset,
    DeviceComponent, DeviceProblem, Diagnosis, RepairTool, RepairPart,
    SafetyInstruction, RepairGuide, RepairStep, UserRepair, Bookmark,
    AdminAuditLog, DiagnosticTest, DiagnosisCase, DiagnosticEvidence, RepairCase,
    AssetSource, AssetLicense, AssetVerification, ComponentRelationship,
    RepairProgress, CommunityReview, RepairCommunityPost
)

@admin.register(Device)
class DeviceAdmin(admin.ModelAdmin):
    list_display = ('model_name', 'model_number', 'manufacturer', 'category', 'release_year', 'repairability_score', 'asset_status_3d')
    list_filter = ('category', 'manufacturer', 'release_year', 'asset_status_3d', 'verification_status')
    search_fields = ('model_name', 'model_number', 'series', 'id')

@admin.register(DeviceCategory)
class DeviceCategoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'icon', 'order')

@admin.register(Manufacturer)
class ManufacturerAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'country')
    search_fields = ('name',)

@admin.register(DeviceProfileModel)
class DeviceProfileAdmin(admin.ModelAdmin):
    list_display = ('name', 'sku', 'brand', 'version', 'has_physical_sim', 'updated_at')
    search_fields = ('name', 'sku', 'brand')

@admin.register(DeviceComponent)
class DeviceComponentAdmin(admin.ModelAdmin):
    list_display = ('name', 'device', 'subsystem', 'is_serviceable', 'oem_part_number')
    list_filter = ('subsystem', 'is_serviceable', 'replacement_difficulty')
    search_fields = ('name', 'device__model_name', 'oem_part_number', 'component_key')

@admin.register(RepairGuide)
class RepairGuideAdmin(admin.ModelAdmin):
    list_display = ('title', 'device', 'target_component_key', 'difficulty', 'estimated_time_minutes', 'published')
    list_filter = ('difficulty', 'published')
    search_fields = ('title', 'device__model_name')

@admin.register(RepairStep)
class RepairStepAdmin(admin.ModelAdmin):
    list_display = ('step_number', 'title', 'guide', 'target_component_key')
    search_fields = ('title', 'guide__title')

@admin.register(DeviceImage)
class DeviceImageAdmin(admin.ModelAdmin):
    list_display = ('device', 'image_type', 'is_verified', 'source', 'uploaded_at')
    list_filter = ('image_type', 'is_verified')
    search_fields = ('device__model_name', 'caption')

@admin.register(AdminAuditLog)
class AdminAuditLogAdmin(admin.ModelAdmin):
    list_display = ('action', 'entity_type', 'entity_id', 'timestamp')
    list_filter = ('action', 'entity_type')
    search_fields = ('details', 'entity_id')

@admin.register(DiagnosticTest)
class DiagnosticTestAdmin(admin.ModelAdmin):
    list_display = ('name', 'subsystem', 'is_technician_only', 'created_at')
    list_filter = ('subsystem', 'is_technician_only')
    search_fields = ('name', 'procedure')

@admin.register(DiagnosisCase)
class DiagnosisCaseAdmin(admin.ModelAdmin):
    list_display = ('device', 'reported_symptom', 'overall_status', 'created_at')
    list_filter = ('overall_status',)
    search_fields = ('reported_symptom', 'device__model_name')

# Register remaining ancillary models
admin.site.register(EvidenceRecordModel)
admin.site.register(DeviceVariant)
admin.site.register(DeviceAlias)
admin.site.register(DeviceAsset)
admin.site.register(DeviceProblem)
admin.site.register(Diagnosis)
admin.site.register(RepairTool)
admin.site.register(RepairPart)
admin.site.register(SafetyInstruction)
admin.site.register(UserRepair)
admin.site.register(Bookmark)
admin.site.register(DiagnosticEvidence)
admin.site.register(RepairCase)
admin.site.register(AssetSource)
admin.site.register(AssetLicense)
admin.site.register(AssetVerification)
admin.site.register(ComponentRelationship)
admin.site.register(RepairProgress)
admin.site.register(CommunityReview)
admin.site.register(RepairCommunityPost)

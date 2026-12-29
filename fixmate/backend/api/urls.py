from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DeviceProfileViewSet, DeviceCategoryViewSet, ManufacturerViewSet,
    DeviceViewSet, RepairGuideViewSet, UserRepairViewSet, BookmarkViewSet,
    DiagnosticTestViewSet, DiagnosisCaseViewSet, RepairCaseViewSet,
    DeviceComponentViewSet, AssetSourceViewSet, AssetLicenseViewSet,
    AssetVerificationViewSet, ComponentRelationshipViewSet, RepairProgressViewSet,
    CommunityReviewViewSet, RepairCommunityPostViewSet,
    universal_search, api_health, ai_device_diagnosis, ai_chat_stream, ai_visual_hardware_inspection,
    admin_bulk_import_devices, ai_device_assistant, user_record_repair_progress,
    BoardLayoutViewSet, device_boardview,
    admin_create_device, admin_update_device, admin_create_asset,
    admin_create_component, admin_create_repair_guide,
    admin_photo_review_queue, admin_review_device_photo, admin_photo_audit_log,
    staff_session, staff_login, staff_logout,
    auth_register, auth_google, admin_users
)
from .admin_console import (
    admin_overview, admin_resources, admin_resource_create,
    admin_toggle_guide_publish, admin_delete_device, admin_user_status, admin_update_role,
)
from .database_backup import admin_database_backup, admin_database_restore

router = DefaultRouter()
router.register(r'profiles', DeviceProfileViewSet, basename='device-profile')
router.register(r'categories', DeviceCategoryViewSet, basename='category')
router.register(r'manufacturers', ManufacturerViewSet, basename='manufacturer')
router.register(r'devices', DeviceViewSet, basename='device')
router.register(r'components', DeviceComponentViewSet, basename='component')
router.register(r'repair-guides', RepairGuideViewSet, basename='repair-guide')
router.register(r'user-repairs', UserRepairViewSet, basename='user-repair')
router.register(r'bookmarks', BookmarkViewSet, basename='bookmark')
router.register(r'diagnostic-tests', DiagnosticTestViewSet, basename='diagnostic-test')
router.register(r'diagnoses', DiagnosisCaseViewSet, basename='diagnosis-case')
router.register(r'repair-cases', RepairCaseViewSet, basename='repair-case')
router.register(r'asset-sources', AssetSourceViewSet, basename='asset-source')
router.register(r'asset-licenses', AssetLicenseViewSet, basename='asset-license')
router.register(r'asset-verifications', AssetVerificationViewSet, basename='asset-verification')
router.register(r'component-relationships', ComponentRelationshipViewSet, basename='component-relationship')
router.register(r'progress', RepairProgressViewSet, basename='repair-progress')
router.register(r'reviews', CommunityReviewViewSet, basename='community-review')
router.register(r'community-posts', RepairCommunityPostViewSet, basename='community-post')
router.register(r'boardviews', BoardLayoutViewSet, basename='boardview')

urlpatterns = [
    # Global Search & AI Diagnosis
    path('health/', api_health, name='api-health'),
    path('search/', universal_search, name='universal-search'),
    path('diagnosis', ai_device_diagnosis, name='ai-diagnosis-noslash'),
    path('diagnosis/', ai_device_diagnosis, name='ai-diagnosis'),
    path('ai/diagnose/', ai_device_diagnosis, name='ai-device-diagnosis'),
    path('ai/chat/stream/', ai_chat_stream, name='ai-chat-stream'),
    path('ai/visual-inspect/', ai_visual_hardware_inspection, name='ai-visual-inspect'),
    path('ai/device-assistant/', ai_device_assistant, name='ai-device-assistant'),
    path('repair-progress/', user_record_repair_progress, name='repair-progress-record'),
    path('boardview/<str:device_id>/', device_boardview, name='device-boardview'),
    
    # Admin Management Endpoints (Section 14 & 20 Requirement)
    path('auth/session/', staff_session, name='staff-session'),
    path('auth/login/', staff_login, name='staff-login'),
    path('auth/register/', auth_register, name='auth-register'),
    path('auth/google/', auth_google, name='auth-google'),
    path('auth/logout/', staff_logout, name='staff-logout'),
    path('auth/users/', admin_users, name='admin-users'),
    path('auth/users/<int:user_id>/role/', admin_update_role, name='admin-user-role'),
    path('auth/users/<int:user_id>/status/', admin_user_status, name='admin-user-status'),
    path('admin/overview/', admin_overview, name='admin-overview'),
    path('admin/resources/', admin_resources, name='admin-resources'),
    path('admin/resources/create/', admin_resource_create, name='admin-resource-create'),
    path('admin/database/backup/', admin_database_backup, name='admin-database-backup'),
    path('admin/database/restore/', admin_database_restore, name='admin-database-restore'),
    path('admin/repair-guides/<str:guide_id>/publish/', admin_toggle_guide_publish, name='admin-guide-publish'),
    path('admin/devices/<str:device_id>/delete/', admin_delete_device, name='admin-device-delete'),
    path('admin/import/', admin_bulk_import_devices, name='admin-bulk-import'),
    path('admin/devices/', admin_create_device, name='admin-create-device'),
    path('admin/devices/<str:id>/', admin_update_device, name='admin-update-device'),
    path('admin/assets/', admin_create_asset, name='admin-create-asset'),
    path('admin/components/', admin_create_component, name='admin-create-component'),
    path('admin/repair-guides/', admin_create_repair_guide, name='admin-create-repair-guide'),
    path('admin/photo-review/', admin_photo_review_queue, name='admin-photo-review-queue'),
    path('admin/photo-review/<int:pk>/', admin_review_device_photo, name='admin-review-device-photo'),
    path('admin/audit/photo-review/', admin_photo_audit_log, name='admin-photo-audit-log'),
    
    # Router endpoints
    path('', include(router.urls)),
]

# FixMate Administrator & Operator Guide

The FixMate Admin Control Center provides tooling for bulk hardware ingestion, image source audits, 3D model status management, and content updates.

---

## 1. Accessing the Admin Center

In the FixMate application, click the purple **Database** icon in the top header, or navigate to `/admin/` in the Django backend (`http://localhost:8000/admin/`).

---

## 2. In-App Admin Control Center Tabs

The in-app Admin Control Center (`AdminControlCenter.tsx`) provides 6 administrative modules:

1. **Device Registry**:
   - Live searchable table of all registered hardware.
   - "Register New Device" modal capturing: Brand, Category, Model Name, Series, SKU/Model Number, Release Year, Dimensions (mm), Weight (g), Repairability Score, Verification Status, and Teardown Notes.
   - Quick launch buttons to 3D Studio, Device Hub, and API JSON inspectors.

2. **3D Assets & CAD**:
   - Manage external GLB/GLTF assets and procedural 3D bindings.
   - "Register 3D Model Asset" modal with GLB URL input, format selector (GLB, Draco GLB, Procedural, OBJ), and Accuracy Classification (`VERIFIED_EXACT`, `VERIFIED_APPROXIMATION`, etc.).
   - Live interactive 3D WebGL preview window with rotation and zoom controls before publishing.

3. **Hardware Parts**:
   - Serviceable component bill of materials (BOM) management.
   - Component key, subsystem, serviceability, replacement difficulty, and estimated OEM cost.

4. **Bulk JSON Ingestion**:
   - Batch ingestion interface with syntax-highlighted editor.
   - Instant validation and atomic ingestion into Django ORM.

5. **Diagnostic Protocols**:
   - Manage symptomatic failure modes, potential causes, affected components, and recommended repair guides.

6. **Compliance & Legal Provenance**:
   - Verification logs tracking photo sources, license types, attribution records, and audit timestamps.

---

## 3. Database Management Commands

FixMate includes built-in Django management commands:

```powershell
# Re-seed multi-category catalogue (42 verified devices)
python backend/manage.py seed_catalog

# Run migrations
python backend/manage.py migrate

# Create superuser for Django admin panel
python backend/manage.py createsuperuser

# Inspect database shell
python backend/manage.py shell
```

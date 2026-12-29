# FixMate REST API Reference

The FixMate backend provides documented RESTful endpoints for device discovery, hardware manifests, step-by-step repair guides, and AI diagnostics.

All API routes are served under `/api/`.

---

## 1. Global Device Discovery

### `GET /api/devices/`
Retrieves a paginated list of devices in the catalog.

**Query Parameters:**
- `category` (string, optional): Filter by category slug (e.g. `smartphones`, `laptops`).
- `manufacturer` (string, optional): Filter by manufacturer slug (e.g. `apple`, `samsung`).
- `has_3d` (boolean, optional): Set `true` to filter only devices with verified 3D models.
- `search` (string, optional): Multi-field text search.

**Response:**
```json
{
  "count": 15,
  "results": [
    {
      "id": "apple-iphone-16-pro",
      "model_name": "iPhone 16 Pro",
      "series": "Pro",
      "model_number": "A3297",
      "release_year": 2024,
      "manufacturer_name": "Apple",
      "category_name": "Smartphones",
      "repairability_score": 7.0,
      "verification_status": "DEVICE_VERIFIED",
      "asset_status_3d": "VERIFIED_EXACT",
      "has_internal_teardown_3d": true,
      "hero_image": "https://..."
    }
  ]
}
```

---

### `GET /api/devices/:id/`
Retrieves full hardware specifications, components, images, problems, and published repair guides for a specific device.

---

### `GET /api/search/?q=:query`
High-performance multi-index search across model names, brand, series, model numbers, aliases, and component manifests.

**Example Request:**
`GET /api/search/?q=m31s`

**Example Response:**
```json
{
  "query": "m31s",
  "count": 1,
  "results": [
    {
      "id": "samsung-galaxy-m31s",
      "model_name": "Galaxy M31s",
      "model_number": "SM-M317F",
      "manufacturer_name": "Samsung",
      "repairability_score": 8.0
    }
  ]
}
```

---

## 2. Repair Knowledge APIs

### `GET /api/repair-guides/:id/`
Retrieves the complete repair guide, required tools, replacement parts, safety warnings, and ordered steps with 3D synchronization anchors.

**Sample Step Payload:**
```json
{
  "step_number": 3,
  "title": "MANDATORY SAFETY: Disconnect Battery Connector Cowling",
  "instructions": "Locate the metal battery connector cowling bracket...",
  "target_component_key": "battery-connector",
  "teardown_progress_sync": 0.30,
  "tool_hint": "Tri-point Y000 & Spudger",
  "warning_text": "Always disconnect the battery BEFORE disconnecting any other components."
}
```

---

## 3. AI Device-Aware Diagnostics

### `POST /api/ai/diagnose/`
Queries the device-aware diagnostic reasoning engine.

**Request Body:**
```json
{
  "device_id": "samsung-galaxy-m31s",
  "query": "battery is draining fast and phone is hot near top",
  "component_key": "m31s-battery"
}
```

**Response Body:**
```json
{
  "device_id": "samsung-galaxy-m31s",
  "device_name": "Samsung Galaxy M31s",
  "query_analyzed": "battery is draining fast and phone is hot near top",
  "confirmed_facts": [
    "Device: Samsung Galaxy M31s (Model: SM-M317F, Released 2020)",
    "Battery Architecture: 6,000 mAh (23.1 Wh) Mega Li-ion Battery",
    "Processor & Platform: Samsung Exynos 9611"
  ],
  "probable_causes": [
    "High internal impedance in aged 6,000 mAh battery cell causing thermal dissipation under load.",
    "Exynos 9611 CPU governor lock or corrupt background loop.",
    "Short circuit in USB-C charging sub-board caused by moisture intrusion."
  ],
  "diagnostic_checklist": [
    "Inspect device exterior for hairline cracks, frame warping, or battery bulge.",
    "Connect to verified DC power source with inline USB multimeter to measure amperage draw.",
    "Run onboard diagnostic cycle in Settings."
  ],
  "safety_precautions": [
    {
      "title": "Lithium-Ion Battery Puncture & Thermal Runaway Hazard",
      "content": "Discharge device below 25% state-of-charge before initiating disassembly.",
      "ppe": ["Safety Glasses", "Nitrile Gloves", "ESD Protective Mat"]
    }
  ],
  "recommended_guide": {
    "id": "galaxy-m31s-battery-replacement",
    "title": "Samsung Galaxy M31s 6000mAh Battery Replacement",
    "difficulty": "Moderate",
    "estimated_time": "35 minutes"
  }
}
```

---

## 4. Extended Device & Component Specifications

### `GET /api/devices/:id/specifications/`
Retrieves granular categorized technical specifications for a device (Display, SoC, Memory, Dimensions, Battery, Connectivity).

**Example Response:**
```json
{
  "device_id": "apple-iphone-16-pro",
  "model_name": "iPhone 16 Pro",
  "manufacturer": "Apple",
  "category": "Smartphones",
  "release_year": 2024,
  "repairability_score": 7.0,
  "specifications": {
    "display": "6.3-inch Super Retina XDR OLED (2622 x 1206)",
    "processor": "Apple A18 Pro 3nm SoC",
    "battery": "3,582 mAh Li-ion (13.94 Wh)",
    "chassis": "Grade 5 Titanium frame with aluminum thermal substructure",
    "fasteners": "Custom pentalobe, tri-point Y000, and standoff screws"
  },
  "dimensions_mm": {
    "width": 71.5,
    "height": 149.6,
    "thickness": 8.25,
    "weight_grams": 199.0
  }
}
```

---

### `GET /api/components/` & `GET /api/components/:id/`
Filter and retrieve individual serviceable components across all catalogued hardware.

**Query Parameters:**
- `device` (string): Filter by device ID (e.g. `samsung-galaxy-s24-ultra`).
- `subsystem` (string): Filter by subsystem (`display`, `battery`, `logic`, `camera`, `chassis`, `audio`).
- `serviceable` (boolean): Filter serviceable parts.

---

## 5. Conversational AI Assistant & Community Knowledge

### `POST /api/ai/device-assistant/`
Context-aware conversational repair assistant with full device grounding, failure history, and safety protocols.

**Request Body:**
```json
{
  "device_id": "apple-iphone-16-pro",
  "message": "What screwdriver do I need to remove the battery connector shield?",
  "component_key": "battery-connector",
  "conversation_history": []
}
```

**Response Body:**
```json
{
  "device_id": "apple-iphone-16-pro",
  "reply": "For the Apple iPhone 16 Pro battery connector cowling, use an authentic OEM Tri-point Y000 precision driver with an ESD-safe spudger. Never use metal tweezers near exposed lithium battery terminal pins.",
  "recommended_component": "battery-connector",
  "safety_flag": true,
  "relevant_guide": "iphone-16-pro-battery-replacement"
}
```

---

### `POST /api/repair-progress/`
Records a technician or user's active repair progress on a specific guide for tracking and history.

**Request Body:**
```json
{
  "device_id": "apple-iphone-16-pro",
  "guide_id": "iphone-16-pro-screen-replacement",
  "current_step": 4,
  "status": "in_progress",
  "notes": "Display separated successfully at 80°C thermal soak."
}
```

---

## 6. Administration & Provenance APIs

### `POST /api/admin/devices/`
Registers a new device with verification status, dimensions, and repairability score.

### `PUT /api/admin/devices/:id/`
Updates an existing device's hardware specifications or teardown architecture notes.

### `POST /api/admin/assets/`
Registers a verified 3D GLB/GLTF model or authentic product image with explicit license, attribution, and verification status (`VERIFIED_EXACT`, `VERIFIED_APPROXIMATION`, etc.).

### `POST /api/admin/components/`
Adds or updates a component in the hardware bill of materials.

### `POST /api/admin/repair-guides/`
Publishes an engineering repair guide with synchronized 3D steps and fastener maps.

### `POST /api/admin/import/`
Accepts a batch of JSON device definitions and inserts or updates records with automatic duplicate prevention and audit logging.

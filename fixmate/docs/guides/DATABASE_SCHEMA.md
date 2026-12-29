# FixMate Database Schema & Entity Relationships

The FixMate database is built on Django ORM with full relational integrity, foreign key constraints, indexes, and audit logging. It supports both SQLite and PostgreSQL.

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    MANUFACTURER ||--o{ DEVICE : produces
    DEVICE_CATEGORY ||--o{ DEVICE : classifies
    DEVICE ||--o{ DEVICE_IMAGE : has
    DEVICE ||--o{ DEVICE_ASSET : has_3d
    DEVICE ||--o{ DEVICE_COMPONENT : contains
    DEVICE ||--o{ DEVICE_PROBLEM : exhibits
    DEVICE ||--o{ REPAIR_GUIDE : documented_by
    DEVICE ||--o{ DEVICE_VARIANT : has_variants
    DEVICE ||--o{ DEVICE_ALIAS : known_as
    
    DEVICE_PROBLEM ||--o{ DIAGNOSIS : solved_by
    REPAIR_GUIDE ||--o{ REPAIR_STEP : composed_of
    REPAIR_GUIDE }o--o{ REPAIR_TOOL : requires
    REPAIR_GUIDE }o--o{ REPAIR_PART : uses
    REPAIR_GUIDE }o--o{ SAFETY_INSTRUCTION : warns_with

    USER_REPAIR }o--|| DEVICE : targets
    USER_REPAIR }o--o| REPAIR_GUIDE : follows
    BOOKMARK }o--|| DEVICE : saves
```

---

## 2. Core Tables and Schema Definitions

### `api_device`
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `VARCHAR(128) PRIMARY KEY` | Canonical device slug (e.g. `apple-iphone-16-pro`) |
| `manufacturer_id` | `VARCHAR(64) FK` | References `api_manufacturer.id` |
| `category_id` | `VARCHAR(64) FK` | References `api_devicecategory.id` |
| `model_name` | `VARCHAR(128)` | Commercial product name |
| `series` | `VARCHAR(128)` | Product line or sub-brand |
| `model_number` | `VARCHAR(64)` | OEM regulatory model number (e.g. `A3297`, `SM-M317F`) |
| `release_year` | `INTEGER` | Year of initial commercial release |
| `repairability_score` | `FLOAT` | Repairability index score (0.0 to 10.0) |
| `verification_status` | `VARCHAR(32)` | `DEVICE_VERIFIED`, `IMAGE_VERIFIED`, `CONTENT_PENDING` |
| `asset_status_3d` | `VARCHAR(32)` | `VERIFIED_EXACT`, `VERIFIED_APPROXIMATION`, `PARTIAL_HARDWARE`, `2D_ONLY` |
| `specifications` | `JSON` | Key-value technical specifications (SoC, RAM, battery, ports) |
| `dimensions_mm` | `JSON` | Physical metrics: `{ width, height, thickness, weight_grams }` |
| `teardown_notes` | `TEXT` | Architectural engineering disassembly instructions |

### `api_deviceimage`
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `BIGINT AUTO_INCREMENT` | Primary key |
| `device_id` | `VARCHAR(128) FK` | References `api_device.id` |
| `component_key` | `VARCHAR(64)` | Optional foreign component anchor |
| `image_type` | `VARCHAR(32)` | `hero`, `front`, `rear`, `side`, `battery`, `motherboard` |
| `url` | `VARCHAR(512)` | Asset location path or CDN URL |
| `source` | `VARCHAR(256)` | Sourced origin (e.g. FCC ID, Press Media, Optical Teardown) |
| `license` | `VARCHAR(128)` | Legal licensing term (e.g. CC-BY-SA 4.0, Public Record) |
| `attribution` | `VARCHAR(256)` | Credit notice |
| `is_verified` | `BOOLEAN` | Verified true product photography flag |

### `api_devicecomponent`
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `BIGINT AUTO_INCREMENT` | Primary key |
| `device_id` | `VARCHAR(128) FK` | References `api_device.id` |
| `component_key` | `VARCHAR(64)` | Stable ID (e.g. `battery`, `front-glass`, `camera-module`) |
| `name` | `VARCHAR(128)` | Component title |
| `subsystem` | `VARCHAR(32)` | `display`, `battery`, `camera`, `motherboard`, `charging`, `speaker`, `frame` |
| `classification` | `VARCHAR(32)` | `service-part`, `inspection-layer`, `fastener` |
| `is_serviceable` | `BOOLEAN` | Independent repairability flag |
| `replacement_difficulty` | `VARCHAR(32)` | `Easy`, `Moderate`, `Difficult`, `Master Technician` |
| `confidence_status` | `VARCHAR(32)` | `exact`, `measured`, `derived`, `estimated`, `unknown` |

### `api_repairguide` and `api_repairstep`
- `RepairGuide`: Stores guide difficulty, required parts, required precision tools, and attached safety protocols.
- `RepairStep`: Contains `step_number`, `title`, `instructions`, `tool_hint`, `warning_text`, and 3D synchronization anchors (`target_component_key` and `teardown_progress_sync`).

### `api_assetsource`
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `VARCHAR(64) PRIMARY KEY` | Sourced repository or provider identifier (e.g. `sketchfab-cc-by`, `ifixit-open`) |
| `name` | `VARCHAR(128)` | Source organization or platform |
| `base_url` | `VARCHAR(512)` | Repository root URL |
| `is_trusted` | `BOOLEAN` | Verified vendor / open repository flag |
| `verification_notes` | `TEXT` | Legal licensing notes |

### `api_assetlicense`
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `VARCHAR(64) PRIMARY KEY` | License code (e.g. `CC-BY-4.0`, `CC0-1.0`, `OEM-OPEN`) |
| `name` | `VARCHAR(128)` | Full legal license name |
| `allows_commercial` | `BOOLEAN` | Commercial use authorization |
| `requires_attribution` | `BOOLEAN` | Mandatory author attribution flag |
| `license_url` | `VARCHAR(512)` | Official deed / terms of use URL |

### `api_assetverification`
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `BIGINT AUTO_INCREMENT` | Primary key |
| `device_id` | `VARCHAR(128) FK` | References `api_device.id` |
| `asset_id` | `BIGINT FK` | Optional foreign key to `api_deviceasset.id` |
| `status` | `VARCHAR(32)` | `VERIFIED_EXACT`, `VERIFIED_APPROXIMATION`, `PARTIAL_HARDWARE`, `2D_ONLY`, `ASSET_PENDING`, `UNAVAILABLE` |
| `verified_by` | `VARCHAR(128)` | Engineer or auditor handle |
| `verified_at` | `DATETIME` | Audit timestamp |
| `notes` | `TEXT` | Verification audit rationale |

### `api_componentrelationship`
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `BIGINT AUTO_INCREMENT` | Primary key |
| `parent_component_id` | `BIGINT FK` | References parent `api_devicecomponent.id` |
| `child_component_id` | `BIGINT FK` | References child `api_devicecomponent.id` |
| `relationship_type` | `VARCHAR(32)` | `fastened_to`, `connected_via_flex`, `stacked_under`, `shares_thermal_pad` |
| `disassembly_order` | `INTEGER` | Monotonic disassembly sequence |

### `api_repairprogress`
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `BIGINT AUTO_INCREMENT` | Primary key |
| `device_id` | `VARCHAR(128) FK` | Target device |
| `guide_id` | `VARCHAR(128) FK` | Active guide |
| `current_step` | `INTEGER` | Last completed step number |
| `status` | `VARCHAR(32)` | `not_started`, `in_progress`, `completed`, `blocked` |
| `updated_at` | `DATETIME` | Last activity timestamp |

### `api_communityreview` & `api_repaircommunitypost`
- `CommunityReview`: Records user repair ratings, difficulty validation, time taken, and comments for continuous crowd-sourced guide calibration.
- `RepairCommunityPost`: Community questions, troubleshooting answers, and diagnostic tips per device.

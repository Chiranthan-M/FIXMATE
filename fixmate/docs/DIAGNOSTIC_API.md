# FixMate Diagnostic & Repair Case REST API Documentation
**API Version:** 2.0  
**Base Path:** `/api`  
**Authentication:** Session / Token (Public Read, Technician/Admin Write)  

---

## 1. Endpoints Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/diagnostic-tests/` | List all verified hardware diagnostic tests in the library |
| `GET` | `/api/diagnostic-tests/{id}/` | Retrieve a specific diagnostic test protocol and procedure |
| `GET` | `/api/devices/{id}/diagnostic-tests/` | Retrieve diagnostic tests applicable to a specific device |
| `GET` | `/api/devices/{id}/components/{comp_id}/` | Retrieve component hardware manifest and dimensional confidence |
| `POST` | `/api/diagnoses/evaluate/` | Execute deterministic evidence-based failure detection engine |
| `GET` | `/api/diagnoses/{id}/` | Retrieve historical diagnosis session with recorded evidence |
| `GET` | `/api/repair-cases/` | List technician workbench work orders and repair cases |
| `POST` | `/api/repair-cases/` | Create a new technician repair case |
| `PATCH` | `/api/repair-cases/{case_number}/` | Update repair status, log replaced parts, or sign off final QA |
| `POST` | `/api/ai/diagnose/` | Context-aware AI repair diagnosis with grounded RAG hardware context |

---

## 2. API Contract Details

### 2.1 `POST /api/diagnoses/evaluate/`
**Request Payload:**
```json
{
  "device_id": "apple-iphone-16-pro",
  "device_variant": "A3297 (Global SIM)",
  "symptom": "Device powers off unexpectedly below 20% state of charge under heavy load",
  "tests_conducted": [
    {
      "test_id": "batt-capacity-cycle",
      "status": "FAIL",
      "value": "71.4% Capacity (Voltage sag to 3.12V)",
      "observation": "Gas gauge IC reports high internal impedance and capacity below 80% OEM threshold."
    },
    {
      "test_id": "usbc-vbus-amp-draw",
      "status": "PASS",
      "value": "9.1V @ 2.18A (19.8W)",
      "observation": "USB-PD fast charge contract successfully negotiated; VBUS within nominal parameters."
    }
  ],
  "photo_url": "",
  "user_id": "lead-tech-01"
}
```

**Response Payload (`HTTP 201 Created`):**
```json
{
  "id": "diag-20261106-a81d42",
  "device": "apple-iphone-16-pro",
  "device_name": "iPhone 16 Pro",
  "manufacturer_name": "Apple",
  "device_variant": "A3297 (Global SIM)",
  "user_id": "lead-tech-01",
  "reported_symptom": "Device powers off unexpectedly below 20% state of charge under heavy load",
  "overall_status": "CONFIRMED_FAILED",
  "candidate_components": [
    {
      "component_key": "battery",
      "name": "3,582 mAh Laser-Welded Stainless Steel Battery",
      "subsystem": "battery",
      "status": "CONFIRMED_FAILED",
      "priority": 100,
      "confidence_status": "exact",
      "accuracy_level": "VERIFIED_EXACT",
      "oem_part_number": "APL-616-00941",
      "estimated_cost_usd": 99.0,
      "replacement_difficulty": "Moderate",
      "rationale": "Diagnostic test 'Battery Health Capacity & Internal Impedance Analysis' confirmed hardware failure: Gas gauge IC reports high internal impedance and capacity below 80% OEM threshold.",
      "supporting_evidence": [
        "FAILED TEST: Battery Health Capacity & Internal Impedance Analysis (Value: 71.4% Capacity (Voltage sag to 3.12V)) - Gas gauge IC reports high internal impedance and capacity below 80% OEM threshold."
      ],
      "next_action": "Replace 3,582 mAh Laser-Welded Stainless Steel Battery (APL-616-00941) using verified repair guide.",
      "recommended_tests": ["batt-swelling-inspect", "batt-capacity-cycle"],
      "safety_warnings": ["Discharge below 25% before servicing; do not puncture the steel casing"]
    },
    {
      "component_key": "charging-port",
      "name": "USB-C Charging Port & Acoustic Primary Mic Assembly",
      "subsystem": "charging",
      "status": "HEALTHY_PASSED",
      "priority": 10,
      "confidence_status": "exact",
      "accuracy_level": "VERIFIED_EXACT",
      "rationale": "Diagnostic test 'USB-C VBUS Charging Amperage & Power-Delivery Handshake Test' passed OEM functional criteria.",
      "supporting_evidence": [
        "PASSED TEST: USB-C VBUS Charging Amperage & Power-Delivery Handshake Test - readings within normal parameters."
      ],
      "next_action": "No replacement required. Preserve existing component."
    }
  ],
  "evidence_records": [
    {
      "id": 14,
      "component_key": "battery",
      "test": "batt-capacity-cycle",
      "test_name": "Battery Health Capacity & Internal Impedance Analysis",
      "status": "CONFIRMED_FAILED",
      "observation": "Gas gauge IC reports high internal impedance and capacity below 80% OEM threshold.",
      "measurement_value": "71.4% Capacity (Voltage sag to 3.12V)",
      "timestamp": "2026-11-06T11:00:24Z"
    }
  ]
}
```

---

### 2.2 `POST /api/repair-cases/`
**Request Payload:**
```json
{
  "device": "apple-iphone-16-pro",
  "technician_name": "Senior Bench Technician",
  "customer_issue": "Sudden shutdown below 20% state of charge.",
  "target_component_key": "battery",
  "status": "TRIAGE"
}
```
**Response (`HTTP 201 Created`):**
Returns `case_number` (e.g. `RC-202611-A89F`), timestamps, and initial triage record.

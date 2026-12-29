# FixMate Device Data Guide

This guide explains how to add, verify, and register devices in the universal FixMate catalogue.

---

## 1. Device Registration Lifecycle

```mermaid
flowchart LR
    A["1. Data Sourcing (OEM Specs & FCC ID)"] --> B["2. Mechanical Hand-Checks (Dimensions & Stackup)"]
    B --> C["3. JSON Registration (Database Import)"]
    C --> D["4. Media & 3D Model Verification"]
    D --> E["5. Publishing & Discovery Ready"]
```

---

## 2. Adding a New Device (JSON Schema)

To add a new device to the global catalogue, format the entry as follows:

```json
{
  "manufacturer": "Samsung",
  "model": "Galaxy M31s",
  "category": "smartphones",
  "series": "Galaxy M",
  "model_number": "SM-M317F",
  "releaseYear": 2020,
  "repairabilityScore": 8.0,
  "verificationStatus": "DEVICE_VERIFIED",
  "assetStatus3D": "VERIFIED_APPROXIMATION",
  "dimensions_mm": {
    "width": 74.4,
    "height": 159.3,
    "thickness": 9.3,
    "weight_grams": 203.0
  },
  "specifications": {
    "display": "6.5-inch Super AMOLED Infinity-O (2400x1080)",
    "processor": "Samsung Exynos 9611 (10nm)",
    "battery": "6,000 mAh (23.1 Wh) with 25W Fast Charging",
    "ports": "USB-C 2.0, 3.5mm Headphone Jack"
  },
  "summary": "Polycarbonate mid-range device with massive 6000 mAh battery capacity.",
  "teardown_notes": "Heat back cover to 75°C. Disconnect side-mounted fingerprint sensor before lifting cover."
}
```

---

## 3. Mandatory Dimensional Hand-Checks

Every physical device registration requires documented outer bounds:
- **Width ($X$)**: Measured across widest non-button section in millimeters.
- **Height ($Y$)**: Measured from top to bottom edge in millimeters.
- **Thickness ($Z$)**: Measured at chassis midpoint, excluding camera bump.
- **Camera Plateau Delta**: Measured as the step difference from backplate to outer lens rim.

Never invent dimensions. If a metric is estimated from photography, tag `confidence_status: 'estimated'` with an uncertainty bound (e.g. `±0.25 mm`).

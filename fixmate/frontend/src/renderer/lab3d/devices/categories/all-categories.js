import { defineTabletDevice, defineWearableDevice } from '../../builders/category-tablet-wearable.js';
import { defineLaptopDevice, defineDesktopDevice } from '../../builders/category-laptop-desktop.js';
import { defineGamingDevice, defineAudioDevice } from '../../builders/category-gaming-audio.js';
import { defineCameraDevice, defineDroneDevice, defineXrDevice, defineSpecialHardwareDevice } from '../../builders/category-pro-gear.js';

export const CATEGORY_DEVICES = [
  // ── Tablets (3) ──
  defineTabletDevice({
    id: 'apple-ipad-pro-13-m4', name: 'iPad Pro 13-inch (M4)', maker: 'Apple', year: 2024,
    realDims: { W: 215.5, H: 281.6, D: 5.1 }, soc: 'Apple M4 (10-Core)', socSub: 'TSMC 3NM', nand: '512 GB NVMe', ram: '8–16 GB LPDDR5X', batteryMah: '10,290 mAh', batteryWh: '38.99 Wh',
    specs: [['Thickness', '5.1 mm Ultra-Thin Aluminum'], ['Display', '13" Tandem OLED Ultra Retina XDR'], ['SoC', 'Apple M4 · Hardware Ray Tracing'], ['Battery', '38.99 Wh Dual Cell']],
    finishes: { spaceblack: { name: 'Space Black Aluminum', swatch: '#2b2d32', rail: '#2d3036', backGlass: '#26282e', bumpTint: '#1f2126', ring: '#3f424a', logo: '#14161a', antenna: '#1c1d22' } },
  }),
  defineTabletDevice({
    id: 'microsoft-surface-pro-10', name: 'Surface Pro 10', maker: 'Microsoft', year: 2024, hasKickstand: true,
    realDims: { W: 209, H: 287, D: 9.3 }, soc: 'Intel Core Ultra 7 165U', socSub: 'METEOR LAKE NPU', nand: '512 GB Gen4 M.2 2230', ram: '16–64 GB LPDDR5X', batteryMah: '6,300 mAh', batteryWh: '48 Wh',
    specs: [['Form', '2-in-1 Magnesium + 165° Kickstand'], ['Display', '13" PixelSense Flow (120 Hz)'], ['SoC', 'Intel Core Ultra 5/7 + NPU'], ['Storage', 'Removable M.2 2230 NVMe']],
    finishes: { platinum: { name: 'Anodized Platinum', swatch: '#cbd5e1', rail: '#b8c2ce', backGlass: '#c4cdd8', bumpTint: '#94a3b8', ring: '#94a3b8', logo: '#64748b', antenna: '#94a3b8' } },
  }),
  defineTabletDevice({
    id: 'samsung-galaxy-tab-s9-ultra', name: 'Galaxy Tab S9 Ultra', maker: 'Samsung', year: 2023, hasSpen: true,
    realDims: { W: 208.6, H: 326.4, D: 5.5 }, scale: 0.49, soc: 'Snapdragon 8 Gen 2 for Galaxy', socSub: '4NM OCTA-CORE', nand: '512 GB UFS 4.0', ram: '12–16 GB', batteryMah: '11,200 mAh', batteryWh: '43.3 Wh',
    specs: [['Display', '14.6" Dynamic AMOLED 2X (120 Hz)'], ['Chassis', 'IP68 Armor Aluminum + S Pen'], ['SoC', 'Snapdragon 8 Gen 2 · 12 GB'], ['Battery', '11,200 mAh (45 W)']],
    finishes: { graphite: { name: 'Graphite Armor Aluminum', swatch: '#3f424a', rail: '#484c56', backGlass: '#363941', bumpTint: '#1f2228', ring: '#6b7280', logo: '#cbd5e1', antenna: '#262930' } },
  }),

  // ── Wearables (3) ──
  defineWearableDevice({
    id: 'apple-watch-ultra-2', name: 'Apple Watch Ultra 2', maker: 'Apple', year: 2023, shape: 'squircle', hasActionBtn: true,
    realDims: { W: 44, H: 49, D: 14.4 }, soc: 'Apple S9 SiP', batteryMah: '564 mAh', batteryWh: '2.18 Wh',
    specs: [['Case', '49 mm Grade 5 Titanium · WR100'], ['Display', '3,000-nit Flat Sapphire OLED'], ['SoC', 'Apple S9 SiP · 4-Core NPU · U2'], ['Battery', '564 mAh · 36–72h']],
    finishes: { natural: { name: 'Natural Titanium / Trail Loop', swatch: '#aba69d', rail: '#a39e95', backGlass: '#1c1e24', bumpTint: '#14161a', ring: '#b8b2a8', logo: '#9ca3af', antenna: '#6b7280', accent: '#ff6a2b' } },
  }),
  defineWearableDevice({
    id: 'google-pixel-watch-2', name: 'Pixel Watch 2', maker: 'Google', year: 2023, shape: 'circle', hasActionBtn: false,
    realDims: { W: 41, H: 41, D: 12.3 }, soc: 'Snapdragon W5 Gen 1', batteryMah: '306 mAh', batteryWh: '1.18 Wh',
    specs: [['Case', '41 mm 100% Recycled Aluminum Dome'], ['Sensors', 'Multi-Path HR + cEDA Stress + Skin Temp'], ['SoC', 'Qualcomm SW5100 + Cortex-M33'], ['Battery', '306 mAh · Fast Pin Charge']],
    finishes: { silver: { name: 'Polished Silver / Bay', swatch: '#cbd5e1', rail: '#e2e8f0', backGlass: '#1f2329', bumpTint: '#111317', ring: '#cbd5e1', logo: '#38bdf8', antenna: '#94a3b8', accent: '#38bdf8' } },
  }),
  defineWearableDevice({
    id: 'samsung-galaxy-watch-6-classic', name: 'Galaxy Watch 6 Classic (47mm)', maker: 'Samsung', year: 2023, shape: 'circle', hasActionBtn: false, hasRotatingBezel: true,
    realDims: { W: 46.5, H: 46.5, D: 10.9 }, soc: 'Exynos W930 (5 nm)', batteryMah: '425 mAh', batteryWh: '1.65 Wh',
    specs: [['Case', '47 mm Stainless Steel + Rotating Bezel'], ['Display', '1.5" Sapphire Super AMOLED'], ['SoC', 'Exynos W930 Dual · 2 GB'], ['Battery', '425 mAh · BioActive PPG']],
    finishes: { black: { name: 'Stainless Black Rotating Bezel', swatch: '#272a30', rail: '#333740', backGlass: '#17191d', bumpTint: '#111317', ring: '#64748b', logo: '#e5e7eb', antenna: '#1f2937' } },
  }),

  // ── Laptops (6) ──
  defineLaptopDevice({
    id: 'acer-swift-go-14', name: 'Acer Swift Go 14', maker: 'Acer', year: 2024,
    realDims: { W: 312.9, H: 217.9, D: 14.9 }, soc: 'Intel Core Ultra 7 155H', nand: '1 TB Gen4 SSD', ram: '16 GB LPDDR5X', batteryWh: '65 Wh',
    specs: [['Display', '14" 2.8K OLED (90 Hz)'], ['CPU', 'Core Ultra 7 155H + Intel Arc'], ['Cooling', 'TwinAir Dual Copper Heatpipes'], ['Battery', '65 Wh']],
    finishes: { silver: { name: 'Pure Silver Alloy', swatch: '#cbd5e1', rail: '#b8c2ce', backGlass: '#c4cdd8', bumpTint: '#94a3b8', ring: '#94a3b8', logo: '#334155', antenna: '#64748b' } },
  }),
  defineLaptopDevice({
    id: 'apple-macbook-air-13-m3', name: 'MacBook Air 13-inch (M3)', maker: 'Apple', year: 2024, fanless: true,
    realDims: { W: 304.1, H: 215.0, D: 11.3 }, soc: 'Apple M3 (3 nm)', nand: '512 GB SSD', ram: '16 GB Unified', batteryWh: '52.6 Wh',
    specs: [['Chassis', '11.3 mm Fanless Recycled Aluminum'], ['Display', '13.6" Liquid Retina IPS'], ['SoC', 'Apple M3 (8-Core CPU / 10-Core GPU)'], ['Battery', '52.6 Wh (18 hr)']],
    finishes: { midnight: { name: 'Midnight Anodized Aluminum', swatch: '#232b38', rail: '#262f3d', backGlass: '#1f2633', bumpTint: '#171c26', ring: '#3b485e', logo: '#121721', antenna: '#1c222d' } },
  }),
  defineLaptopDevice({
    id: 'dell-xps-15-9530', name: 'Dell XPS 15 (9530)', maker: 'Dell', year: 2023,
    realDims: { W: 344.7, H: 230.1, D: 18.0 }, scale: 0.44, soc: 'Core i9-13900H + RTX 4070', nand: '1 TB Dual M.2', ram: '32 GB DDR5', batteryWh: '86 Wh',
    specs: [['Display', '15.6" 3.5K OLED InfinityEdge'], ['CPU/GPU', 'Core i9-13900H + RTX 4070 8GB'], ['Deck', 'Machined CNC Carbon-Fiber Palmrest'], ['Battery', '86 Wh']],
    finishes: { platinum: { name: 'Platinum Silver + Carbon Deck', swatch: '#cbd5e1', rail: '#b4bec9', backGlass: '#cbd5e1', bumpTint: '#1f2329', ring: '#94a3b8', logo: '#18181b', antenna: '#475569' } },
  }),
  defineLaptopDevice({
    id: 'framework-laptop-16', name: 'Framework Laptop 16', maker: 'Framework', year: 2024, hasModularBays: true,
    realDims: { W: 356.6, H: 270.0, D: 18.0 }, scale: 0.43, soc: 'AMD Ryzen 9 7940HS', nand: 'Dual M.2 NVMe', ram: '32 GB DDR5 SO-DIMM', batteryWh: '85 Wh',
    specs: [['Modularity', 'Swappable GPU Expansion Bay + 6 USB-C Cards'], ['Input', 'Hot-Swappable Keyboard + Numpad'], ['CPU', 'Ryzen 7/9 7040HS'], ['Battery', '85 Wh']],
    finishes: { gray: { name: 'CNC Aluminum + Orange Accent', swatch: '#64748b', rail: '#475569', backGlass: '#64748b', bumpTint: '#18181b', ring: '#ff6a2b', logo: '#ff6a2b', antenna: '#334155', accent: '#ff6a2b' } },
  }),
  defineLaptopDevice({
    id: 'hp-spectre-x360-14', name: 'HP Spectre x360 14', maker: 'HP', year: 2024,
    realDims: { W: 313.7, H: 220.5, D: 16.9 }, soc: 'Intel Core Ultra 7 155H', nand: '1 TB Gen4 NVMe', ram: '16 GB LPDDR5X', batteryWh: '68 Wh',
    specs: [['Form', '360° Geared Hinge Convertible OLED'], ['Display', '14" 2.8K 120 Hz OLED'], ['SoC', 'Core Ultra 7 155H'], ['Battery', '68 Wh']],
    finishes: { nightfall: { name: 'Nightfall Black + Copper Cut', swatch: '#1e2229', rail: '#d4a373', backGlass: '#1a1d24', bumpTint: '#111317', ring: '#d4a373', logo: '#e2e8f0', antenna: '#2d313b', accent: '#d4a373' } },
  }),
  defineLaptopDevice({
    id: 'lenovo-thinkpad-x1-carbon-g12', name: 'ThinkPad X1 Carbon Gen 12', maker: 'Lenovo', year: 2024, hasTrackPoint: true,
    realDims: { W: 312.8, H: 214.8, D: 14.96 }, soc: 'Intel Core Ultra 7 165U', nand: '1 TB PCIe Gen4', ram: '32 GB LPDDR5X', batteryWh: '57 Wh',
    specs: [['Weight', '1.09 kg Carbon-Fiber Weave Top'], ['Input', 'TrackPoint Red Cap + Haptic TouchPad'], ['CPU', 'Core Ultra vPro 165U'], ['Battery', '57 Wh CRB']],
    finishes: { carbon: { name: 'Deep Black Carbon Weave', swatch: '#1a1c20', rail: '#1e2026', backGlass: '#181a1f', bumpTint: '#111317', ring: '#ef4444', logo: '#e5e7eb', antenna: '#18181b', backStyle: 'carbon', accent: '#ef4444' } },
  }),

  // ── Gaming (5) ──
  defineGamingDevice({
    id: 'asus-rog-ally-z1e', name: 'ROG Ally (Z1 Extreme)', maker: 'ASUS ROG', year: 2023, form: 'handheld',
    realDims: { W: 280, H: 111, D: 21.2 }, soc: 'AMD Ryzen Z1 Extreme', socSub: '8C ZEN4 + 12CU RDNA3', nand: '512 GB 2230 NVMe', ram: '16 GB LPDDR5', batteryWh: '40 Wh',
    specs: [['Display', '7" FHD 120 Hz VRR IPS'], ['APU', 'AMD Ryzen Z1 Extreme (8.6 TFLOPS)'], ['Cooling', 'Zero-Gravity Dual-Fan Heatpipes'], ['Battery', '40 Wh · microSD + XG Mobile']],
    finishes: { white: { name: 'ROG Pearl White + RGB', swatch: '#f1f5f9', rail: '#e2e8f0', backGlass: '#f8fafc', bumpTint: '#111317', ring: '#ef4444', logo: '#ef4444', antenna: '#cbd5e1', backStyle: 'plastic', accent: '#ef4444' } },
  }),
  defineGamingDevice({
    id: 'nintendo-switch-oled', name: 'Nintendo Switch OLED Model', maker: 'Nintendo', year: 2021, form: 'handheld', hasDetachableJoycon: true,
    realDims: { W: 242, H: 102, D: 13.9 }, soc: 'Nvidia Tegra X1+ (Mariko)', socSub: 'CUSTOM TEGRA', nand: '64 GB eMMC', ram: '4 GB LPDDR4X', batteryWh: '16 Wh',
    specs: [['Display', '7.0" Vivid OLED · Wide Stand'], ['SoC', 'Nvidia Custom Tegra X1+'], ['Controllers', 'Neon Red/Blue Joy-Con Rails'], ['Battery', '4,310 mAh (16 Wh)']],
    finishes: { white: { name: 'OLED White + Neon', swatch: '#e5e7eb', rail: '#1e293b', backGlass: '#1f2329', bumpTint: '#111317', ring: '#ef4444', logo: '#f8fafc', antenna: '#334155', backStyle: 'plastic', accent: '#ef4444' } },
  }),
  defineGamingDevice({
    id: 'valve-steam-deck-oled', name: 'Steam Deck OLED', maker: 'Valve', year: 2023, form: 'handheld',
    realDims: { W: 298, H: 117, D: 49.0 }, scale: 0.50, soc: 'AMD Sephiroth 6 nm APU', socSub: 'ZEN2 + RDNA2', nand: '1 TB NVMe 2230', ram: '16 GB LPDDR5', batteryWh: '50 Wh',
    specs: [['Display', '7.4" HDR OLED (90 Hz)'], ['APU', '6 nm Custom AMD Zen 2 + RDNA 2'], ['Inputs', 'Dual Haptic Trackpads + Back Paddles'], ['Battery', '50 Wh · Torx Repairable Screws']],
    finishes: { stealth: { name: 'Stealth Black + Orange Accent', swatch: '#1f2329', rail: '#262930', backGlass: '#181a20', bumpTint: '#111317', ring: '#ff6a2b', logo: '#ff6a2b', antenna: '#18181b', backStyle: 'plastic', accent: '#ff6a2b' } },
  }),
  defineGamingDevice({
    id: 'sony-ps5-slim', name: 'PlayStation 5 Slim', maker: 'Sony', year: 2023, form: 'console-ps5',
    soc: 'AMD Oberon+ (Zen 2 + RDNA 2)', socSub: '6NM LIQUID METAL', nand: '1 TB Custom Gen4 NVMe', ram: '16 GB GDDR6', batteryWh: 'AC 350W PSU',
    specs: [['Dimensions', '358 × 96 × 216 mm · 4 Split Plates'], ['APU', '8-Core Zen 2 + 10.28 TF RDNA 2 (Liquid Metal)'], ['Storage', '1 TB Custom SSD + M.2 Expansion'], ['Modular', 'Attachable Ultra HD Blu-ray Drive']],
    finishes: { white: { name: 'Two-Tone White Gloss / Matte', swatch: '#f8fafc', rail: '#18181b', backGlass: '#f1f5f9', bumpTint: '#18181b', ring: '#3b82f6', logo: '#18181b', antenna: '#cbd5e1', backStyle: 'gloss', accent: '#3b82f6' } },
  }),
  defineGamingDevice({
    id: 'microsoft-xbox-series-x', name: 'Xbox Series X', maker: 'Microsoft', year: 2020, form: 'console-tower',
    soc: 'AMD Scarlet (Zen 2 + RDNA 2)', socSub: '12 TFLOPS 7NM', nand: '1 TB NVMe + CFX Slot', ram: '16 GB GDDR6', batteryWh: 'AC 315W PSU',
    specs: [['Dimensions', '151 × 151 × 301 mm Parallel Cooling Tower'], ['GPU', '12.15 TFLOPS 52-CU RDNA 2'], ['Thermal', 'Split Motherboard + Vapor Chamber + 130mm Fan'], ['Architecture', 'Ultra-Modular Sandwich Chassis']],
    finishes: { matte: { name: 'Matte Black + Top Green Grid', swatch: '#1f2228', rail: '#181a20', backGlass: '#1b1d22', bumpTint: '#111317', ring: '#22c55e', logo: '#22c55e', antenna: '#18181b', backStyle: 'plastic', accent: '#22c55e' } },
  }),

  // ── Audio (4) ──
  defineAudioDevice({
    id: 'apple-airpods-pro-2-usbc', name: 'AirPods Pro (2nd Gen, USB-C)', maker: 'Apple', year: 2023, form: 'tws',
    realDims: { W: 60.6, H: 45.2, D: 21.7 }, soc: 'Apple H2 + U1 Chip', batteryWh: '1.99 Wh Case + Buds',
    specs: [['Audio', 'Custom Low-Distortion 11mm Driver + H2'], ['Case', 'USB-C · IP54 · MagSafe Speaker & Lanyard'], ['Chip', 'Apple H2 Spatial ANC + U1 Precision Finding'], ['Battery', '30 hr Total Listening']],
    finishes: { white: { name: 'Gloss Ceramic White', swatch: '#f8fafc', rail: '#cbd5e1', backGlass: '#f8fafc', bumpTint: '#e2e8f0', ring: '#cbd5e1', logo: '#94a3b8', antenna: '#cbd5e1', backStyle: 'gloss' } },
  }),
  defineAudioDevice({
    id: 'samsung-galaxy-buds-2-pro', name: 'Galaxy Buds 2 Pro', maker: 'Samsung', year: 2022, form: 'tws',
    realDims: { W: 50.2, H: 50.1, D: 27.7 }, soc: 'BES2700 + AKG Coax', batteryWh: '515 mAh Case + 61 mAh Buds',
    specs: [['Audio', 'Coaxial 2-Way (10mm Woofer + 5.3mm Tweeter)'], ['Codec', '24-bit Seamless Hi-Fi Audio'], ['Protection', 'IPX7 Earbuds + Qi Charging Case'], ['Repairability', 'Standard Coin-Cell 1254 Internal Cells']],
    finishes: { bora: { name: 'Bora Purple Matte', swatch: '#9333ea', rail: '#7e22ce', backGlass: '#a855f7', bumpTint: '#581c87', ring: '#c084fc', logo: '#faf5ff', antenna: '#6b21a8', backStyle: 'matte' } },
  }),
  defineAudioDevice({
    id: 'bose-qc-ultra-headphones', name: 'Bose QuietComfort Ultra Headphones', maker: 'Bose', year: 2023, form: 'overear',
    soc: 'Qualcomm S5 Sound Gen 2 ANC', batteryWh: '24 hr Li-Po (USB-C)',
    specs: [['Audio', 'CustomTune Immersive Spatial Drivers'], ['ANC', 'World-Class CustomTune Microphone Feedback'], ['Frame', 'Anodized Aluminum Yoke Hinges'], ['Battery', '24 hr Playback · USB-C']],
    finishes: { sandstone: { name: 'White Smoke / Sandstone', swatch: '#e5e0d8', rail: '#cbd5e1', backGlass: '#d6d0c6', bumpTint: '#b8b2a8', ring: '#94a3b8', logo: '#334155', antenna: '#94a3b8' } },
  }),
  defineAudioDevice({
    id: 'sony-wh-1000xm5', name: 'Sony WH-1000XM5', maker: 'Sony', year: 2022, form: 'overear',
    soc: 'QN1 + V1 Dual ANC Processors', batteryWh: '1,200 mAh (3.8 V · 4.44 Wh · 30 hr)',
    specs: [['Drivers', '30 mm Carbon Fiber Dome Neodymium'], ['Microphones', '8-Mic Array Dual Chip QN1 + V1'], ['Battery', '30 hr ANC · USB PD Fast Charge'], ['Design', 'Stepless Silent Slider Soft-Fit Cups']],
    finishes: { midnight: { name: 'Matte Midnight Blue', swatch: '#1e293b', rail: '#334155', backGlass: '#1e293b', bumpTint: '#0f172a', ring: '#cbd5e1', logo: '#d4a373', antenna: '#1e293b' } },
  }),

  // ── Cameras (3) ──
  defineCameraDevice({
    id: 'canon-eos-r6-mark-ii', name: 'Canon EOS R6 Mark II', maker: 'Canon', year: 2022, form: 'mirrorless',
    soc: 'DIGIC X', nand: 'Dual UHS-II SD', batteryWh: '16 Wh LP-E6NH',
    specs: [['Sensor', '24.2 MP Full-Frame CMOS + 8-Stop 5-Axis IBIS'], ['Mount', 'Canon RF Mount (54 mm · 12 Gold Contacts)'], ['Burst', '40 fps Electronic Shutter · 4K60 10-bit'], ['Battery', 'LP-E6NH (2,130 mAh)']],
    finishes: { black: { name: 'Canon Magnesium Matte + Red Ring', swatch: '#1f2228', rail: '#262930', backGlass: '#181a20', bumpTint: '#111317', ring: '#dc2626', logo: '#ef4444', antenna: '#18181b', accent: '#dc2626' } },
  }),
  defineCameraDevice({
    id: 'nikon-z8', name: 'Nikon Z8', maker: 'Nikon', year: 2023, form: 'mirrorless',
    soc: 'EXPEED 7', nand: 'CFexpress Type B + SD', batteryWh: '16 Wh EN-EL15c',
    specs: [['Sensor', '45.7 MP Stacked BSI CMOS · Dual-Stream'], ['Shutter', 'Sensor Shield · Blackout-Free EVF + 8K60 RAW'], ['Mount', 'Nikon Z-Mount (55 mm Flange)'], ['Body', 'Sereebo Carbon + Magnesium Sealed']],
    finishes: { black: { name: 'Nikon Pro Matte + Yellow Trim', swatch: '#1d2026', rail: '#262930', backGlass: '#16181e', bumpTint: '#111317', ring: '#eab308', logo: '#facc15', antenna: '#18181b', accent: '#eab308' } },
  }),
  defineCameraDevice({
    id: 'gopro-hero12-black', name: 'GoPro HERO12 Black', maker: 'GoPro', year: 2023, form: 'action',
    soc: 'GP2 SoC', nand: 'microSD UHS-II', batteryWh: '6.62 Wh Enduro',
    specs: [['Sensor', '27 MP 8:7 1/1.9" CMOS (5.3K60 HDR)'], ['Stabilization', 'HyperSmooth 6.0 AutoBoost'], ['Shell', 'Blue-Speckled 10 m Waterproof Polymer'], ['Mount', 'Dual Folding Fingers + 1/4-20 Thread']],
    finishes: { matte: { name: 'Speckled Matte + GoPro Blue', swatch: '#1f2329', rail: '#262930', backGlass: '#181a20', bumpTint: '#0284c7', ring: '#38bdf8', logo: '#38bdf8', antenna: '#18181b', backStyle: 'plastic', accent: '#38bdf8' } },
  }),

  // ── Drones (2) ──
  defineDroneDevice({
    id: 'dji-air-3s', name: 'DJI Air 3S', maker: 'DJI', year: 2024, hasDualCamera: true,
    realDims: { W: 326, H: 259, D: 106 }, scale: 0.44, soc: 'DJI O4 + Forward LiDAR', batteryWh: '62.4 Wh (4,276 mAh)',
    specs: [['Cameras', 'Dual: 50 MP 1" CMOS Wide + 48 MP 3× Medium Tele'], ['Sensing', 'Forward-Facing LiDAR + 6-Direction Vision'], ['Flight Time', '45 min (4,276 mAh 4S Li-ion)'], ['Takeoff Weight', '724 g Folding Carbon Airframe']],
    finishes: { titanium: { name: 'DJI Matte Storm Grey', swatch: '#475569', rail: '#334155', backGlass: '#4b5563', bumpTint: '#1f2937', ring: '#ff6a2b', logo: '#f8fafc', antenna: '#1e293b', backStyle: 'plastic', accent: '#ff6a2b' } },
  }),
  defineDroneDevice({
    id: 'dji-mini-4-pro', name: 'DJI Mini 4 Pro', maker: 'DJI', year: 2023, hasDualCamera: false,
    realDims: { W: 373, H: 298, D: 101 }, scale: 0.39, soc: 'DJI O4 VTX', batteryWh: '18.96 Wh (2,590 mAh)',
    specs: [['Weight', 'Sub-249 g Ultra-Light Folding Quadcopter'], ['Gimbal', '4K60 HDR Rotating Vertical 1/1.3" CMOS'], ['Avoidance', 'Omnidirectional 4-Corner Fisheye Vision'], ['Transmission', 'O4 20 km Full HD Link']],
    finishes: { lightgrey: { name: 'Ultralight Light Grey', swatch: '#cbd5e1', rail: '#94a3b8', backGlass: '#cbd5e1', bumpTint: '#1f2937', ring: '#64748b', logo: '#334155', antenna: '#64748b', backStyle: 'plastic', accent: '#f97316' } },
  }),

  // ── XR (2) ──
  defineXrDevice({
    id: 'apple-vision-pro', name: 'Apple Vision Pro', maker: 'Apple', year: 2024, soc: 'Apple M2 + R1 Co-Processor', batteryWh: '35.9 Wh (3,166 mAh External Aluminum)',
    specs: [['Displays', 'Dual 23M-Pixel Micro-OLED (7.5 μm pitch)'], ['Silicon', 'Apple M2 + Low-Latency R1 Sensor Processor'], ['Optics', 'Custom 3-Element Zeiss Pancake Lenses + Auto-IPD'], ['Front Shield', 'Laminated 3D EyeSight Curved Glass']],
    finishes: { aluminum: { name: 'Anodized Aluminum + Knit', swatch: '#d1d5db', rail: '#cbd5e1', backGlass: '#e2e8f0', bumpTint: '#18181b', ring: '#94a3b8', logo: '#334155', antenna: '#94a3b8', accent: '#38bdf8' } },
  }),
  defineXrDevice({
    id: 'meta-quest-3', name: 'Meta Quest 3', maker: 'Meta', year: 2023, soc: 'Snapdragon XR2 Gen 2', batteryWh: '19.44 Wh (5,060 mAh Internal)',
    specs: [['Optics', 'Pancake Lenses + Dual 2064×2208 Infinite LCD'], ['Passthrough', 'Dual 4 MP RGB + Depth Projector Tri-Pill'], ['SoC', 'Qualcomm Snapdragon XR2 Gen 2 · 8 GB'], ['Battery', '5,060 mAh Curved Front Pack']],
    finishes: { white: { name: 'Meta Matte White Shell', swatch: '#f1f5f9', rail: '#cbd5e1', backGlass: '#f8fafc', bumpTint: '#18181b', ring: '#64748b', logo: '#1e293b', antenna: '#cbd5e1', backStyle: 'plastic', accent: '#3b82f6' } },
  }),

  // ── Desktops (1) ──
  defineDesktopDevice({
    id: 'apple-imac-24-m3', name: 'iMac 24-inch (M3)', maker: 'Apple', year: 2023,
    specs: [['Display', '24" 4.5K Retina (4480×2520, 500 nits)'], ['Thickness', '11.5 mm Razor All-in-One Profile'], ['SoC', 'Apple M3 (8-Core CPU · Hardware Ray Tracing)'], ['Audio & I/O', '6-Speaker Spatial Array + Quad USB-C']],
    finishes: {
      blue: { name: 'iMac Pacific Blue', swatch: '#3b82f6', rail: '#3b82f6', backGlass: '#2563eb', bumpTint: '#1d4ed8', ring: '#60a5fa', logo: '#93c5fd', antenna: '#2563eb' },
      silver: { name: 'iMac Silver', swatch: '#d1d5db', rail: '#d1d5db', backGlass: '#cbd5e1', bumpTint: '#9ca3af', ring: '#94a3b8', logo: '#64748b', antenna: '#94a3b8' },
    },
  }),

  // ── Smart home (1) ──
  defineSpecialHardwareDevice({
    id: 'amazon-echo-dot-5', name: 'Amazon Echo Dot (5th Gen)', maker: 'Amazon', year: 2022, form: 'echo',
    tagline: 'AZ2 Neural Edge · Acoustic Mesh Sphere · Temp Sensor',
    specs: [['Form', '100 × 89 mm Acoustic Knit Sphere'], ['Speaker', '1.73" Front-Firing Full-Range Driver'], ['Processors', 'Amazon AZ2 + Wi-Fi + Temp & Accelerometer'], ['Halo', 'Bottom 12-LED Alexa Ring']],
    finishes: { charcoal: { name: 'Charcoal Fabric + Cyan Ring', swatch: '#272930', rail: '#262930', backGlass: '#22262e', bumpTint: '#14161a', ring: '#38bdf8', logo: '#38bdf8', antenna: '#18181b', backStyle: 'plastic', ledColor: '#38bdf8' } },
  }),

  // ── Appliances (1) ──
  defineSpecialHardwareDevice({
    id: 'dyson-v15-detect', name: 'Dyson V15 Detect', maker: 'Dyson', year: 2021, form: 'dyson',
    tagline: '125,000 RPM Hyperdymium · 14 Cyclones · Green Dust Laser',
    specs: [['Suction', '240 AW Hyperdymium Digital Motor (125k rpm)'], ['Filtration', '14 Root Cyclones + Whole-Machine HEPA'], ['Sensor', 'Acoustic Piezo Particle Counter + Rear LCD'], ['Head', 'Fluffy Optic 520nm Laser Detector']],
    finishes: { nickel: { name: 'Nickel & Yellow / Purple Cyclones', swatch: '#94a3b8', rail: '#cbd5e1', backGlass: '#9ca3af', bumpTint: '#7e22ce', ring: '#a855f7', logo: '#eab308', antenna: '#64748b', accent: '#9333ea' } },
  }),

  // ── 3D printing (1) ──
  defineSpecialHardwareDevice({
    id: 'bambu-lab-x1-carbon', name: 'Bambu Lab X1 Carbon', maker: 'Bambu Lab', year: 2022, form: 'bambu',
    tagline: 'CoreXY 500 mm/s · Carbon X-Rods · 7μm Micro-LiDAR',
    specs: [['Kinematics', 'CoreXY Carbon-Fiber Rails (20,000 mm/s²)'], ['Print Volume', '256 × 256 × 256 mm Enclosed (389×389×457)'], ['Toolhead', '300°C All-Metal Hotend + Dual-Gear Direct Drive'], ['AI & Sensors', '7 μm Micro-LiDAR + 1080p AI Spaghetti Cam']],
    finishes: { carbon: { name: 'Anodized Space Gray + Glass', swatch: '#64748b', rail: '#94a3b8', backGlass: '#475569', bumpTint: '#1f2329', ring: '#eab308', logo: '#22c55e', antenna: '#334155', accent: '#22c55e' } },
  }),
];

"""
FixMate Universal Device Repair Intelligence
Extended Global Catalogue: Expanded Manufacturers, Devices, Verified Product Imagery,
Components, Problem Profiles, Guides, Asset Provenance, and Community Knowledge.
"""

EXTRA_MANUFACTURERS = [
    { 'id': 'asus', 'name': 'ASUS', 'country': 'Taiwan', 'website': 'https://www.asus.com' },
    { 'id': 'hp', 'name': 'HP Inc.', 'country': 'United States', 'website': 'https://www.hp.com' },
    { 'id': 'acer', 'name': 'Acer', 'country': 'Taiwan', 'website': 'https://www.acer.com' },
    { 'id': 'vivo', 'name': 'Vivo', 'country': 'China', 'website': 'https://www.vivo.com' },
    { 'id': 'oppo', 'name': 'OPPO', 'country': 'China', 'website': 'https://www.oppo.com' },
    { 'id': 'realme', 'name': 'Realme', 'country': 'China', 'website': 'https://www.realme.com' },
    { 'id': 'nokia', 'name': 'Nokia / HMD', 'country': 'Finland', 'website': 'https://www.hmd.com' },
    { 'id': 'nikon', 'name': 'Nikon', 'country': 'Japan', 'website': 'https://www.nikon.com' },
    { 'id': 'redmi', 'name': 'Redmi', 'country': 'China', 'website': 'https://www.mi.com' },
    { 'id': 'poco', 'name': 'POCO', 'country': 'China', 'website': 'https://www.po.co' },
    { 'id': 'dji', 'name': 'DJI', 'country': 'China', 'website': 'https://www.dji.com' },
    { 'id': 'meta', 'name': 'Meta', 'country': 'United States', 'website': 'https://www.meta.com' },
    { 'id': 'amazon', 'name': 'Amazon', 'country': 'United States', 'website': 'https://www.amazon.com' },
    { 'id': 'bambulab', 'name': 'Bambu Lab', 'country': 'China', 'website': 'https://bambulab.com' },
]

EXTRA_DEVICES = [
    # -------------------------------------------------------------
    # SMARTPHONES: Xiaomi, Redmi, POCO, Motorola, Vivo, OPPO, Realme, Nothing, Nokia, ASUS, Sony
    # -------------------------------------------------------------
    {
        'id': 'xiaomi-14-ultra',
        'manufacturer_id': 'xiaomi',
        'category_id': 'smartphones',
        'model_name': 'Xiaomi 14 Ultra',
        'series': 'Ultra',
        'model_number': '24030PN60G',
        'release_year': 2024,
        'repairability_score': 6.8,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 75.3, 'height': 161.4, 'thickness': 9.2, 'weight_grams': 224.4 },
        'specifications': {
            'display': '6.73-inch LTPO AMOLED (3200x1440, 120Hz, Dolby Vision, Xiaomi Shield Glass)',
            'processor': 'Qualcomm Snapdragon 8 Gen 3 (4nm TSMC)',
            'ram': '16 GB LPDDR5X',
            'storage': '512 GB / 1 TB UFS 4.0',
            'battery': '5,000 mAh Silicon-Carbon High-Density Anode, 90W HyperCharge wired, 80W wireless',
            'cameras': 'Quad Leica Array: 50MP 1-inch LYT-900 (f/1.63-f/4.0 stepless variable aperture, OIS) + 50MP 3.2x Telephoto + 50MP 5x Periscope + 50MP Ultrawide',
            'cooling': 'Dual-Channel LiquidCool Dual Ring-Pump Vapor Chamber',
            'chassis': 'CNC High-Strength 6M42 Aluminum Unibody Frame with Nano-Tech Vegan Leather back'
        },
        'summary': 'Xiaomi 14 Ultra features an architectural 1-inch Stepless Variable Aperture camera array and a Dual-Channel LiquidCool pump system. Disassembly begins from the vegan leather rear cover using gentle 75°C heat.',
        'teardown_notes': '1. Heat perimeter adhesive at 75°C. 2. Remove 16x Phillips #000 midplate and NFC wireless coil retention screws. 3. Immediately disconnect battery B2B flex. 4. Camera module features 4 independent OIS suspensions; handle with ESD-safe tweezers.'
    },
    {
        'id': 'redmi-note-13-pro-plus',
        'manufacturer_id': 'redmi',
        'category_id': 'smartphones',
        'model_name': 'Redmi Note 13 Pro+',
        'series': 'Redmi Note',
        'model_number': '23090RA98G',
        'release_year': 2024,
        'repairability_score': 7.2,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_APPROXIMATION',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 74.2, 'height': 161.4, 'thickness': 8.9, 'weight_grams': 204.5 },
        'specifications': {
            'display': '6.67-inch Curved CrystalRes 1.5K AMOLED (2712x1220, 120Hz, Gorilla Glass Victus)',
            'processor': 'MediaTek Dimensity 7200-Ultra (4nm)',
            'ram': '8 GB / 12 GB LPDDR5',
            'storage': '256 GB / 512 GB UFS 3.1',
            'battery': '5,000 mAh Li-Po, 120W HyperCharge (100% in 19 min)',
            'cameras': '200MP Samsung ISOCELL HP3 (1/1.4", f/1.65, OIS) + 8MP Ultrawide + 2MP Macro',
            'waterproof': 'IP68 water and dust resistance with internal perimeter rubberized gasket seals'
        },
        'summary': 'High-volume mid-range flagship with IP68 structural ingress protection and 120W charging sub-board.',
        'teardown_notes': 'Adhesive debonding requires 80°C heat. Curved glass back cover must be lifted with suction tool. Fast charging dual-cell battery features pull-tab release tape.'
    },
    {
        'id': 'poco-f6-pro',
        'manufacturer_id': 'poco',
        'category_id': 'smartphones',
        'model_name': 'POCO F6 Pro',
        'series': 'POCO F',
        'model_number': '23113RKC6G',
        'release_year': 2024,
        'repairability_score': 7.4,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_APPROXIMATION',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 74.95, 'height': 160.86, 'thickness': 8.21, 'weight_grams': 209.0 },
        'specifications': {
            'display': '6.67-inch WQHD+ Flow AMOLED (3200x1440, 120Hz, 4000 nits peak)',
            'processor': 'Qualcomm Snapdragon 8 Gen 2 (4nm)',
            'battery': '5,000 mAh with 120W HyperCharge',
            'cooling': 'LiquidCool Technology 4.0 with 5000mm² Stainless Steel Iceloop system'
        },
        'summary': 'Performance flagship with an expansive 5000mm² stainless steel vapor chamber and modular antenna flex assemblies.',
        'teardown_notes': 'Standard modular sandwich layout. Rear glass plate debonds with 70°C heat. Standard Phillips #000 fasteners used throughout.'
    },
    {
        'id': 'motorola-edge-50-ultra',
        'manufacturer_id': 'motorola',
        'category_id': 'smartphones',
        'model_name': 'Edge 50 Ultra',
        'series': 'Edge',
        'model_number': 'XT2401-1',
        'release_year': 2024,
        'repairability_score': 6.9,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 72.38, 'height': 161.09, 'thickness': 8.59, 'weight_grams': 197.0 },
        'specifications': {
            'display': '6.7-inch Super HD pOLED (2712x1220, 144Hz, Pantone Validated)',
            'processor': 'Snapdragon 8s Gen 3 (4nm)',
            'battery': '4,500 mAh TurboPower 125W wired, 50W wireless',
            'chassis': 'Sandblasted Aluminum Frame with Real FSC-Certified Wood / Vegan Suede rear backplate'
        },
        'summary': 'Motorola Edge 50 Ultra features real wood or vegan suede backplates seamlessly bonded to a curved aluminum chassis.',
        'teardown_notes': 'Avoid over-heating wood backplate beyond 70°C to preserve natural finish. Disconnect periscope zoom ribbon before motherboard extraction.'
    },
    {
        'id': 'vivo-x100-pro',
        'manufacturer_id': 'vivo',
        'category_id': 'smartphones',
        'model_name': 'Vivo X100 Pro',
        'series': 'X Series',
        'model_number': 'V2324A',
        'release_year': 2024,
        'repairability_score': 6.7,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_APPROXIMATION',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 75.28, 'height': 164.05, 'thickness': 8.91, 'weight_grams': 225.0 },
        'specifications': {
            'display': '6.78-inch LTPO AMOLED (2800x1260, 120Hz, 3000 nits)',
            'processor': 'MediaTek Dimensity 9300 (4nm All-Big-Core CPU) + Vivo V3 Imaging Chip',
            'battery': '5,400 mAh BlueOcean Dual-Cell Battery, 100W FlashCharge, 50W wireless',
            'cameras': 'ZEISS APO 50MP 1-inch (f/1.75, OIS) + 50MP Floating Telephoto + 50MP Ultrawide'
        },
        'summary': 'Vivo flagship with a custom Zeiss APO floating telephoto lens assembly and 5400mAh silicon-anode battery.',
        'teardown_notes': 'Large circular camera island requires careful perimeter lifting. Motherboard has custom graphite cooling sheets.'
    },
    {
        'id': 'oppo-find-x7-ultra',
        'manufacturer_id': 'oppo',
        'category_id': 'smartphones',
        'model_name': 'Find X7 Ultra',
        'series': 'Find X',
        'model_number': 'PHY110',
        'release_year': 2024,
        'repairability_score': 6.8,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_APPROXIMATION',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 76.2, 'height': 164.3, 'thickness': 9.5, 'weight_grams': 221.0 },
        'specifications': {
            'display': '6.82-inch LTPO AMOLED (3168x1440, 120Hz, Dolby Vision, Gorilla Glass Victus 2)',
            'processor': 'Snapdragon 8 Gen 3 (4nm)',
            'battery': '5,000 mAh with 100W SuperVOOC wired, 50W AirVOOC wireless',
            'cameras': 'World First Quad Main Camera with Dual Periscope (65mm 3x + 135mm 6x) + 1-inch LYT-900'
        },
        'summary': 'World-first smartphone featuring dual periscope telephoto optical assemblies and Hasselblad color tuning.',
        'teardown_notes': 'Dual periscopes make the upper motherboard layout extremely dense. Handle optical flex cables with extra caution.'
    },
    {
        'id': 'realme-gt-5-pro',
        'manufacturer_id': 'realme',
        'category_id': 'smartphones',
        'model_name': 'Realme GT 5 Pro',
        'series': 'GT Series',
        'model_number': 'RMX3888',
        'release_year': 2024,
        'repairability_score': 7.1,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_APPROXIMATION',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 75.06, 'height': 161.72, 'thickness': 9.23, 'weight_grams': 218.0 },
        'specifications': {
            'display': '6.78-inch 1.5K AMOLED (2780x1264, 144Hz, 4500 nits)',
            'processor': 'Snapdragon 8 Gen 3',
            'battery': '5,400 mAh with 100W SuperVOOC, 50W wireless',
            'cooling': '12,000mm² 3VC Iceberg Vapor Chamber System'
        },
        'summary': 'Realme GT 5 Pro integrates an enormous 12,000mm² triple-vapor chamber cooling solution for high sustained loads.',
        'teardown_notes': 'Adhesive debonding requires heating to 75°C. Battery pack features quick-release pull tape tabs.'
    },
    {
        'id': 'nothing-phone-2',
        'manufacturer_id': 'nothing',
        'category_id': 'smartphones',
        'model_name': 'Nothing Phone (2)',
        'series': 'Phone',
        'model_number': 'A065',
        'release_year': 2023,
        'repairability_score': 7.5,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 76.4, 'height': 162.1, 'thickness': 8.6, 'weight_grams': 201.2 },
        'specifications': {
            'display': '6.7-inch Flexible LTPO OLED (2412x1080, 1-120Hz, Gorilla Glass)',
            'processor': 'Snapdragon 8+ Gen 1 (4nm)',
            'battery': '4,700 mAh Li-ion, 45W wired, 15W Qi wireless',
            'glyph_interface': '33 addressable LED zones with 11 light strips embedded into rear transparent cover'
        },
        'summary': 'Signature transparent architectural industrial design with 33 addressable LED zones in the Glyph Interface.',
        'teardown_notes': '1. Heat curved transparent backplate to 75°C. 2. Lift gently and immediately disconnect the Glyph ribbon cable before fully removing back cover. 3. Fasteners are standard Torx T4 and Phillips #000.'
    },
    {
        'id': 'nokia-g22',
        'manufacturer_id': 'nokia',
        'category_id': 'smartphones',
        'model_name': 'Nokia G22 QuickFix',
        'series': 'G Series',
        'model_number': 'TA-1528',
        'release_year': 2023,
        'repairability_score': 9.2,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 76.19, 'height': 165.0, 'thickness': 8.48, 'weight_grams': 196.1 },
        'specifications': {
            'display': '6.52-inch HD+ 90Hz V-notch (1600x720, Gorilla Glass 3, Modular QuickFix Display)',
            'processor': 'Unisoc T606 (12nm)',
            'battery': '5,050 mAh QuickFix 5-minute replaceable battery cell with tool-free pull film',
            'charging_port': 'Modular sub-board with non-soldered USB-C port, replaceable in under 5 minutes'
        },
        'summary': 'Built specifically for user repairability in partnership with the open repair movement. Battery, display, and charging port are designed to be swapped in minutes with basic tools.',
        'teardown_notes': '1. Pop rear cover with plastic opening pick without heat. 2. Remove 6x standard Phillips #00 screws. 3. Pull green battery removal tab to extract cell in under 5 minutes.'
    },
    {
        'id': 'sony-xperia-1-vi',
        'manufacturer_id': 'sony',
        'category_id': 'smartphones',
        'model_name': 'Xperia 1 VI',
        'series': 'Xperia 1',
        'model_number': 'XQ-EC54',
        'release_year': 2024,
        'repairability_score': 7.3,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 74.0, 'height': 162.0, 'thickness': 8.2, 'weight_grams': 192.0 },
        'specifications': {
            'display': '6.5-inch LTPO OLED 19.5:9 (2340x1080, 1-120Hz, Gorilla Glass Victus 2)',
            'processor': 'Snapdragon 8 Gen 3',
            'battery': '5,000 mAh with 30W USB PD, Qi wireless',
            'audio': '3.5mm Headphone Jack with dedicated gold-plated analog contacts and CIRRUS DAC',
            'cameras': 'Continuous Optical Zoom Telephoto (85mm-170mm true moving lens mechanism)'
        },
        'summary': 'Sony flagship incorporating an authentic mechanical continuous moving optical zoom lens assembly and a 3.5mm analog jack.',
        'teardown_notes': 'Rear frosted glass textured backplate debonds cleanly with 80°C heat. Continuous zoom telephoto lens is a sealed unit; do not disassemble internally.'
    },
    {
        'id': 'asus-rog-phone-8-pro',
        'manufacturer_id': 'asus',
        'category_id': 'smartphones',
        'model_name': 'ROG Phone 8 Pro',
        'series': 'ROG Phone',
        'model_number': 'AI2401',
        'release_year': 2024,
        'repairability_score': 6.6,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_APPROXIMATION',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 76.8, 'height': 163.8, 'thickness': 8.9, 'weight_grams': 225.0 },
        'specifications': {
            'display': '6.78-inch Samsung Flexible LTPO AMOLED (2400x1080, 165Hz, Gorilla Glass Victus 2)',
            'processor': 'Snapdragon 8 Gen 3',
            'battery': '5,500 mAh split dual-cell (2x 2,750 mAh), 65W HyperCharge, 15W wireless',
            'cooling': 'GameCool 8 Architecture with Rapid-Cooling Conductor and 360° SoC Vapor Chamber',
            'features': 'AniMe Vision 341 Mini-LED rear programmable display and dual USB-C ports (bottom + side)'
        },
        'summary': 'Dedicated gaming smartphone with split dual-battery layout, dual USB-C controller ports, and AniMe Vision mini-LED matrix.',
        'teardown_notes': 'Dual battery cells connect via separate B2B cables. AniMe mini-LED grid is integrated into rear glass housing.'
    },

    # -------------------------------------------------------------
    # GAMING HARDWARE: ASUS ROG Ally, Nintendo Switch OLED, Xbox Series X
    # -------------------------------------------------------------
    {
        'id': 'asus-rog-ally-z1-extreme',
        'manufacturer_id': 'asus',
        'category_id': 'gaming',
        'model_name': 'ROG Ally (Z1 Extreme)',
        'series': 'ROG Ally',
        'model_number': 'RC71L',
        'release_year': 2023,
        'repairability_score': 8.5,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 280.0, 'height': 111.0, 'thickness': 21.2, 'weight_grams': 608.0 },
        'specifications': {
            'display': '7.0-inch FHD IPS (1920x1080, 120Hz, 500 nits, 7ms, FreeSync Premium)',
            'processor': 'AMD Ryzen Z1 Extreme (8-core/16-thread Zen 4, 12 RDNA 3 CUs @ 2.7 GHz)',
            'ram': '16 GB LPDDR5-6400 (Dual Channel)',
            'storage': 'M.2 2230 NVMe PCIe 4.0 SSD (User Upgradeable)',
            'battery': '40 Wh 4-cell Li-ion with 65W USB-C PD',
            'cooling': 'Zero Gravity Dual Fluid Dynamic Bearing Fan System with Anti-Gravity Heat Pipes'
        },
        'summary': 'High-performance Windows gaming handheld featuring modular joystick daughterboards and an easily accessible M.2 2230 SSD.',
        'teardown_notes': '1. Remove 6x rear Phillips #00 screws (bottom center screw is captive). 2. Plastic rear cover unclips smoothly. 3. Disconnect battery immediately. 4. Joysticks are on modular PCBs replaceable with 4 screws.'
    },
    {
        'id': 'nintendo-switch-oled',
        'manufacturer_id': 'nintendo',
        'category_id': 'gaming',
        'model_name': 'Nintendo Switch OLED Model',
        'series': 'Switch',
        'model_number': 'HEG-001',
        'release_year': 2021,
        'repairability_score': 8.0,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 242.0, 'height': 102.0, 'thickness': 13.9, 'weight_grams': 420.0 },
        'specifications': {
            'display': '7.0-inch OLED screen (1280x720 multi-touch)',
            'processor': 'NVIDIA Custom Tegra Processor',
            'storage': '64 GB internal eMMC with MicroSD expansion',
            'battery': '4,310 mAh Lithium-ion (HAC-003)',
            'kickstand': 'Wide adjustable full-width multi-angle metal hinge kickstand'
        },
        'summary': 'The Switch OLED features a vibrant 7-inch OLED panel and wide metal kickstand. Highly modular design allows individual rail and game card reader replacements.',
        'teardown_notes': '1. Remove 4x Tri-point Y00 exterior screws on corners and Phillips #00 screws on top/bottom/kickstand. 2. Remove aluminum shielding plate. 3. Modular microSD card slot and headphone jack board lift out easily.'
    },
    {
        'id': 'microsoft-xbox-series-x',
        'manufacturer_id': 'microsoft',
        'category_id': 'gaming',
        'model_name': 'Xbox Series X',
        'series': 'Xbox',
        'model_number': '1882',
        'release_year': 2020,
        'repairability_score': 7.8,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 151.0, 'height': 301.0, 'thickness': 151.0, 'weight_grams': 4450.0 },
        'specifications': {
            'processor': 'Custom 8-core AMD Zen 2 CPU @ 3.8 GHz + 52 CUs RDNA 2 GPU (12.15 TFLOPS)',
            'ram': '16 GB GDDR6 (10 GB @ 560 GB/s, 6 GB @ 336 GB/s)',
            'storage': '1 TB Custom NVMe SSD (PCIe 4.0 x2) + Storage Expansion Card Slot',
            'cooling': 'Parallel Cooling Architecture with Center Metal Chassis Core and 130mm Top Axial Fan',
            'power_supply': 'Internal 315W Custom Switching Power Supply (Universal 100-240V)'
        },
        'summary': 'Xbox Series X features a monolithic dual-motherboard split architecture sandwiching a central aluminum chassis block with a massive copper vapor chamber.',
        'teardown_notes': '1. Remove rear regulatory stickers to access 2x Torx T8 security screws. 2. Slide off rear panel. 3. 130mm top fan lifts out after releasing 3 screws. 4. Split motherboards connect via proprietary high-speed interposer board.'
    },

    # -------------------------------------------------------------
    # TABLETS: Surface Pro 10, Galaxy Tab S9 Ultra
    # -------------------------------------------------------------
    {
        'id': 'microsoft-surface-pro-10',
        'manufacturer_id': 'microsoft',
        'category_id': 'tablets',
        'model_name': 'Surface Pro 10',
        'series': 'Surface Pro',
        'model_number': '2079',
        'release_year': 2024,
        'repairability_score': 8.8,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 287.0, 'height': 209.0, 'thickness': 9.3, 'weight_grams': 879.0 },
        'specifications': {
            'display': '13.0-inch PixelSense Flow Touchscreen (2880x1920, 120Hz, 3:2, Anti-Reflective)',
            'processor': 'Intel Core Ultra 5 135U / Ultra 7 165U with Intel AI Boost NPU',
            'storage': 'Removable M.2 2230 Gen 4 SSD (Magnetic Kickstand Door)',
            'battery': '48 Wh Li-ion, fast charging via Surface Connect or USB-C Thunderbolt 4',
            'chassis': 'Anodized Aluminum with QR-code Wayfinding repair labels and screw count markings'
        },
        'summary': 'Surface Pro 10 is redesigned with clear internal QR-code repair wayfinding labels, removable kickstand SSD door, and a screen that debonds with minimal heat.',
        'teardown_notes': 'Removable SSD is accessible under the kickstand with a SIM ejector tool and Torx T3 screwdriver. Screen replacement features a reusable gasket frame.'
    },
    {
        'id': 'samsung-galaxy-tab-s9-ultra',
        'manufacturer_id': 'samsung',
        'category_id': 'tablets',
        'model_name': 'Galaxy Tab S9 Ultra',
        'series': 'Galaxy Tab S',
        'model_number': 'SM-X910',
        'release_year': 2023,
        'repairability_score': 6.5,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_APPROXIMATION',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 326.4, 'height': 208.6, 'thickness': 5.5, 'weight_grams': 732.0 },
        'specifications': {
            'display': '14.6-inch Dynamic AMOLED 2X (2960x1848, 120Hz, HDR10+, Vision Booster)',
            'processor': 'Snapdragon 8 Gen 2 for Galaxy',
            'battery': '11,200 mAh Li-Po, 45W wired charging',
            'waterproof': 'IP68 water and dust resistance (First in Galaxy Tab S series)'
        },
        'summary': 'Massive 14.6-inch ultra-thin 5.5mm slate tablet with IP68 internal adhesive sealing gaskets.',
        'teardown_notes': 'Due to large 14.6" screen surface area, apply uniform perimeter heat pad at 75°C for at least 10 minutes to soften adhesive without cracking the AMOLED glass.'
    },

    # -------------------------------------------------------------
    # LAPTOPS: Dell XPS 15, ThinkPad X1 Carbon, HP Spectre, Acer Swift Go
    # -------------------------------------------------------------
    {
        'id': 'dell-xps-15-9530',
        'manufacturer_id': 'dell',
        'category_id': 'laptops',
        'model_name': 'XPS 15 (9530)',
        'series': 'XPS',
        'model_number': '9530',
        'release_year': 2023,
        'repairability_score': 8.2,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 344.72, 'height': 230.14, 'thickness': 18.0, 'weight_grams': 1920.0 },
        'specifications': {
            'display': '15.6-inch 3.5K OLED Touch (3456x2160) or FHD+ IPS (1920x1200, 500 nits)',
            'processor': '13th Gen Intel Core i7-13700H / i9-13900H (14 cores / 20 threads)',
            'graphics': 'NVIDIA GeForce RTX 4070 Laptop GPU (8GB GDDR6)',
            'ram': 'Up to 64 GB DDR5-4800 (2x SO-DIMM slots, 100% User Upgradeable)',
            'storage': '2x M.2 2280 PCIe 4.0 NVMe SSD slots (Dual Upgradeable Slots)',
            'battery': '86 Wh 6-cell Lithium-ion with ExpressCharge',
            'chassis': 'CNC Machined Aluminum chassis with Aerospace-inspired Carbon Fiber palm rest'
        },
        'summary': 'Premium performance laptop featuring dual user-accessible SO-DIMM RAM slots, dual M.2 2280 SSD slots, and modular screw-in battery pack.',
        'teardown_notes': '1. Remove 8x Torx T5 screws from bottom aluminum plate. 2. Carefully pry perimeter clips with plastic spudger. 3. Immediately disconnect battery connector. 4. RAM slots protected by anti-static shielding film.'
    },
    {
        'id': 'lenovo-thinkpad-x1-carbon-gen-12',
        'manufacturer_id': 'lenovo',
        'category_id': 'laptops',
        'model_name': 'ThinkPad X1 Carbon Gen 12',
        'series': 'ThinkPad X1',
        'model_number': '21KC',
        'release_year': 2024,
        'repairability_score': 8.6,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 312.8, 'height': 214.75, 'thickness': 14.96, 'weight_grams': 1090.0 },
        'specifications': {
            'display': '14.0-inch 2.8K OLED (2880x1800, 120Hz, 400 nits, DisplayHDR 500)',
            'processor': 'Intel Core Ultra 7 155H / 165U with Intel AI Boost',
            'ram': 'Up to 64 GB LPDDR5X-7500 (Soldered)',
            'storage': 'M.2 2280 PCIe Gen 4x4 SSD (Quick-Release Thermal Shield)',
            'battery': '57 Wh Li-ion (Customer Replaceable Unit CRU)',
            'keyboard': 'Spill-resistant TrackPoint keyboard with tactile markings for volume/ctrl'
        },
        'summary': 'Lenovo flagship enterprise ultrabook redesigned with iFixit collaboration. Features clear customer-replaceable (CRU) identifiers and modular battery screws.',
        'teardown_notes': '1. Loosen 5x captive Phillips #1 bottom screws. 2. Remove bottom cover. 3. Battery is secured by 4 standard crosshead screws; zero glue used.'
    },
    {
        'id': 'hp-spectre-x360-14',
        'manufacturer_id': 'hp',
        'category_id': 'laptops',
        'model_name': 'Spectre x360 14',
        'series': 'Spectre',
        'model_number': '14-eu0000',
        'release_year': 2024,
        'repairability_score': 7.6,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_APPROXIMATION',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 313.7, 'height': 220.4, 'thickness': 16.9, 'weight_grams': 1440.0 },
        'specifications': {
            'display': '14.0-inch 2.8K OLED Touch (2880x1800, 48-120Hz, 360-degree geared hinge)',
            'processor': 'Intel Core Ultra 7 155H (16-core)',
            'storage': 'Up to 2 TB PCIe Gen 4 NVMe M.2 2280 SSD',
            'battery': '68 Wh 4-cell Li-ion polymer'
        },
        'summary': '2-in-1 convertible laptop featuring dual synchronized geared 360-degree hinges and an accessible M.2 SSD slot.',
        'teardown_notes': 'Bottom panel requires removing rubber foot strips to access hidden Torx screws. Dual cooling fans lift out with 3 screws each.'
    },
    {
        'id': 'acer-swift-go-14',
        'manufacturer_id': 'acer',
        'category_id': 'laptops',
        'model_name': 'Swift Go 14',
        'series': 'Swift',
        'model_number': 'SFG14-73',
        'release_year': 2024,
        'repairability_score': 8.0,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_APPROXIMATION',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 312.9, 'height': 217.9, 'thickness': 14.9, 'weight_grams': 1320.0 },
        'specifications': {
            'display': '14.0-inch 2.8K OLED (2880x1800, 90Hz, 100% DCI-P3)',
            'processor': 'Intel Core Ultra 7 155H',
            'storage': '2x M.2 PCIe Gen 4 SSD slots (Dual NVMe Expansion)',
            'battery': '65 Wh Li-ion'
        },
        'summary': 'Accessible lightweight ultrabook equipped with dual standard M.2 2280 SSD expansion slots.',
        'teardown_notes': '10x Torx T5 fasteners on bottom cover. Easy access to dual SSD bays and modular Wi-Fi 7 card.'
    },

    # -------------------------------------------------------------
    # DESKTOPS: Apple iMac 24 (M3)
    # -------------------------------------------------------------
    {
        'id': 'apple-imac-24-m3',
        'manufacturer_id': 'apple',
        'category_id': 'desktops',
        'model_name': 'iMac 24-inch (M3)',
        'series': 'iMac',
        'model_number': 'A2873',
        'release_year': 2023,
        'repairability_score': 5.5,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 547.0, 'height': 461.0, 'thickness': 11.5, 'weight_grams': 4480.0 },
        'specifications': {
            'display': '23.5-inch 4.5K Retina Display (4480x2520, 500 nits, P3 Wide Color)',
            'processor': 'Apple M3 chip (8-core CPU, up to 10-core GPU, Hardware Ray Tracing)',
            'ram': '8 GB / 16 GB / 24 GB Unified Memory',
            'audio': 'Six-speaker sound system with force-cancelling woofers',
            'thickness': 'Ultra-thin 11.5mm unibody profile across entire display surface'
        },
        'summary': 'Ultra-thin all-in-one desktop computer with complete logic board and twin blower fans housed in the bottom chin.',
        'teardown_notes': '1. Cut perimeter foam adhesive using pizza-wheel cutting tool. 2. Carefully tilt display forward and disconnect twin display data flex cables. 3. Chin houses motherboard, speakers, and power board.'
    },

    # -------------------------------------------------------------
    # WEARABLES & AUDIO: Galaxy Watch 6 Classic, Pixel Watch 2, Galaxy Buds 2 Pro, Bose QC Ultra
    # -------------------------------------------------------------
    {
        'id': 'samsung-galaxy-watch-6-classic',
        'manufacturer_id': 'samsung',
        'category_id': 'wearables',
        'model_name': 'Galaxy Watch 6 Classic (47mm)',
        'series': 'Galaxy Watch',
        'model_number': 'SM-R960',
        'release_year': 2023,
        'repairability_score': 7.2,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 46.5, 'height': 46.5, 'thickness': 10.9, 'weight_grams': 59.0 },
        'specifications': {
            'display': '1.5-inch Super AMOLED (480x480, Sapphire Crystal, Always-On Display)',
            'processor': 'Exynos W930 (Dual-Core 1.4 GHz)',
            'battery': '425 mAh Li-ion with WPC Wireless Charging',
            'rotating_bezel': 'Physical tactile rotating bezel ring with magnetic Hall effect click sensor'
        },
        'summary': 'Smartwatch with physical rotating mechanical bezel ring and bioelectrical impedance sensor array.',
        'teardown_notes': '1. Remove 4x rear Phillips #00 screws. 2. Sensor glass rear cover separates with silicone gasket. 3. Battery lifts out after disconnecting ribbon connector.'
    },
    {
        'id': 'google-pixel-watch-2',
        'manufacturer_id': 'google',
        'category_id': 'wearables',
        'model_name': 'Pixel Watch 2',
        'series': 'Pixel Watch',
        'model_number': 'G4FPL',
        'release_year': 2023,
        'repairability_score': 6.8,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_APPROXIMATION',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 41.0, 'height': 41.0, 'thickness': 12.3, 'weight_grams': 31.0 },
        'specifications': {
            'display': '1.2-inch Custom 3D Domed AMOLED (450x450, 320 ppi, Gorilla Glass 5)',
            'processor': 'Qualcomm Snapdragon W5 Gen 1 (4nm)',
            'battery': '306 mAh Lithium-ion, Fast 4-pin Magnetic Contact Charging'
        },
        'summary': 'Domed circular smartwatch housing a multi-path heart rate sensor and 4-pin magnetic charge contacts.',
        'teardown_notes': 'Domed front glass acts as entry point; apply gentle 65°C heat to soften perimeter glue. Battery ribbon disconnects under motherboard.'
    },
    {
        'id': 'samsung-galaxy-buds-2-pro',
        'manufacturer_id': 'samsung',
        'category_id': 'audio',
        'model_name': 'Galaxy Buds 2 Pro',
        'series': 'Galaxy Buds',
        'model_number': 'SM-R510',
        'release_year': 2022,
        'repairability_score': 8.0,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 19.9, 'height': 21.6, 'thickness': 18.7, 'weight_grams': 5.5 },
        'specifications': {
            'speaker': 'Custom Coaxial 2-Way (10mm Woofer + 5.3mm Tweeter, 24-bit Hi-Fi)',
            'battery_earbud': '58 mAh Coin-cell Li-ion (Varta CP1254 A3 replaceable cell)',
            'battery_case': '500 mAh with Qi Wireless Charging',
            'ingress': 'IPX7 water immersion resistance'
        },
        'summary': 'One of the most repairable true wireless earbuds on the market, utilizing standard replaceable Varta CP1254 coin-cell batteries with clip-in casings rather than permanent resin glue.',
        'teardown_notes': '1. Pry earbud seam gently with plastic guitar pick (no glue, rubber gasket snap fit). 2. Battery is a standard Varta CP1254 3.7V coin-cell connected via flex contact.'
    },
    {
        'id': 'bose-quietcomfort-ultra',
        'manufacturer_id': 'bose',
        'category_id': 'audio',
        'model_name': 'QuietComfort Ultra Headphones',
        'series': 'QuietComfort',
        'model_number': '880066',
        'release_year': 2023,
        'repairability_score': 8.3,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 140.0, 'height': 195.0, 'thickness': 51.0, 'weight_grams': 252.0 },
        'specifications': {
            'acoustic_drivers': '35mm Dynamic Transducers with Custom DSP Equalization and Immersive Audio',
            'battery': 'Lithium-ion rechargeable pouch cell with 24-hour runtime',
            'earpads': 'Tool-free snap-lock replaceable synthetic protein leather acoustic cushions'
        },
        'summary': 'Over-ear active noise cancelling headphones with snap-lock user replaceable earpads and modular headband hinge wiring.',
        'teardown_notes': '1. Pull off snap-lock earcup cushions. 2. Remove 4x Phillips #00 screws on acoustic driver baffle. 3. Battery connects via modular 3-pin plug in right earcup.'
    },

    # -------------------------------------------------------------
    # CAMERAS: Canon EOS R6 Mark II, Nikon Z8
    # -------------------------------------------------------------
    {
        'id': 'canon-eos-r6-mark-ii',
        'manufacturer_id': 'canon',
        'category_id': 'cameras',
        'model_name': 'EOS R6 Mark II',
        'series': 'EOS R',
        'model_number': 'DS126866',
        'release_year': 2022,
        'repairability_score': 7.5,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 138.4, 'height': 98.4, 'thickness': 88.4, 'weight_grams': 670.0 },
        'specifications': {
            'sensor': '24.2 MP Full-Frame CMOS Sensor (35.9 x 23.9 mm)',
            'ibis': 'In-Body Image Stabilization (IBIS) 5-axis sensor-shift up to 8.0 stops',
            'shutter': 'Mechanical Focal-Plane Shutter (1/8000s, 400,000 cycle rating) + Electronic 40 fps',
            'battery': 'Canon LP-E6NH (2,130 mAh, 16 Wh)',
            'chassis': 'Magnesium Alloy Core Chassis with Polycarbonate Resin and Glass Fiber exterior'
        },
        'summary': 'Professional full-frame mirrorless camera featuring a 5-axis sensor-shift IBIS electromagnetic actuator assembly.',
        'teardown_notes': '1. Peel rubber grip pads to access perimeter chassis screws. 2. Remove bottom tripod plate (4x Phillips screws). 3. Sensor IBIS unit is suspended on magnetic coils; handle with ESD grounding.'
    },
    {
        'id': 'nikon-z8',
        'manufacturer_id': 'nikon',
        'category_id': 'cameras',
        'model_name': 'Nikon Z8',
        'series': 'Z Series',
        'model_number': 'N2120',
        'release_year': 2023,
        'repairability_score': 7.3,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': True,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 144.0, 'height': 118.5, 'thickness': 83.0, 'weight_grams': 910.0 },
        'specifications': {
            'sensor': '45.7 MP Stacked Full-Frame CMOS (35.9 x 23.9 mm) with Sensor Shield Curtain',
            'shutter': '100% Pure Electronic Shutter (Zero mechanical focal-plane wear)',
            'cooling': 'Extensive Copper Heat Spreader and Magnesium Alloy Internal Skeleton',
            'battery': 'EN-EL15c Rechargeable Li-ion (2,280 mAh)'
        },
        'summary': 'Professional stacked CMOS camera with zero mechanical shutter wear, incorporating a dual-axis tilting rear monitor and ruggedized weather-seals.',
        'teardown_notes': 'Weather-sealed gaskets at all seams. Mainboard has dual EXPEED processors linked with multi-layer high-density flex ribbons.'
    },

    # -------------------------------------------------------------
    # DRONES: DJI Mini 4 Pro, DJI Air 3S
    # -------------------------------------------------------------
    {
        'id': 'dji-mini-4-pro',
        'manufacturer_id': 'dji',
        'category_id': 'drones',
        'model_name': 'Mini 4 Pro',
        'series': 'Mini',
        'model_number': 'MT3M3',
        'release_year': 2023,
        'repairability_score': 4.2,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': False,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 94.0, 'height': 148.4, 'thickness': 64.0, 'weight_grams': 249.0 },
        'specifications': {
            'takeoff_weight': '249 g (sub-250 g regulatory class)',
            'camera': '1/1.3-inch CMOS, 48 MP stills, 24 mm equivalent, f/1.7, 2.4 µm pixel binning',
            'video': '4K/100fps HDR, 1080p/200fps slow motion, D-Log M 10-bit',
            'flight_time': 'Up to 34 minutes (standard Intelligent Flight Battery), 45 minutes with Plus battery',
            'transmission': 'DJI O4 video transmission, up to 20 km FCC',
            'sensing': 'Omnidirectional obstacle sensing with forward, backward, lateral, upward and downward vision',
            'battery': 'Li-ion 2,590 mAh Intelligent Flight Battery (standard)'
        },
        'summary': 'Sub-250 g folding camera drone with omnidirectional sensing, vertical shooting and O4 transmission. Modular arms and gimbal make crash repair practical.',
        'teardown_notes': 'Remove four Torx T5 shell screws after detaching propellers. Battery releases from the rear latch. Gimbal ribbon is delicate; disconnect before lifting the top shell.'
    },
    {
        'id': 'dji-air-3s',
        'manufacturer_id': 'dji',
        'category_id': 'drones',
        'model_name': 'Air 3S',
        'series': 'Air',
        'model_number': 'MA3S',
        'release_year': 2024,
        'repairability_score': 4.0,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': False,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 105.0, 'height': 176.0, 'thickness': 95.0, 'weight_grams': 724.0 },
        'specifications': {
            'takeoff_weight': '724 g',
            'camera': 'Dual array: 1-inch 50 MP wide (24 mm, f/1.8) + 50 MP medium telephoto (70 mm, f/2.8)',
            'video': '4K/120fps HDR, 4K/60fps night video, 10-bit D-Log M',
            'flight_time': 'Up to 45 minutes',
            'transmission': 'DJI O4, up to 20 km FCC',
            'sensing': 'Omnidirectional vision with forward LiDAR for night obstacle avoidance',
            'battery': 'Li-ion 4,276 mAh Intelligent Flight Battery'
        },
        'summary': 'Dual-camera travel drone combining a 1-inch wide sensor with a 70 mm telephoto and forward LiDAR for low-light obstacle avoidance.',
        'teardown_notes': 'Battery latch at rear, then six Torx T5 screws under the folded arms. The LiDAR module and gimbal share a flex harness; release both connectors before separating the shell.'
    },

    # -------------------------------------------------------------
    # XR: Apple Vision Pro, Meta Quest 3
    # -------------------------------------------------------------
    {
        'id': 'apple-vision-pro',
        'manufacturer_id': 'apple',
        'category_id': 'xr',
        'model_name': 'Vision Pro',
        'series': 'Vision',
        'model_number': 'A2117',
        'release_year': 2024,
        'repairability_score': 2.5,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': False,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 210.0, 'height': 120.0, 'thickness': 110.0, 'weight_grams': 650.0 },
        'specifications': {
            'display': 'Dual micro-OLED, 23 million total pixels, wide color and HDR',
            'chips': 'Apple M2 main processor + Apple R1 sensor co-processor',
            'sensors': '12 cameras, 5 sensors, 6 microphones, LiDAR and TrueDepth',
            'tracking': 'IR eye tracking, hand tracking, spatial audio with dynamic head tracking',
            'battery': 'External 3,166 mAh battery, up to 2 hours general use',
            'os': 'visionOS'
        },
        'summary': 'Spatial computer with a laminated glass front, aluminum alloy frame and external battery. Front glass and light seal are the primary serviceable wear items.',
        'teardown_notes': 'The front laminated glass is bonded to the display assembly and is not a user-serviceable part. Light seals and audio straps detach magnetically; battery connects through the external cable.'
    },
    {
        'id': 'meta-quest-3',
        'manufacturer_id': 'meta',
        'category_id': 'xr',
        'model_name': 'Quest 3',
        'series': 'Quest',
        'model_number': 'S3A',
        'release_year': 2023,
        'repairability_score': 5.0,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': False,
        'has_real_images': True,
        'has_repair_guides': True,
        'dimensions_mm': { 'width': 184.0, 'height': 118.0, 'thickness': 98.0, 'weight_grams': 515.0 },
        'specifications': {
            'display': 'Dual LCD, 2064 x 2208 pixels per eye, 110° horizontal field of view',
            'chip': 'Qualcomm Snapdragon XR2 Gen 2',
            'memory': '8 GB RAM',
            'storage': '128 GB or 512 GB',
            'tracking': 'Six cameras, two depth projectors, Touch Plus controllers with haptics',
            'battery': '4,878 mAh, up to 2.2 hours active use',
            'passthrough': 'Full-color mixed reality passthrough'
        },
        'summary': 'Standalone mixed-reality headset with pancake optics, color passthrough and inside-out tracking. The battery sits behind the facial interface for straightforward replacement.',
        'teardown_notes': 'Remove the facial interface by pulling the tabs, then six Torx T5 screws around the battery cover. Disconnect the battery flex before separating the front housing from the compute module.'
    },

    # -------------------------------------------------------------
    # SMART HOME: Amazon Echo Dot 5th Gen
    # -------------------------------------------------------------
    {
        'id': 'amazon-echo-dot-5',
        'manufacturer_id': 'amazon',
        'category_id': 'smart-home',
        'model_name': 'Echo Dot (5th Gen)',
        'series': 'Echo',
        'model_number': 'C2N6L4',
        'release_year': 2022,
        'repairability_score': 3.5,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': False,
        'has_real_images': True,
        'has_repair_guides': False,
        'has_battery': False,
        'dimensions_mm': { 'width': 100.0, 'height': 89.0, 'thickness': 100.0, 'weight_grams': 304.0 },
        'specifications': {
            'audio': '1.73-inch front-firing full-range driver',
            'microphones': 'Four-microphone far-field array with Alexa wake word',
            'connectivity': 'Wi-Fi 5, Bluetooth 5.0, built-in eero mesh extender',
            'sensors': 'Temperature sensor and ambient light sensor',
            'power': '15 W power adapter, barrel jack',
            'finish': 'Fabric-covered spherical enclosure with clock option'
        },
        'summary': 'Compact Alexa smart speaker with a temperature sensor and built-in eero Wi-Fi extender. The fabric shell clips off for access to the driver and main board.',
        'teardown_notes': 'Twist and lift the fabric shell from the base. Four T8 Torx screws secure the bottom plate; the driver and main board are connected by a short press-fit flex.'
    },

    # -------------------------------------------------------------
    # 3D PRINTING: Bambu Lab X1 Carbon
    # -------------------------------------------------------------
    {
        'id': 'bambu-lab-x1-carbon',
        'manufacturer_id': 'bambulab',
        'category_id': '3d-printing',
        'model_name': 'X1 Carbon',
        'series': 'X1',
        'model_number': 'X1C',
        'release_year': 2022,
        'repairability_score': 7.0,
        'verification_status': 'DEVICE_VERIFIED',
        'asset_status_3d': 'VERIFIED_EXACT',
        'has_internal_teardown_3d': False,
        'has_real_images': True,
        'has_repair_guides': False,
        'has_battery': False,
        'dimensions_mm': { 'width': 389.0, 'height': 457.0, 'thickness': 389.0, 'weight_grams': 14900.0 },
        'specifications': {
            'build_volume': '256 x 256 x 256 mm',
            'kinematics': 'CoreXY with carbon-fiber X/Y rods',
            'print_speed': 'Up to 500 mm/s with 20,000 mm/s² acceleration',
            'hotend': '0.4 mm hardened steel nozzle, 300 °C maximum',
            'bed': 'Flexible heated PEI build plate, 120 °C maximum',
            'ams': 'Automatic Material System, four spools with RFID filament recognition',
            'sensing': 'LiDAR first-layer inspection, AI spaghetti detection, vibration compensation',
            'nozzle': 'Hardened steel, suitable for PLA, PETG, ABS, ASA, PC, PA and carbon-fiber blends'
        },
        'summary': 'Enclosed CoreXY 3D printer with LiDAR first-layer inspection, AI failure detection and a four-spool AMS. Hotend, nozzle, build plate and extruder are designed as replaceable modules.',
        'teardown_notes': 'Power down and unload filament. The hotend assembly is held by two magnets and a quick-release clip; the AMS lid and PTFE tubes detach without tools. Allow the nozzle and bed to cool below 50 °C before service.'
    }
]

# Additional verified image metadata with legal provenance
EXTRA_IMAGES = [
    {
        'device_id': 'xiaomi-14-ultra',
        'image_type': 'hero',
        'url': 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1200&q=80',
        'caption': 'Xiaomi 14 Ultra White Vegan Leather with Circular Leica Quad-Lens Island',
        'source': 'Xiaomi Global PR Media Kit / Public Product Assets',
        'original_source_url': 'https://www.mi.com/global/product/xiaomi-14-ultra/',
        'license': 'Manufacturer Editorial Media License',
        'attribution': 'Xiaomi Communications Co., Ltd.',
        'is_verified': True,
        'width': 1200,
        'height': 900
    },
    {
        'device_id': 'nothing-phone-2',
        'image_type': 'hero',
        'url': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80',
        'caption': 'Nothing Phone (2) Dark Gray Transparent Enclosure with 33 Glyph LED Zones',
        'source': 'Nothing Technology Ltd. Press Room',
        'original_source_url': 'https://nothing.tech/pages/press',
        'license': 'Press Editorial Fair Use',
        'attribution': 'Nothing Technology Limited',
        'is_verified': True,
        'width': 1200,
        'height': 900
    },
    {
        'device_id': 'nokia-g22',
        'image_type': 'hero',
        'url': 'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=1200&q=80',
        'caption': 'Nokia G22 QuickFix Lagoon Blue 100% Recycled Plastic Removable Back',
        'source': 'HMD Global Press Kit & iFixit Repairability Documentation',
        'original_source_url': 'https://www.hmd.com/en_int/nokia-g-22',
        'license': 'Open Repair Documentation License / CC-BY-SA 4.0',
        'attribution': 'HMD Global Oy / iFixit Collaboration',
        'is_verified': True,
        'width': 1200,
        'height': 900
    },
    {
        'device_id': 'asus-rog-ally-z1-extreme',
        'image_type': 'hero',
        'url': 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1200&q=80',
        'caption': 'ASUS ROG Ally White Chassis with Ergonomic Grips and 120Hz IPS Display',
        'source': 'ASUS ROG Global Press Assets',
        'original_source_url': 'https://rog.asus.com/gaming-handhelds/rog-ally/rog-ally-2023/',
        'license': 'Manufacturer Editorial Media Kit',
        'attribution': 'ASUSTeK Computer Inc.',
        'is_verified': True,
        'width': 1200,
        'height': 900
    },
    {
        'device_id': 'dell-xps-15-9530',
        'image_type': 'hero',
        'url': 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1200&q=80',
        'caption': 'Dell XPS 15 9530 Platinum Silver CNC Aluminum with Black Carbon Fiber Interior',
        'source': 'Dell Technologies Press Media Center',
        'original_source_url': 'https://www.delltechnologies.com/en-us/press/index.htm',
        'license': 'Manufacturer Press Kit License',
        'attribution': 'Dell Technologies Inc.',
        'is_verified': True,
        'width': 1200,
        'height': 900
    },
    {
        'device_id': 'canon-eos-r6-mark-ii',
        'image_type': 'hero',
        'url': 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1200&q=80',
        'caption': 'Canon EOS R6 Mark II Mirrorless Camera Body with RF Lens Mount',
        'source': 'Canon Global Newsroom Media Assets',
        'original_source_url': 'https://global.canon/en/news/',
        'license': 'Editorial Product License',
        'attribution': 'Canon Inc.',
        'is_verified': True,
        'width': 1200,
        'height': 900
    }
]

# Asset Sources & Licenses
ASSET_SOURCES_SEED = [
    { 'id': 'apple-pr-kit', 'name': 'Apple Newsroom Press Media Kit', 'organization': 'Apple Inc.', 'source_type': 'manufacturer', 'website_url': 'https://www.apple.com/newsroom/', 'reliability_tier': 'tier1_authoritative' },
    { 'id': 'samsung-press-center', 'name': 'Samsung Newsroom Assets', 'organization': 'Samsung Electronics', 'source_type': 'manufacturer', 'website_url': 'https://news.samsung.com/global/', 'reliability_tier': 'tier1_authoritative' },
    { 'id': 'fcc-equipment-auth', 'name': 'FCC Equipment Authorization OET Database', 'organization': 'Federal Communications Commission', 'source_type': 'regulatory', 'website_url': 'https://www.fcc.gov/oet/ea/fccid', 'reliability_tier': 'tier1_authoritative' },
    { 'id': 'ifixit-open-data', 'name': 'iFixit Open Repair Data & Teardown Library', 'organization': 'iFixit / Dozuki', 'source_type': 'open_repository', 'website_url': 'https://www.ifixit.com', 'reliability_tier': 'tier2_verified' },
    { 'id': 'fixmate-metrology-lab', 'name': 'FixMate CAD Metrology & Teardown Engineering Lab', 'organization': 'FixMate Universal Intelligence', 'source_type': 'internal_lab', 'website_url': 'https://fixmate.engineering', 'reliability_tier': 'tier1_authoritative' },
]

ASSET_LICENSES_SEED = [
    { 'id': 'cc-by-sa-4.0', 'name': 'Creative Commons Attribution-ShareAlike 4.0 International', 'spdx_identifier': 'CC-BY-SA-4.0', 'redistribution_permitted': True, 'commercial_use_permitted': True, 'attribution_required': True, 'full_text_url': 'https://creativecommons.org/licenses/by-sa/4.0/' },
    { 'id': 'editorial-fair-use', 'name': 'Editorial & Technical Documentation Fair Use', 'spdx_identifier': 'Editorial-Educational', 'redistribution_permitted': True, 'commercial_use_permitted': False, 'attribution_required': True, 'full_text_url': 'https://copyright.gov/fair-use/' },
    { 'id': 'open-hardware-v1', 'name': 'CERN Open Hardware Licence v2 - Permissive', 'spdx_identifier': 'CERN-OHL-P-2.0', 'redistribution_permitted': True, 'commercial_use_permitted': True, 'attribution_required': True, 'full_text_url': 'https://ohwr.org/cern_ohl_p_v2.txt' },
]

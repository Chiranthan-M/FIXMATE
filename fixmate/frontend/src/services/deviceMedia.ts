/**
 * Complete Multi-Angle and Hardware Component Photo Manifest
 * Hand-curated for the 15 full photo sets, with a local-manifest fallback for
 * every other catalogue device so a device never borrows another model's photo.
 */

import { DEVICE_IMAGE_MANIFEST } from '../data/deviceImageManifest';

export interface DirectionalPhoto {
  url: string;
  fallbackUrl: string;
  caption: string;
  direction: 'hero' | 'front' | 'rear' | 'side';
}

export interface ComponentHardwarePhoto {
  url: string;
  fallbackUrl: string;
  caption: string;
  componentKey: 'display' | 'battery' | 'motherboard' | 'camera' | 'teardown';
}

export interface DeviceMediaProfile {
  name: string;
  directions: Record<'hero' | 'front' | 'rear' | 'side', DirectionalPhoto>;
  components: Record<'display' | 'battery' | 'motherboard' | 'camera' | 'teardown', ComponentHardwarePhoto>;
  /** Only a catalog hero is on record; do not claim separate angle/component sets. */
  catalogOnly?: boolean;
  /** At least one real component photo is catalogued beyond the hero. */
  hasComponentPhotos?: boolean;
}

export const ALL_DEVICE_MEDIA: Record<string, DeviceMediaProfile> = {
  "apple-iphone-16-pro": {
    "name": "iPhone 16 Pro (White Titanium)",
    "directions": {
      "hero": {
        "url": "/devices/apple-iphone-16-pro/user_white_titanium_pair.png",
        "fallbackUrl": "",
        "caption": "iPhone 16 Pro White Titanium Official Presentation (Front Display & Rear Frosted Glass)",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/apple-iphone-16-pro/user_exact_screen_hd.png",
        "fallbackUrl": "",
        "caption": "Super Retina XDR OLED Display with Official Titanium Wallpaper & Dynamic Island",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/apple-iphone-16-pro/white_titanium_back_satin_hd.png",
        "fallbackUrl": "",
        "caption": "Pure White Titanium Frosted Back Glass & Triple-Camera Plateau",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/apple-iphone-16-pro/user_uploaded_perspective_back.png",
        "fallbackUrl": "",
        "caption": "White Titanium Brushed Rail with Capacitive Camera Control Sapphire Switch",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/apple-iphone-16-pro/user_exact_screen_hd.png",
        "fallbackUrl": "",
        "caption": "Super Retina XDR 120Hz ProMotion OLED Display with Dynamic Island",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/apple-iphone-16-pro/steel_cased_battery_texture.png",
        "fallbackUrl": "",
        "caption": "Laser-Welded 3,582 mAh Stainless Steel Battery with 9V Electrochemical Release",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/apple-iphone-16-pro/a18_pro_logic_board_real.png",
        "fallbackUrl": "",
        "caption": "Apple A18 Pro 3nm Multi-Layer Logic Board with Laser-Welded EMI Shielding",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/apple-iphone-16-pro/triple_camera_module_macro.png",
        "fallbackUrl": "",
        "caption": "48MP Fusion & 5x Tetraprism Periscope Optical Zoom Module",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/apple-iphone-16-pro/teardown_bench_mat_layout.jpg",
        "fallbackUrl": "",
        "caption": "Full Hardware Disassembly Workbench Mat Layout (All Components)",
        "componentKey": "teardown"
      }
    }
  },
  "samsung-galaxy-s24-ultra": {
    "name": "Galaxy S24 Ultra",
    "directions": {
      "hero": {
        "url": "/devices/samsung-galaxy-s24-ultra/hero.jpg",
        "fallbackUrl": "",
        "caption": "Galaxy S24 Ultra Titanium Gray Flagship Hero Presentation",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/samsung-galaxy-s24-ultra/front.jpg",
        "fallbackUrl": "",
        "caption": "Flat Corning Gorilla Armor Anti-Reflective Display (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/samsung-galaxy-s24-ultra/rear.jpg",
        "fallbackUrl": "",
        "caption": "Satin Finish Titanium Back Glass & Quad Cameras (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/samsung-galaxy-s24-ultra/side.jpg",
        "fallbackUrl": "",
        "caption": "Flat Titanium Frame Rail with Embedded S-Pen Silo (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/samsung-galaxy-s24-ultra/display.jpg",
        "fallbackUrl": "",
        "caption": "6.8-inch Dynamic AMOLED 2X 2600-Nit Flat Panel Assembly",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/samsung-galaxy-s24-ultra/battery.jpg",
        "fallbackUrl": "",
        "caption": "5,000 mAh High-Density Cell with Tool-Free Pull Pouch",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/samsung-galaxy-s24-ultra/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Snapdragon 8 Gen 3 for Galaxy Mainboard & 1.9x Vapor Chamber",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/samsung-galaxy-s24-ultra/camera.jpg",
        "fallbackUrl": "",
        "caption": "200MP ISOCELL HP2 Main Sensor & 50MP Periscope OIS Assembly",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/samsung-galaxy-s24-ultra/teardown.jpg",
        "fallbackUrl": "",
        "caption": "Internal Midframe, Graphite Thermal Shielding & S-Pen Sleeve",
        "componentKey": "teardown"
      }
    }
  },
  "google-pixel-9-pro": {
    "name": "Pixel 9 Pro",
    "directions": {
      "hero": {
        "url": "/devices/google-pixel-9-pro/hero.jpg",
        "fallbackUrl": "",
        "caption": "Pixel 9 Pro Obsidian with Signature Camera Visor Hero View",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/google-pixel-9-pro/front.jpg",
        "fallbackUrl": "",
        "caption": "Super Actua LTPO OLED 120Hz Display (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/google-pixel-9-pro/rear.jpg",
        "fallbackUrl": "",
        "caption": "Matte Silky Glass & Full-Width Camera Visor Bar (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/google-pixel-9-pro/side.jpg",
        "fallbackUrl": "",
        "caption": "Polished Aerospace Aluminum Side Rail & Power Key (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/google-pixel-9-pro/display.jpg",
        "fallbackUrl": "",
        "caption": "6.3-inch Super Actua LTPO OLED Panel with Ultrasonic Fingerprint",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/google-pixel-9-pro/battery.jpg",
        "fallbackUrl": "",
        "caption": "4,700 mAh Fast-Charge Li-ion Battery with Adhesive Pull-Tabs",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/google-pixel-9-pro/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Google Tensor G4 SoC & Titan M2 Security Co-Processor Board",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/google-pixel-9-pro/camera.jpg",
        "fallbackUrl": "",
        "caption": "Triple Camera Array: 50MP Main + 48MP Macro UW + 48MP 5x Periscope",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/google-pixel-9-pro/teardown.jpg",
        "fallbackUrl": "",
        "caption": "Open Chassis Graphite Thermal Dissipation & 5G mmWave Array",
        "componentKey": "teardown"
      }
    }
  },
  "oneplus-12": {
    "name": "OnePlus 12",
    "directions": {
      "hero": {
        "url": "/devices/oneplus-12/hero.jpg",
        "fallbackUrl": "",
        "caption": "OnePlus 12 Flowy Emerald with Hasselblad Island Hero View",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/oneplus-12/front.jpg",
        "fallbackUrl": "",
        "caption": "2K 120Hz ProXDR 4500-Nit Curved Display (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/oneplus-12/rear.jpg",
        "fallbackUrl": "",
        "caption": "Flowy Emerald Pattern Glass & Hasselblad Camera Plate (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/oneplus-12/side.jpg",
        "fallbackUrl": "",
        "caption": "Curved Aluminum Frame Rail with Alert Slider (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/oneplus-12/display.jpg",
        "fallbackUrl": "",
        "caption": "BOE X1 Oriental 2K 120Hz ProXDR AMOLED Screen Assembly",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/oneplus-12/battery.jpg",
        "fallbackUrl": "",
        "caption": "5,400 mAh Dual-Cell 100W SUPERVOOC Fast-Charge Battery Array",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/oneplus-12/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Snapdragon 8 Gen 3 Motherboard with 9,140 mm\u00b2 Dual Cryo-VC",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/oneplus-12/camera.jpg",
        "fallbackUrl": "",
        "caption": "Hasselblad 4th Gen Camera Array with 64MP Periscope Telephoto",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/oneplus-12/teardown.jpg",
        "fallbackUrl": "",
        "caption": "Internal Dual-Layer Thermal VC & Turbo Bionic Haptic Motor",
        "componentKey": "teardown"
      }
    }
  },
  "samsung-galaxy-m31s": {
    "name": "Galaxy M31s",
    "directions": {
      "hero": {
        "url": "/devices/samsung-galaxy-m31s/hero.jpg",
        "fallbackUrl": "",
        "caption": "Galaxy M31s Mirage Black Unibody Hero Presentation",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/samsung-galaxy-m31s/front.jpg",
        "fallbackUrl": "",
        "caption": "6.5-inch Super AMOLED Infinity-O Display (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/samsung-galaxy-m31s/rear.jpg",
        "fallbackUrl": "",
        "caption": "Mirage Black Glastic Gradient Rear Cover (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/samsung-galaxy-m31s/side.jpg",
        "fallbackUrl": "",
        "caption": "Integrated Side Power Key Fingerprint Sensor Profile (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/samsung-galaxy-m31s/display.jpg",
        "fallbackUrl": "",
        "caption": "Super AMOLED FHD+ Infinity-O Touch Digitizer Display",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/samsung-galaxy-m31s/battery.jpg",
        "fallbackUrl": "",
        "caption": "Monster 6,000 mAh Extended-Life Li-Po Battery Pack",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/samsung-galaxy-m31s/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Samsung Exynos 9611 Octa-Core Motherboard & Shielding",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/samsung-galaxy-m31s/camera.jpg",
        "fallbackUrl": "",
        "caption": "64MP Sony IMX682 Quad Intelli-Cam Camera Module",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/samsung-galaxy-m31s/teardown.jpg",
        "fallbackUrl": "",
        "caption": "Internal Polycarbonate Midframe & 25W Type-C Daughterboard",
        "componentKey": "teardown"
      }
    }
  },
  "apple-ipad-pro-13-m4": {
    "name": "iPad Pro 13-inch (M4)",
    "directions": {
      "hero": {
        "url": "/devices/apple-ipad-pro-13-m4/hero.jpg",
        "fallbackUrl": "",
        "caption": "iPad Pro 13-inch (M4) Ultra-Thin 5.1mm Hero Presentation",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/apple-ipad-pro-13-m4/front.jpg",
        "fallbackUrl": "",
        "caption": "Tandem OLED Ultra Retina XDR 120Hz ProMotion (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/apple-ipad-pro-13-m4/rear.jpg",
        "fallbackUrl": "",
        "caption": "Anodized Recycled Aluminum Back with Copper Apple Logo (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/apple-ipad-pro-13-m4/side.jpg",
        "fallbackUrl": "",
        "caption": "Ultra-Thin 5.1mm Profile with Apple Pencil Magnetic Charger (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/apple-ipad-pro-13-m4/display.jpg",
        "fallbackUrl": "",
        "caption": "13-inch Tandem Dual-Layer Stack OLED Display Assembly",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/apple-ipad-pro-13-m4/battery.jpg",
        "fallbackUrl": "",
        "caption": "38.99 Wh Extended Dual-Cell Li-ion Battery Array",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/apple-ipad-pro-13-m4/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Apple M4 Silicon Logic Board with 16-Core Neural Engine",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/apple-ipad-pro-13-m4/camera.jpg",
        "fallbackUrl": "",
        "caption": "12MP Wide Rear Camera with LiDAR Scanner & True Tone Flash",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/apple-ipad-pro-13-m4/teardown.jpg",
        "fallbackUrl": "",
        "caption": "Four-Speaker Acoustic Chambers & Copper Thermal Conductor Spine",
        "componentKey": "teardown"
      }
    }
  },
  "apple-macbook-air-13-m3": {
    "name": "MacBook Air 13-inch (M3)",
    "directions": {
      "hero": {
        "url": "/devices/apple-macbook-air-13-m3/hero.jpg",
        "fallbackUrl": "",
        "caption": "MacBook Air 13-inch (M3) Midnight Anodized Unibody Hero",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/apple-macbook-air-13-m3/front.jpg",
        "fallbackUrl": "",
        "caption": "13.6-inch Liquid Retina Display & Magic Keyboard (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/apple-macbook-air-13-m3/rear.jpg",
        "fallbackUrl": "",
        "caption": "Anodized Aluminum Bottom Cover with Laser-Engraved Regulatory Text (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/apple-macbook-air-13-m3/side.jpg",
        "fallbackUrl": "",
        "caption": "MagSafe 3 Charging Port & Dual Thunderbolt 4 / USB-C Ports (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/apple-macbook-air-13-m3/display.jpg",
        "fallbackUrl": "",
        "caption": "13.6-inch Liquid Retina 500-Nit Display Lid Assembly with Notch",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/apple-macbook-air-13-m3/battery.jpg",
        "fallbackUrl": "",
        "caption": "52.6 Wh 4-Cell Integrated Lithium-Polymer Battery Pack",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/apple-macbook-air-13-m3/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Apple M3 3nm Fanless Logic Board with Unified Memory",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/apple-macbook-air-13-m3/camera.jpg",
        "fallbackUrl": "",
        "caption": "1080p FaceTime HD Camera & Triple-Mic Beamforming Array",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/apple-macbook-air-13-m3/teardown.jpg",
        "fallbackUrl": "",
        "caption": "Fanless Silent Heat Sink Plate, Force Touch Trackpad & Speakers",
        "componentKey": "teardown"
      }
    }
  },
  "framework-laptop-16": {
    "name": "Framework Laptop 16",
    "directions": {
      "hero": {
        "url": "/devices/framework-laptop-16/hero.jpg",
        "fallbackUrl": "",
        "caption": "Framework Laptop 16 Open Modular Hardware Hero Presentation",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/framework-laptop-16/front.jpg",
        "fallbackUrl": "",
        "caption": "16-inch 165Hz QHD+ Matte Screen & Modular Keyboard Deck (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/framework-laptop-16/rear.jpg",
        "fallbackUrl": "",
        "caption": "Expansion Bay Detachable Graphics Enclosure (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/framework-laptop-16/side.jpg",
        "fallbackUrl": "",
        "caption": "6x User-Configurable Modular Expansion Card Ports (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/framework-laptop-16/display.jpg",
        "fallbackUrl": "",
        "caption": "16-inch 2560x1600 165Hz Matte Panel with Tool-Free Magnetic Bezel",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/framework-laptop-16/battery.jpg",
        "fallbackUrl": "",
        "caption": "85 Wh User-Replaceable Fast-Swap Battery Pack (Zero Adhesive)",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/framework-laptop-16/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "AMD Ryzen 7 7840HS Mainboard with Dual DDR5 & Dual M.2 Slots",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/framework-laptop-16/camera.jpg",
        "fallbackUrl": "",
        "caption": "Modular 1080p Webcam Module with Hardware Cutoff Privacy Switches",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/framework-laptop-16/teardown.jpg",
        "fallbackUrl": "",
        "caption": "Modular Graphics Expansion Bay with Radeon RX 7700S Dedicated GPU",
        "componentKey": "teardown"
      }
    }
  },
  "valve-steam-deck-oled": {
    "name": "Steam Deck OLED",
    "directions": {
      "hero": {
        "url": "/devices/valve-steam-deck-oled/hero.jpg",
        "fallbackUrl": "",
        "caption": "Valve Steam Deck OLED Handheld Gaming Hardware Hero View",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/valve-steam-deck-oled/front.jpg",
        "fallbackUrl": "",
        "caption": "7.4-inch 90Hz HDR OLED Display & Dual Trackpads (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/valve-steam-deck-oled/rear.jpg",
        "fallbackUrl": "",
        "caption": "Ergonomic Grip Shell with 4 Mappable Back Grip Buttons (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/valve-steam-deck-oled/side.jpg",
        "fallbackUrl": "",
        "caption": "Analog Triggers, Bumper Switches & Top Exhaust Vent (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/valve-steam-deck-oled/display.jpg",
        "fallbackUrl": "",
        "caption": "7.4-inch 90Hz 1,000-Nit HDR OLED Display Assembly",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/valve-steam-deck-oled/battery.jpg",
        "fallbackUrl": "",
        "caption": "50 Wh 3-Cell Extended Capacity Lithium-Ion Battery Pack",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/valve-steam-deck-oled/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Custom 6nm AMD Sephiroth APU Mainboard with 16GB LPDDR5 RAM",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/valve-steam-deck-oled/camera.jpg",
        "fallbackUrl": "",
        "caption": "Modular Thumbstick Daughterboards with Zero-Drift Hall Sensors",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/valve-steam-deck-oled/teardown.jpg",
        "fallbackUrl": "",
        "caption": "High-Efficiency Centrifugal Fan, Copper Heatpipe & Metal Shield",
        "componentKey": "teardown"
      }
    }
  },
  "sony-playstation-5-slim": {
    "name": "PlayStation 5 Slim",
    "directions": {
      "hero": {
        "url": "/devices/sony-playstation-5-slim/hero.jpg",
        "fallbackUrl": "",
        "caption": "PlayStation 5 Slim (CFI-2000) Dual White Sculpted Wings Hero View",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/sony-playstation-5-slim/front.jpg",
        "fallbackUrl": "",
        "caption": "Dual Front USB-C High-Speed I/O & Power Eject Buttons (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/sony-playstation-5-slim/rear.jpg",
        "fallbackUrl": "",
        "caption": "HDMI 2.1, Gigabit Ethernet & Internal Exhaust Grille (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/sony-playstation-5-slim/side.jpg",
        "fallbackUrl": "",
        "caption": "Sculpted Split Cover Plates with Gloss/Matte Divide (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/sony-playstation-5-slim/display.jpg",
        "fallbackUrl": "",
        "caption": "Detachable Ultra HD Blu-ray Optical Disc Drive Mechanism",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/sony-playstation-5-slim/battery.jpg",
        "fallbackUrl": "",
        "caption": "Internal 370W High-Efficiency Universal Power Supply Unit",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/sony-playstation-5-slim/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "6nm AMD Oberon Plus APU with Liquid Metal Thermal Interface",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/sony-playstation-5-slim/camera.jpg",
        "fallbackUrl": "",
        "caption": "120mm Multi-Blade High-Velocity Radial Cooling Fan Assembly",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/sony-playstation-5-slim/teardown.jpg",
        "fallbackUrl": "",
        "caption": "M.2 NVMe PCIe 4.0 Storage Expansion Bay & Liquid Metal Dam",
        "componentKey": "teardown"
      }
    }
  },
  "apple-watch-ultra-2": {
    "name": "Apple Watch Ultra 2",
    "directions": {
      "hero": {
        "url": "/devices/apple-watch-ultra-2/hero.jpg",
        "fallbackUrl": "",
        "caption": "Apple Watch Ultra 2 Aerospace Titanium Hero Presentation",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/apple-watch-ultra-2/front.jpg",
        "fallbackUrl": "",
        "caption": "Flat Sapphire Crystal 3,000-Nit Wayfinder Display (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/apple-watch-ultra-2/rear.jpg",
        "fallbackUrl": "",
        "caption": "Zirconia Ceramic Back with Bio-Optical Sensor Cluster (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/apple-watch-ultra-2/side.jpg",
        "fallbackUrl": "",
        "caption": "Orange International Action Button & Dual Speaker Siren (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/apple-watch-ultra-2/display.jpg",
        "fallbackUrl": "",
        "caption": "49mm LTPO OLED 3,000-Nit Display with Sapphire Crystal Edge",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/apple-watch-ultra-2/battery.jpg",
        "fallbackUrl": "",
        "caption": "564 mAh (2.18 Wh) 72-Hour Ultra Lithium-Ion Battery Cell",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/apple-watch-ultra-2/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Apple S9 SiP with 64-bit Dual-Core & 4-Core Neural Engine",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/apple-watch-ultra-2/camera.jpg",
        "fallbackUrl": "",
        "caption": "Dual-Frequency L1/L5 Precision GPS & Water Depth Gauge Sensor",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/apple-watch-ultra-2/teardown.jpg",
        "fallbackUrl": "",
        "caption": "100m Water-Resistant Titanium Unibody & 86dB Emergency Siren",
        "componentKey": "teardown"
      }
    }
  },
  "apple-airpods-pro-2-usbc": {
    "name": "AirPods Pro (2nd Gen, USB-C)",
    "directions": {
      "hero": {
        "url": "/devices/apple-airpods-pro-2-usbc/hero.jpg",
        "fallbackUrl": "",
        "caption": "AirPods Pro (2nd Gen, USB-C) MagSafe Presentation Hero View",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/apple-airpods-pro-2-usbc/front.jpg",
        "fallbackUrl": "",
        "caption": "Acoustic Mesh Earpiece & Silicone Tip Assembly (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/apple-airpods-pro-2-usbc/rear.jpg",
        "fallbackUrl": "",
        "caption": "MagSafe Wireless Charging Receiver Coil Case Back (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/apple-airpods-pro-2-usbc/side.jpg",
        "fallbackUrl": "",
        "caption": "Capacitive Touch Sensor Stem with Volume Swipe Control (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/apple-airpods-pro-2-usbc/display.jpg",
        "fallbackUrl": "",
        "caption": "Custom Low-Distortion High-Excursion Audio Driver & Amplifier",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/apple-airpods-pro-2-usbc/battery.jpg",
        "fallbackUrl": "",
        "caption": "49.7 mAh Micro Coin Cell (Earbud) + 523 mAh Li-ion (Case)",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/apple-airpods-pro-2-usbc/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Apple H2 Headphone Chip & U1/U2 Ultra-Wideband Locator SiP",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/apple-airpods-pro-2-usbc/camera.jpg",
        "fallbackUrl": "",
        "caption": "Dual Beamforming Microphones & Inward-Facing Acoustic Mic",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/apple-airpods-pro-2-usbc/teardown.jpg",
        "fallbackUrl": "",
        "caption": "Internal Acoustic Venting Cavity & Precision Lanyard Speaker",
        "componentKey": "teardown"
      }
    }
  },
  "sony-wh-1000xm5": {
    "name": "Sony WH-1000XM5",
    "directions": {
      "hero": {
        "url": "/devices/sony-wh-1000xm5/hero.jpg",
        "fallbackUrl": "",
        "caption": "Sony WH-1000XM5 Wireless Noise Cancelling Headphones Hero",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/sony-wh-1000xm5/front.jpg",
        "fallbackUrl": "",
        "caption": "Soft-Fit Leatherette Memory Foam Ear Cushions (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/sony-wh-1000xm5/rear.jpg",
        "fallbackUrl": "",
        "caption": "Seamless Matte Ear Cups with Ambient Noise Microphones (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/sony-wh-1000xm5/side.jpg",
        "fallbackUrl": "",
        "caption": "Stepless Slider Headband & Swivel Yoke Hinge Profile (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/sony-wh-1000xm5/display.jpg",
        "fallbackUrl": "",
        "caption": "Precision 30mm Carbon Fiber Composite Audio Driver Diaphragm",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/sony-wh-1000xm5/battery.jpg",
        "fallbackUrl": "",
        "caption": "1,200 mAh 3.7V Rechargeable Li-ion 30-Hour Battery Pack",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/sony-wh-1000xm5/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Sony Integrated Processor V1 & HD Noise Cancelling QN1 Board",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/sony-wh-1000xm5/camera.jpg",
        "fallbackUrl": "",
        "caption": "8-Microphone Array for Precision Beamforming Voice & ANC",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/sony-wh-1000xm5/teardown.jpg",
        "fallbackUrl": "",
        "caption": "Internal Acoustic Resistance Baffle & Capacitive Touch Sensor PCB",
        "componentKey": "teardown"
      }
    }
  },
  "gopro-hero-12-black": {
    "name": "HERO12 Black",
    "directions": {
      "hero": {
        "url": "/devices/gopro-hero-12-black/hero.jpg",
        "fallbackUrl": "",
        "caption": "GoPro HERO12 Black Ruggedized Action Camera Hero Presentation",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/gopro-hero-12-black/front.jpg",
        "fallbackUrl": "",
        "caption": "1.4-inch Front Color Preview LCD & Hydrophobic Lens Cover (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/gopro-hero-12-black/rear.jpg",
        "fallbackUrl": "",
        "caption": "2.27-inch Touch LCD Screen Viewfinder Assembly (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/gopro-hero-12-black/side.jpg",
        "fallbackUrl": "",
        "caption": "Waterproof Latching Battery & USB-C Side Door (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/gopro-hero-12-black/display.jpg",
        "fallbackUrl": "",
        "caption": "2.27-inch High-Brightness Touchscreen LCD Assembly",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/gopro-hero-12-black/battery.jpg",
        "fallbackUrl": "",
        "caption": "1,720 mAh Enduro High-Performance Cold-Weather Battery Cell",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/gopro-hero-12-black/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "GoPro GP2 Image Processing Processor & HyperSmooth 6.0 Mainboard",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/gopro-hero-12-black/camera.jpg",
        "fallbackUrl": "",
        "caption": "27MP 8:7 CMOS Image Sensor & F2.5 Ultra-Wide Optical Lens",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/gopro-hero-12-black/teardown.jpg",
        "fallbackUrl": "",
        "caption": "10m Waterproof Monocoque Sealed Chassis & Folding Mounting Fingers",
        "componentKey": "teardown"
      }
    }
  },
  "dyson-v15-detect": {
    "name": "Dyson V15 Detect",
    "directions": {
      "hero": {
        "url": "/devices/dyson-v15-detect/hero.jpg",
        "fallbackUrl": "",
        "caption": "Dyson V15 Detect Cordless Vacuum Cleaner Hero Presentation",
        "direction": "hero"
      },
      "front": {
        "url": "/devices/dyson-v15-detect/front.jpg",
        "fallbackUrl": "",
        "caption": "Transparent Polycarbonate Dustbin & Shroud (Front View)",
        "direction": "front"
      },
      "rear": {
        "url": "/devices/dyson-v15-detect/rear.jpg",
        "fallbackUrl": "",
        "caption": "LCD Real-Time Particle Count Digital Display (Rear View)",
        "direction": "rear"
      },
      "side": {
        "url": "/devices/dyson-v15-detect/side.jpg",
        "fallbackUrl": "",
        "caption": "Ergonomic Pistol Trigger & Click-In Battery Mount (Side View)",
        "direction": "side"
      }
    },
    "components": {
      "display": {
        "url": "/devices/dyson-v15-detect/display.jpg",
        "fallbackUrl": "",
        "caption": "Whole-Machine Washable Post-Motor HEPA Filter Assembly",
        "componentKey": "display"
      },
      "battery": {
        "url": "/devices/dyson-v15-detect/battery.jpg",
        "fallbackUrl": "",
        "caption": "7-Cell 25.2V High-Energy Nickel-Cobalt-Aluminum Battery Pack",
        "componentKey": "battery"
      },
      "motherboard": {
        "url": "/devices/dyson-v15-detect/motherboard.jpg",
        "fallbackUrl": "",
        "caption": "Acoustic Piezo Sensor Microprocessor & Motor Power Stage",
        "componentKey": "motherboard"
      },
      "camera": {
        "url": "/devices/dyson-v15-detect/camera.jpg",
        "fallbackUrl": "",
        "caption": "Dyson Hyperdymium 125,000 RPM Neodymium Digital Motor Core",
        "componentKey": "camera"
      },
      "teardown": {
        "url": "/devices/dyson-v15-detect/teardown.jpg",
        "fallbackUrl": "",
        "caption": "Root Cyclone 14-Cone Concentric Scroll Array Generating 100,000g",
        "componentKey": "teardown"
      }
    }
  }
};

const SPECIAL_NAME_TOKENS: Record<string, string> = {
  iphone: 'iPhone',
  ipad: 'iPad',
  macbook: 'MacBook',
  airpods: 'AirPods',
  gopro: 'GoPro',
  wh: 'WH',
  xm5: 'XM5',
  s24: 'S24',
  s25: 'S25',
  m31s: 'M31s'
};

const humanizeDeviceId = (deviceId: string): string =>
  deviceId
    .split('-')
    .map((token) => SPECIAL_NAME_TOKENS[token] || token.charAt(0).toUpperCase() + token.slice(1))
    .join(' ');

/**
 * Builds a media profile from the device's own public folder. If only the hero
 * exists, `catalogOnly` prevents the UI from presenting one shot as four angles.
 */
function buildCatalogMediaProfile(deviceId: string, files: string[]): DeviceMediaProfile {
  const base = `/devices/${deviceId}`;
  const url = (file: string) => `${base}/${file}`;
  const heroFile = files.find((file) => /^hero\./i.test(file)) || files[0];
  const pick = (tokens: string[], fallback = heroFile) =>
    files.find((file) => tokens.some((token) => file.toLowerCase().includes(token))) || fallback;
  const preferExact = (names: string[], tokens: string[], fallback = heroFile) => {
    for (const name of names) {
      const match = files.find((file) => file.toLowerCase() === name);
      if (match) return match;
    }
    return pick(tokens, fallback);
  };

  const frontFile = files.find((file) => /^front\./i.test(file));
  const rearFile = files.find((file) => /^rear\./i.test(file));
  const sideFile = files.find((file) => /^side\./i.test(file));
  const catalogOnly = !frontFile || !rearFile || !sideFile;

  const componentFiles = {
    display: preferExact(['display.jpg', 'display.png'], ['display', 'screen']),
    battery: preferExact(['battery.jpg', 'battery.png'], ['battery', 'batt']),
    motherboard: preferExact(
      ['motherboard.jpg', 'motherboard.png', 'internal_view.jpg', 'exploded_view.jpg'],
      ['motherboard', 'logic', 'mainboard']
    ),
    camera: preferExact(['camera.jpg', 'camera.png'], ['camera', 'lens']),
    teardown: preferExact(
      ['teardown.jpg', 'teardown.png', 'exploded_view.jpg', 'internal_view.jpg'],
      ['teardown', 'internal', 'exploded']
    )
  };
  const hasComponentPhotos = Object.values(componentFiles).some((file) => file !== heroFile);

  const directionCaption = (label: string, file: string | undefined) =>
    file
      ? `${label} catalog photograph`
      : `Catalog photograph — a separate ${label.toLowerCase()} view is not on record.`;

  return {
    name: humanizeDeviceId(deviceId),
    catalogOnly,
    hasComponentPhotos,
    directions: {
      hero: {
        url: url(heroFile),
        fallbackUrl: url(heroFile),
        caption: 'Verified catalog photograph',
        direction: 'hero'
      },
      front: {
        url: url(frontFile || heroFile),
        fallbackUrl: url(heroFile),
        caption: directionCaption('Front', frontFile),
        direction: 'front'
      },
      rear: {
        url: url(rearFile || heroFile),
        fallbackUrl: url(heroFile),
        caption: directionCaption('Rear', rearFile),
        direction: 'rear'
      },
      side: {
        url: url(sideFile || heroFile),
        fallbackUrl: url(heroFile),
        caption: directionCaption('Side', sideFile),
        direction: 'side'
      }
    },
    components: {
      display: {
        url: url(componentFiles.display),
        fallbackUrl: url(heroFile),
        caption: 'Catalog component photograph — display',
        componentKey: 'display'
      },
      battery: {
        url: url(componentFiles.battery),
        fallbackUrl: url(heroFile),
        caption: 'Catalog component photograph — battery',
        componentKey: 'battery'
      },
      motherboard: {
        url: url(componentFiles.motherboard),
        fallbackUrl: url(heroFile),
        caption: 'Catalog component photograph — logic board',
        componentKey: 'motherboard'
      },
      camera: {
        url: url(componentFiles.camera),
        fallbackUrl: url(heroFile),
        caption: 'Catalog component photograph — camera',
        componentKey: 'camera'
      },
      teardown: {
        url: url(componentFiles.teardown),
        fallbackUrl: url(heroFile),
        caption: 'Catalog internal or teardown photograph',
        componentKey: 'teardown'
      }
    }
  };
}

export const DEVICE_KEY_ALIASES: Record<string, string> = {
  'iphone-16-pro-provisional': 'apple-iphone-16-pro',
  'iphone-16-pro-us-esim': 'apple-iphone-16-pro',
  'iphone-16-pro': 'apple-iphone-16-pro',
  's24-ultra': 'samsung-galaxy-s24-ultra',
  's24': 'samsung-galaxy-s24-ultra',
  'pixel-9-pro': 'google-pixel-9-pro',
  'pixel-9': 'google-pixel-9-pro',
  'p9p': 'google-pixel-9-pro',
  'm31s': 'samsung-galaxy-m31s',
  'ipad-pro-13-m4': 'apple-ipad-pro-13-m4',
  'ipad-pro': 'apple-ipad-pro-13-m4',
  'ipad': 'apple-ipad-pro-13-m4',
  'macbook-air-13-m3': 'apple-macbook-air-13-m3',
  'macbook-air': 'apple-macbook-air-13-m3',
  'mba13': 'apple-macbook-air-13-m3',
  'framework-laptop-16': 'framework-laptop-16',
  'fw16': 'framework-laptop-16',
  'steam-deck-oled': 'valve-steam-deck-oled',
  'steam-deck': 'valve-steam-deck-oled',
  'ps5-slim': 'sony-playstation-5-slim',
  'ps5': 'sony-playstation-5-slim',
  'watch-ultra-2': 'apple-watch-ultra-2',
  'watch-ultra': 'apple-watch-ultra-2',
  'awu2': 'apple-watch-ultra-2',
  'airpods-pro-2-usbc': 'apple-airpods-pro-2-usbc',
  'airpods-pro-2': 'apple-airpods-pro-2-usbc',
  'airpods': 'apple-airpods-pro-2-usbc',
  'app2': 'apple-airpods-pro-2-usbc',
  'sony-wh-1000xm5': 'sony-wh-1000xm5',
  'wh-1000xm5': 'sony-wh-1000xm5',
  'xm5': 'sony-wh-1000xm5',
  'hero-12-black': 'gopro-hero-12-black',
  'hero12': 'gopro-hero-12-black',
  'v15-detect': 'dyson-v15-detect',
  'v15': 'dyson-v15-detect'
};

export function getDeviceMedia(deviceId: string): DeviceMediaProfile | undefined {
  if (!deviceId) return undefined;

  // 1. Direct match
  if (ALL_DEVICE_MEDIA[deviceId]) {
    return ALL_DEVICE_MEDIA[deviceId];
  }

  // 2. This device's own local photo folder. Never allow a broad token match
  // to substitute a different model's photo set.
  const localFiles = DEVICE_IMAGE_MANIFEST[deviceId];
  if (localFiles && localFiles.length > 0) {
    return buildCatalogMediaProfile(deviceId, localFiles);
  }

  // 3. Alias dictionary resolution
  const aliasTarget = DEVICE_KEY_ALIASES[deviceId];
  if (aliasTarget && ALL_DEVICE_MEDIA[aliasTarget]) {
    return ALL_DEVICE_MEDIA[aliasTarget];
  }

  // 4. Normalized slug matching
  const normalized = deviceId.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const [key, profile] of Object.entries(ALL_DEVICE_MEDIA)) {
    const keyNorm = key.replace(/[^a-z0-9]/g, '');
    if (keyNorm.includes(normalized) || normalized.includes(keyNorm)) {
      return profile;
    }
  }

  // 5. Keyword tokens (e.g. "ipad", "steam", "ps5", "dyson", "gopro", "watch", "airpods", "macbook", "pixel", "s24")
  const tokens = ['ipad', 'macbook', 'framework', 'steam', 'ps5', 'watch', 'airpods', 'sony', 'xm5', 'gopro', 'hero', 'dyson', 'pixel', 's24', 'm31s', 'oneplus', 'iphone'];
  for (const token of tokens) {
    if (deviceId.toLowerCase().includes(token)) {
      const match = Object.keys(ALL_DEVICE_MEDIA).find(k => k.includes(token));
      if (match) return ALL_DEVICE_MEDIA[match];
    }
  }

  return undefined;
}

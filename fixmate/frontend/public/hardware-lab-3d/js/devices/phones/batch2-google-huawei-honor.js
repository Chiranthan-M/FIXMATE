import { defineSlabPhone } from '../../builders/smartphone-slab.js';
import { defineSpecialtyPhone } from '../../builders/smartphone-specialty.js';

export const BATCH2_DEVICES = [
  // Google (19)
  ...[
    ['google-galaxy-nexus', 'Galaxy Nexus', 2011, { W: 67.9, H: 135.5, D: 8.9, R: 9 }, 'TI OMAP 4460', '1 GB', '1,750 mAh', '6.48 Wh', '#282c34', 'center-strip', 'classic-home', false, 'microusb', [{ label: '5 MP AF' }]],
    ['google-nexus-one', 'Nexus One', 2010, { W: 59.8, H: 119.0, D: 11.5, R: 8.5 }, 'Snapdragon QSD8250', '512 MB', '1,400 mAh', '5.18 Wh', '#4b4744', 'corner-single', 'classic-home', false, 'microusb', [{ label: '5 MP AF' }]],
    ['google-nexus-s', 'Nexus S', 2010, { W: 63.0, H: 123.9, D: 10.9, R: 9.5 }, 'Hummingbird S5PC110', '512 MB', '1,500 mAh', '5.55 Wh', '#1f2228', 'corner-single', 'classic-home', false, 'microusb', [{ label: '5 MP AF' }]],
    ['google-nexus-4', 'Nexus 4', 2012, { W: 68.7, H: 133.9, D: 9.1, R: 9.5 }, 'Snapdragon S4 Pro', '2 GB', '2,100 mAh', '7.98 Wh', '#1f232b', 'corner-single', 'classic-home', true, 'microusb', [{ label: '8 MP BSI' }]],
    ['google-nexus-5', 'Nexus 5', 2013, { W: 69.2, H: 137.8, D: 8.6, R: 8.5 }, 'Snapdragon 800', '2 GB', '2,300 mAh', '8.74 Wh', '#212429', 'corner-single', 'classic-home', true, 'microusb', [{ label: '8 MP OIS' }]],
    ['google-nexus-5x', 'Nexus 5X', 2015, { W: 72.6, H: 147.0, D: 7.9, R: 8.5 }, 'Snapdragon 808', '2 GB', '2,700 mAh', '10.3 Wh', '#363b42', 'center-strip', 'classic-home', false, 'usbc', [{ label: '12.3 MP' }]],
    ['google-nexus-6', 'Nexus 6', 2014, { W: 83.0, H: 159.3, D: 10.1, R: 11 }, 'Snapdragon 805', '3 GB', '3,220 mAh', '12.2 Wh', '#23314d', 'center-strip', 'classic-home', true, 'microusb', [{ label: '13 MP OIS' }]],
    ['google-nexus-6p', 'Nexus 6P', 2015, { W: 77.8, H: 159.3, D: 7.3, R: 9.5 }, 'Snapdragon 810', '3 GB', '3,450 mAh', '13.1 Wh', '#9ca3af', 'pixel-visor', 'classic-home', false, 'usbc', [{ label: '12.3 MP' }]],
    ['google-pixel-1', 'Pixel', 2016, { W: 69.5, H: 143.8, D: 8.5, R: 9.0 }, 'Snapdragon 821', '4 GB', '2,770 mAh', '10.6 Wh', '#d1d5db', 'pixel-visor', 'classic-home', false, 'usbc', [{ label: '12.3 MP' }]],
    ['google-pixel-2', 'Pixel 2', 2017, { W: 69.7, H: 145.7, D: 7.8, R: 9.0 }, 'Snapdragon 835', '4 GB', '2,700 mAh', '10.4 Wh', '#2d3138', 'pixel-visor', 'classic-home', false, 'usbc', [{ label: '12.2 MP OIS' }]],
    ['google-pixel-3', 'Pixel 3', 2018, { W: 68.2, H: 145.6, D: 7.9, R: 9.5 }, 'Snapdragon 845', '4 GB', '2,915 mAh', '11.2 Wh', '#e2d4d0', 'corner-single', 'classic-home', true, 'usbc', [{ label: '12.2 MP OIS' }]],
    ['google-pixel-4', 'Pixel 4', 2019, { W: 68.8, H: 147.1, D: 8.2, R: 10 }, 'Snapdragon 855', '6 GB', '2,800 mAh', '10.8 Wh', '#ea580c', 'square-matrix', 'classic-home', true, 'usbc', [{ label: '12.2 MP' }, { label: '16 MP Tele' }]],
    ['google-pixel-5', 'Pixel 5', 2020, { W: 70.4, H: 144.7, D: 8.0, R: 10 }, 'Snapdragon 765G', '8 GB', '4,080 mAh', '15.7 Wh', '#7fa895', 'square-matrix', 'punch', true, 'usbc', [{ label: '12.2 MP' }, { label: '16 MP UW' }]],
    ['google-pixel-6', 'Pixel 6', 2021, { W: 74.8, H: 158.6, D: 8.9, R: 9.5 }, 'Google Tensor', '8 GB', '4,614 mAh', '17.8 Wh', '#f5b895', 'pixel-visor', 'punch', true, 'usbc', [{ label: '50 MP Main' }, { label: '12 MP UW' }]],
    ['google-pixel-7', 'Pixel 7', 2022, { W: 73.2, H: 155.6, D: 8.7, R: 9.5 }, 'Google Tensor G2', '8 GB', '4,355 mAh', '16.8 Wh', '#c8d48c', 'pixel-visor', 'punch', true, 'usbc', [{ label: '50 MP Main' }, { label: '12 MP UW' }]],
    ['google-pixel-8', 'Pixel 8', 2023, { W: 70.8, H: 150.5, D: 8.9, R: 10.5 }, 'Google Tensor G3', '8 GB', '4,575 mAh', '17.6 Wh', '#d9a7a0', 'pixel-visor', 'punch', true, 'usbc', [{ label: '50 MP Main' }, { label: '12 MP UW' }]],
    ['google-pixel-9', 'Pixel 9', 2024, { W: 72.0, H: 152.8, D: 8.5, R: 11.2 }, 'Google Tensor G4', '12 GB', '4,700 mAh', '18.2 Wh', '#e8a4b8', 'pixel-pill', 'punch', true, 'usbc', [{ label: '50 MP Main' }, { label: '48 MP UW' }]],
    ['google-pixel-9-pro', 'Pixel 9 Pro', 2024, { W: 72.0, H: 152.8, D: 8.5, R: 11.2 }, 'Google Tensor G4', '16 GB', '4,700 mAh', '18.2 Wh', '#d9d4cb', 'pixel-pill', 'punch', true, 'usbc', [{ label: '50 MP Main' }, { label: '48 MP UW' }, { label: '48 MP 5×', prism: true }]],
    ['google-pixel-10', 'Pixel 10 (Projected)', 2025, { W: 72.2, H: 153.0, D: 8.4, R: 11.2 }, 'Tensor G5 (TSMC 3nm)', '12 GB', '4,900 mAh', '19.0 Wh', '#60a5fa', 'pixel-pill', 'punch', true, 'usbc', [{ label: '50 MP Main' }, { label: '48 MP UW' }, { label: 'Telephoto', prism: true }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name: name.includes('Projected') ? name : name, maker: 'Google', year, projected: name.includes('Projected'),
      dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`], ['Connector', portType.toUpperCase()]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: year >= 2021 ? '#b4b8bf' : '#262930', backGlass: col, bumpTint: '#1a1c22', ring: '#9ca3af', logo: '#4b5563', antenna: '#4b5563', accent: '#60a5fa' } },
      soc: soc.replace('Google ', '').toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),

  // HMD (1) & HTC (1)
  defineSlabPhone({
    id: 'hmd-skyline', name: 'HMD Skyline', maker: 'HMD', year: 2024,
    dims: { W: 75.7, H: 159.8, D: 8.9, R: 5.5 }, islandStyle: 'square-matrix', displayStyle: 'punch', hasWireless: true,
    specs: [['Repairability', 'Gen 2 iFixit QuickFix Unibody'], ['Display', '6.55" pOLED (144 Hz)'], ['SoC', 'Snapdragon 7s Gen 2 · 12 GB'], ['Cameras', '108 MP OIS + 50 MP 2× + 13 MP'], ['Battery', '4,600 mAh Qi2 Magnet']],
    finishes: { neon: { name: 'Neon Pink', swatch: '#db2777', rail: '#be185d', backGlass: '#ec4899', bumpTint: '#18181b', ring: '#f472b6', logo: '#fdf2f8', antenna: '#831843', accent: '#ec4899' } },
    soc: 'SD 7S GEN 2', nand: '256GB UFS', ram: '12GB RAM', batteryMah: '4,600 mAh', batteryWh: '17.8 Wh',
    lenses: [{ label: '108 MP OIS' }, { label: '50 MP Tele' }, { label: '13 MP UW' }],
  }),
  defineSlabPhone({
    id: 'htc-u23-pro', name: 'HTC U23 Pro', maker: 'HTC', year: 2023,
    dims: { W: 77.1, H: 166.6, D: 8.9, R: 9.5 }, islandStyle: 'vertical-pill', displayStyle: 'punch', hasWireless: true, hasAudioJack: true,
    specs: [['Display', '6.7" OLED (120 Hz)'], ['SoC', 'Snapdragon 7 Gen 1 · 12 GB'], ['Cameras', '108 MP OIS + 8 MP + 5 MP + 2 MP'], ['Battery', '4,600 mAh · 3.5 mm Jack']],
    finishes: { coffee: { name: 'Coffee Black', swatch: '#2b2523', rail: '#332c29', backGlass: '#26211f', bumpTint: '#141211', ring: '#9ca3af', logo: '#d1d5db', antenna: '#1c1817' } },
    soc: 'SD 7 GEN 1', nand: '256GB UFS', ram: '12GB RAM', batteryMah: '4,600 mAh', batteryWh: '17.8 Wh',
    lenses: [{ label: '108 MP OIS' }, { label: '8 MP UW' }, { label: '5 MP Macro' }],
  }),

  // Honor (10)
  ...[
    ['honor-6', 'Honor 6', 2014, { W: 69.7, H: 139.6, D: 7.5, R: 8.5 }, 'Kirin 920', '3 GB', '3,100 mAh', '11.8 Wh', '#1f2937', 'corner-single', 'classic-home', false, 'microusb', [{ label: '13 MP Sony' }]],
    ['honor-8', 'Honor 8', 2016, { W: 71.0, H: 145.5, D: 7.5, R: 9.0 }, 'Kirin 950', '4 GB', '3,000 mAh', '11.4 Wh', '#1d4ed8', 'vertical-pill', 'classic-home', false, 'usbc', [{ label: '12 MP RGB' }, { label: '12 MP Mono' }]],
    ['honor-10', 'Honor 10', 2018, { W: 71.2, H: 149.6, D: 7.7, R: 9.5 }, 'Kirin 970', '6 GB', '3,400 mAh', '13.0 Wh', '#4338ca', 'vertical-pill', 'notch', false, 'usbc', [{ label: '16 MP' }, { label: '24 MP Mono' }]],
    ['honor-20', 'Honor 20', 2019, { W: 74.0, H: 154.3, D: 7.9, R: 9.5 }, 'Kirin 980', '6 GB', '3,750 mAh', '14.4 Wh', '#0ea5e9', 'vertical-pill', 'punch', false, 'usbc', [{ label: '48 MP IMX586' }, { label: '16 MP UW' }, { label: '2 MP Macro' }]],
    ['honor-30', 'Honor 30', 2020, { W: 74.2, H: 160.3, D: 8.1, R: 10 }, 'Kirin 985 5G', '8 GB', '4,000 mAh', '15.4 Wh', '#94a3b8', 'square-matrix', 'punch', false, 'usbc', [{ label: '40 MP' }, { label: '8 MP 5×', prism: true }, { label: '8 MP UW' }]],
    ['honor-50', 'Honor 50', 2021, { W: 73.8, H: 160.0, D: 7.8, R: 10.5 }, 'Snapdragon 778G', '8 GB', '4,300 mAh', '16.6 Wh', '#cbd5e1', 'vertical-pill', 'punch', false, 'usbc', [{ label: '108 MP' }, { label: '8 MP UW' }, { label: '2 MP Macro' }]],
    ['honor-magic4-pro', 'Magic4 Pro', 2022, { W: 74.7, H: 163.6, D: 9.1, R: 11 }, 'Snapdragon 8 Gen 1', '8 GB', '4,600 mAh', '17.8 Wh', '#d97706', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP' }, { label: '64 MP 3.5×', prism: true }, { label: '50 MP UW' }]],
    ['honor-magic5-pro', 'Magic5 Pro', 2023, { W: 76.7, H: 162.9, D: 8.8, R: 11 }, 'Snapdragon 8 Gen 2', '12 GB', '5,100 mAh', '19.7 Wh', '#15803d', 'circle-oreo', 'island', true, 'usbc', [{ label: '50 MP' }, { label: '50 MP 3.5×', prism: true }, { label: '50 MP UW' }]],
    ['honor-magic6-pro', 'Magic6 Pro', 2024, { W: 75.8, H: 162.5, D: 8.9, R: 11 }, 'Snapdragon 8 Gen 3', '12 GB', '5,600 mAh', '21.6 Wh', '#3f6212', 'circle-oreo', 'island', true, 'usbc', [{ label: '50 MP H9000' }, { label: '180 MP Periscope', prism: true }, { label: '50 MP UW' }]],
    ['honor-magic8-pro', 'Magic8 Pro (Projected)', 2026, { W: 75.8, H: 162.5, D: 8.7, R: 11 }, 'SD 8 Elite 2 (Projected)', '16 GB', '6,200 mAh', '24.0 Wh', '#1e293b', 'circle-oreo', 'island', true, 'usbc', [{ label: '50 MP 1"' }, { label: '200 MP Periscope', prism: true }, { label: '50 MP UW' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name: `Honor ${name}`, maker: 'Honor', year, projected: name.includes('Projected'),
      dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: '#9ca3af', backGlass: col, bumpTint: '#111318', ring: '#d1d5db', logo: '#e5e7eb', antenna: '#4b5563', backStyle: year >= 2023 ? 'leather' : 'gloss' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),

  // Huawei (11 incl. Mate XT Ultimate Design Tri-Fold & Pura 80 Ultra)
  ...[
    ['huawei-ascend-p1', 'Ascend P1', 2012, { W: 64.8, H: 127.4, D: 7.7, R: 8.5 }, 'TI OMAP 4460', '1 GB', '1,670 mAh', '6.2 Wh', '#18181b', 'corner-single', 'classic-home', false, 'microusb', [{ label: '8 MP BSI' }]],
    ['huawei-ascend-p6', 'Ascend P6', 2013, { W: 65.5, H: 132.7, D: 6.2, R: 8.0 }, 'Kirin K3V2', '2 GB', '2,000 mAh', '7.6 Wh', '#d1d5db', 'corner-single', 'classic-home', false, 'microusb', [{ label: '8 MP f/2.0' }]],
    ['huawei-ascend-mate-7', 'Ascend Mate 7', 2014, { W: 81.0, H: 157.0, D: 7.9, R: 8.5 }, 'Kirin 925', '2 GB', '4,100 mAh', '15.6 Wh', '#a1a1aa', 'center-strip', 'classic-home', false, 'microusb', [{ label: '13 MP' }]],
    ['huawei-p9', 'Huawei P9', 2016, { W: 70.9, H: 145.0, D: 7.0, R: 9.0 }, 'Kirin 955', '3 GB', '3,000 mAh', '11.4 Wh', '#9ca3af', 'pixel-visor', 'classic-home', false, 'usbc', [{ label: '12 MP Leica' }, { label: '12 MP Mono' }]],
    ['huawei-p20-pro', 'Huawei P20 Pro', 2018, { W: 73.9, H: 155.0, D: 7.8, R: 9.5 }, 'Kirin 970', '6 GB', '4,000 mAh', '15.3 Wh', '#6d28d9', 'vertical-pill', 'notch', false, 'usbc', [{ label: '40 MP RGB' }, { label: '20 MP Mono' }, { label: '8 MP 3×' }]],
    ['huawei-p30-pro', 'Huawei P30 Pro', 2019, { W: 73.4, H: 158.0, D: 8.4, R: 9.5 }, 'Kirin 980', '8 GB', '4,200 mAh', '16.2 Wh', '#38bdf8', 'vertical-pill', 'notch', true, 'usbc', [{ label: '40 MP RYYB' }, { label: '8 MP 5×', prism: true }, { label: '20 MP UW' }]],
    ['huawei-p60-pro', 'Huawei P60 Pro', 2023, { W: 74.5, H: 161.0, D: 8.3, R: 10 }, 'SD 8+ Gen 1 4G', '8 GB', '4,815 mAh', '18.6 Wh', '#e7e5e4', 'vertical-pill', 'punch', true, 'usbc', [{ label: '48 MP Var Ap' }, { label: '48 MP 3.5×', prism: true }, { label: '13 MP UW' }]],
    ['huawei-mate-40-pro', 'Mate 40 Pro', 2020, { W: 75.5, H: 162.9, D: 9.1, R: 10.5 }, 'Kirin 9000 5G', '8 GB', '4,400 mAh', '17.0 Wh', '#cbd5e1', 'circle-oreo', 'island', true, 'usbc', [{ label: '50 MP RYYB' }, { label: '12 MP 5×', prism: true }, { label: '20 MP Cine' }]],
    ['huawei-mate-60-pro', 'Mate 60 Pro', 2023, { W: 79.0, H: 163.7, D: 8.1, R: 10.5 }, 'Kirin 9000S', '12 GB', '5,000 mAh', '19.3 Wh', '#3f6212', 'circle-oreo', 'island', true, 'usbc', [{ label: '50 MP Var Ap' }, { label: '48 MP 3.5×', prism: true }, { label: '12 MP UW' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name, maker: 'Huawei', year, dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: '#9ca3af', backGlass: col, bumpTint: '#111318', ring: '#d1d5db', logo: '#e5e7eb', antenna: '#4b5563' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),
  defineSpecialtyPhone({
    id: 'huawei-mate-xt-ultimate', name: 'Mate XT Ultimate Design', maker: 'Huawei', year: 2024, form: 'trifold',
    dims: { W: 145.0, H: 156.7, D: 5.2, R: 5.5 },
    specs: [['Form Factor', 'World’s 1st Commercial Tri-Fold (10.2")'], ['SoC', 'Kirin 9010 · 16 GB'], ['Cameras', '50 MP Var Ap + 12 MP 5.5× Periscope + 12 MP UW'], ['Battery', '5,600 mAh 1.9mm Silicon-Anode Triple Cell']],
    finishes: { crimson: { name: 'Rui Red Vegan Leather + Gold', swatch: '#7f1d1d', rail: '#d4af37', backGlass: '#7f1d1d', bumpTint: '#18181b', ring: '#d4af37', logo: '#f3d16b', antenna: '#78350f', backStyle: 'leather' } },
    soc: 'KIRIN 9010', nand: '1TB UFS', ram: '16GB RAM', batteryMah: '5,600 mAh', batteryWh: '21.6 Wh',
    lenses: [{ label: '50 MP Var Ap' }, { label: '12 MP 5.5×', prism: true }, { label: '12 MP UW' }],
  }),
  defineSlabPhone({
    id: 'huawei-pura-80-ultra', name: 'Pura 80 Ultra (Projected)', maker: 'Huawei', year: 2025, projected: true,
    dims: { W: 75.2, H: 162.6, D: 8.4, R: 10.5 }, islandStyle: 'square-matrix', displayStyle: 'punch', hasWireless: true,
    specs: [['Status', 'Projected Architecture'], ['Display', '6.8" LTPO OLED'], ['SoC', 'Kirin 9020 · 16 GB'], ['Cameras', '50 MP 1" Retractable + Dual Periscope']],
    finishes: { obsidian: { name: 'Vogue Black (Projected)', swatch: '#1f232b', rail: '#d4af37', backGlass: '#1a1c22', bumpTint: '#111317', ring: '#d4af37', logo: '#e5e7eb', antenna: '#262930', backStyle: 'leather' } },
    soc: 'KIRIN 9020', socSub: 'PROJECTED', nand: '512GB UFS', ram: '16GB RAM', batteryMah: '5,500 mAh', batteryWh: '21.3 Wh',
    lenses: [{ label: '50 MP 1"' }, { label: '50 MP Periscope', prism: true }, { label: '40 MP UW' }],
  }),
];

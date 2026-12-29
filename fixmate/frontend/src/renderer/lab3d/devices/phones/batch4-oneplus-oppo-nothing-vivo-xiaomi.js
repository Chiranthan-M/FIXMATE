import { defineSlabPhone } from '../../builders/smartphone-slab.js';
import { defineSpecialtyPhone } from '../../builders/smartphone-specialty.js';

export const BATCH4_DEVICES = [
  // Nothing (5) & CMF (1)
  ...[
    ['nothing-phone-1', 'Nothing Phone (1)', 2022, { W: 75.8, H: 159.2, D: 8.3, R: 10 }, 'Snapdragon 778G+', '8 GB', '4,500 mAh', '17.4 Wh', '#e5e7eb', 'vertical-pill', true, [{ label: '50 MP IMX766' }, { label: '50 MP UW' }]],
    ['nothing-phone-2', 'Nothing Phone (2)', 2023, { W: 76.4, H: 162.1, D: 8.6, R: 10.5 }, 'Snapdragon 8+ Gen 1', '12 GB', '4,700 mAh', '18.2 Wh', '#374151', 'vertical-pill', true, [{ label: '50 MP IMX890' }, { label: '50 MP UW' }]],
    ['nothing-phone-2a', 'Nothing Phone (2a)', 2024, { W: 76.3, H: 161.7, D: 8.6, R: 10.5 }, 'Dimensity 7200 Pro', '12 GB', '5,000 mAh', '19.3 Wh', '#1f2937', 'pixel-pill', false, [{ label: '50 MP OIS' }, { label: '50 MP UW' }]],
    ['nothing-phone-2a-plus', 'Nothing Phone (2a) Plus', 2024, { W: 76.3, H: 161.7, D: 8.6, R: 10.5 }, 'Dimensity 7350 Pro', '12 GB', '5,000 mAh', '19.3 Wh', '#64748b', 'pixel-pill', false, [{ label: '50 MP OIS' }, { label: '50 MP UW' }]],
    ['nothing-phone-3', 'Nothing Phone (3) (Projected)', 2025, { W: 76.2, H: 162.5, D: 8.5, R: 10.5 }, 'SD 8s Gen 3 / 8 Gen 3', '16 GB', '5,100 mAh', '19.7 Wh', '#18181b', 'pixel-pill', true, [{ label: '50 MP Main' }, { label: '50 MP Tele' }, { label: '50 MP UW' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, hasWireless, lenses]) =>
    defineSlabPhone({
      id, name, maker: 'Nothing', year, projected: name.includes('Projected'),
      dims, islandStyle, displayStyle: 'punch', hasWireless, hasGlyph: true, os: 'nothing', lenses,
      specs: [['Design', 'Transparent Back + Glyph LED Strips'], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { signature: { name: `${name} Glyph Finish`, swatch: col, rail: '#9ca3af', backGlass: col, bumpTint: '#111318', ring: '#d1d5db', logo: '#ffffff', antenna: '#6b7280', backStyle: 'gloss', accent: '#ffffff' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),
  defineSlabPhone({
    id: 'cmf-phone-1', name: 'CMF Phone 1', maker: 'CMF', year: 2024,
    dims: { W: 77.0, H: 164.0, D: 8.0, R: 10 }, islandStyle: 'vertical-pill', displayStyle: 'punch', hasWireless: false, os: 'nothing',
    specs: [['Modularity', 'Removable Back Cover + Accessory Dial Screw'], ['SoC', 'Dimensity 7300 · 8 GB'], ['Display', '6.67" Super AMOLED 120 Hz'], ['Battery', '5,000 mAh']],
    finishes: { orange: { name: 'Orange Vegan Leather', swatch: '#ea580c', rail: '#18181b', backGlass: '#ea580c', bumpTint: '#18181b', ring: '#9ca3af', logo: '#ffffff', antenna: '#18181b', backStyle: 'leather', accent: '#ea580c' } },
    soc: 'DIMENSITY 7300', nand: '256GB UFS', ram: '8GB RAM', batteryMah: '5,000 mAh', batteryWh: '19.3 Wh',
    lenses: [{ label: '50 MP Sony' }, { label: 'Depth Sensor' }],
  }),

  // OnePlus (12 incl. OnePlus Open Fold)
  ...[
    ['oneplus-one', 'OnePlus One', 2014, { W: 75.9, H: 152.9, D: 8.9, R: 9.5 }, 'Snapdragon 801', '3 GB', '3,100 mAh', '11.8 Wh', '#27292e', 'center-strip', 'classic-home', false, 'microusb', [{ label: '13 MP IMX214' }]],
    ['oneplus-3', 'OnePlus 3', 2016, { W: 74.7, H: 152.7, D: 7.4, R: 9.5 }, 'Snapdragon 820', '6 GB', '3,000 mAh', '11.5 Wh', '#7c828d', 'center-strip', 'classic-home', false, 'usbc', [{ label: '16 MP OIS' }]],
    ['oneplus-6', 'OnePlus 6', 2018, { W: 75.4, H: 155.7, D: 7.8, R: 10 }, 'Snapdragon 845', '8 GB', '3,300 mAh', '12.7 Wh', '#1f2329', 'center-strip', 'notch', false, 'usbc', [{ label: '16 MP' }, { label: '20 MP' }]],
    ['oneplus-7-pro', 'OnePlus 7 Pro', 2019, { W: 75.9, H: 162.6, D: 8.8, R: 10.5 }, 'Snapdragon 855', '8 GB', '4,000 mAh', '15.4 Wh', '#1d4ed8', 'center-strip', 'bezelless', false, 'usbc', [{ label: '48 MP OIS' }, { label: '8 MP 3×' }, { label: '16 MP UW' }]],
    ['oneplus-9-pro', 'OnePlus 9 Pro', 2021, { W: 73.6, H: 163.2, D: 8.7, R: 10.5 }, 'Snapdragon 888', '12 GB', '4,500 mAh', '17.4 Wh', '#365314', 'square-matrix', 'punch', true, 'usbc', [{ label: '48 MP Hasselblad' }, { label: '50 MP UW' }, { label: '8 MP 3.3×' }]],
    ['oneplus-10-pro', 'OnePlus 10 Pro', 2022, { W: 73.9, H: 163.0, D: 8.6, R: 10.5 }, 'Snapdragon 8 Gen 1', '12 GB', '5,000 mAh', '19.3 Wh', '#14532d', 'square-matrix', 'punch', true, 'usbc', [{ label: '48 MP' }, { label: '50 MP 150°' }, { label: '8 MP 3.3×' }]],
    ['oneplus-11', 'OnePlus 11', 2023, { W: 74.1, H: 163.1, D: 8.5, R: 10.5 }, 'Snapdragon 8 Gen 2', '16 GB', '5,000 mAh', '19.4 Wh', '#15803d', 'circle-oreo', 'punch', false, 'usbc', [{ label: '50 MP IMX890' }, { label: '32 MP 2×' }, { label: '48 MP UW' }]],
    ['oneplus-12', 'OnePlus 12', 2024, { W: 75.8, H: 164.3, D: 9.2, R: 10.5 }, 'Snapdragon 8 Gen 3', '16 GB', '5,400 mAh', '20.9 Wh', '#065f46', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP LYT-808' }, { label: '64 MP 3×', prism: true }, { label: '48 MP UW' }]],
    ['oneplus-13', 'OnePlus 13', 2024, { W: 76.5, H: 162.9, D: 8.5, R: 10.5 }, 'Snapdragon 8 Elite', '16 GB', '6,000 mAh', '23.2 Wh', '#1e3a8a', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP LYT-808' }, { label: '50 MP 3×', prism: true }, { label: '50 MP UW' }]],
    ['oneplus-15', 'OnePlus 15 (Projected)', 2026, { W: 76.4, H: 163.0, D: 8.4, R: 10.5 }, 'SD 8 Elite 2 (Projected)', '16 GB', '6,500 mAh', '25.1 Wh', '#18181b', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP Main' }, { label: '50 MP Periscope', prism: true }, { label: '50 MP UW' }]],
    ['oneplus-nord', 'OnePlus Nord', 2020, { W: 73.3, H: 158.3, D: 8.2, R: 10 }, 'Snapdragon 765G', '8 GB', '4,115 mAh', '15.9 Wh', '#0ea5e9', 'vertical-pill', 'island', false, 'usbc', [{ label: '48 MP OIS' }, { label: '8 MP UW' }, { label: '5 MP Depth' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name: name.startsWith('OnePlus') ? name : `OnePlus ${name}`, maker: 'OnePlus', year, projected: name.includes('Projected'),
      dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: '#9ca3af', backGlass: col, bumpTint: '#111318', ring: '#d1d5db', logo: '#f1f5f9', antenna: '#4b5563', backStyle: year === 2014 ? 'plastic' : 'matte', accent: '#ef4444' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),
  defineSpecialtyPhone({
    id: 'oneplus-open', name: 'OnePlus Open', maker: 'OnePlus', year: 2023, form: 'fold',
    dims: { W: 143.1, H: 153.4, D: 5.8, R: 8.5 },
    specs: [['Form', 'Book Foldable · 7.82" Main + 6.31" Cover'], ['SoC', 'Snapdragon 8 Gen 2 · 16 GB'], ['Cameras', '48 MP + 64 MP 3× Periscope + 48 MP UW'], ['Battery', '4,805 mAh Dual-Cell']],
    finishes: { emerald: { name: 'Emerald Dusk', swatch: '#065f46', rail: '#1e293b', backGlass: '#064e3b', bumpTint: '#111317', ring: '#9ca3af', logo: '#e5e7eb', antenna: '#064e3b' } },
    soc: 'SD 8 GEN 2', nand: '512GB UFS4', ram: '16GB LPDDR5X', batteryMah: '4,805 mAh', batteryWh: '18.6 Wh',
    lenses: [{ label: '48 MP LYT-T808' }, { label: '64 MP 3×', prism: true }, { label: '48 MP UW' }],
  }),

  // OPPO (13)
  ...[
    ['oppo-find-7', 'Find 7', 2014, { W: 75.0, H: 152.6, D: 9.2, R: 9 }, 'Snapdragon 801', '3 GB', '3,000 mAh', '11.4 Wh', '#1f2937', 'center-strip', 'classic-home', false, 'microusb', [{ label: '13 MP IMX214' }]],
    ['oppo-find-x', 'Find X', 2018, { W: 74.2, H: 156.7, D: 9.6, R: 10 }, 'Snapdragon 845', '8 GB', '3,730 mAh', '14.4 Wh', '#7f1d1d', 'pixel-visor', 'bezelless', false, 'usbc', [{ label: '16 MP Pop-Up' }, { label: '20 MP' }]],
    ['oppo-find-x2', 'Find X2', 2020, { W: 74.5, H: 164.9, D: 8.0, R: 10.5 }, 'Snapdragon 865', '12 GB', '4,200 mAh', '16.2 Wh', '#1e3a8a', 'vertical-pill', 'punch', false, 'usbc', [{ label: '48 MP' }, { label: '13 MP 2×' }, { label: '12 MP UW' }]],
    ['oppo-find-x3', 'Find X3', 2021, { W: 74.0, H: 163.6, D: 8.3, R: 10.5 }, 'Snapdragon 870', '8 GB', '4,500 mAh', '17.4 Wh', '#38bdf8', 'apple-plateau', 'punch', true, 'usbc', [{ label: '50 MP IMX766' }, { label: '50 MP UW' }, { label: '13 MP Tele' }]],
    ['oppo-find-x5', 'Find X5', 2022, { W: 72.6, H: 160.3, D: 8.7, R: 10.5 }, 'Snapdragon 888', '8 GB', '4,800 mAh', '18.6 Wh', '#e5e7eb', 'apple-plateau', 'punch', true, 'usbc', [{ label: '50 MP' }, { label: '50 MP UW' }, { label: '13 MP Tele' }]],
    ['oppo-find-x6', 'Find X6', 2023, { W: 74.1, H: 162.9, D: 9.0, R: 10.5 }, 'Dimensity 9200', '12 GB', '4,800 mAh', '18.6 Wh', '#065f46', 'circle-oreo', 'punch', false, 'usbc', [{ label: '50 MP' }, { label: '50 MP 3×', prism: true }, { label: '50 MP UW' }]],
    ['oppo-find-x7', 'Find X7', 2024, { W: 75.4, H: 162.7, D: 8.7, R: 10.5 }, 'Dimensity 9300', '16 GB', '5,000 mAh', '19.3 Wh', '#312e81', 'circle-oreo', 'punch', false, 'usbc', [{ label: '50 MP' }, { label: '64 MP 3×', prism: true }, { label: '50 MP UW' }]],
    ['oppo-find-x7-ultra', 'Find X7 Ultra', 2024, { W: 76.2, H: 164.3, D: 9.5, R: 10.5 }, 'Snapdragon 8 Gen 3', '16 GB', '5,000 mAh', '19.4 Wh', '#78350f', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP 1"' }, { label: '50 MP 3×', prism: true }, { label: '50 MP 6×', prism: true }]],
    ['oppo-find-x8', 'Find X8', 2024, { W: 74.3, H: 157.3, D: 7.9, R: 10.5 }, 'Dimensity 9400', '12 GB', '5,630 mAh', '21.8 Wh', '#64748b', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP' }, { label: '50 MP 3×', prism: true }, { label: '50 MP UW' }]],
    ['oppo-find-x9', 'Find X9 (Projected)', 2025, { W: 74.5, H: 158.0, D: 7.8, R: 10.5 }, 'Dimensity 9500 (Proj)', '16 GB', '6,000 mAh', '23.2 Wh', '#334155', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP Main' }, { label: '50 MP Periscope', prism: true }, { label: '50 MP UW' }]],
    ['oppo-reno-10', 'Reno 10', 2023, { W: 74.2, H: 162.4, D: 8.0, R: 10 }, 'Dimensity 7050', '8 GB', '5,000 mAh', '19.3 Wh', '#38bdf8', 'vertical-pill', 'punch', false, 'usbc', [{ label: '64 MP' }, { label: '32 MP 2×' }, { label: '8 MP UW' }]],
    ['oppo-reno-10x-zoom', 'Reno 10x Zoom', 2019, { W: 77.2, H: 162.0, D: 9.3, R: 10 }, 'Snapdragon 855', '8 GB', '4,065 mAh', '15.7 Wh', '#064e3b', 'center-strip', 'bezelless', false, 'usbc', [{ label: '48 MP' }, { label: '13 MP 5×', prism: true }, { label: '8 MP UW' }]],
    ['oppo-reno-12', 'Reno 12', 2024, { W: 74.1, H: 161.4, D: 7.6, R: 10 }, 'Dimensity 7300-Energy', '12 GB', '5,000 mAh', '19.3 Wh', '#cbd5e1', 'vertical-pill', 'punch', false, 'usbc', [{ label: '50 MP OIS' }, { label: '8 MP UW' }, { label: '2 MP Macro' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name: `OPPO ${name}`, maker: 'OPPO', year, projected: name.includes('Projected'),
      dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: '#9ca3af', backGlass: col, bumpTint: '#111318', ring: '#d1d5db', logo: '#f8fafc', antenna: '#4b5563', backStyle: name.includes('Ultra') ? 'leather' : 'matte' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),

  // Vivo (16)
  ...[
    ['vivo-x1', 'Vivo X1', 2012, { W: 71.0, H: 136.3, D: 6.55, R: 8 }, 'MT6577T', '1 GB', '2,000 mAh', '7.4 Wh', '#e5e7eb', 'corner-single', 'classic-home', false, 'microusb', [{ label: '8 MP' }]],
    ['vivo-x3', 'Vivo X3', 2013, { W: 71.0, H: 143.3, D: 5.75, R: 8 }, 'MT6589T', '1 GB', '2,000 mAh', '7.6 Wh', '#38bdf8', 'corner-single', 'classic-home', false, 'microusb', [{ label: '8 MP' }]],
    ['vivo-x5', 'Vivo X5', 2014, { W: 71.0, H: 143.3, D: 6.3, R: 8 }, 'Snapdragon 615', '2 GB', '2,250 mAh', '8.6 Wh', '#cbd5e1', 'corner-single', 'classic-home', false, 'microusb', [{ label: '13 MP' }]],
    ['vivo-x7', 'Vivo X7', 2016, { W: 71.8, H: 147.3, D: 7.2, R: 9 }, 'Snapdragon 652', '4 GB', '3,000 mAh', '11.4 Wh', '#fbcfe8', 'corner-single', 'classic-home', false, 'microusb', [{ label: '13 MP PDAF' }]],
    ['vivo-x20', 'Vivo X20', 2017, { W: 75.2, H: 155.9, D: 7.2, R: 9.5 }, 'Snapdragon 660', '4 GB', '3,245 mAh', '12.5 Wh', '#1f2329', 'pixel-visor', 'bezelless', false, 'microusb', [{ label: '12 MP' }, { label: '5 MP Depth' }]],
    ['vivo-x21', 'Vivo X21', 2018, { W: 74.8, H: 154.5, D: 7.4, R: 9.5 }, 'Snapdragon 660', '6 GB', '3,200 mAh', '12.3 Wh', '#991b1b', 'vertical-pill', 'notch', false, 'microusb', [{ label: '12 MP' }, { label: '5 MP' }]],
    ['vivo-x27', 'Vivo X27', 2019, { W: 74.3, H: 157.7, D: 9.0, R: 10 }, 'Snapdragon 710', '8 GB', '4,000 mAh', '15.4 Wh', '#0ea5e9', 'vertical-pill', 'bezelless', false, 'usbc', [{ label: '48 MP' }, { label: '13 MP UW' }, { label: '5 MP' }]],
    ['vivo-x50', 'Vivo X50', 2020, { W: 75.4, H: 159.5, D: 7.5, R: 10 }, 'Snapdragon 765G', '8 GB', '4,200 mAh', '16.2 Wh', '#7dd3fc', 'square-matrix', 'punch', false, 'usbc', [{ label: '48 MP Gimbal' }, { label: '13 MP 2×' }, { label: '8 MP UW' }]],
    ['vivo-x60', 'Vivo X60', 2021, { W: 73.2, H: 159.6, D: 7.4, R: 10 }, 'Exynos 1080 / SD870', '8 GB', '4,300 mAh', '16.6 Wh', '#38bdf8', 'square-matrix', 'punch', false, 'usbc', [{ label: '48 MP ZEISS' }, { label: '13 MP 2×' }, { label: '13 MP UW' }]],
    ['vivo-x70', 'Vivo X70', 2021, { W: 73.2, H: 160.1, D: 7.6, R: 10 }, 'Dimensity 1200', '8 GB', '4,400 mAh', '17.0 Wh', '#1f2329', 'square-matrix', 'punch', false, 'usbc', [{ label: '40 MP ZEISS' }, { label: '12 MP 2×' }, { label: '12 MP UW' }]],
    ['vivo-x80', 'Vivo X80', 2022, { W: 75.2, H: 165.0, D: 8.3, R: 10 }, 'Dimensity 9000', '12 GB', '4,500 mAh', '17.4 Wh', '#ea580c', 'circle-oreo', 'punch', false, 'usbc', [{ label: '50 MP IMX866' }, { label: '12 MP 2×' }, { label: '12 MP UW' }]],
    ['vivo-x90', 'Vivo X90', 2022, { W: 74.4, H: 164.1, D: 8.5, R: 10.5 }, 'Dimensity 9200', '12 GB', '4,810 mAh', '18.6 Wh', '#1f2937', 'circle-oreo', 'punch', false, 'usbc', [{ label: '50 MP ZEISS' }, { label: '12 MP 2×' }, { label: '12 MP UW' }]],
    ['vivo-x100', 'Vivo X100', 2023, { W: 75.2, H: 164.1, D: 8.5, R: 10.5 }, 'Dimensity 9300', '12 GB', '5,000 mAh', '19.3 Wh', '#1e3a8a', 'circle-oreo', 'punch', false, 'usbc', [{ label: '50 MP IMX920' }, { label: '64 MP 3×', prism: true }, { label: '50 MP UW' }]],
    ['vivo-x100-pro', 'Vivo X100 Pro', 2023, { W: 75.3, H: 164.1, D: 8.9, R: 10.5 }, 'Dimensity 9300', '16 GB', '5,400 mAh', '20.9 Wh', '#38bdf8', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP 1"' }, { label: '50 MP APO Tele', prism: true }, { label: '50 MP UW' }]],
    ['vivo-x200', 'Vivo X200', 2024, { W: 74.8, H: 160.3, D: 8.0, R: 10.5 }, 'Dimensity 9400', '16 GB', '5,800 mAh', '22.4 Wh', '#2563eb', 'circle-oreo', 'punch', false, 'usbc', [{ label: '50 MP IMX921' }, { label: '50 MP 3×', prism: true }, { label: '50 MP UW' }]],
    ['vivo-x300', 'Vivo X300 (Projected)', 2025, { W: 74.6, H: 160.5, D: 7.9, R: 10.5 }, 'Dimensity 9500 (Proj)', '16 GB', '6,200 mAh', '24.0 Wh', '#334155', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP Main' }, { label: '200 MP Tele', prism: true }, { label: '50 MP UW' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name, maker: 'Vivo', year, projected: name.includes('Projected'), dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: '#9ca3af', backGlass: col, bumpTint: '#111318', ring: '#d1d5db', logo: '#e5e7eb', antenna: '#4b5563' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),

  // Xiaomi (11)
  ...[
    ['xiaomi-mi-1', 'Mi 1', 2011, { W: 63.0, H: 125.0, D: 11.9, R: 8 }, 'Snapdragon S3', '1 GB', '1,930 mAh', '7.14 Wh', '#262930', 'corner-single', 'classic-home', false, 'microusb', [{ label: '8 MP AF' }]],
    ['xiaomi-mi-2', 'Mi 2', 2012, { W: 62.0, H: 126.0, D: 10.2, R: 8.5 }, 'Snapdragon S4 Pro', '2 GB', '2,000 mAh', '7.60 Wh', '#f3f4f6', 'corner-single', 'classic-home', false, 'microusb', [{ label: '8 MP BSI' }]],
    ['xiaomi-mi-3', 'Mi 3', 2013, { W: 73.6, H: 144.0, D: 8.1, R: 3.0 }, 'Snapdragon 800', '2 GB', '3,050 mAh', '11.6 Wh', '#cbd5e1', 'corner-single', 'classic-home', false, 'microusb', [{ label: '13 MP IMX135' }]],
    ['xiaomi-mi-4', 'Mi 4', 2014, { W: 68.5, H: 139.2, D: 8.9, R: 8.0 }, 'Snapdragon 801', '3 GB', '3,080 mAh', '11.8 Wh', '#e5e7eb', 'center-strip', 'classic-home', false, 'microusb', [{ label: '13 MP IMX214' }]],
    ['xiaomi-mi-5', 'Mi 5', 2016, { W: 69.2, H: 144.6, D: 7.3, R: 9.0 }, 'Snapdragon 820', '3 GB', '3,000 mAh', '11.5 Wh', '#1f2329', 'corner-single', 'classic-home', false, 'usbc', [{ label: '16 MP 4-Axis OIS' }]],
    ['xiaomi-mi-8', 'Mi 8', 2018, { W: 74.8, H: 154.9, D: 7.6, R: 10 }, 'Snapdragon 845', '6 GB', '3,400 mAh', '13.1 Wh', '#1d4ed8', 'vertical-pill', 'notch', false, 'usbc', [{ label: '12 MP OIS' }, { label: '12 MP 2×' }]],
    ['xiaomi-mi-9', 'Mi 9', 2019, { W: 74.7, H: 157.5, D: 7.6, R: 10 }, 'Snapdragon 855', '6 GB', '3,300 mAh', '12.7 Wh', '#6d28d9', 'vertical-pill', 'notch', true, 'usbc', [{ label: '48 MP IMX586' }, { label: '12 MP 2×' }, { label: '16 MP UW' }]],
    ['xiaomi-mi-10', 'Mi 10', 2020, { W: 74.8, H: 162.5, D: 9.0, R: 10.5 }, 'Snapdragon 865', '8 GB', '4,780 mAh', '18.5 Wh', '#14b8a6', 'vertical-pill', 'punch', true, 'usbc', [{ label: '108 MP OIS' }, { label: '13 MP UW' }, { label: '2 MP Macro' }]],
    ['xiaomi-13', 'Xiaomi 13', 2022, { W: 71.5, H: 152.8, D: 8.0, R: 10 }, 'Snapdragon 8 Gen 2', '8 GB', '4,500 mAh', '17.4 Wh', '#f8fafc', 'square-matrix', 'punch', true, 'usbc', [{ label: '50 MP Leica' }, { label: '10 MP 3.2×' }, { label: '12 MP UW' }]],
    ['xiaomi-14-ultra', 'Xiaomi 14 Ultra', 2024, { W: 75.3, H: 161.4, D: 9.2, R: 10.5 }, 'Snapdragon 8 Gen 3', '16 GB', '5,000 mAh', '19.4 Wh', '#1f2228', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP LYT-900 1"' }, { label: '50 MP 3.2×' }, { label: '50 MP 5×', prism: true }, { label: '50 MP UW' }]],
    ['xiaomi-15', 'Xiaomi 15', 2024, { W: 71.2, H: 152.3, D: 8.1, R: 10 }, 'Snapdragon 8 Elite', '12 GB', '5,400 mAh', '20.9 Wh', '#9ca3af', 'square-matrix', 'punch', true, 'usbc', [{ label: '50 MP Leica' }, { label: '50 MP 2.6×' }, { label: '50 MP UW' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name: name.startsWith('Xiaomi') ? name : `Xiaomi ${name}`, maker: 'Xiaomi', year, dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: '#9ca3af', backGlass: col, bumpTint: '#111318', ring: '#d1d5db', logo: '#f1f5f9', antenna: '#4b5563', backStyle: name.includes('Ultra') ? 'leather' : 'gloss', accent: '#f97316' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),
];

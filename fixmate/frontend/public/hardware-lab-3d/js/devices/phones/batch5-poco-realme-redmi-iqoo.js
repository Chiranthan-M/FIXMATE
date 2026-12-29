import { defineSlabPhone } from '../../builders/smartphone-slab.js';

export const BATCH5_DEVICES = [
  // POCO (10)
  ...[
    ['poco-f1', 'Pocophone F1', 2018, { W: 75.3, H: 155.5, D: 8.8, R: 9.5 }, 'Snapdragon 845', '6 GB', '4,000 mAh', '15.4 Wh', '#272930', 'center-strip', 'notch', false, [{ label: '12 MP' }, { label: '5 MP Depth' }]],
    ['poco-x2', 'POCO X2', 2020, { W: 76.6, H: 165.3, D: 8.8, R: 10 }, 'Snapdragon 730G', '6 GB', '4,500 mAh', '17.4 Wh', '#2563eb', 'circle-oreo', 'island', false, [{ label: '64 MP IMX686' }, { label: '8 MP UW' }, { label: '2 MP Macro' }]],
    ['poco-f2-pro', 'POCO F2 Pro', 2020, { W: 75.4, H: 163.3, D: 8.9, R: 10 }, 'Snapdragon 865', '8 GB', '4,700 mAh', '18.2 Wh', '#64748b', 'circle-oreo', 'bezelless', false, [{ label: '64 MP' }, { label: '13 MP UW' }, { label: '5 MP Macro' }]],
    ['poco-f3', 'POCO F3', 2021, { W: 76.4, H: 163.7, D: 7.8, R: 10 }, 'Snapdragon 870', '8 GB', '4,520 mAh', '17.4 Wh', '#e5e7eb', 'vertical-pill', 'punch', false, [{ label: '48 MP' }, { label: '8 MP UW' }, { label: '5 MP Telemacro' }]],
    ['poco-f4-gt', 'POCO F4 GT', 2022, { W: 76.7, H: 162.5, D: 8.5, R: 9.5 }, 'Snapdragon 8 Gen 1', '12 GB', '4,700 mAh', '18.2 Wh', '#eab308', 'rog-pentagon', 'punch', false, [{ label: '64 MP IMX686' }, { label: '8 MP UW' }, { label: '2 MP Macro' }]],
    ['poco-f5', 'POCO F5', 2023, { W: 75.0, H: 161.1, D: 7.9, R: 10 }, 'Snapdragon 7+ Gen 2', '12 GB', '5,000 mAh', '19.3 Wh', '#cbd5e1', 'samsung-rings', 'punch', false, [{ label: '64 MP OIS' }, { label: '8 MP UW' }, { label: '2 MP Macro' }]],
    ['poco-x5-pro', 'POCO X5 Pro', 2023, { W: 76.0, H: 162.9, D: 7.9, R: 10 }, 'Snapdragon 778G', '8 GB', '5,000 mAh', '19.3 Wh', '#facc15', 'poco-visor', 'punch', false, [{ label: '108 MP' }, { label: '8 MP UW' }, { label: '2 MP Macro' }]],
    ['poco-f6-pro', 'POCO F6 Pro', 2024, { W: 74.95, H: 160.9, D: 8.2, R: 10 }, 'Snapdragon 8 Gen 2', '12 GB', '5,000 mAh', '19.3 Wh', '#1f2329', 'poco-visor', 'punch', false, [{ label: '50 MP LightFusion' }, { label: '8 MP UW' }, { label: '2 MP Macro' }]],
    ['poco-x6-pro', 'POCO X6 Pro', 2024, { W: 74.3, H: 160.5, D: 8.3, R: 10 }, 'Dimensity 8300 Ultra', '12 GB', '5,000 mAh', '19.3 Wh', '#eab308', 'poco-visor', 'punch', false, [{ label: '64 MP OIS' }, { label: '8 MP UW' }, { label: '2 MP Macro' }]],
    ['poco-f7', 'POCO F7 (Projected)', 2025, { W: 75.1, H: 161.2, D: 8.1, R: 10 }, 'SD 8s Gen 4 (Proj)', '12 GB', '6,000 mAh', '23.2 Wh', '#18181b', 'poco-visor', 'punch', false, [{ label: '50 MP OIS' }, { label: '8 MP UW' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, lenses]) =>
    defineSlabPhone({
      id, name: name.startsWith('Poco') || name.startsWith('POCO') ? name : `POCO ${name}`, maker: 'POCO', year, projected: name.includes('Projected'),
      dims, islandStyle, displayStyle, hasWireless, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: '#262930', backGlass: col, bumpTint: '#111317', ring: '#facc15', logo: '#facc15', antenna: '#1f2937', backStyle: year === 2018 ? 'plastic' : 'gloss', accent: '#facc15' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),

  // Realme (11)
  ...[
    ['realme-1', 'Realme 1', 2018, { W: 75.3, H: 156.5, D: 7.8, R: 9.5 }, 'Helio P60', '4 GB', '3,410 mAh', '13.1 Wh', '#1f2329', 'corner-single', 'classic-home', false, 'microusb', [{ label: '13 MP PDAF' }]],
    ['realme-2-pro', 'Realme 2 Pro', 2018, { W: 74.0, H: 156.7, D: 8.5, R: 9.5 }, 'Snapdragon 660', '8 GB', '3,500 mAh', '13.5 Wh', '#1e3a8a', 'pixel-visor', 'notch', false, 'microusb', [{ label: '16 MP' }, { label: '2 MP Depth' }]],
    ['realme-gt', 'Realme GT', 2021, { W: 73.3, H: 158.5, D: 8.4, R: 10 }, 'Snapdragon 888', '12 GB', '4,500 mAh', '17.4 Wh', '#facc15', 'vertical-pill', 'punch', false, 'usbc', [{ label: '64 MP' }, { label: '8 MP UW' }, { label: '2 MP Macro' }]],
    ['realme-gt-2-pro', 'Realme GT 2 Pro', 2022, { W: 74.7, H: 163.2, D: 8.2, R: 10 }, 'Snapdragon 8 Gen 1', '12 GB', '5,000 mAh', '19.3 Wh', '#f1f5f9', 'pixel-visor', 'punch', false, 'usbc', [{ label: '50 MP OIS' }, { label: '50 MP 150° UW' }, { label: '3 MP Micro' }]],
    ['realme-gt3', 'Realme GT3', 2023, { W: 75.8, H: 163.9, D: 8.9, R: 10 }, 'Snapdragon 8+ Gen 1', '16 GB', '4,600 mAh', '17.8 Wh', '#262930', 'poco-visor', 'punch', false, 'usbc', [{ label: '50 MP IMX890' }, { label: '8 MP UW' }, { label: '2 MP Micro' }]],
    ['realme-gt-5-pro', 'Realme GT 5 Pro', 2023, { W: 75.1, H: 161.7, D: 9.2, R: 10.5 }, 'Snapdragon 8 Gen 3', '16 GB', '5,400 mAh', '20.9 Wh', '#ea580c', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP LYT-808' }, { label: '50 MP IMX890 3×', prism: true }, { label: '8 MP UW' }]],
    ['realme-gt-7-pro', 'Realme GT 7 Pro', 2024, { W: 76.9, H: 162.5, D: 8.6, R: 10.5 }, 'Snapdragon 8 Elite', '16 GB', '6,500 mAh', '25.1 Wh', '#c2410c', 'square-matrix', 'punch', false, 'usbc', [{ label: '50 MP IMX906' }, { label: '50 MP 3×', prism: true }, { label: '8 MP UW' }]],
    ['realme-gt-8-pro', 'Realme GT 8 Pro (Projected)', 2025, { W: 76.5, H: 162.4, D: 8.4, R: 10.5 }, 'SD 8 Elite 2 (Proj)', '16 GB', '7,000 mAh', '27.0 Wh', '#1f2937', 'circle-oreo', 'punch', true, 'usbc', [{ label: '50 MP Main' }, { label: '200 MP Periscope', prism: true }, { label: '50 MP UW' }]],
    ['realme-x2-pro', 'Realme X2 Pro', 2019, { W: 75.7, H: 161.0, D: 8.7, R: 10 }, 'Snapdragon 855+', '8 GB', '4,000 mAh', '15.4 Wh', '#e2e8f0', 'center-strip', 'notch', false, 'usbc', [{ label: '64 MP' }, { label: '13 MP 2×' }, { label: '8 MP UW' }]],
    ['realme-x50-pro-5g', 'Realme X50 Pro 5G', 2020, { W: 74.2, H: 159.0, D: 8.9, R: 10 }, 'Snapdragon 865', '12 GB', '4,200 mAh', '16.2 Wh', '#7f1d1d', 'vertical-pill', 'island', false, 'usbc', [{ label: '64 MP' }, { label: '12 MP 2×' }, { label: '8 MP UW' }]],
    ['realme-12-pro-plus', 'Realme 12 Pro+', 2024, { W: 74.0, H: 161.5, D: 8.8, R: 10.5 }, 'Snapdragon 7s Gen 2', '12 GB', '5,000 mAh', '19.3 Wh', '#1d4ed8', 'circle-oreo', 'punch', false, 'usbc', [{ label: '50 MP IMX890' }, { label: '64 MP OV64B 3×', prism: true }, { label: '8 MP UW' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name: name.startsWith('Realme') ? name : `Realme ${name}`, maker: 'Realme', year, projected: name.includes('Projected'),
      dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: '#9ca3af', backGlass: col, bumpTint: '#111318', ring: '#facc15', logo: '#f8fafc', antenna: '#4b5563', backStyle: year >= 2023 ? 'leather' : 'matte', accent: '#facc15' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),

  // Redmi (11)
  ...[
    ['redmi-1', 'Redmi', 2013, { W: 69.0, H: 137.0, D: 9.9, R: 8.5 }, 'MT6589T', '1 GB', '2,000 mAh', '7.6 Wh', '#374151', 'center-strip', 'classic-home', false, 'microusb', [{ label: '8 MP' }]],
    ['redmi-5', 'Redmi 5', 2017, { W: 72.8, H: 151.8, D: 7.7, R: 9 }, 'Snapdragon 450', '3 GB', '3,300 mAh', '12.6 Wh', '#38bdf8', 'center-strip', 'classic-home', false, 'microusb', [{ label: '12 MP PDAF' }]],
    ['redmi-note', 'Redmi Note', 2014, { W: 78.7, H: 154.0, D: 9.5, R: 9.5 }, 'MT6592', '2 GB', '3,100 mAh', '11.8 Wh', '#f8fafc', 'corner-single', 'classic-home', false, 'microusb', [{ label: '13 MP' }]],
    ['redmi-note-3', 'Redmi Note 3', 2015, { W: 76.0, H: 150.0, D: 8.7, R: 9 }, 'Snapdragon 650', '3 GB', '4,050 mAh', '15.6 Wh', '#9ca3af', 'center-strip', 'classic-home', false, 'microusb', [{ label: '16 MP PDAF' }]],
    ['redmi-note-4', 'Redmi Note 4', 2017, { W: 76.0, H: 151.0, D: 8.5, R: 9 }, 'Snapdragon 625', '4 GB', '4,100 mAh', '15.8 Wh', '#272930', 'center-strip', 'classic-home', false, 'microusb', [{ label: '13 MP' }]],
    ['redmi-note-6-pro', 'Redmi Note 6 Pro', 2018, { W: 76.4, H: 157.9, D: 8.3, R: 9.5 }, 'Snapdragon 636', '4 GB', '4,000 mAh', '15.4 Wh', '#1d4ed8', 'vertical-pill', 'notch', false, 'microusb', [{ label: '12 MP' }, { label: '5 MP Depth' }]],
    ['redmi-note-7', 'Redmi Note 7', 2019, { W: 75.2, H: 159.2, D: 8.1, R: 9.5 }, 'Snapdragon 660', '4 GB', '4,000 mAh', '15.4 Wh', '#1d4ed8', 'vertical-pill', 'notch', false, 'usbc', [{ label: '48 MP GM1' }, { label: '5 MP' }]],
    ['redmi-note-10', 'Redmi Note 10', 2021, { W: 74.5, H: 160.5, D: 8.3, R: 10 }, 'Snapdragon 678', '6 GB', '5,000 mAh', '19.3 Wh', '#14b8a6', 'square-matrix', 'punch', false, 'usbc', [{ label: '48 MP' }, { label: '8 MP UW' }, { label: '2 MP Macro' }]],
    ['redmi-note-12-5g', 'Redmi Note 12 5G', 2023, { W: 76.2, H: 165.9, D: 8.0, R: 10 }, 'Snapdragon 4 Gen 1', '6 GB', '5,000 mAh', '19.3 Wh', '#38bdf8', 'square-matrix', 'punch', false, 'usbc', [{ label: '48 MP' }, { label: '8 MP UW' }, { label: '2 MP' }]],
    ['redmi-note-13-pro-plus', 'Redmi Note 13 Pro+', 2023, { W: 74.2, H: 161.4, D: 8.9, R: 10.5 }, 'Dimensity 7200 Ultra', '12 GB', '5,000 mAh', '19.3 Wh', '#a855f7', 'samsung-rings', 'punch', false, 'usbc', [{ label: '200 MP HP3' }, { label: '8 MP UW' }, { label: '2 MP' }]],
    ['redmi-note-14-5g', 'Redmi Note 14 5G', 2024, { W: 75.7, H: 162.4, D: 8.0, R: 10 }, 'Dimensity 7025 Ultra', '8 GB', '5,110 mAh', '19.7 Wh', '#15803d', 'square-matrix', 'punch', false, 'usbc', [{ label: '50 MP OIS' }, { label: '8 MP UW' }, { label: '2 MP' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name: name.startsWith('Redmi') ? name : `Redmi ${name}`, maker: 'Redmi', year, dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: '#475569', backGlass: col, bumpTint: '#111318', ring: '#cbd5e1', logo: '#f8fafc', antenna: '#1f2937' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),

  // iQOO (10)
  ...[
    ['iqoo-1', 'iQOO', 2019, { W: 75.2, H: 157.7, D: 8.5, R: 9.5 }, 'Snapdragon 855', '8 GB', '4,000 mAh', '15.4 Wh', '#1e3a8a', 'vertical-pill', 'notch', false, [{ label: '12 MP IMX363' }, { label: '13 MP UW' }, { label: '2 MP' }]],
    ['iqoo-3', 'iQOO 3', 2020, { W: 74.9, H: 158.5, D: 9.2, R: 9.5 }, 'Snapdragon 865', '8 GB', '4,440 mAh', '17.1 Wh', '#ea580c', 'square-matrix', 'punch', false, [{ label: '48 MP' }, { label: '13 MP 2×' }, { label: '13 MP UW' }]],
    ['iqoo-5', 'iQOO 5', 2020, { W: 75.6, H: 160.0, D: 8.3, R: 10 }, 'Snapdragon 865', '12 GB', '4,500 mAh', '17.4 Wh', '#1e293b', 'vertical-pill', 'punch', false, [{ label: '50 MP GN1' }, { label: '13 MP 2×' }, { label: '13 MP UW' }]],
    ['iqoo-7', 'iQOO 7', 2021, { W: 75.8, H: 162.2, D: 8.7, R: 10 }, 'Snapdragon 888', '12 GB', '4,000 mAh', '15.4 Wh', '#f8fafc', 'square-matrix', 'punch', false, [{ label: '48 MP OIS' }, { label: '13 MP 2×' }, { label: '13 MP UW' }]],
    ['iqoo-8', 'iQOO 8', 2021, { W: 75.0, H: 159.1, D: 8.6, R: 10 }, 'Snapdragon 888', '12 GB', '4,350 mAh', '16.8 Wh', '#f1f5f9', 'square-matrix', 'punch', false, [{ label: '48 MP' }, { label: '13 MP' }, { label: '13 MP' }]],
    ['iqoo-9', 'iQOO 9', 2022, { W: 75.1, H: 164.5, D: 8.4, R: 10 }, 'Snapdragon 8 Gen 1', '12 GB', '4,700 mAh', '18.2 Wh', '#e2e8f0', 'pixel-visor', 'punch', false, [{ label: '50 MP GN5' }, { label: '13 MP UW' }, { label: '12 MP 2×' }]],
    ['iqoo-11', 'iQOO 11', 2022, { W: 77.1, H: 164.9, D: 8.7, R: 10 }, 'Snapdragon 8 Gen 2', '16 GB', '5,000 mAh', '19.3 Wh', '#f8fafc', 'square-matrix', 'punch', false, [{ label: '50 MP GN5' }, { label: '13 MP 2×' }, { label: '8 MP UW' }]],
    ['iqoo-12', 'iQOO 12', 2023, { W: 75.9, H: 163.2, D: 8.1, R: 10 }, 'Snapdragon 8 Gen 3', '16 GB', '5,000 mAh', '19.4 Wh', '#f8fafc', 'apple-plateau', 'punch', false, [{ label: '50 MP' }, { label: '64 MP 3×', prism: true }, { label: '50 MP UW' }]],
    ['iqoo-13', 'iQOO 13', 2024, { W: 76.7, H: 163.4, D: 8.1, R: 10 }, 'Snapdragon 8 Elite', '16 GB', '6,150 mAh', '23.8 Wh', '#f1f5f9', 'apple-plateau', 'punch', false, [{ label: '50 MP IMX921' }, { label: '50 MP 2×' }, { label: '50 MP UW' }]],
    ['iqoo-15', 'iQOO 15 (Projected)', 2025, { W: 76.5, H: 163.2, D: 8.0, R: 10 }, 'SD 8 Elite 2 (Proj)', '16 GB', '6,500 mAh', '25.1 Wh', '#1f2329', 'apple-plateau', 'punch', true, [{ label: '50 MP Main' }, { label: '50 MP Periscope', prism: true }, { label: '50 MP UW' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, lenses]) =>
    defineSlabPhone({
      id, name: name.startsWith('iQOO') ? name : `iQOO ${name}`, maker: 'iQOO', year, projected: name.includes('Projected'),
      dims, islandStyle, displayStyle, hasWireless, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Motorsport`, swatch: col, rail: '#9ca3af', backGlass: col, bumpTint: '#111318', ring: '#ef4444', logo: '#ef4444', antenna: '#4b5563', accent: '#ef4444' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),
];

import { defineSlabPhone } from '../../builders/smartphone-slab.js';
import { defineSpecialtyPhone } from '../../builders/smartphone-specialty.js';

export const BATCH3_DEVICES = [
  // Samsung (19)
  ...[
    ['samsung-galaxy-s', 'Galaxy S', 2010, { W: 64.2, H: 122.4, D: 9.9, R: 9 }, 'Hummingbird 1 GHz', '512 MB', '1,500 mAh', '5.55 Wh', '#1f2228', 'corner-single', 'classic-home', false, 'microusb', false, [{ label: '5 MP AF' }]],
    ['samsung-galaxy-s2', 'Galaxy S II', 2011, { W: 66.1, H: 125.3, D: 8.5, R: 8.5 }, 'Exynos 4210', '1 GB', '1,650 mAh', '6.11 Wh', '#1c1e24', 'corner-single', 'classic-home', false, 'microusb', false, [{ label: '8 MP LED' }]],
    ['samsung-galaxy-s3', 'Galaxy S III', 2012, { W: 70.6, H: 136.6, D: 8.6, R: 12 }, 'Exynos 4412', '1 GB', '2,100 mAh', '7.98 Wh', '#2b4466', 'center-strip', 'classic-home', false, 'microusb', false, [{ label: '8 MP BSI' }]],
    ['samsung-galaxy-s4', 'Galaxy S4', 2013, { W: 69.8, H: 136.6, D: 7.9, R: 10 }, 'Snapdragon 600', '2 GB', '2,600 mAh', '9.88 Wh', '#e5e7eb', 'center-strip', 'classic-home', false, 'microusb', false, [{ label: '13 MP' }]],
    ['samsung-galaxy-s5', 'Galaxy S5', 2014, { W: 72.5, H: 142.0, D: 8.1, R: 9.5 }, 'Snapdragon 801', '2 GB', '2,800 mAh', '10.78 Wh', '#262930', 'center-strip', 'classic-home', false, 'microusb', false, [{ label: '16 MP ISOCELL' }]],
    ['samsung-galaxy-s6', 'Galaxy S6', 2015, { W: 70.5, H: 143.4, D: 6.8, R: 9.5 }, 'Exynos 7420', '3 GB', '2,550 mAh', '9.82 Wh', '#1e3a5f', 'center-strip', 'classic-home', true, 'microusb', false, [{ label: '16 MP OIS' }]],
    ['samsung-galaxy-s7', 'Galaxy S7', 2016, { W: 69.6, H: 142.4, D: 7.9, R: 10 }, 'Exynos 8890 / SD820', '4 GB', '3,000 mAh', '11.55 Wh', '#1c1f26', 'center-strip', 'classic-home', true, 'microusb', false, [{ label: '12 MP DualPix' }]],
    ['samsung-galaxy-s8', 'Galaxy S8', 2017, { W: 68.1, H: 148.9, D: 8.0, R: 10.5 }, 'Snapdragon 835', '4 GB', '3,000 mAh', '11.55 Wh', '#4b5563', 'center-strip', 'bezelless', true, 'usbc', false, [{ label: '12 MP OIS' }]],
    ['samsung-galaxy-s9', 'Galaxy S9', 2018, { W: 68.7, H: 147.7, D: 8.5, R: 10.5 }, 'Snapdragon 845', '4 GB', '3,000 mAh', '11.55 Wh', '#4c1d95', 'center-strip', 'bezelless', true, 'usbc', false, [{ label: '12 MP Var Ap' }]],
    ['samsung-galaxy-s10', 'Galaxy S10', 2019, { W: 70.4, H: 149.9, D: 7.8, R: 10 }, 'Snapdragon 855', '8 GB', '3,400 mAh', '13.09 Wh', '#d1e8e2', 'pixel-visor', 'punch', true, 'usbc', false, [{ label: '12 MP' }, { label: '16 MP UW' }, { label: '12 MP 2×' }]],
    ['samsung-galaxy-s20', 'Galaxy S20', 2020, { W: 69.1, H: 151.7, D: 7.9, R: 10 }, 'Snapdragon 865', '8 GB', '4,000 mAh', '15.4 Wh', '#7dd3fc', 'square-matrix', 'punch', true, 'usbc', false, [{ label: '12 MP' }, { label: '64 MP Tele' }, { label: '12 MP UW' }]],
    ['samsung-galaxy-s21', 'Galaxy S21', 2021, { W: 71.2, H: 151.7, D: 7.9, R: 10 }, 'Snapdragon 888', '8 GB', '4,000 mAh', '15.4 Wh', '#c4b5fd', 'vertical-pill', 'punch', true, 'usbc', false, [{ label: '12 MP' }, { label: '64 MP' }, { label: '12 MP UW' }]],
    ['samsung-galaxy-s22', 'Galaxy S22', 2022, { W: 70.6, H: 146.0, D: 7.6, R: 10 }, 'Snapdragon 8 Gen 1', '8 GB', '3,700 mAh', '14.3 Wh', '#14532d', 'vertical-pill', 'punch', true, 'usbc', false, [{ label: '50 MP' }, { label: '10 MP 3×' }, { label: '12 MP UW' }]],
    ['samsung-galaxy-s23', 'Galaxy S23', 2023, { W: 70.9, H: 146.3, D: 7.6, R: 10 }, 'Snapdragon 8 Gen 2', '8 GB', '3,900 mAh', '15.1 Wh', '#d8b4fe', 'samsung-rings', 'punch', true, 'usbc', false, [{ label: '50 MP' }, { label: '10 MP 3×' }, { label: '12 MP UW' }]],
    ['samsung-galaxy-s24', 'Galaxy S24', 2024, { W: 70.6, H: 147.0, D: 7.6, R: 10 }, 'Exynos 2400 / SD8G3', '8 GB', '4,000 mAh', '15.4 Wh', '#fef08a', 'samsung-rings', 'punch', true, 'usbc', false, [{ label: '50 MP' }, { label: '10 MP 3×' }, { label: '12 MP UW' }]],
    ['samsung-galaxy-s24-ultra', 'Galaxy S24 Ultra', 2024, { W: 79.0, H: 162.3, D: 8.6, R: 3.0 }, 'Snapdragon 8 Gen 3', '12 GB', '5,000 mAh', '19.4 Wh', '#8f8b84', 'samsung-rings', 'punch', true, 'usbc', true, [{ label: '200 MP' }, { label: '50 MP 5×', prism: true }, { label: '12 MP UW' }]],
    ['samsung-galaxy-s25', 'Galaxy S25', 2025, { W: 70.5, H: 146.9, D: 7.2, R: 10 }, 'Snapdragon 8 Elite', '12 GB', '4,000 mAh', '15.4 Wh', '#60a5fa', 'samsung-rings', 'punch', true, 'usbc', false, [{ label: '50 MP' }, { label: '10 MP 3×' }, { label: '12 MP UW' }]],
    ['samsung-galaxy-m31s', 'Galaxy M31s', 2020, { W: 74.4, H: 159.3, D: 9.3, R: 10 }, 'Exynos 9611', '6 GB', '6,000 mAh', '23.1 Wh', '#0284c7', 'square-matrix', 'punch', false, 'usbc', false, [{ label: '64 MP' }, { label: '12 MP UW' }, { label: '5 MP Macro' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, hasSpen, lenses]) =>
    defineSlabPhone({
      id, name, maker: 'Samsung', year, dims, islandStyle, displayStyle, hasWireless, portType, hasSpen, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`], ...(hasSpen ? [['Stylus', 'Integrated S Pen']] : [])],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: name.includes('Ultra') ? '#948f87' : col, backGlass: col, bumpTint: '#111318', ring: '#cbd5e1', logo: '#e5e7eb', antenna: '#4b5563' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),
  defineSpecialtyPhone({
    id: 'samsung-sgh-d900', name: 'Samsung SGH-D900', maker: 'Samsung', year: 2006, form: 'slider',
    dims: { W: 51.0, H: 103.5, D: 12.9, R: 5.0 },
    specs: [['Form', 'Ultra-Slim Mechanical Slider'], ['Display', '2.1" TFT (240×320)'], ['Camera', '3.15 MP AF'], ['Battery', '800 mAh']],
    finishes: { obsidian: { name: 'Graphite Magnesium', swatch: '#272b33', rail: '#374151', backGlass: '#1f232b', bumpTint: '#111317', ring: '#94a3b8', logo: '#d1d5db', antenna: '#181a20', backStyle: 'plastic' } },
    soc: 'ARM9 200MHZ', nand: '60MB', ram: '32MB', modem: 'EDGE GSM', batteryMah: '800 mAh', batteryWh: '2.96 Wh', lenses: [{ label: '3.15 MP AF' }],
  }),

  // Sony (12)
  ...[
    ['sony-xperia-z', 'Xperia Z', 2013, { W: 71.0, H: 139.0, D: 7.9, R: 6 }, 'Snapdragon S4 Pro', '2 GB', '2,330 mAh', '8.85 Wh', '#1f2229', 'corner-single', 'classic-home', 'microusb', [{ label: '13.1 MP' }]],
    ['sony-xperia-z5', 'Xperia Z5', 2015, { W: 72.0, H: 146.0, D: 7.3, R: 5.5 }, 'Snapdragon 810', '3 GB', '2,900 mAh', '11.0 Wh', '#cbd5e1', 'corner-single', 'classic-home', 'microusb', [{ label: '23 MP Exmor' }]],
    ['sony-xperia-xz', 'Xperia XZ', 2016, { W: 72.0, H: 146.0, D: 8.1, R: 6 }, 'Snapdragon 820', '3 GB', '2,900 mAh', '11.0 Wh', '#3b82f6', 'vertical-pill', 'classic-home', 'usbc', [{ label: '23 MP TrioSense' }]],
    ['sony-xperia-1', 'Xperia 1', 2019, { W: 72.0, H: 167.0, D: 8.2, R: 6 }, 'Snapdragon 855', '6 GB', '3,330 mAh', '12.8 Wh', '#4c1d95', 'center-strip', 'bezelless', 'usbc', [{ label: '12 MP' }, { label: '12 MP 2×' }, { label: '12 MP UW' }]],
    ['sony-xperia-1-ii', 'Xperia 1 II', 2020, { W: 72.0, H: 165.1, D: 7.9, R: 6 }, 'Snapdragon 865', '8 GB', '4,000 mAh', '15.4 Wh', '#1f2228', 'vertical-pill', 'bezelless', 'usbc', [{ label: '12 MP ZEISS' }, { label: '12 MP 3×' }, { label: '12 MP UW' }]],
    ['sony-xperia-1-iv', 'Xperia 1 IV', 2022, { W: 71.0, H: 165.0, D: 8.2, R: 6 }, 'Snapdragon 8 Gen 1', '12 GB', '5,000 mAh', '19.3 Wh', '#1e293b', 'vertical-pill', 'bezelless', 'usbc', [{ label: '12 MP' }, { label: '12 MP Opt Zoom', prism: true }, { label: '12 MP UW' }]],
    ['sony-xperia-1-v', 'Xperia 1 V', 2023, { W: 71.0, H: 165.0, D: 8.3, R: 6 }, 'Snapdragon 8 Gen 2', '12 GB', '5,000 mAh', '19.3 Wh', '#14532d', 'vertical-pill', 'bezelless', 'usbc', [{ label: '48 MP Exmor T' }, { label: '12 MP Var Zoom', prism: true }, { label: '12 MP UW' }]],
    ['sony-xperia-1-vi', 'Xperia 1 VI', 2024, { W: 74.0, H: 162.0, D: 8.2, R: 6 }, 'Snapdragon 8 Gen 3', '12 GB', '5,000 mAh', '19.3 Wh', '#dc2626', 'vertical-pill', 'bezelless', 'usbc', [{ label: '48 MP Exmor T' }, { label: '12 MP 7.1×', prism: true }, { label: '12 MP UW' }]],
    ['sony-xperia-1-vii', 'Xperia 1 VII (Projected)', 2025, { W: 74.0, H: 162.0, D: 8.2, R: 6 }, 'SD 8 Elite (Projected)', '16 GB', '5,000 mAh', '19.4 Wh', '#272930', 'vertical-pill', 'bezelless', 'usbc', [{ label: '48 MP Dual Layer' }, { label: '48 MP Tele', prism: true }, { label: '48 MP UW' }]],
    ['sony-xperia-x10', 'Xperia X10', 2010, { W: 63.0, H: 119.0, D: 13.0, R: 8 }, 'Snapdragon QSD8250', '384 MB', '1,500 mAh', '5.55 Wh', '#1f2328', 'corner-single', 'classic-home', 'microusb', [{ label: '8.1 MP AF' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, portType, lenses]) =>
    defineSlabPhone({
      id, name: name.includes('Projected') ? name : name, maker: 'Sony', year, projected: name.includes('Projected'),
      dims, islandStyle, displayStyle, portType, hasWireless: year >= 2020, hasAudioJack: true, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Audio', '3.5 mm Jack + Front Stereo'], ['Battery', `${batteryMah}`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: col, backGlass: col, bumpTint: '#111318', ring: '#9ca3af', logo: '#e5e7eb', antenna: '#4b5563' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),
  defineSpecialtyPhone({
    id: 'sony-ericsson-k800i', name: 'Sony Ericsson K800i', maker: 'Sony Ericsson', year: 2006, form: 'candybar',
    dims: { W: 47.0, H: 105.0, D: 22.0, R: 5.5 },
    specs: [['Badge', 'Cyber-shot Xenon Flash Slider'], ['Display', '2.0" TFT (240×320)'], ['Camera', '3.2 MP AF + Xenon Flash'], ['Battery', '900 mAh BST-33']],
    finishes: { velvet: { name: 'Velvet Black + Chrome', swatch: '#22252b', rail: '#9ca3af', backGlass: '#1a1d22', bumpTint: '#4b5563', ring: '#d1d5db', logo: '#22c55e', antenna: '#18181b', backStyle: 'plastic' } },
    soc: 'ARM9 DB2020', nand: '64MB + M2', ram: '32MB', modem: 'UMTS 3G', batteryMah: '900 mAh', batteryWh: '3.24 Wh', lenses: [{ label: '3.2 MP AF' }],
  }),
  defineSpecialtyPhone({
    id: 'sony-xperia-x1', name: 'Xperia X1', maker: 'Sony', year: 2008, form: 'qwerty',
    dims: { W: 53.0, H: 110.5, D: 16.7, R: 6.0 },
    specs: [['Form', 'Arc-Sliding Steel QWERTY'], ['Display', '3.0" WVGA Resistive'], ['SoC', 'Qualcomm MSM7200A'], ['Battery', '1,500 mAh']],
    finishes: { steel: { name: 'Solid Steel Silver', swatch: '#9ca3af', rail: '#cbd5e1', backGlass: '#64748b', bumpTint: '#1f2329', ring: '#e2e8f0', logo: '#f8fafc', antenna: '#475569' } },
    soc: 'MSM7200A', nand: '512MB ROM', ram: '256MB', modem: 'HSDPA 3G', batteryMah: '1,500 mAh', batteryWh: '5.55 Wh', lenses: [{ label: '3.2 MP AF' }],
  }),

  // Motorola (12)
  defineSpecialtyPhone({ id: 'motorola-droid', name: 'Motorola Droid', maker: 'Motorola', year: 2009, form: 'qwerty', dims: { W: 60.0, H: 115.8, D: 13.7, R: 5.0 }, specs: [['Form', 'Side-Sliding Gold-Accent QWERTY'], ['SoC', 'TI OMAP 3430 · 256 MB'], ['Battery', '1,400 mAh']], finishes: { black: { name: 'Stealth Black + Brass', swatch: '#1f2329', rail: '#2b2f38', backGlass: '#181a20', bumpTint: '#d4af37', ring: '#d4af37', logo: '#9ca3af', antenna: '#18181b', backStyle: 'plastic' } }, soc: 'OMAP 3430', ram: '256MB', batteryMah: '1,400 mAh', batteryWh: '5.18 Wh' }),
  defineSpecialtyPhone({ id: 'motorola-krzr-k1', name: 'Motorola KRZR K1', maker: 'Motorola', year: 2006, form: 'flip', dims: { W: 42.0, H: 103.0, D: 16.0, R: 7.0 }, specs: [['Form', 'Mirror Glass Slim Clamshell'], ['Camera', '2 MP Fixed'], ['Battery', '700 mAh']], finishes: { blue: { name: 'Mirror Sapphire Blue', swatch: '#1e3a8a', rail: '#cbd5e1', backGlass: '#1d4ed8', bumpTint: '#111827', ring: '#93c5fd', logo: '#e5e7eb', antenna: '#1e293b', backStyle: 'gloss' } }, soc: 'FREESCALE', ram: '20MB', batteryMah: '700 mAh', batteryWh: '2.59 Wh' }),
  defineSpecialtyPhone({ id: 'motorola-razr2-v8', name: 'Motorola RAZR2 V8', maker: 'Motorola', year: 2007, form: 'flip', dims: { W: 53.0, H: 103.0, D: 11.9, R: 5.0 }, specs: [['Form', 'Dual-Screen Stainless Razor Flip'], ['OS', 'Linux MotoMagx'], ['Battery', '740 mAh']], finishes: { dark: { name: 'Vacuum Metalized Slate', swatch: '#334155', rail: '#94a3b8', backGlass: '#1e293b', bumpTint: '#0f172a', ring: '#cbd5e1', logo: '#f8fafc', antenna: '#334155', backStyle: 'gloss' } }, soc: 'ARM11 500MHZ', ram: '64MB', batteryMah: '740 mAh', batteryWh: '2.74 Wh' }),
  defineSpecialtyPhone({ id: 'motorola-razr-40-ultra', name: 'Motorola Razr 40 Ultra', maker: 'Motorola', year: 2023, form: 'flip', dims: { W: 74.0, H: 170.8, D: 7.0, R: 8.5 }, specs: [['Display', '6.9" LTPO pOLED + 3.6" Cover Screen'], ['SoC', 'Snapdragon 8+ Gen 1 · 8 GB'], ['Battery', '3,800 mAh Dual Cell']], finishes: { magenta: { name: 'Viva Magenta Leather', swatch: '#9f1239', rail: '#881337', backGlass: '#9f1239', bumpTint: '#18181b', ring: '#fda4af', logo: '#f8fafc', antenna: '#4c0519', backStyle: 'leather' } }, soc: 'SD 8+ GEN 1', nand: '256GB UFS', ram: '8GB', modem: '5G', batteryMah: '3,800 mAh', batteryWh: '14.6 Wh', lenses: [{ label: '12 MP OIS' }, { label: '13 MP UW' }] }),
  defineSpecialtyPhone({ id: 'motorola-moto-z', name: 'Motorola Moto Z', maker: 'Motorola', year: 2016, form: 'mods', dims: { W: 75.3, H: 153.3, D: 5.2, R: 9.0 }, hasMotoPins: true, specs: [['Thickness', 'Ultra-Thin 5.19 mm Alloy'], ['Rear Feature', '16 Gold Moto Mods Magnetic Pogo Pins'], ['SoC', 'Snapdragon 820 · 4 GB']], finishes: { black: { name: 'Black Pinstripe', swatch: '#272930', rail: '#d4af37', backGlass: '#1c1e24', bumpTint: '#d4af37', ring: '#eab308', logo: '#e5e7eb', antenna: '#18181b' } }, soc: 'SD 820', ram: '4GB', batteryMah: '2,600 mAh', batteryWh: '9.88 Wh', lenses: [{ label: '13 MP OIS' }] }),
  ...[
    ['motorola-atrix-4g', 'Atrix 4G', 2011, { W: 63.5, H: 117.8, D: 11.0, R: 8 }, 'Nvidia Tegra 2', '1 GB', '1,930 mAh', '7.1 Wh', '#262930', 'corner-single', 'classic-home', false, 'microusb', [{ label: '5 MP AF' }]],
    ['motorola-rokr-e8', 'ROKR E8', 2008, { W: 53.0, H: 115.0, D: 10.6, R: 7 }, 'Freescale 532MHz', '128 MB', '970 mAh', '3.6 Wh', '#1f2329', 'corner-single', 'classic-home', false, 'microusb', [{ label: '2 MP' }]],
    ['motorola-moto-g-1', 'Moto G (1st gen)', 2013, { W: 65.9, H: 129.9, D: 11.6, R: 10 }, 'Snapdragon 400', '1 GB', '2,070 mAh', '7.9 Wh', '#22262e', 'center-strip', 'classic-home', false, 'microusb', [{ label: '5 MP' }]],
    ['motorola-moto-x-1', 'Moto X (1st gen)', 2013, { W: 65.3, H: 129.3, D: 10.4, R: 10 }, 'Snapdragon S4 Pro', '2 GB', '2,200 mAh', '8.4 Wh', '#2c3e50', 'center-strip', 'classic-home', false, 'microusb', [{ label: '10 MP ClearPix' }]],
    ['motorola-edge-plus', 'Motorola Edge+', 2023, { W: 74.0, H: 161.1, D: 8.6, R: 10.5 }, 'Snapdragon 8 Gen 2', '8 GB', '5,100 mAh', '19.7 Wh', '#1e293b', 'square-matrix', 'punch', true, 'usbc', [{ label: '50 MP OIS' }, { label: '50 MP UW' }, { label: '12 MP 2×' }]],
    ['motorola-edge-50-ultra', 'Edge 50 Ultra', 2024, { W: 72.4, H: 161.1, D: 8.6, R: 10.5 }, 'Snapdragon 8s Gen 3', '16 GB', '4,500 mAh', '17.4 Wh', '#e6b89c', 'square-matrix', 'punch', true, 'usbc', [{ label: '50 MP OIS' }, { label: '64 MP 3×', prism: true }, { label: '50 MP UW' }]],
    ['motorola-edge-60-pro', 'Edge 60 Pro (Projected)', 2025, { W: 72.5, H: 161.0, D: 8.4, R: 10.5 }, 'Dimensity 8350/Elite', '12 GB', '5,500 mAh', '21.3 Wh', '#155e75', 'square-matrix', 'punch', true, 'usbc', [{ label: '50 MP OIS' }, { label: '50 MP Tele' }, { label: '50 MP UW' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name, maker: 'Motorola', year, projected: name.includes('Projected'), dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Finish`, swatch: col, rail: '#475569', backGlass: col, bumpTint: '#111318', ring: '#cbd5e1', logo: '#e2e8f0', antenna: '#1f2937' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),

  // Nokia (13)
  defineSpecialtyPhone({ id: 'nokia-e71', name: 'Nokia E71', maker: 'Nokia', year: 2008, form: 'qwerty', dims: { W: 57.0, H: 114.0, D: 10.0, R: 6.5 }, specs: [['Chassis', 'Slim Stainless Steel QWERTY'], ['SoC', 'ARM11 369 MHz · Symbian S60'], ['Battery', '1,500 mAh BP-4L']], finishes: { grey: { name: 'Grey Steel', swatch: '#64748b', rail: '#94a3b8', backGlass: '#475569', bumpTint: '#1f2329', ring: '#cbd5e1', logo: '#f1f5f9', antenna: '#334155' } }, soc: 'ARM11 S60', ram: '128MB', batteryMah: '1,500 mAh', batteryWh: '5.55 Wh' }),
  defineSpecialtyPhone({ id: 'nokia-n95', name: 'Nokia N95', maker: 'Nokia', year: 2007, form: 'slider', dims: { W: 53.0, H: 99.0, D: 21.0, R: 6.5 }, specs: [['Form', 'Dual-Way Multimedia Slider'], ['Camera', '5 MP Carl Zeiss Tessar'], ['Battery', '950 mAh BL-5F']], finishes: { plum: { name: 'Warm Graphite & Sand', swatch: '#64748b', rail: '#cbd5e1', backGlass: '#4a3b42', bumpTint: '#18181b', ring: '#94a3b8', logo: '#e5e7eb', antenna: '#334155', backStyle: 'plastic' } }, soc: 'TI OMAP 2420', ram: '64MB', batteryMah: '950 mAh', batteryWh: '3.5 Wh', lenses: [{ label: '5 MP Zeiss' }] }),
  ...[
    ['nokia-5800-xpressmusic', '5800 XpressMusic', 2008, { W: 51.7, H: 111.0, D: 15.5, R: 7 }, 'ARM11 434MHz', '128 MB', '1,320 mAh', '4.88 Wh', '#b91c1c', 'corner-single', 'classic-home', false, 'microusb', [{ label: '3.15 MP Zeiss' }]],
    ['nokia-n8', 'Nokia N8', 2010, { W: 59.1, H: 113.5, D: 12.9, R: 7.5 }, 'ARM11 680MHz', '256 MB', '1,200 mAh', '4.44 Wh', '#84cc16', 'center-strip', 'classic-home', false, 'microusb', [{ label: '12 MP Xenon' }]],
    ['nokia-lumia-800', 'Lumia 800', 2011, { W: 61.2, H: 116.5, D: 12.1, R: 3.0 }, 'Snapdragon S2', '512 MB', '1,450 mAh', '5.37 Wh', '#06b6d4', 'center-strip', 'classic-home', false, 'microusb', [{ label: '8 MP Zeiss' }]],
    ['nokia-lumia-920', 'Lumia 920', 2012, { W: 70.8, H: 130.3, D: 10.7, R: 4.0 }, 'Snapdragon S4 Plus', '1 GB', '2,000 mAh', '7.40 Wh', '#eab308', 'center-strip', 'classic-home', true, 'microusb', [{ label: '8.7 MP PureView' }]],
    ['nokia-lumia-1020', 'Lumia 1020', 2013, { W: 71.4, H: 130.4, D: 10.4, R: 4.0 }, 'Snapdragon S4 Plus', '2 GB', '2,000 mAh', '7.60 Wh', '#facc15', 'circle-oreo', 'classic-home', false, 'microusb', [{ label: '41 MP PureView' }]],
    ['nokia-6', 'Nokia 6', 2017, { W: 75.8, H: 154.0, D: 7.9, R: 8.5 }, 'Snapdragon 430', '3 GB', '3,000 mAh', '11.4 Wh', '#374151', 'center-strip', 'classic-home', false, 'microusb', [{ label: '16 MP AF' }]],
    ['nokia-7-plus', 'Nokia 7 Plus', 2018, { W: 75.6, H: 158.4, D: 8.0, R: 9.0 }, 'Snapdragon 660', '4 GB', '3,800 mAh', '14.6 Wh', '#1f2937', 'center-strip', 'bezelless', false, 'usbc', [{ label: '12 MP' }, { label: '13 MP 2×' }]],
    ['nokia-9-pureview', 'Nokia 9 PureView', 2019, { W: 75.0, H: 155.0, D: 8.0, R: 9.5 }, 'Snapdragon 845', '6 GB', '3,320 mAh', '12.8 Wh', '#1e3a5f', 'circle-oreo', 'bezelless', true, 'usbc', [{ label: '12 MP ×5 Penta' }, { label: 'ToF Depth' }, { label: 'Mono Array' }]],
    ['nokia-g22-quickfix', 'Nokia G22 QuickFix', 2023, { W: 76.2, H: 165.0, D: 8.5, R: 10 }, 'Unisoc T606', '4 GB', '5,050 mAh', '19.4 Wh', '#2563eb', 'vertical-pill', 'notch', false, 'usbc', [{ label: '50 MP AF' }, { label: '2 MP Macro' }]],
    ['nokia-x20', 'Nokia X20', 2021, { W: 79.7, H: 168.9, D: 9.1, R: 10 }, 'Snapdragon 480 5G', '8 GB', '4,470 mAh', '17.2 Wh', '#15803d', 'circle-oreo', 'punch', false, 'usbc', [{ label: '64 MP Zeiss' }, { label: '5 MP UW' }, { label: '2 MP Macro' }]],
    ['nokia-xr21', 'Nokia XR21', 2023, { W: 78.6, H: 168.0, D: 10.5, R: 9.0 }, 'Snapdragon 695 5G', '6 GB', '4,800 mAh', '18.5 Wh', '#365314', 'vertical-pill', 'punch', false, 'usbc', [{ label: '64 MP' }, { label: '8 MP UW' }]],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType, lenses]) =>
    defineSlabPhone({
      id, name, maker: 'Nokia', year, dims, islandStyle, displayStyle, hasWireless, portType, lenses,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Finish`, swatch: col, rail: col, backGlass: col, bumpTint: '#111318', ring: '#d1d5db', logo: '#f8fafc', antenna: '#334155', backStyle: year <= 2013 ? 'plastic' : 'matte' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
    }),
  ),
];

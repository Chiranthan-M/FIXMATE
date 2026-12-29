import React, { useState } from 'react';
import {
  Wrench,
  Search,
  Box,
  Cpu,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Info,
  Plus,
  Check,
  ShoppingBag
} from 'lucide-react';
import { ActiveAppView } from '../dashboard/DashboardHeader';

interface Props {
  onNavigate: (view: ActiveAppView, deviceId?: string, guideId?: string) => void;
}

export type ItemTypeFilter = 'all' | 'parts' | 'tools' | 'compatible';

interface CatalogItem {
  id: string;
  type: 'part' | 'tool';
  shortName: string;
  priceInr: number;
  price: string;
  name: string;
  category: string;
  partNumber: string;
  specs: string;
  imageUrl: string;
  amazonUrl: string;
  flipkartUrl: string;
  compatibility: Array<{ deviceId: string; name: string }>;
  verificationStatus: string;
  verificationDetails: string;
  safetyNote: string;
}

const formatInr = (amount: number): string =>
  `₹${amount.toLocaleString('en-IN')}`;

export const PartsAndToolsCatalogue: React.FC<Props> = ({ onNavigate }) => {
  const [itemType, setItemType] = useState<ItemTypeFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [workbenchIds, setWorkbenchIds] = useState<string[]>([]);

  const toggleWorkbench = (id: string) => {
    setWorkbenchIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Verified Parts & Tools Database with INR pricing, studio imagery & Amazon.in / Flipkart links
  const CATALOG_ITEMS: CatalogItem[] = [
    // -----------------------------------------------------------------------
    // PRECISION REPAIR TOOLS
    // -----------------------------------------------------------------------
    {
      id: 'tool-ph00-driver',
      type: 'tool',
      shortName: 'Phillips #00 Driver',
      priceInr: 349,
      price: formatInr(349),
      name: 'Phillips #00 Precision Screwdriver',
      category: 'driver',
      partNumber: 'PH00-150',
      specs: 'S2 Hardened German Steel • Magnetized Tip • Free-Spinning Bearing Cap',
      imageUrl: '/tools/ph00-driver.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=Phillips+00+Precision+Screwdriver+Mobile+Repair',
      flipkartUrl: 'https://www.flipkart.com/search?q=Phillips+00+Precision+Screwdriver+Mobile+Repair',
      compatibility: [
        { deviceId: 'samsung-galaxy-m31s', name: 'Samsung Galaxy M31s (All Midframe Fasteners)' },
        { deviceId: 'sony-playstation-5-slim', name: 'Sony PlayStation 5 Slim' },
        { deviceId: 'valve-steam-deck-oled', name: 'Valve Steam Deck OLED' }
      ],
      verificationStatus: 'PRECISION BENCH CERTIFIED',
      verificationDetails: 'Calibrated for 4.5 cN·m torque specifications. Prevents screw stripping.',
      safetyNote: 'Always press firmly into fastener head before applying counter-clockwise rotational torque.'
    },
    {
      id: 'tool-p2-pentalobe',
      type: 'tool',
      shortName: 'P2 Pentalobe (0.8mm)',
      priceInr: 399,
      price: formatInr(399),
      name: 'P2 Pentalobe Precision Screwdriver (0.8mm)',
      category: 'driver',
      partNumber: 'P2-080',
      specs: '0.8mm 5-Point Star • S2 Alloy Steel • Anti-Roll Ergonomic Aluminum Handle',
      imageUrl: '/tools/p2-pentalobe.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=P2+Pentalobe+0.8mm+Precision+Screwdriver+iPhone+Repair',
      flipkartUrl: 'https://www.flipkart.com/search?q=P2+Pentalobe+0.8mm+Screwdriver+iPhone',
      compatibility: [
        { deviceId: 'apple-iphone-16-pro', name: 'Apple iPhone 16 Pro (Bottom Chassis Screws)' },
        { deviceId: 'apple-watch-ultra-2', name: 'Apple Watch Ultra 2' }
      ],
      verificationStatus: 'PRECISION BENCH CERTIFIED',
      verificationDetails: 'Exact fit for iPhone bottom port screws. Calibrated 8.5 cN·m torque.',
      safetyNote: 'Ensure driver bit is fully seated to prevent cam-out on micro pentalobe flutes.'
    },
    {
      id: 'tool-tripoint-y000',
      type: 'tool',
      shortName: 'Tri-point Y000 (0.6mm)',
      priceInr: 399,
      price: formatInr(399),
      name: 'Tri-point Y000 Precision Screwdriver (0.6mm)',
      category: 'driver',
      partNumber: 'Y000-060',
      specs: '0.6mm 3-Blade Security Tip • CNC Machined • Swivel Cap',
      imageUrl: '/tools/y000-tripoint.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=Y000+0.6mm+Tri-point+Precision+Screwdriver+iPhone',
      flipkartUrl: 'https://www.flipkart.com/search?q=Y000+0.6mm+Tri+point+Screwdriver+iPhone',
      compatibility: [
        { deviceId: 'apple-iphone-16-pro', name: 'Apple iPhone 16 Pro (Internal Battery Brackets)' },
        { deviceId: 'apple-watch-ultra-2', name: 'Apple Watch Ultra 2' }
      ],
      verificationStatus: 'PRECISION BENCH CERTIFIED',
      verificationDetails: 'Used on Apple internal cowlings and logic board retention brackets.',
      safetyNote: 'Do not mix screws from different bracket holes. Track in magnetic mat bins.'
    },
    {
      id: 'tool-heat-mat',
      type: 'tool',
      shortName: 'Digital Heat Mat (75°C)',
      priceInr: 1899,
      price: formatInr(1899),
      name: 'FixMate Precision Digital Thermal Heat Mat (75°C)',
      category: 'heating',
      partNumber: 'FM-HEAT-75',
      specs: 'Microprocessor PID Temperature Control • 280x200mm Silicone Surface • Auto-Shutoff Timer',
      imageUrl: '/tools/thermal-heat-mat.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=Digital+LCD+Screen+Separator+Heating+Pad+Mobile+Repair',
      flipkartUrl: 'https://www.flipkart.com/search?q=LCD+Screen+Separator+Heating+Pad+Mobile+Repair',
      compatibility: [
        { deviceId: 'samsung-galaxy-m31s', name: 'Samsung Galaxy M31s (75°C Soak for 3 mins)' },
        { deviceId: 'apple-iphone-16-pro', name: 'Apple iPhone 16 Pro (75°C Soak for 4 mins)' },
        { deviceId: 'google-pixel-9-pro', name: 'Google Pixel 9 Pro' }
      ],
      verificationStatus: 'CALIBRATED OEM STANDARD',
      verificationDetails: 'Uniform surface temperature distribution within ±1.5°C tolerance.',
      safetyNote: 'Never exceed 80°C on smartphones containing lithium batteries.'
    },
    {
      id: 'tool-nylon-spudger',
      type: 'tool',
      shortName: 'ESD Nylon Spudgers (3x)',
      priceInr: 299,
      price: formatInr(299),
      name: 'ESD-Safe Conductive Glass-Filled Nylon Spudger (Pack of 3)',
      category: 'prying',
      partNumber: 'ESD-SPUD-03',
      specs: '150mm Length • Pointed Probe End + Flat Pry Blade • Surface Resistivity 10^7 ohms',
      imageUrl: '/tools/esd-spudger-pack.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=ESD+Safe+Nylon+Spudger+Pry+Tool+Mobile+Repair',
      flipkartUrl: 'https://www.flipkart.com/search?q=ESD+Nylon+Spudger+Mobile+Repair+Tool',
      compatibility: [
        { deviceId: 'samsung-galaxy-m31s', name: 'All Devices (Universal B2B Flex Disconnection)' },
        { deviceId: 'apple-iphone-16-pro', name: 'All Devices (Universal B2B Flex Disconnection)' }
      ],
      verificationStatus: 'ESD SAFE BENCH CERTIFIED',
      verificationDetails: 'Non-conductive and non-scratching. Protects delicate surface-mount capacitors.',
      safetyNote: 'Never use metal probes to disconnect battery or display connectors.'
    },
    {
      id: 'tool-isclack-suction',
      type: 'tool',
      shortName: 'Suction Pliers',
      priceInr: 799,
      price: formatInr(799),
      name: 'Precision Calibrated Display Suction Separation Pliers',
      category: 'prying',
      partNumber: 'ISCLACK-PRO',
      specs: 'Dual Articulated Vacuum Suction Cups • Ergonomic Leverage Handles • Depth Limiter Ring',
      imageUrl: '/tools/suction-pliers.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=Mobile+LCD+Screen+Opening+Suction+Pliers+Tool',
      flipkartUrl: 'https://www.flipkart.com/search?q=Mobile+LCD+Screen+Opening+Suction+Pliers',
      compatibility: [
        { deviceId: 'samsung-galaxy-m31s', name: 'Samsung Galaxy M31s' },
        { deviceId: 'apple-iphone-16-pro', name: 'Apple iPhone 16 Pro' }
      ],
      verificationStatus: 'PRECISION BENCH CERTIFIED',
      verificationDetails: 'Evenly distributes upward pull force to prevent cracking adhesive glass.',
      safetyNote: 'Always soften perimeter adhesive with thermal mat before applying suction force.'
    },

    // -----------------------------------------------------------------------
    // REPLACEMENT PARTS
    // -----------------------------------------------------------------------
    {
      id: 'part-m31s-battery',
      type: 'part',
      shortName: 'M31s 6,000 mAh Battery',
      priceInr: 2499,
      price: formatInr(2499),
      name: 'Samsung Galaxy M31s 6,000 mAh High-Capacity Li-Ion Battery',
      category: 'battery',
      partNumber: 'EB-BM317ABY',
      specs: '6,000 mAh • 23.1 Wh • 3.85V Nominal • 25W Fast Charge Support',
      imageUrl: '/devices/samsung-galaxy-m31s/battery.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=Samsung+Galaxy+M31s+EB-BM317ABY+Battery',
      flipkartUrl: 'https://www.flipkart.com/search?q=Samsung+Galaxy+M31s+EB-BM317ABY+Battery',
      compatibility: [
        { deviceId: 'samsung-galaxy-m31s', name: 'Samsung Galaxy M31s (SM-M317F)' }
      ],
      verificationStatus: 'OEM SPECIFICATION CERTIFIED',
      verificationDetails: 'Physical stackup calibrated to 6.15mm depth. Direct fit in M31s midframe cavity.',
      safetyNote: 'Discharge below 25% before disassembly. Perform *#0228# fuel gauge reset after installation.'
    },
    {
      id: 'part-m31s-display',
      type: 'part',
      shortName: 'M31s AMOLED Display',
      priceInr: 4199,
      price: formatInr(4199),
      name: 'Samsung Galaxy M31s 6.5" Super AMOLED Infinity-O Display & Digitizer',
      category: 'display',
      partNumber: 'GH82-23582A',
      specs: '6.5-inch • 1080x2400 FHD+ • 405 PPI • Corning Gorilla Glass 3',
      imageUrl: '/devices/samsung-galaxy-m31s/display.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=Samsung+Galaxy+M31s+Display+Combo+Replacement',
      flipkartUrl: 'https://www.flipkart.com/search?q=Samsung+Galaxy+M31s+Display+Combo',
      compatibility: [
        { deviceId: 'samsung-galaxy-m31s', name: 'Samsung Galaxy M31s (SM-M317F)' }
      ],
      verificationStatus: 'OEM GRADE HARDWARE',
      verificationDetails: 'Exact punch-hole optical camera cutout. Verified touch sampling rate.',
      safetyNote: 'Test touch digitizer grid (*#0*#) before applying perimeter adhesive.'
    },
    {
      id: 'part-m31s-camera-quad',
      type: 'part',
      shortName: 'M31s 64MP Camera Array',
      priceInr: 2099,
      price: formatInr(2099),
      name: 'Samsung Galaxy M31s 64MP Quad Rear Camera Module Array',
      category: 'camera',
      partNumber: 'GH96-13645A',
      specs: '64MP Main (Sony IMX682) + 12MP Ultra-wide + 5MP Macro + 5MP Depth',
      imageUrl: '/devices/samsung-galaxy-m31s/camera.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=Samsung+Galaxy+M31s+Rear+Camera+Module',
      flipkartUrl: 'https://www.flipkart.com/search?q=Samsung+Galaxy+M31s+Rear+Camera+Module',
      compatibility: [
        { deviceId: 'samsung-galaxy-m31s', name: 'Samsung Galaxy M31s (SM-M317F)' }
      ],
      verificationStatus: 'OEM SOURCED ARCHIVE',
      verificationDetails: 'L-shaped integrated sensor block with grounding EMI bracket.',
      safetyNote: 'Never touch optical lens elements directly. Handle by metal frame.'
    },
    {
      id: 'part-m31s-charging-board',
      type: 'part',
      shortName: 'M31s USB-C Sub-Board',
      priceInr: 1649,
      price: formatInr(1649),
      name: 'Samsung Galaxy M31s USB-C Daughterboard & 3.5mm Headphone Jack Sub-Board',
      category: 'port',
      partNumber: 'GH96-13689A',
      specs: '25W USB Power Delivery Type-C + 3.5mm Stereo Jack + Primary Microphone',
      imageUrl: '/devices/samsung-galaxy-m31s/motherboard.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=Samsung+Galaxy+M31s+Charging+Port+Board',
      flipkartUrl: 'https://www.flipkart.com/search?q=Samsung+Galaxy+M31s+Charging+Flex+Board',
      compatibility: [
        { deviceId: 'samsung-galaxy-m31s', name: 'Samsung Galaxy M31s (SM-M317F)' }
      ],
      verificationStatus: 'OEM SOURCED ARCHIVE',
      verificationDetails: 'Integrated antenna grounding clips and vibration motor spring pads.',
      safetyNote: 'Seat lower rubber microphone gasket snugly into chassis port.'
    },
    {
      id: 'part-iphone16pro-battery',
      type: 'part',
      shortName: 'iPhone 16 Pro Battery',
      priceInr: 3499,
      price: formatInr(3499),
      name: 'iPhone 16 Pro Steel-Jacketed 3,582 mAh Battery Assembly',
      category: 'battery',
      partNumber: 'APL-616-00982',
      specs: '3,582 mAh • 13.84 Wh • 3.86V • Laser-Welded Stainless Steel Casing',
      imageUrl: '/devices/apple-iphone-16-pro/user_real_black_battery.png',
      amazonUrl: 'https://www.amazon.in/s?k=iPhone+16+Pro+Replacement+Battery+Kit',
      flipkartUrl: 'https://www.flipkart.com/search?q=iPhone+16+Pro+Replacement+Battery',
      compatibility: [
        { deviceId: 'apple-iphone-16-pro', name: 'Apple iPhone 16 Pro (A3297)' }
      ],
      verificationStatus: 'OEM SPECIFICATION CERTIFIED',
      verificationDetails: 'Electrically debonded ionic adhesive tab support.',
      safetyNote: 'Requires 9V-12V electrical debonding pulse for residue-free removal.'
    },
    {
      id: 'part-framework16-mainboard',
      type: 'part',
      shortName: 'Framework 16 Mainboard',
      priceInr: 49990,
      price: formatInr(49990),
      name: 'Framework Laptop 16 Modular Mainboard (AMD Ryzen 7 7840HS)',
      category: 'motherboard',
      partNumber: 'FRANMD0001',
      specs: 'AMD Zen 4 Octa-Core • Dual DDR5 SO-DIMM • Dual PCIe 4.0 M.2 Slots',
      imageUrl: '/devices/framework-laptop-16/motherboard.jpg',
      amazonUrl: 'https://www.amazon.in/s?k=Framework+Laptop+16+Mainboard+Ryzen+7840HS',
      flipkartUrl: 'https://www.flipkart.com/search?q=Framework+Laptop+16+Mainboard',
      compatibility: [
        { deviceId: 'framework-laptop-16', name: 'Framework Laptop 16' }
      ],
      verificationStatus: 'OEM SPECIFICATION CERTIFIED',
      verificationDetails: '100% modular user-replaceable motherboard with open schematics.',
      safetyNote: 'Release battery disconnect switch before handling memory slots.'
    }
  ];

  // Filtered Items
  const filteredItems = CATALOG_ITEMS.filter((item) => {
    if (itemType === 'parts' && item.type !== 'part') return false;
    if (itemType === 'tools' && item.type !== 'tool') return false;
    if (itemType === 'compatible' && item.compatibility.length === 0) return false;
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchPart = item.partNumber.toLowerCase().includes(q);
      const matchCompat = item.compatibility.some((c) => c.name.toLowerCase().includes(q));
      return matchName || matchPart || matchCompat;
    }
    return true;
  });

  const workbenchTotal = CATALOG_ITEMS.filter((i) => workbenchIds.includes(i.id)).reduce(
    (sum, i) => sum + i.priceInr,
    0
  );

  return (
    <div className="w-full h-full bg-studio-bg text-studio-text flex flex-col font-ui overflow-y-auto">
      {/* Header Banner */}
      <header className="bg-white border-b border-studio-border px-4 sm:px-6 lg:px-8 py-6 shadow-xs shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-bold uppercase tracking-wider">
                INR (₹) Catalog • Amazon & Flipkart
              </span>
              {workbenchIds.length > 0 && (
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-studio-success/10 text-studio-success-ink border border-studio-success/30 font-semibold tabular-nums">
                  Kit: {workbenchIds.length} {workbenchIds.length === 1 ? 'item' : 'items'} ({formatInr(workbenchTotal)})
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-studio-text tracking-tight mt-1.5">
              Universal Parts & Tools Catalogue
            </h1>
            <p className="text-xs sm:text-sm text-studio-muted mt-1 max-w-2xl leading-relaxed">
              Precision screwdrivers, thermal separation mats, ESD pry tools, and OEM replacement assemblies priced in Indian Rupees (₹) with direct Amazon.in and Flipkart sourcing links.
            </p>
          </div>

          <button
            onClick={() => onNavigate('3d-studio', 'samsung-galaxy-m31s')}
            className="h-10 px-5 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs shadow-xs flex items-center gap-2 self-start md:self-auto transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <Box className="w-3.5 h-3.5" />
            <span>Open 3D Reference Lab</span>
          </button>
        </div>
      </header>

      {/* Main Filter & Grid Container */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col gap-6">
        {/* Filter Tabs & Search */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-studio-border rounded-full text-xs font-semibold shadow-xs">
            {(
              [
                { id: 'all', label: `All (${CATALOG_ITEMS.length})` },
                { id: 'tools', label: `Tools (${CATALOG_ITEMS.filter((i) => i.type === 'tool').length})` },
                { id: 'parts', label: `Parts (${CATALOG_ITEMS.filter((i) => i.type === 'part').length})` },
                { id: 'compatible', label: 'Compatible' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setItemType(tab.id)}
                className={`px-4 py-1.5 rounded-full transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  itemType === tab.id
                    ? 'bg-studio-accent text-white shadow-xs font-bold'
                    : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by item category"
              className="h-10 bg-white border border-studio-border rounded-full px-3.5 text-xs font-semibold text-studio-text focus:outline-none focus:border-studio-accent shadow-xs cursor-pointer"
            >
              <option value="all">All Categories</option>
              <option value="driver">Precision Drivers</option>
              <option value="heating">Thermal Separation</option>
              <option value="prying">Prying & Suction</option>
              <option value="battery">Batteries</option>
              <option value="display">Displays</option>
              <option value="camera">Cameras</option>
              <option value="port">Charging Ports</option>
              <option value="motherboard">Logic Boards</option>
            </select>

            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-studio-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools, parts, SKU..."
                className="w-full h-10 bg-white border border-studio-border rounded-full pl-10 pr-4 text-xs text-studio-text placeholder-studio-muted focus:outline-none focus:border-studio-accent shadow-xs"
              />
            </div>
          </div>
        </div>

        {/* Featured Showcase Row (Quick INR Buy & Workbench Add) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredItems.slice(0, 4).map((item) => {
            const added = workbenchIds.includes(item.id);
            return (
              <div
                key={`featured-${item.id}`}
                className="group rounded-2xl bg-white border border-studio-border/80 hover:border-studio-accent/40 p-4 transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between gap-3"
              >
                <div className="w-full aspect-[4/3] rounded-xl bg-[#f6f4ef] border border-studio-border/60 overflow-hidden flex items-center justify-center p-2">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase text-studio-muted mb-0.5">
                    <span>{item.type === 'tool' ? 'Precision Tool' : 'Hardware Part'}</span>
                    <span>{item.partNumber}</span>
                  </div>
                  <h4 className="font-bold text-sm text-studio-text leading-snug line-clamp-1">
                    {item.shortName || item.name}
                  </h4>
                  <span className="font-mono font-bold text-base text-studio-text tabular-nums block mt-1">
                    {item.price}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  <a
                    href={item.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Search ${item.name} on Amazon.in`}
                    className="flex-1 h-8 px-2.5 rounded-full bg-[#1f2937] hover:bg-black text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>Amazon.in</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  <a
                    href={item.flipkartUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Search ${item.name} on Flipkart`}
                    className="flex-1 h-8 px-2.5 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>Flipkart</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  <button
                    onClick={() => toggleWorkbench(item.id)}
                    title={added ? 'Remove from repair kit' : 'Add to workbench kit'}
                    className={`h-8 w-8 rounded-full border flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                      added
                        ? 'bg-studio-success text-white border-studio-success'
                        : 'bg-studio-surface hover:bg-studio-accent hover:text-white border-studio-border text-studio-text'
                    }`}
                  >
                    {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Complete Technical Inventory */}
        <div className="pt-4 border-t border-studio-border">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-bold text-studio-text">
              Complete Technical Inventory
            </h3>
            <span className="text-xs font-mono text-studio-muted tabular-nums">
              {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} • All prices in INR (₹)
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="py-16 rounded-2xl bg-white border border-dashed border-studio-border flex flex-col items-center justify-center text-center">
              <Wrench className="w-10 h-10 text-studio-muted mb-2.5" />
              <p className="text-sm font-semibold text-studio-text">No matching parts or tools found</p>
              <button
                onClick={() => { setItemType('all'); setSelectedCategory('all'); setSearchQuery(''); }}
                className="mt-3 h-9 px-4 rounded-full bg-studio-surface border border-studio-border text-xs font-semibold text-studio-text hover:border-studio-accent cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pb-10">
              {filteredItems.map((item) => {
                const added = workbenchIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="group rounded-2xl bg-white border border-studio-border/90 hover:border-studio-accent/50 p-5 transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between"
                  >
                    <div className="space-y-3.5">
                      {/* Header Tag & Price Badge */}
                      <div className="flex items-center justify-between gap-2 border-b border-studio-border pb-2.5">
                        <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          item.type === 'part'
                            ? 'bg-studio-accent/10 text-studio-accent border border-studio-accent/30'
                            : 'bg-studio-success/10 text-studio-success border border-studio-success/30'
                        }`}>
                          {item.type === 'part' ? 'Hardware Part' : 'Precision Tool'}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-studio-muted">
                            {item.partNumber}
                          </span>
                          <span className="text-sm font-mono font-extrabold text-studio-text tabular-nums">
                            {item.price}
                          </span>
                        </div>
                      </div>

                      {/* Real Studio Photo Stage */}
                      <div className="w-full h-44 rounded-xl bg-[#f6f4ef] border border-studio-border/60 overflow-hidden flex items-center justify-center p-3">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                      </div>

                      {/* Name & Specs */}
                      <div>
                        <h3 className="font-bold text-sm sm:text-base text-studio-text leading-snug">{item.name}</h3>
                        <p className="text-xs font-mono text-studio-muted mt-1 leading-relaxed">{item.specs}</p>
                      </div>

                      {/* Verification Notice */}
                      <div className="p-3 rounded-xl bg-studio-surface border border-studio-border text-xs space-y-1">
                        <div className="flex items-center gap-1.5 text-studio-success font-semibold text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-studio-success shrink-0" />
                          <span>{item.verificationStatus}</span>
                        </div>
                        <p className="text-studio-muted text-[11px] leading-relaxed">{item.verificationDetails}</p>
                      </div>

                      {/* Safety / Technique Note */}
                      <div className="text-[11px] text-studio-muted flex items-start gap-1.5">
                        <Info className="w-3.5 h-3.5 text-studio-accent shrink-0 mt-0.5" />
                        <span className="leading-snug">{item.safetyNote}</span>
                      </div>
                    </div>

                    {/* Compatible Devices & Amazon / Flipkart Buy Links */}
                    <div className="pt-3.5 mt-4 border-t border-studio-border space-y-3">
                      <div className="text-xs">
                        <span className="text-[10px] font-mono uppercase text-studio-muted font-bold block mb-1.5">
                          Verified Compatibility:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {item.compatibility.map((compat, cIdx) => (
                            <button
                              key={cIdx}
                              onClick={() => onNavigate('repair-hub', compat.deviceId)}
                              className="px-2 py-0.5 rounded-full bg-studio-surface hover:bg-studio-accent/10 hover:text-studio-accent text-studio-text border border-studio-border text-[10px] font-mono font-medium transition-colors cursor-pointer"
                            >
                              {compat.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Direct India Store Links (Amazon.in + Flipkart) */}
                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={item.amazonUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 px-3 rounded-full bg-[#1f2937] hover:bg-black text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-xs whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                          <span>Amazon.in</span>
                          <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
                        </a>

                        <a
                          href={item.flipkartUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 px-3 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-xs whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                          <span>Flipkart</span>
                          <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
                        </a>
                      </div>

                      <div className="pt-1 flex items-center justify-between gap-2">
                        <button
                          onClick={() => onNavigate('3d-studio', item.compatibility[0]?.deviceId || 'samsung-galaxy-m31s')}
                          className="text-xs font-bold text-studio-accent hover:text-studio-accentHover hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>View in 3D Hardware Model</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>

                        <button
                          onClick={() => toggleWorkbench(item.id)}
                          className={`h-7 px-3 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer flex items-center gap-1 ${
                            added
                              ? 'bg-studio-success/10 border-studio-success/40 text-studio-success-ink'
                              : 'bg-studio-surface border-studio-border text-studio-muted hover:text-studio-text'
                          }`}
                        >
                          {added ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{added ? 'In Kit' : 'Add to Kit'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

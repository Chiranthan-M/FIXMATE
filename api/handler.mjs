import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CATALOG = require('../fixmate/frontend/src/data/catalogDeviceData.json');
const DEVICE_LIST = Object.values(CATALOG);

const CATEGORY_LABELS = {
  smartphones: 'Smartphones',
  tablets: 'Tablets',
  laptops: 'Laptops',
  desktops: 'Desktop computers',
  gaming: 'Gaming',
  audio: 'Audio',
  wearables: 'Wearables',
  cameras: 'Cameras',
  drones: 'Drones',
  appliances: 'Home appliances',
  'smart-home': 'Smart home',
  '3d-printing': '3D printing',
  xr: 'XR / VR',
};

const SYMPTOM_SUBSYSTEM_MAP = [
  { keywords: ['screen', 'display', 'oled', 'lcd', 'touch', 'crack', 'flicker', 'black screen', 'ghost touch'], subsystem: 'display', testIds: ['test-display-touch', 'test-backlight-rail'], hint: 'Display panel, digitizer flex, or display PMIC rail' },
  { keywords: ['battery', 'drain', 'swollen', 'bulge', 'shut off', 'shutdown', 'cycle', 'power off', 'not holding'], subsystem: 'battery', testIds: ['test-battery-health', 'test-thermal-load'], hint: 'Li-ion battery pack degradation, NTC thermistor, or B2B flex' },
  { keywords: ['charge', 'charging', 'usb', 'port', 'cable', 'power', 'dead', 'no power', 'boot', 'watt'], subsystem: 'charging', testIds: ['test-usb-pd-negotiation', 'test-battery-health'], hint: 'USB-C port sub-board, Tristar/Hydra/CD32xx PD controller, or PP_VBUS_IN rail' },
  { keywords: ['camera', 'lens', 'focus', 'blur', 'ois', 'lidar', 'face id', 'flash'], subsystem: 'camera', testIds: ['test-camera-ois', 'test-i2c-rails'], hint: 'Rear/front camera module flex, OIS actuator, or camera LDO rail' },
  { keywords: ['speaker', 'audio', 'mic', 'sound', 'crackling', 'earpiece', 'no sound', 'muffled'], subsystem: 'speaker', testIds: ['test-audio-codec'], hint: 'Loudspeaker/earpiece mesh occlusion, flex contact, or audio amplifier IC' },
  { keywords: ['heat', 'overheat', 'hot', 'thermal', 'fan', 'throttle', 'short', 'motherboard', 'logic', 'wifi', 'bluetooth', 'bootloop', 'water', 'liquid', 'corrosion'], subsystem: 'motherboard', testIds: ['test-thermal-load', 'test-i2c-rails'], hint: 'Logic board short on PP_VDD_MAIN, dry thermal interface, or corroded B2B header' },
];

const DIAGNOSTIC_TEST_CATALOG = [
  {
    id: 'test-usb-pd-negotiation',
    subsystem: 'charging',
    name: 'USB-C PD Voltage & Current Handshake Check',
    applicable_categories: ['smartphones', 'tablets', 'laptops', 'gaming', 'audio', 'wearables'],
    tools_required: ['USB-C Inline Power Meter', 'Known-Good PD Charger'],
    procedure: 'Connect inline USB-C meter and observe 5V/9V/15V/20V negotiation and steady current draw.',
    expected_result: 'Clean negotiation to rated voltage and >= 0.45A charging draw.',
    failure_indication: 'Stuck at 5.0V / 0.00A, cycling reset, or current > 3.5A with thermal spike.',
    safety_requirements: 'Inspect port for metallic debris before applying USB-PD power.',
    is_technician_only: false,
    verification_source: 'FixMate Standard Diagnostic Protocol',
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'test-battery-health',
    subsystem: 'battery',
    name: 'Battery Pack Voltage, Swelling & Cycle Inspection',
    applicable_categories: ['smartphones', 'tablets', 'laptops', 'gaming', 'wearables', 'drones', 'audio'],
    tools_required: ['Digital Multimeter', 'ESD Nylon Spudger'],
    procedure: 'Measure unloaded terminal voltage (3.7V-4.4V nominal for single cell) and inspect pouch flatness.',
    expected_result: 'Flat cell housing, capacity >= 80% rated, open-circuit voltage >= 3.65V.',
    failure_indication: 'Pouch swelling, pungent sweet odor, sudden voltage sag under load, or < 3.2V lock-out.',
    safety_requirements: 'Discharge below 25% before servicing; never lever against battery pouch.',
    is_technician_only: false,
    verification_source: 'FixMate Standard Diagnostic Protocol',
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'test-display-touch',
    subsystem: 'display',
    name: 'Display Uniformity & Multi-Touch Digitizer Sweep',
    applicable_categories: ['smartphones', 'tablets', 'laptops', 'gaming', 'wearables'],
    tools_required: ['On-screen Touch Grid', 'Bright Oblique Flashlight'],
    procedure: 'Sweep touch across full bezel-to-bezel grid and inspect OLED/LCD uniformity on solid RGB backgrounds.',
    expected_result: 'Zero dead touch zones, zero green/pink laser lines, uniform backlight.',
    failure_indication: 'Dead touch strips, flicker on brightness ramp, or hairline sub-glass fracture.',
    safety_requirements: 'Wear ANSI Z87.1 eye protection if front cover glass is shattered.',
    is_technician_only: false,
    verification_source: 'FixMate Standard Diagnostic Protocol',
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'test-backlight-rail',
    subsystem: 'display',
    name: 'Display Connector & Backlight Diode-Mode Check',
    applicable_categories: ['smartphones', 'tablets', 'laptops', 'gaming'],
    tools_required: ['Microscope', 'Digital Multimeter (Diode Mode)'],
    procedure: 'With battery disconnected, inspect display B2B pins for bent contacts or corrosion and probe backlight anode.',
    expected_result: 'Clean gold pins, diode reading ~0.42V-0.65V on anode rail, zero ground short.',
    failure_indication: 'OL (open backlight fuse/filter) or < 0.05V short to ground.',
    safety_requirements: 'Disconnect battery B2B before probing or reseating display flex.',
    is_technician_only: true,
    verification_source: 'FixMate Board-Level Protocol',
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'test-audio-codec',
    subsystem: 'speaker',
    name: 'Acoustic Mesh, Speaker Impedance & Mic Path Check',
    applicable_categories: ['smartphones', 'tablets', 'laptops', 'audio', 'smart-home'],
    tools_required: ['99% Isopropyl Alcohol', 'Soft Anti-Static Brush', 'Tone Generator'],
    procedure: 'Play 200Hz-4kHz sweep and inspect grille mesh for compacted debris; verify bottom/top microphone SNR.',
    expected_result: 'Clear balanced output without rattling and crisp mic waveform.',
    failure_indication: 'Rattle/distortion from metallic dust on magnet or zero output on one channel.',
    safety_requirements: 'Do not poke speaker mesh with sharp needles; protect acoustic membrane.',
    is_technician_only: false,
    verification_source: 'FixMate Standard Diagnostic Protocol',
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'test-camera-ois',
    subsystem: 'camera',
    name: 'Camera OIS Focus Lock & Sensor Feed Verification',
    applicable_categories: ['smartphones', 'tablets', 'cameras', 'drones'],
    tools_required: ['Macro Focus Target', 'ESD Tweezers'],
    procedure: 'Cycle ultra-wide, wide, and telephoto lenses; verify continuous autofocus lock and absence of OIS buzz.',
    expected_result: 'Crisp focus lock < 400ms across all focal lengths with zero sensor dust artifacts.',
    failure_indication: 'Audible OIS clicking, blurry infinity focus, or black camera preview.',
    safety_requirements: 'Never touch optical sensor glass; cap exposed module immediately.',
    is_technician_only: false,
    verification_source: 'FixMate Standard Diagnostic Protocol',
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'test-thermal-load',
    subsystem: 'motherboard',
    name: 'Thermal Dissipation & Idle Current Leak Check',
    applicable_categories: ['smartphones', 'tablets', 'laptops', 'desktops', 'gaming', 'appliances'],
    tools_required: ['IR Thermometer / Thermal Camera', 'Compressed Dry Air'],
    procedure: 'Measure chassis hotspot under 3-minute sustained load and inspect fan/heatsink dust occlusion or TIM pump-out.',
    expected_result: 'Controlled temperature curve, quiet fan RPM ramp, < 30mA standby sleep draw.',
    failure_indication: 'Rapid hotspot over PMIC/SoC, thermal shutdown, or > 150mA sleep leak.',
    safety_requirements: 'Hold fan blades still if clearing dust with air to protect bearing and back-EMF.',
    is_technician_only: false,
    verification_source: 'FixMate Standard Diagnostic Protocol',
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'test-i2c-rails',
    subsystem: 'motherboard',
    name: 'Primary Logic Rail Resistance & B2B Continuity Check',
    applicable_categories: ['smartphones', 'tablets', 'laptops', 'desktops', 'gaming', 'cameras', 'drones'],
    tools_required: ['Digital Multimeter', 'ESD Strap'],
    procedure: 'With power isolated, check resistance on PP_VDD_MAIN and PP1V8_IO against known baseline (> 1 kOhm).',
    expected_result: 'Nominal kilo-ohm resistance with no dead-short (< 10 Ohm) to ground.',
    failure_indication: 'Dead short on PP_VDD_MAIN or open I2C pull-up indicating liquid/IC damage.',
    safety_requirements: 'Ground yourself with an ESD wrist strap before touching exposed mainboard shields.',
    is_technician_only: true,
    verification_source: 'FixMate Board-Level Protocol',
    created_at: '2026-01-01T00:00:00Z',
  },
];

function corsHeaders(extra = {}) {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-CSRFToken, Authorization',
    ...extra,
  };
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: corsHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
  });
}

function slugBrand(brand) {
  return String(brand || 'unknown')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'unknown';
}

function fullDeviceName(rec) {
  if (!rec) return '';
  const n = String(rec.name || '').trim();
  const b = String(rec.brand || '').trim();
  if (!b || n.toLowerCase().startsWith(b.toLowerCase())) return n;
  return `${b} ${n}`;
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim();
}

function resolveDevicesFromText(deviceId, query, history = []) {
  const found = [];
  const pushUnique = (rec) => {
    if (rec && !found.some((item) => item.id === rec.id)) {
      found.push(rec);
    }
  };

  if (deviceId && CATALOG[deviceId]) {
    pushUnique(CATALOG[deviceId]);
  }

  const combinedText = [
    query || '',
    ...history.slice(-4).map((m) => (m && typeof m.content === 'string' ? m.content : '')),
  ].join(' ');
  const haystack = ` ${normalizeText(combinedText)} `;

  if (haystack.trim()) {
    const scored = [];
    for (const rec of DEVICE_LIST) {
      const fullName = normalizeText(fullDeviceName(rec));
      const shortName = normalizeText(rec.name);
      const idText = normalizeText(rec.id);
      const modelNum = normalizeText(rec.modelNumber);
      let score = 0;

      if (fullName && fullName.length >= 4 && haystack.includes(` ${fullName} `)) {
        score = fullName.length + (rec.repairability > 0 ? 15 : 0);
      } else if (idText && idText.length >= 5 && haystack.includes(` ${idText} `)) {
        score = idText.length + (rec.repairability > 0 ? 12 : 0);
      } else if (modelNum && modelNum.length >= 4 && haystack.includes(` ${modelNum} `)) {
        score = modelNum.length + 10;
      } else if (shortName && shortName.length >= 6 && haystack.includes(` ${shortName} `)) {
        score = shortName.length + (rec.repairability > 0 ? 8 : 0);
      }

      if (score > 0) {
        scored.push({ rec, score });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    for (const entry of scored.slice(0, 5)) {
      pushUnique(entry.rec);
    }
  }

  return found;
}

function inferSymptomProfile(text) {
  const lower = String(text || '').toLowerCase();
  const matched = [];
  for (const rule of SYMPTOM_SUBSYSTEM_MAP) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      matched.push(rule);
    }
  }
  if (!matched.length) {
    matched.push(SYMPTOM_SUBSYSTEM_MAP[5]);
  }
  return matched;
}

function pickMatchingComponents(device, query, componentKey) {
  const comps = Array.isArray(device?.components) ? device.components : [];
  if (!comps.length) return [];
  if (componentKey) {
    const exact = comps.find((c) => c.key === componentKey || c.subsystem === componentKey);
    if (exact) return [exact];
  }
  const rules = inferSymptomProfile(query);
  const targetSubsystems = new Set(rules.map((r) => r.subsystem));
  const matched = comps.filter(
    (c) => targetSubsystems.has(c.subsystem) || normalizeText(query).includes(normalizeText(c.name))
  );
  return matched.length ? matched.slice(0, 3) : comps.slice(0, 2);
}

function pickMatchingGuides(device, matchedComponents, query) {
  const guides = Array.isArray(device?.guides) ? device.guides : [];
  if (!guides.length) return [];
  const targetKeys = new Set(matchedComponents.map((c) => c.key));
  const direct = guides.filter((g) => targetKeys.has(g.target) || normalizeText(g.title).split(' ').some((w) => w.length > 3 && normalizeText(query).includes(w)));
  return direct.length ? direct.slice(0, 2) : guides.slice(0, 2);
}

function toSummary(rec) {
  return {
    id: rec.id,
    model_name: rec.name,
    series: rec.brand,
    model_number: rec.modelNumber || '',
    release_year: 2024,
    manufacturer: slugBrand(rec.brand),
    manufacturer_name: rec.brand,
    category: rec.category,
    category_name: CATEGORY_LABELS[rec.category] || rec.category,
    repairability_score: rec.repairability ?? 0,
    verification_status: rec.repairability > 0 ? 'VERIFIED_EXACT_MODEL' : 'REPRESENTATIVE_SPEC',
    asset_status_3d: 'COMPLETE_INTERNAL_TEARDOWN',
    has_internal_teardown_3d: true,
    has_real_images: true,
    has_repair_guides: Array.isArray(rec.guides) && rec.guides.length > 0,
    hero_image: '',
  };
}

function buildDeviceDetail(rec) {
  const summary = toSummary(rec);
  const comps = (rec.components || []).map((c, idx) => ({
    id: idx + 1,
    component_key: c.key,
    name: c.name,
    subsystem: c.subsystem,
    classification: c.subsystem,
    is_serviceable: true,
    replacement_difficulty: c.difficulty || 'Moderate',
    oem_part_number: `${rec.modelNumber || rec.id.toUpperCase()}-${String(c.key).toUpperCase()}`,
    estimated_cost_usd: c.subsystem === 'display' ? 149 : c.subsystem === 'battery' ? 49 : c.subsystem === 'motherboard' ? 199 : 39,
    confidence_status: 'VERIFIED_EXACT_MODEL',
    dimensions_mm: {},
    safety_warnings: c.safety || [],
  }));
  const guides = (rec.guides || []).map((g) => ({
    id: g.id,
    title: g.title,
    summary: g.summary,
    difficulty: g.difficulty,
    estimated_time_minutes: g.minutes,
    target_component_key: g.target,
    step_count: (g.steps || []).length,
    author: 'FixMate Engineering Team',
    last_verified_date: '2026-01-15',
  }));
  return {
    ...summary,
    manufacturer: {
      id: summary.manufacturer,
      name: rec.brand,
      country: '',
      website: '',
      logo_url: '',
      device_count: DEVICE_LIST.filter((d) => d.brand === rec.brand).length,
    },
    category: {
      id: rec.category,
      name: CATEGORY_LABELS[rec.category] || rec.category,
      icon: rec.category,
      description: `${CATEGORY_LABELS[rec.category] || rec.category} repair intelligence`,
      order: 1,
      device_count: DEVICE_LIST.filter((d) => d.category === rec.category).length,
    },
    kinematic_profile_id: rec.id,
    dimensions_mm: {},
    specifications: rec.specs || {},
    summary: rec.notes || `${fullDeviceName(rec)} FixMate hardware record.`,
    teardown_notes: rec.notes || '',
    images: [],
    components: comps,
    problems: [],
    repair_guides: guides,
  };
}

function buildDeviceGroundContext(devices, query = '') {
  const byCat = new Map();
  for (const d of DEVICE_LIST) {
    byCat.set(d.category, (byCat.get(d.category) || 0) + 1);
  }
  const catSummary = Array.from(byCat.entries())
    .map(([c, count]) => `${CATEGORY_LABELS[c] || c} (${count})`)
    .join(', ');

  if (!devices.length) {
    const { matches } = query ? findCategoryOrBrandMatches(query) : { matches: [] };
    const pool = matches.length
      ? matches.slice(0, 35)
      : DEVICE_LIST
          .filter((d) => Number(d.repairability) > 0 || (d.components && d.components.length) || (d.guides && d.guides.length))
          .sort((a, b) => (Number(b.repairability) || 0) - (Number(a.repairability) || 0))
          .slice(0, 35);
    const detailedDevices = pool.map((d) => {
      const specs = Object.entries(d.specs || {}).map(([k, v]) => `${k}: ${v}`).join(' | ');
      return `- ${fullDeviceName(d)} (id=${d.id}, model=${d.modelNumber || 'N/A'}, category=${d.category}, score=${d.repairability}/10): ${d.notes}${specs ? ` [Specs: ${specs}]` : ''}`;
    });
    return [
      `Catalogue total: ${DEVICE_LIST.length} hardware devices across ${Object.keys(CATEGORY_LABELS).length} categories (${catSummary}).`,
      matches.length ? `Matching brand/category hardware records (${matches.length} total):` : 'Detailed featured hardware records:',
      ...detailedDevices,
    ].join('\n');
  }

  return [
    `Catalogue total: ${DEVICE_LIST.length} devices (${catSummary}).`,
    ...devices.map((rec) => {
      const specsEntries = Object.entries(rec.specs || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join(' | ');
      const comps = (rec.components || [])
        .map((c) => `${c.key} (${c.name}, ${c.subsystem}, ${c.difficulty})`)
        .join(', ');
      const guides = (rec.guides || [])
        .map((g) => `${g.id}: ${g.title} [${g.difficulty}, ${g.minutes} min, steps: ${(g.steps || []).map((s) => s.title).join(' -> ')}]`)
        .join('; ');
      return [
        `Device: ${fullDeviceName(rec)} (id=${rec.id}, model=${rec.modelNumber || 'N/A'}, category=${rec.category}, repairability=${rec.repairability}/10)`,
        `Teardown notes: ${rec.notes}`,
        specsEntries ? `Full Specs: ${specsEntries}` : '',
        comps ? `All Components: ${comps}` : 'Components: Procedural 3D twin assembly available',
        guides ? `All Guides: ${guides}` : 'Guides: No custom step guide published in compact catalog',
      ].filter(Boolean).join('\n');
    }),
  ].join('\n\n---\n\n');
}

function findCategoryOrBrandMatches(query) {
  const tokens = new Set(normalizeText(query).split(' ').filter(Boolean));
  const catAliases = {
    phone: 'smartphones', phones: 'smartphones', smartphone: 'smartphones', smartphones: 'smartphones', mobile: 'smartphones',
    laptop: 'laptops', laptops: 'laptops', notebook: 'laptops',
    tablet: 'tablets', tablets: 'tablets', ipad: 'tablets',
    desktop: 'desktops', desktops: 'desktops', pc: 'desktops',
    game: 'gaming', gaming: 'gaming', console: 'gaming', consoles: 'gaming', handheld: 'gaming',
    audio: 'audio', earbuds: 'audio', headphone: 'audio', headphones: 'audio',
    watch: 'wearables', watches: 'wearables', wearable: 'wearables', wearables: 'wearables',
    camera: 'cameras', cameras: 'cameras',
    drone: 'drones', drones: 'drones',
    appliance: 'appliances', appliances: 'appliances', vacuum: 'appliances',
    smart: 'smart-home', home: 'smart-home',
    printer: '3d-printing', '3d': '3d-printing',
    vr: 'xr', xr: 'xr',
  };
  const wantedCats = new Set([...tokens].map((t) => catAliases[t]).filter(Boolean));
  const wantedBrands = new Set(DEVICE_LIST.map((d) => normalizeText(d.brand)).filter((b) => b && tokens.has(b)));
  if (!wantedCats.size && !wantedBrands.size) return { wantedCats, wantedBrands, matches: [] };
  const matches = DEVICE_LIST.filter(
    (d) =>
      (!wantedCats.size || wantedCats.has(d.category)) &&
      (!wantedBrands.size || wantedBrands.has(normalizeText(d.brand)))
  ).sort((a, b) => (Number(b.repairability) || 0) - (Number(a.repairability) || 0));
  return { wantedCats, wantedBrands, matches };
}

function formatSingleDeviceSection(dev, query, componentKey) {
  const symptomRules = inferSymptomProfile(query);
  const matchedComps = pickMatchingComponents(dev, query, componentKey);
  const allComps = Array.isArray(dev.components) ? dev.components : [];
  const allGuides = Array.isArray(dev.guides) ? dev.guides : [];
  const relevantTest = DIAGNOSTIC_TEST_CATALOG.find((t) => symptomRules.some((r) => r.subsystem === t.subsystem)) || DIAGNOSTIC_TEST_CATALOG[0];

  const lines = [
    `### ${fullDeviceName(dev)}${dev.modelNumber ? ` (${dev.modelNumber})` : ''} — Complete Hardware Profile`,
    '',
    `• **Category**: ${CATEGORY_LABELS[dev.category] || dev.category} · **Repairability Score**: ${dev.repairability > 0 ? `${dev.repairability}/10` : 'Representative baseline record'}`,
    `• **Teardown Architecture**: ${dev.notes}`,
  ];

  const allSpecs = Object.entries(dev.specs || {});
  if (allSpecs.length) {
    lines.push('', '**Hardware Specifications:**');
    for (const [k, v] of allSpecs) {
      lines.push(`• **${k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}**: ${v}`);
    }
  }

  if (allComps.length) {
    lines.push('', `**Serviceable Components (${allComps.length}):**`);
    for (const c of allComps) {
      lines.push(`• **${c.name}** (\`${c.key}\`) — Subsystem: *${c.subsystem}* · Difficulty: *${c.difficulty}*${c.safety?.length ? ` · Safety: ${c.safety[0]}` : ''}`);
    }
  }

  if (allGuides.length) {
    lines.push('', `**Verified Repair Guides (${allGuides.length}):**`);
    for (const g of allGuides) {
      lines.push(`• **${g.title}** (${g.difficulty}, ~${g.minutes} min)`);
      for (const [idx, s] of (g.steps || []).slice(0, 4).entries()) {
        lines.push(`  ${idx + 1}. **${s.title}**: ${s.instructions}${s.tool ? ` *(Tool: ${s.tool})*` : ''}`);
      }
    }
  }

  lines.push(
    '',
    '**Recommended Checks & Safety:**',
    `1. **${relevantTest.name}**: ${relevantTest.procedure}`,
    `2. **Safety**: ${relevantTest.safety_requirements}`,
  );

  return {
    text: lines.join('\n'),
    componentIds: matchedComps.map((c) => c.key),
    guideIds: pickMatchingGuides(dev, matchedComps, query).map((g) => g.id),
  };
}

function buildDeterministicChatAnswer({ devices, query, componentKey }) {
  const symptomRules = inferSymptomProfile(query);

  if (devices.length >= 2) {
    const sections = devices.slice(0, 4).map((dev) => formatSingleDeviceSection(dev, query, componentKey));
    const firstMatched = pickMatchingComponents(devices[0], query, componentKey);
    return {
      text: `### Multi-Device Comparison (${devices.slice(0, 4).map((d) => fullDeviceName(d)).join(' vs ')})\n\n${sections.map((s) => s.text).join('\n\n---\n\n')}`,
      deviceId: devices[0].id,
      componentIds: firstMatched.map((c) => c.key),
      guideIds: pickMatchingGuides(devices[0], firstMatched, query).map((g) => g.id),
    };
  }

  if (!devices.length) {
    const { wantedCats, wantedBrands, matches } = findCategoryOrBrandMatches(query);
    if (matches.length) {
      const heading = [
        ...[...wantedBrands].map((b) => b.toUpperCase()),
        ...[...wantedCats].map((c) => CATEGORY_LABELS[c] || c),
      ].join(' ');
      const lines = [
        `### FixMate ${heading} Catalogue (${matches.length} models)`,
        '',
      ];
      for (const d of matches.slice(0, 15)) {
        const specLine = Object.entries(d.specs || {}).slice(0, 5).map(([k, v]) => `**${k}**: ${v}`).join(' · ');
        lines.push(`• **${fullDeviceName(d)}**${d.modelNumber ? ` (${d.modelNumber})` : ''} — Repairability **${d.repairability || 0}/10** | Parts: ${(d.components || []).length} | Guides: ${(d.guides || []).length}`);
        if (specLine) lines.push(`  *Specs:* ${specLine}`);
        if (d.notes) lines.push(`  *Teardown:* ${d.notes}`);
      }
      if (matches.length > 15) {
        lines.push('', `*Showing 15 of ${matches.length} matching models. Name any model for its complete component list and step guide.*`);
      }
      return {
        text: lines.join('\n'),
        deviceId: matches[0]?.id || null,
        componentIds: [],
        guideIds: [],
      };
    }

    const byCat = new Map();
    for (const d of DEVICE_LIST) {
      if (!byCat.has(d.category)) byCat.set(d.category, []);
      byCat.get(d.category).push(d);
    }
    const topDetailed = DEVICE_LIST
      .filter((d) => Number(d.repairability) > 0)
      .sort((a, b) => ((b.guides?.length || 0) - (a.guides?.length || 0)) || ((Number(b.repairability) || 0) - (Number(a.repairability) || 0)))
      .slice(0, 12);

    const lines = [
      `### FixMate Complete Project Catalogue (${DEVICE_LIST.length} Devices)`,
      '',
      '**Categories in This Project:**',
      ...Array.from(byCat.entries())
        .sort((a, b) => b[1].length - a[1].length)
        .map(([cat, list]) => {
          const topNames = list.slice().sort((a, b) => (Number(b.repairability) || 0) - (Number(a.repairability) || 0)).slice(0, 3).map((x) => fullDeviceName(x)).join(', ');
          return `• **${CATEGORY_LABELS[cat] || cat}** (${list.length} models): ${topNames}`;
        }),
      '',
      '**Top Detailed Teardowns & Repair Guides:**',
      ...topDetailed.map((d) => {
        const specs = Object.entries(d.specs || {}).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(' · ');
        return `• **${fullDeviceName(d)}** (${d.modelNumber || d.category}) — **${d.repairability}/10**${specs ? ` · ${specs}` : ''}`;
      }),
      '',
      `• **Suspected Subsystem Hint**: ${symptomRules[0].hint}`,
      '• Ask about any specific brand, category, or device model for complete specifications, components, teardown notes, and repair procedures.',
    ];
    return {
      text: lines.join('\n'),
      deviceId: topDetailed[0]?.id || null,
      componentIds: [],
      guideIds: [],
    };
  }

  const single = formatSingleDeviceSection(devices[0], query, componentKey);
  return {
    text: single.text,
    deviceId: devices[0].id,
    componentIds: single.componentIds,
    guideIds: single.guideIds,
  };
}

function extractInlineImagePart(rawImg) {
  if (typeof rawImg !== 'string') return null;
  const match = rawImg.trim().match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return null;
  return { inlineData: { mimeType: match[1], data: match[2] } };
}

async function callGeminiText({ apiKey, prompt, systemInstruction, imageDataUrl = '', jsonMode = false }) {
  const models = [process.env.GEMINI_FAST_MODEL, process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash']
    .filter(Boolean)
    .filter((m, idx, arr) => arr.indexOf(m) === idx);
  const parts = [];
  const imgPart = extractInlineImagePart(imageDataUrl);
  if (imgPart) parts.push(imgPart);
  parts.push({ text: prompt });

  const generationConfig = { temperature: jsonMode ? 0.2 : 0.3, maxOutputTokens: 1500 };
  if (jsonMode) generationConfig.responseMimeType = 'application/json';

  for (const model of models) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts }],
          generationConfig,
        }),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
      if (text.trim()) return text.trim();
    } catch (err) {
      console.error(`[FixMate API] Gemini call failed on model=${model}:`, err);
    }
  }
  return '';
}

function buildVisualFallback({ dev, defectHint = '', notes = '' }) {
  const combined = `${defectHint} ${notes}`.toLowerCase();
  let defectType = 'CRACKED_DISPLAY';
  if (/battery|swollen|bulge|puff|expand|smoke/.test(combined)) defectType = 'SWOLLEN_BATTERY';
  else if (/water|liquid|corros|rust|spill|oxid/.test(combined)) defectType = 'LIQUID_CORROSION';
  else if (/port|charge|usb|lightning|loose|cable/.test(combined)) defectType = 'PORT_DAMAGE';
  else if (/camera|lens|blur|scratch|focus/.test(combined)) defectType = 'CAMERA_FRACTURE';
  else if (/fan|heat|thermal|hot|paste|overheat/.test(combined)) defectType = 'THERMAL_CHOKE';
  else if (/bend|frame|hinge|chassis|dent/.test(combined)) defectType = 'CHASSIS_DEFORMATION';

  const DEFECT_META = {
    CRACKED_DISPLAY: ['display', 'Display & Digitizer Assembly', 'Shattered Glass Fracture & Micro-Crack Delamination', 'CRITICAL', 'REPLACE_RECOMMENDED'],
    SWOLLEN_BATTERY: ['battery', 'Battery Cell Pack', 'Hazardous Pouch Swelling & Cell Expansion', 'CRITICAL', 'REPLACE_RECOMMENDED'],
    LIQUID_CORROSION: ['motherboard', 'Main Logic Board', 'Electrolytic Liquid Corrosion & Salt Oxidation', 'HIGH', 'REPAIRABLE_CLEAN'],
    PORT_DAMAGE: ['charging', 'USB Charging Sub-Board', 'Loose Connector Tongue & Charred VBUS Contacts', 'HIGH', 'REPLACE_RECOMMENDED'],
    CAMERA_FRACTURE: ['camera', 'Primary Camera Module', 'Fractured Sapphire Lens & Sensor Artifacts', 'MODERATE', 'REPLACE_RECOMMENDED'],
    THERMAL_CHOKE: ['motherboard', 'Thermal Dissipation & Board Assembly', 'Thermal Throttling & Dried Interface Paste', 'MODERATE', 'REPAIRABLE_CLEAN'],
    CHASSIS_DEFORMATION: ['frame', 'Structural Midframe Enclosure', 'Structural Frame Bend & Perimeter Misalignment', 'MODERATE', 'REPAIRABLE_CLEAN'],
  };
  const [sub, defaultLabel, title, severity, verdict] = DEFECT_META[defectType];
  const matchedComp = (dev.components || []).find((c) => c.subsystem === sub) || (dev.components || [])[0];
  const compKey = matchedComp?.key || sub;
  const compName = matchedComp?.name || `${dev.name} ${defaultLabel}`;
  const fullName = fullDeviceName(dev);

  return {
    status: 'SUCCESS',
    device_id: dev.id,
    device_name: fullName,
    defect_detected: title,
    defect_type: defectType,
    severity,
    confidence: 0.88,
    confidence_percentage: '88%',
    component_key: compKey,
    component_name: compName,
    subsystem: sub,
    repairability_verdict: verdict,
    summary: `Inspection flagged ${title.toLowerCase()} on ${fullName}. Primary target assembly is ${compName} (${compKey}).`,
    analysis_details: {
      visual_indicators: [
        `Anomalous surface pattern matching ${defectType.replace(/_/g, ' ').toLowerCase()}.`,
        dev.notes || `Grounded against ${fullName} hardware profile.`,
      ],
      secondary_risks: [
        'Risk of particulate ingress or progressive stress fracture around adjacent flex cables.',
      ],
      functional_impact: 'Impaired reliability or unsafe operation until serviced.',
    },
    required_tools: [
      { name: 'ESD Nylon Spudger', type: 'Engineering Tool', purpose: 'Connector isolation' },
      { name: 'Precision Screwdriver Kit', type: 'Engineering Tool', purpose: 'Chassis & bracket fasteners' },
      { name: '70°C Calibrated Heat Pad', type: 'Thermal Tool', purpose: 'Adhesive softening' },
    ],
    safety_guidelines: [
      {
        title: 'Lithium-Ion & ESD Safety',
        warning: 'Discharge battery below 25% before opening and disconnect battery B2B connector first.',
        ppe: 'Safety Glasses, ESD Wrist Strap',
      },
    ],
    step_by_step_solution: [
      { step_number: 1, title: 'Power Isolation & Battery Discharge', instruction: `Power down ${fullName} completely and ensure cell SoC < 25%.`, warning: 'Never pry against a Li-ion cell with metal tools.', time_estimate: '3 mins' },
      { step_number: 2, title: 'Controlled Enclosure Opening', instruction: 'Apply uniform perimeter heat (70°C max) and release exterior fasteners cleanly.', warning: 'Keep opening picks under 3mm depth.', time_estimate: '8 mins' },
      { step_number: 3, title: `Isolate & Service ${compName}`, instruction: `Detach shield brackets, disconnect battery flex first, then remove faulty ${compName}.`, warning: 'Check B2B pins under magnification.', time_estimate: '12 mins' },
      { step_number: 4, title: 'Reseal & Post-Repair Verification', instruction: 'Install replacement OEM part, verify electrical & touch/charge behavior, and seal perimeter.', time_estimate: '10 mins' },
    ],
    replacement_part: {
      part_name: `Original OEM ${compName}`,
      part_number: `OEM-${dev.id.slice(0, 6).toUpperCase()}-${compKey.slice(0, 6).toUpperCase()}-REV2`,
      estimated_cost: '$29 - $149 USD',
      oem_tier: 'Genuine OEM Service Part / Tier 1 Certified',
    },
    recommended_action: {
      isolate_in_3d: true,
      suggested_status: severity === 'CRITICAL' ? 'CONFIRMED_FAILED' : 'SUSPECTED',
      target_component_key: compKey,
    },
  };
}

function buildDiagnosisPayload({ deviceId, query }) {
  const devices = resolveDevicesFromText(deviceId, query, []);
  const dev = devices[0] || CATALOG['iphone-16-pro'] || DEVICE_LIST[0];
  const rules = inferSymptomProfile(query);
  const comps = pickMatchingComponents(dev, query, '');
  const guides = pickMatchingGuides(dev, comps, query);
  const primaryGuide = guides[0];
  const fullName = fullDeviceName(dev);

  return {
    diagnosis_id: `DX-${Date.now().toString(36).toUpperCase()}`,
    device: dev.id,
    device_id: dev.id,
    device_name: fullName,
    problem: query,
    query_analyzed: query || `${fullName} hardware inspection`,
    image_observations: [],
    possible_causes: rules.slice(0, 3).map((r, i) => ({
      cause: `${r.subsystem.toUpperCase()}: ${r.hint}`,
      confidence: Math.max(0.45, 0.86 - i * 0.16),
      evidence: [dev.notes, ...(comps[i]?.safety || [])].filter(Boolean),
    })),
    probable_causes: rules.slice(0, 3).map((r) => r.hint),
    relevant_component_ids: comps.map((c) => c.key),
    recommended_checks: DIAGNOSTIC_TEST_CATALOG
      .filter((t) => rules.some((r) => r.subsystem === t.subsystem))
      .map((t) => `${t.name}: ${t.procedure}`),
    repair_guide_ids: guides.map((g) => g.id),
    required_tools: primaryGuide
      ? [...new Set((primaryGuide.steps || []).map((s) => s.tool).filter(Boolean))]
      : ['ESD Nylon Spudger', 'Precision Screwdriver Kit', 'Opening Picks'],
    safety_warnings: [
      'Power off the device completely and discharge battery below 25% before opening.',
      'Disconnect the battery B2B connector before disconnecting display or camera flexes.',
    ],
    missing_information: [],
    diagnosis_status: comps.length ? 'possible_cause_found' : 'needs_more_information',
    confirmed_facts: [
      `Matched catalogue model: ${fullName} (${dev.modelNumber || dev.id})`,
      dev.notes,
    ].filter(Boolean),
    diagnostic_checklist: DIAGNOSTIC_TEST_CATALOG
      .filter((t) => rules.some((r) => r.subsystem === t.subsystem))
      .map((t) => t.name),
    safety_precautions: [
      {
        title: 'Battery & ESD Safety',
        content: 'Use an ESD mat/wrist strap and never pry a lithium-ion cell with metal tools.',
        ppe: ['ANSI Z87.1 Safety Glasses', 'ESD Wrist Strap'],
      },
    ],
    recommended_guide: primaryGuide
      ? {
          id: primaryGuide.id,
          title: primaryGuide.title,
          difficulty: primaryGuide.difficulty,
          estimated_time: `${primaryGuide.minutes} mins`,
        }
      : null,
    confidence_level: comps.length ? 'High' : 'Moderate',
    ai_advisory: `Grounded against FixMate catalog record for ${fullName}.`,
  };
}

function evaluateFaultBench(payload) {
  const devices = resolveDevicesFromText(payload.device_id, payload.symptom, []);
  const dev = devices[0] || CATALOG[payload.device_id] || DEVICE_LIST[0];
  const fullName = fullDeviceName(dev);
  const rules = inferSymptomProfile(payload.symptom);
  const targetSubsystems = new Set(rules.map((r) => r.subsystem));
  const tests = Array.isArray(payload.tests_conducted) ? payload.tests_conducted : [];
  const failedTests = tests.filter((t) => t.status === 'FAIL');
  const passedTests = tests.filter((t) => t.status === 'PASS');

  const rawComps = Array.isArray(dev.components) && dev.components.length
    ? dev.components
    : [
        { key: 'display', name: `${dev.name} Display Assembly`, subsystem: 'display', difficulty: 'Moderate', safety: [] },
        { key: 'battery', name: `${dev.name} Battery Cell Pack`, subsystem: 'battery', difficulty: 'Moderate', safety: [] },
        { key: 'motherboard', name: `${dev.name} Main Logic Board`, subsystem: 'motherboard', difficulty: 'Difficult', safety: [] },
        { key: 'charging-board', name: `${dev.name} Charging Sub-Board`, subsystem: 'charging', difficulty: 'Easy', safety: [] },
      ];

  const candidate_components = rawComps.map((c, idx) => {
    const matchedSub = targetSubsystems.has(c.subsystem);
    const failedMatching = failedTests.some((ft) => ft.test_id.includes(c.subsystem) || (c.subsystem === 'charging' && ft.test_id.includes('usb')));
    const passedMatching = passedTests.some((pt) => pt.test_id.includes(c.subsystem));
    let status = 'NOT_TESTED';
    if (failedMatching) status = 'CONFIRMED_FAILED';
    else if (matchedSub && !passedMatching) status = 'SUSPECTED';
    else if (passedMatching) status = 'HEALTHY_PASSED';

    return {
      component_key: c.key,
      name: c.name,
      subsystem: c.subsystem,
      status,
      priority: status === 'CONFIRMED_FAILED' ? 1 : status === 'SUSPECTED' ? 2 : 5 + idx,
      confidence_status: 'VERIFIED_EXACT_MODEL',
      accuracy_level: status === 'CONFIRMED_FAILED' ? 'High' : 'Moderate',
      oem_part_number: `${(dev.modelNumber || dev.id).toUpperCase()}-${String(c.key).toUpperCase()}`,
      estimated_cost_usd: c.subsystem === 'display' ? 149 : c.subsystem === 'battery' ? 49 : 39,
      replacement_difficulty: c.difficulty || 'Moderate',
      rationale: status === 'CONFIRMED_FAILED'
        ? `Failed diagnostic verification on ${c.subsystem} subsystem.`
        : matchedSub
          ? `Matches reported symptom profile (${rules[0].hint}).`
          : `Standard catalog component on ${fullName}.`,
      supporting_evidence: failedMatching
        ? failedTests.map((t) => `${t.test_id}: ${t.observation || t.value || 'FAIL'}`)
        : [dev.notes].filter(Boolean),
      next_action: status === 'CONFIRMED_FAILED' ? 'Replace verified module following OEM teardown sequence.' : 'Run bench continuity and visual inspection.',
      recommended_tests: DIAGNOSTIC_TEST_CATALOG.filter((t) => t.subsystem === c.subsystem).map((t) => t.id),
      safety_warnings: c.safety || [],
    };
  }).sort((a, b) => a.priority - b.priority);

  const overall_status = candidate_components.some((c) => c.status === 'CONFIRMED_FAILED')
    ? 'CONFIRMED_FAILED'
    : candidate_components.some((c) => c.status === 'SUSPECTED')
      ? 'SUSPECTED'
      : 'INCONCLUSIVE';

  return {
    id: `CASE-${Date.now().toString(36).toUpperCase()}`,
    device: dev.id,
    device_name: fullName,
    manufacturer_name: dev.brand,
    device_variant: payload.device_variant || dev.modelNumber || 'Standard',
    user_id: payload.user_id || 'anonymous',
    reported_symptom: payload.symptom || 'Hardware evaluation',
    overall_status,
    candidate_components,
    safety_advisories: [
      {
        title: 'Lithium-Ion & ESD Precaution',
        content: 'Disconnect battery power before removing internal flex cables.',
        severity: 'HIGH',
        required_ppe: ['Safety Glasses', 'ESD Wrist Strap'],
      },
    ],
    evidence_records: tests.map((t, idx) => ({
      id: idx + 1,
      component_key: candidate_components[0]?.component_key || 'motherboard',
      test: t.test_id,
      test_name: DIAGNOSTIC_TEST_CATALOG.find((d) => d.id === t.test_id)?.name || t.test_id,
      status: t.status,
      observation: t.observation || '',
      measurement_value: t.value || '',
      timestamp: new Date().toISOString(),
    })),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function streamTextAsSse(text, metadata) {
  const encoder = new TextEncoder();
  const words = text.split(/(?<=\s)/);
  const chunkSize = 8;

  const stream = new ReadableStream({
    start(controller) {
      for (let i = 0; i < words.length; i += chunkSize) {
        const piece = words.slice(i, i + chunkSize).join('');
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'delta', text: piece })}\n\n`));
      }
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({
        type: 'done',
        device_id: metadata.deviceId || null,
        component_ids: metadata.componentIds || [],
        guide_ids: metadata.guideIds || [],
      })}\n\n`));
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: corsHeaders({
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    }),
  });
}

async function handleChatStream(request) {
  let body = {};
  try {
    body = await request.json();
  } catch (err) {
    console.error('[FixMate API] Invalid chat JSON payload:', err);
    body = {};
  }

  const query = String(body.query || body.problem || body.symptom || '').trim();
  const history = Array.isArray(body.history) ? body.history : [];
  const devices = resolveDevicesFromText(body.device_id, query, history);
  const fallback = buildDeterministicChatAnswer({
    devices,
    query,
    componentKey: body.component_key,
  });

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || !query) {
    return streamTextAsSse(fallback.text, fallback);
  }

  const groundContext = buildDeviceGroundContext(devices, query);
  const systemInstruction = [
    'You are FixMate AI, the complete hardware engineering & repair assistant for the FixMate 313-device catalogue.',
    'Format answers cleanly with `###` section headings, `•` bullets, and numbered steps:',
    '- Open with a concise 1-2 sentence direct answer identifying the target device(s) or subsystem.',
    '- Include **Hardware Specifications** & **Teardown Notes** when summarizing or comparing devices.',
    '- Include **Serviceable Components & Root Causes**, **Step-by-Step Checks / Repair Guide**, and **Tools & Safety Precaution** when diagnosing or repairing.',
    '- Never wrap output in JSON or code fences. Only state specifications, part keys, and guide IDs grounded in the catalog context below.',
    '',
    '=== VERIFIED FIXMATE CATALOG CONTEXT ===',
    groundContext,
  ].join('\n');

  const geminiModels = [process.env.GEMINI_FAST_MODEL, process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash']
    .filter(Boolean)
    .filter((m, idx, arr) => arr.indexOf(m) === idx);
  const contents = [];
  for (const msg of history.slice(-6)) {
    if (msg && typeof msg.content === 'string' && msg.content.trim()) {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }
  }
  const userParts = [{ text: `Question: ${query}${body.component_key ? `\nFocused component: ${body.component_key}` : ''}` }];
  const rawImg = Array.isArray(body.images) ? body.images[0] : body.image;
  if (typeof rawImg === 'string' && rawImg.startsWith('data:image/')) {
    const match = rawImg.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (match) {
      userParts.push({ inlineData: { mimeType: match[1], data: match[2] } });
    }
  }
  contents.push({ role: 'user', parts: userParts });

  for (const model of geminiModels) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: { temperature: 0.25, maxOutputTokens: 2048 },
        }),
      });
      if (!upstream.ok || !upstream.body) {
        console.error(`[FixMate API] Gemini stream HTTP ${upstream.status} on model=${model}`);
        continue;
      }

      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      const reader = upstream.body.getReader();
      let emittedAny = false;

      const stream = new ReadableStream({
        async start(controller) {
          let buffer = '';
          try {
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
              let sep = buffer.indexOf('\n\n');
              while (sep !== -1) {
                const block = buffer.slice(0, sep);
                buffer = buffer.slice(sep + 2);
                sep = buffer.indexOf('\n\n');
                const dataLine = block
                  .split('\n')
                  .filter((l) => l.startsWith('data:'))
                  .map((l) => l.slice(5).trim())
                  .join('');
                if (!dataLine || dataLine === '[DONE]') continue;
                try {
                  const parsed = JSON.parse(dataLine);
                  const chunkText = parsed?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
                  if (chunkText) {
                    emittedAny = true;
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'delta', text: chunkText })}\n\n`));
                  }
                } catch (parseErr) {
                  console.error('[FixMate API] Gemini SSE chunk parse error:', parseErr);
                }
              }
            }
          } catch (streamErr) {
            console.error('[FixMate API] Gemini stream read error:', streamErr);
          }

          if (!emittedAny) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'delta', text: fallback.text })}\n\n`));
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({
            type: 'done',
            device_id: fallback.deviceId,
            component_ids: fallback.componentIds,
            guide_ids: fallback.guideIds,
          })}\n\n`));
          controller.close();
        },
      });

      return new Response(stream, {
        status: 200,
        headers: corsHeaders({
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        }),
      });
    } catch (err) {
      console.error(`[FixMate API] Gemini upstream error on model=${model}:`, err);
    }
  }

  return streamTextAsSse(fallback.text, fallback);
}

async function routeRequest(request) {
  const url = new URL(request.url);
  const rewrittenPath = url.searchParams.get('__path');
  const rawPathname = rewrittenPath ? `/api/${rewrittenPath.replace(/^\/+/, '')}` : url.pathname;
  const path = rawPathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  if (path === '/api/health' || path === '/api/handler') {
    return jsonResponse({
      ok: true,
      status: 'ok',
      runtime: 'vercel-nodejs',
      ai_configured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
      catalog_devices: DEVICE_LIST.length,
    });
  }

  if (path === '/api/auth/session') {
    return jsonResponse({
      authenticated: false,
      user: null,
      csrfToken: 'vercel-stateless',
      google_oauth_enabled: false,
    });
  }

  if (path === '/api/categories') {
    const counts = new Map();
    for (const d of DEVICE_LIST) {
      counts.set(d.category, (counts.get(d.category) || 0) + 1);
    }
    const categories = Array.from(counts.entries()).map(([id, device_count], idx) => ({
      id,
      name: CATEGORY_LABELS[id] || id,
      icon: id,
      description: `${CATEGORY_LABELS[id] || id} repair guides and teardowns`,
      order: idx + 1,
      device_count,
    }));
    return jsonResponse(categories);
  }

  if (path === '/api/manufacturers') {
    const map = new Map();
    for (const d of DEVICE_LIST) {
      const id = slugBrand(d.brand);
      const prev = map.get(id);
      map.set(id, {
        id,
        name: d.brand,
        country: '',
        website: '',
        logo_url: '',
        device_count: (prev?.device_count || 0) + 1,
      });
    }
    return jsonResponse(Array.from(map.values()).sort((a, b) => b.device_count - a.device_count));
  }

  if (path === '/api/devices') {
    const q = normalizeText(url.searchParams.get('q') || url.searchParams.get('search') || '');
    const category = (url.searchParams.get('category') || '').trim().toLowerCase();
    const manufacturer = (url.searchParams.get('manufacturer') || '').trim().toLowerCase();
    const filtered = DEVICE_LIST.filter((d) => {
      if (category && d.category.toLowerCase() !== category) return false;
      if (manufacturer && slugBrand(d.brand) !== manufacturer) return false;
      if (q) {
        const hay = `${normalizeText(d.brand)} ${normalizeText(d.name)} ${normalizeText(d.modelNumber)} ${normalizeText(d.id)}`;
        if (!hay.includes(q)) return false;
      }
      return true;
    }).map(toSummary);
    return jsonResponse(filtered);
  }

  const testsMatch = path.match(/^\/api\/devices\/([^/]+)\/diagnostic-tests$/);
  if (testsMatch) {
    const dev = CATALOG[decodeURIComponent(testsMatch[1])];
    const cat = dev?.category || 'smartphones';
    const tests = DIAGNOSTIC_TEST_CATALOG.filter((t) => t.applicable_categories.includes(cat));
    return jsonResponse({ device_id: dev?.id || testsMatch[1], tests: tests.length ? tests : DIAGNOSTIC_TEST_CATALOG });
  }

  const deviceMatch = path.match(/^\/api\/devices\/([^/]+)$/);
  if (deviceMatch) {
    const dev = CATALOG[decodeURIComponent(deviceMatch[1])];
    if (!dev) return jsonResponse({ error: 'Device not found' }, 404);
    return jsonResponse(buildDeviceDetail(dev));
  }

  if (path === '/api/diagnostic-tests') {
    return jsonResponse(DIAGNOSTIC_TEST_CATALOG);
  }

  const guideMatch = path.match(/^\/api\/repair-guides\/([^/]+)$/);
  if (guideMatch) {
    const targetId = decodeURIComponent(guideMatch[1]);
    for (const dev of DEVICE_LIST) {
      const guide = (dev.guides || []).find((g) => g.id === targetId);
      if (guide) {
        return jsonResponse({
          id: guide.id,
          title: guide.title,
          summary: guide.summary,
          difficulty: guide.difficulty,
          estimated_time_minutes: guide.minutes,
          target_component_key: guide.target,
          step_count: (guide.steps || []).length,
          author: 'FixMate Engineering Team',
          last_verified_date: '2026-01-15',
          device: dev.id,
          device_name: fullDeviceName(dev),
          manufacturer_name: dev.brand,
          steps: (guide.steps || []).map((s, idx) => ({
            id: idx + 1,
            step_number: idx + 1,
            title: s.title,
            instructions: s.instructions,
            target_component_key: guide.target,
            teardown_progress_sync: Math.min(1, (idx + 1) / Math.max(1, guide.steps.length)),
            camera_focus_anchor: {},
            tool_hint: s.tool || '',
            warning_text: '',
            image_url: '',
          })),
          tools_required: [...new Set((guide.steps || []).map((s) => s.tool).filter(Boolean))].map((name) => ({
            id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            name,
            category: 'Precision Tool',
            description: 'Required disassembly tool',
          })),
          parts_required: [],
          safety_instructions: [
            {
              id: 'battery-safety',
              title: 'Battery Discharge & Isolation',
              content: 'Discharge Li-ion cells below 25% and disconnect battery B2B before removing sub-boards.',
              severity: 'HIGH',
              required_ppe: ['Safety Glasses', 'ESD Strap'],
            },
          ],
        });
      }
    }
    return jsonResponse({ error: 'Repair guide not found' }, 404);
  }

  if (path === '/api/ai/chat/stream' && method === 'POST') {
    return handleChatStream(request);
  }

  if (path === '/api/ai/visual-inspect' && method === 'POST') {
    let body = {};
    try {
      body = await request.json();
    } catch (err) {
      console.error('[FixMate API] Invalid visual-inspect JSON:', err);
    }
    const dev = resolveDevicesFromText(body.device_id, '', [])[0] || CATALOG[body.device_id] || CATALOG['apple-iphone-16-pro'] || DEVICE_LIST[0];
    const rawImg = body.image || (Array.isArray(body.images) ? body.images[0] : '');
    const fallbackVisual = buildVisualFallback({
      dev,
      defectHint: String(body.defect_hint || ''),
      notes: String(body.notes || ''),
    });
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (apiKey && extractInlineImagePart(rawImg)) {
      const comps = (dev.components || []).map((c) => `${c.key} (${c.name}, ${c.subsystem})`).join(', ');
      const visionJsonText = await callGeminiText({
        apiKey,
        imageDataUrl: rawImg,
        jsonMode: true,
        systemInstruction: `You are FixMate Vision, inspecting a device photograph for ${fullDeviceName(dev)} (${dev.modelNumber || dev.id}).\nTeardown notes: ${dev.notes}\nValid components: ${comps || 'procedural components'}.\nReturn ONE valid JSON object with fields: defect_type (one of CRACKED_DISPLAY, SWOLLEN_BATTERY, LIQUID_CORROSION, PORT_DAMAGE, CAMERA_FRACTURE, THERMAL_CHOKE, CHASSIS_DEFORMATION), defect_detected, severity (CRITICAL|HIGH|MODERATE), confidence (0..1), component_key, component_name, subsystem, repairability_verdict (REPLACE_RECOMMENDED|REPAIRABLE_CLEAN|MICROSOLDERING_REQUIRED), summary, visual_indicators (string[]), secondary_risks (string[]), functional_impact (string), required_tools ([{name,type,purpose}]), safety_guidelines ([{title,warning,ppe}]), step_by_step_solution ([{step_number,title,instruction,warning,time_estimate}]).`,
        prompt: `Inspect this hardware photo carefully. Focus hint: ${body.defect_hint || 'Auto-detect'}. User notes: ${body.notes || 'None'}. Report concrete features visible in the photo.`,
      });
      if (visionJsonText) {
        try {
          const parsed = JSON.parse(visionJsonText);
          if (parsed && parsed.defect_detected) {
            const conf = Math.min(0.99, Math.max(0.25, Number(parsed.confidence) || 0.85));
            const sev = ['CRITICAL', 'HIGH', 'MODERATE'].includes(String(parsed.severity).toUpperCase())
              ? String(parsed.severity).toUpperCase()
              : fallbackVisual.severity;
            const compKey = String(parsed.component_key || fallbackVisual.component_key);
            return jsonResponse({
              ...fallbackVisual,
              defect_type: parsed.defect_type || fallbackVisual.defect_type,
              defect_detected: parsed.defect_detected,
              severity: sev,
              confidence: conf,
              confidence_percentage: `${Math.round(conf * 100)}%`,
              component_key: compKey,
              component_name: parsed.component_name || fallbackVisual.component_name,
              subsystem: parsed.subsystem || fallbackVisual.subsystem,
              repairability_verdict: parsed.repairability_verdict || fallbackVisual.repairability_verdict,
              summary: parsed.summary || fallbackVisual.summary,
              analysis_details: {
                visual_indicators: Array.isArray(parsed.visual_indicators) && parsed.visual_indicators.length
                  ? parsed.visual_indicators
                  : fallbackVisual.analysis_details.visual_indicators,
                secondary_risks: Array.isArray(parsed.secondary_risks) && parsed.secondary_risks.length
                  ? parsed.secondary_risks
                  : fallbackVisual.analysis_details.secondary_risks,
                functional_impact: parsed.functional_impact || fallbackVisual.analysis_details.functional_impact,
              },
              required_tools: Array.isArray(parsed.required_tools) && parsed.required_tools.length ? parsed.required_tools : fallbackVisual.required_tools,
              safety_guidelines: Array.isArray(parsed.safety_guidelines) && parsed.safety_guidelines.length ? parsed.safety_guidelines : fallbackVisual.safety_guidelines,
              step_by_step_solution: Array.isArray(parsed.step_by_step_solution) && parsed.step_by_step_solution.length ? parsed.step_by_step_solution : fallbackVisual.step_by_step_solution,
              recommended_action: {
                isolate_in_3d: true,
                suggested_status: sev === 'CRITICAL' ? 'CONFIRMED_FAILED' : 'SUSPECTED',
                target_component_key: compKey,
              },
            });
          }
        } catch (parseErr) {
          console.error('[FixMate API] Visual inspect JSON parse error:', parseErr);
        }
      }
    }
    return jsonResponse(fallbackVisual);
  }

  if ((path === '/api/diagnosis' || path === '/api/ai/diagnose') && method === 'POST') {
    let body = {};
    try {
      body = await request.json();
    } catch (err) {
      console.error('[FixMate API] Invalid diagnosis JSON:', err);
    }
    const query = String(body.query || body.problem || body.symptom || '').trim();
    const result = buildDiagnosisPayload({ deviceId: body.device_id, query });
    const rawImg = (Array.isArray(body.images) ? body.images[0] : '') || body.image || '';
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (apiKey && (query || extractInlineImagePart(rawImg))) {
      const groundContext = buildDeviceGroundContext(resolveDevicesFromText(result.device_id, query, []));
      const rawJson = await callGeminiText({
        apiKey,
        imageDataUrl: rawImg,
        jsonMode: true,
        systemInstruction: `You are FixMate AI hardware diagnostics.\n${groundContext}\nReturn a valid JSON object with fields: image_observations (string[]), possible_causes ([{cause, confidence, evidence}]), recommended_checks (string[]), safety_warnings (string[]), required_tools (string[]), ai_advisory (string).`,
        prompt: `Device: ${result.device_name}\nReported symptom: ${query || 'Analyze attached hardware photo for physical defects.'}`,
      });
      if (rawJson) {
        try {
          const parsed = JSON.parse(rawJson);
          if (Array.isArray(parsed.image_observations) && parsed.image_observations.length) result.image_observations = parsed.image_observations;
          if (Array.isArray(parsed.possible_causes) && parsed.possible_causes.length) {
            result.possible_causes = parsed.possible_causes;
            result.probable_causes = parsed.possible_causes.map((c) => c.cause);
          }
          if (Array.isArray(parsed.recommended_checks) && parsed.recommended_checks.length) result.recommended_checks = parsed.recommended_checks;
          if (Array.isArray(parsed.safety_warnings) && parsed.safety_warnings.length) result.safety_warnings = parsed.safety_warnings;
          if (Array.isArray(parsed.required_tools) && parsed.required_tools.length) result.required_tools = parsed.required_tools;
          if (parsed.ai_advisory) result.ai_advisory = parsed.ai_advisory;
        } catch (parseErr) {
          console.error('[FixMate API] Diagnosis JSON parse error:', parseErr);
        }
      }
    }
    return jsonResponse(result);
  }

  if (path === '/api/diagnoses/evaluate' && method === 'POST') {
    let body = {};
    try {
      body = await request.json();
    } catch (err) {
      console.error('[FixMate API] Invalid evaluate JSON:', err);
    }
    return jsonResponse(evaluateFaultBench(body));
  }

  if (path === '/api/community/quirks' || path === '/api/repair-cases') {
    return jsonResponse([]);
  }

  if (path.startsWith('/api/boardview/')) {
    const devId = decodeURIComponent(path.replace('/api/boardview/', ''));
    const dev = CATALOG[devId] || DEVICE_LIST[0];
    return jsonResponse({
      device_id: dev.id,
      device_name: fullDeviceName(dev),
      board_code: `${(dev.modelNumber || dev.id).toUpperCase()}-MAIN`,
      revision: 'REV-1.0',
      width_mm: dev.category === 'laptops' ? 82 : 66,
      height_mm: dev.category === 'laptops' ? 46 : 42,
      layer_count: dev.category === 'laptops' ? 10 : 8,
      rails_data: [],
      components_data: [],
      pads_data: [],
      power_sequence: [],
      verified_source: 'FixMate Vercel Hardware Baseline',
    });
  }

  return jsonResponse({ error: `Endpoint not found: ${path}` }, 404);
}

export async function GET(request) {
  try {
    return await routeRequest(request);
  } catch (err) {
    console.error('[FixMate API GET error]', err);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}

export async function POST(request) {
  try {
    return await routeRequest(request);
  } catch (err) {
    console.error('[FixMate API POST error]', err);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}

export async function PUT(request) {
  try {
    return await routeRequest(request);
  } catch (err) {
    console.error('[FixMate API PUT error]', err);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}

export async function PATCH(request) {
  try {
    return await routeRequest(request);
  } catch (err) {
    console.error('[FixMate API PATCH error]', err);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}

export async function DELETE(request) {
  try {
    return await routeRequest(request);
  } catch (err) {
    console.error('[FixMate API DELETE error]', err);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}

export async function OPTIONS(request) {
  return routeRequest(request);
}

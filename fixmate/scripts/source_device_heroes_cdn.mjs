import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.join(root, 'frontend', 'public', 'devices');
const reportPath = path.join(publicRoot, 'hero-sources.json');
const matchesPath = path.join(root, 'scripts', '.cache', 'gsmarena-matches.json');
const API = 'http://127.0.0.1:8000/api/devices/';
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

const args = process.argv.slice(2);
const limitArg = args.indexOf('--limit');
const limit = limitArg >= 0 ? Number(args[limitArg + 1]) : Infinity;
const onlyArg = args.indexOf('--only');
const onlyId = onlyArg >= 0 ? args[onlyArg + 1] : null;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/&/g, ' and ')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(5g|4g|lte|dual sim|smartphone|mobile)\b/g, ' ')
    .replace(/\b(1st|first|2nd|second|3rd|third|4th|fourth)\s+generation\b/g, ' ')
    .replace(/\bgeneration\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PARENT_BRANDS = {
  poco: ['xiaomi', 'poco'],
  redmi: ['xiaomi', 'redmi'],
  iqoo: ['vivo', 'iqoo'],
  cmf: ['nothing', 'cmf'],
  redmagic: ['zte', 'nubia', 'redmagic'],
  nubia: ['zte', 'nubia'],
  'black shark': ['xiaomi', 'black-shark'],
  'asus rog': ['asus', 'rog'],
  'hp inc.': ['hp'],
  'sony ericsson': ['sony', 'sony-ericsson']
};

function imageNamesFor(device, candidates) {
  const names = [];
  const add = (name) => {
    const value = `${name}`.replace(/\.jpg$/i, '');
    if (value) names.push(`${value}.jpg`);
  };

  // Exact model-page slugs are the safest source: the image usually shares the
  // slug name, occasionally with a colour/new/photography suffix.
  for (const candidate of candidates.slice(0, 2)) {
    const base = candidate.slug.replace(/-[0-9]+$/, '').replace(/_/g, '-');
    add(base);
    add(`${base}-1`);
    add(`${base}-new`);
    add(base.replace(/-?5g$/, ''));
    add(base.replace(/\+/g, '').replace(/--+/g, '-'));
    add(base.replace(/\+/g, '-plus'));
  }

  const modelSlug = normalize(device.model_name).replace(/\s+/g, '-');
  const brandSlug = normalize(device.manufacturer_name).replace(/\s+/g, '-');
  const parents = PARENT_BRANDS[normalize(device.manufacturer_name)] || [brandSlug];
  const prefixes = [...new Set([brandSlug, ...parents, ...parents.map((prefix) => `${prefix}-${brandSlug}`)])];

  for (const prefix of prefixes) {
    add(`${prefix}-${modelSlug}`);
    add(`${prefix}-${modelSlug}-1`);
    add(`${prefix}-${modelSlug}-5g`);
    add(`${prefix}-${modelSlug}-new`);
  }
  add(modelSlug);
  add(`${modelSlug}-1`);

  return [...new Set(names)];
}

async function tryImage(name) {
  try {
    const response = await fetch(`https://fdn2.gsmarena.com/vv/bigpic/${name}`, {
      headers: { 'user-agent': USER_AGENT, accept: 'image/jpeg,image/png,image/webp,image/*' },
      redirect: 'follow',
      signal: AbortSignal.timeout(20000)
    });
    const type = response.headers.get('content-type') || '';
    if (!response.ok || !type.startsWith('image/')) return null;
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength < 4096) return null;
    return { buffer, type, name };
  } catch {
    return null;
  }
}

const devices = await fetch(API).then((response) => response.json());
const matches = JSON.parse(fs.readFileSync(matchesPath, 'utf8'));
const report = fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, 'utf8')) : {};
const matchById = new Map(matches.map((entry) => [entry.id, entry]));

const pending = devices.filter((device) => {
  if (onlyId && device.id !== onlyId) return false;
  if (device.hero_image_kind === 'VERIFIED') return false;
  if (report[device.id] && fs.existsSync(path.join(publicRoot, device.id, report[device.id].file.split('/').pop()))) return false;
  return device.category_name === 'Smartphones' || device.category_name === 'Tablets & E-Readers' || device.category_name === 'Wearables & Smartwatches';
});

let downloaded = 0;
let failed = 0;
let completed = 0;
const queue = [...pending];
const workers = Array.from({ length: 6 }, async () => {
  while (queue.length) {
    const device = queue.shift();
    if (!device) continue;
    if (limit !== Infinity && completed >= limit) continue;
    const match = matchById.get(device.id);
    const names = imageNamesFor(device, match?.candidates || []);
    let saved = null;

    for (const name of names.slice(0, 10)) {
      const result = await tryImage(name);
      if (result) {
        const extension = result.type.includes('png') ? 'png' : result.type.includes('webp') ? 'webp' : 'jpg';
        fs.mkdirSync(path.join(publicRoot, device.id), { recursive: true });
        const fileName = `hero.${extension}`;
        fs.writeFileSync(path.join(publicRoot, device.id, fileName), result.buffer);
        saved = { name, fileName, bytes: result.buffer.byteLength };
        break;
      }
      await delay(60);
    }

    if (saved) {
      const slug = match?.candidates?.[0]?.slug;
      report[device.id] = {
        deviceId: device.id,
        model: device.model_name,
        file: `/devices/${device.id}/${saved.fileName}`,
        imageUrl: `https://fdn2.gsmarena.com/vv/bigpic/${saved.name}`,
        pageUrl: slug ? `https://www.gsmarena.com/${slug}.php` : '',
        source: 'GSMArena product image CDN',
        license: 'Manufacturer press image via GSMArena',
        attribution: `${device.manufacturer_name} product image`,
        matchTitle: device.model_name,
        bytes: saved.bytes
      };
      fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
      downloaded += 1;
      console.log(`OK   ${device.id} -> ${saved.name} (${saved.bytes})`);
    } else {
      failed += 1;
      console.log(`MISS ${device.id} | ${device.model_name}`);
    }
    completed += 1;
    await delay(80);
  }
});

await Promise.all(workers);
console.log(`\npending=${pending.length} downloaded=${downloaded} failed=${failed} report=${Object.keys(report).length}`);

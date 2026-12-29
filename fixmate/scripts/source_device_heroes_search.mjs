import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.join(root, 'frontend', 'public', 'devices');
const reportPath = path.join(publicRoot, 'hero-sources.json');
const API = 'http://127.0.0.1:8000/api/devices/';
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

const args = process.argv.slice(2);
const limitArg = args.indexOf('--limit');
const limit = limitArg >= 0 ? Number(args[limitArg + 1]) : Infinity;
const onlyArg = args.indexOf('--only');
const onlyId = onlyArg >= 0 ? args[onlyArg + 1] : null;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/&/g, ' and ')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(5g|4g|lte|dual sim|smartphone|mobile)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PARENT_BRANDS = {
  poco: ['xiaomi'],
  redmi: ['xiaomi'],
  iqoo: ['vivo'],
  cmf: ['nothing'],
  redmagic: ['zte', 'nubia'],
  nubia: ['zte'],
  'black shark': ['xiaomi']
};

const BAD_TERMS = [
  'vs',
  'versus',
  'compare',
  'comparison',
  'case',
  'cover',
  'tempered',
  'accessor',
  'bundle',
  'dummy',
  'teardown',
  'wallpaper',
  'icon',
  'logo',
  'clipart',
  'rendering service'
];

const GOOD_DOMAINS = [
  'gsmarena',
  'phonearena',
  'kimovil',
  'smartprix',
  'gsmchoice',
  'devicespecifications',
  'wikipedia',
  'wikimedia',
  '91mobiles',
  'gadgets360',
  'ndtv',
  'techspot',
  'androidheadlines',
  'apple.com',
  'samsung.com',
  'oneplus.com',
  'mi.com',
  'oppo.com',
  'vivo.com',
  'honor.com',
  'realme.com',
  'sony',
  'nokia',
  'motorola',
  'lenovo',
  'hp.com',
  'dell.com',
  'asus.com',
  'microsoft',
  'nintendo',
  'xbox',
  'bose',
  'canon',
  'nikon',
  'dji',
  'framework',
  'valve',
  'steamdeck'
];

const CATEGORY_WORD = {
  Smartphones: 'smartphone',
  'Tablets & E-Readers': 'tablet',
  'Laptops & Ultrabooks': 'laptop',
  'Audio, Earbuds & Headphones': 'headphones',
  'Wearables & Smartwatches': 'smartwatch',
  'Gaming Consoles & Handhelds': 'console',
  'Desktops & All-Ones': 'desktop',
  'Desktops & All-in-Ones': 'desktop',
  'Cameras & Imaging': 'camera',
  'Drones & Aerial Imaging': 'drone',
  'XR & Spatial Computing': 'headset',
  'Smart Home & IoT': 'smart home',
  '3D Printing & Fabrication': '3d printer',
  'Appliances & Home Hardware': 'appliance'
};

function modelTokens(device) {
  const brand = normalize(device.manufacturer_name).split(' ')[0];
  const parents = PARENT_BRANDS[brand] || [];
  const tokens = normalize(device.model_name)
    .split(' ')
    .filter((token) => token && token !== brand && !parents.includes(token));
  return tokens;
}

function scoreResult(result, device) {
  const title = normalize(result.title || '');
  const image = normalize(result.image || '');
  const page = normalize(result.url || '');
  const haystack = `${title} ${image} ${page}`;
  const tokens = modelTokens(device);
  if (!tokens.length) return -1;
  if (tokens.some((token) => !haystack.includes(token))) return -1;
  if (BAD_TERMS.some((term) => [` ${haystack} `].join('').includes(` ${term} `))) {
    if (['vs', 'versus', 'compare', 'comparison'].some((term) => haystack.includes(term))) return -1;
  }

  const modelPhrase = normalize(device.model_name);
  let score = 0;
  if (title.includes(modelPhrase)) score += 40;
  if (image.includes(modelPhrase.replace(/\s+/g, '-'))) score += 25;
  if (tokens.every((token) => image.includes(token))) score += 10;

  const extraVariants = ['plus', 'pro', 'max', 'mini', 'ultra', 'premium', 'lite', 'se', 'fe', 'air'];
  const modelVariants = new Set(modelPhrase.split(' '));
  for (const variant of extraVariants) {
    if (haystack.includes(variant) && !modelVariants.has(variant)) score -= 18;
  }
  if (BAD_TERMS.some((term) => haystack.includes(term))) score -= 35;

  const width = Number(result.width) || 0;
  const height = Number(result.height) || 0;
  if (width >= 800) score += 12;
  if (width >= 500) score += 6;
  if (width < 250 || height < 180) score -= 25;
  if (width && height) {
    const ratio = width / height;
    if (ratio > 2.6 || ratio < 0.35) score -= 18;
  }

  const host = (() => {
    try {
      return new URL(result.url).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  })();
  if (GOOD_DOMAINS.some((domain) => host.includes(domain))) score += 20;
  if (host.includes('bestbuy') || host.includes('walmart') || host.includes('amazon')) score += 8;

  return score;
}

async function duckResults(query) {
  const page = await fetch(
    `https://duckduckgo.com/?q=${encodeURIComponent(query)}&iax=images&ia=images`,
    { headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(25000) }
  );
  if (!page.ok) throw new Error(`DDG page HTTP ${page.status}`);
  const html = await page.text();
  const vqd = html.match(/vqd=["']?([\d-]+)/)?.[1];
  if (!vqd) throw new Error('No DDG vqd token');

  const response = await fetch(
    `https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(query)}&vqd=${vqd}&f=,,,&p=1`,
    {
      headers: {
        'user-agent': USER_AGENT,
        referer: 'https://duckduckgo.com/',
        accept: 'application/json,text/javascript,*/*;q=0.8'
      },
      signal: AbortSignal.timeout(25000)
    }
  );
  if (!response.ok) throw new Error(`DDG results HTTP ${response.status}`);
  const json = await response.json();
  return json.results || [];
}

async function download(url) {
  const response = await fetch(url, {
    headers: {
      'user-agent': USER_AGENT,
      accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8',
      referer: 'https://duckduckgo.com/'
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(30000)
  });
  const type = response.headers.get('content-type') || '';
  if (!response.ok || !type.startsWith('image/')) return null;
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength < 5000) return null;
  return { buffer, type };
}

const devices = await fetch(API).then((response) => response.json());
const report = fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, 'utf8')) : {};
const missing = devices.filter((device) => {
  if (onlyId && device.id !== onlyId) return false;
  const dir = path.join(publicRoot, device.id);
  const hasHero =
    fs.existsSync(dir) &&
    fs.readdirSync(dir).some((file) => /^hero\.(jpe?g|png|webp|avif)$/i.test(file));
  return !hasHero;
});

let done = 0;
let saved = 0;
let failed = 0;
for (const device of missing) {
  if (done >= limit) break;
  done += 1;
  const query = `${device.manufacturer_name} ${device.model_name} ${
    CATEGORY_WORD[device.category_name] || 'product'
  }`;
  try {
    const results = await duckResults(query);
    const ranked = results
      .map((result) => ({ ...result, score: scoreResult(result, device) }))
      .filter((result) => result.score >= 25)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    let accepted = null;
    for (const result of ranked) {
      const image = await download(result.image);
      if (!image) {
        if (result.thumbnail) {
          const thumb = await download(result.thumbnail);
          if (thumb) {
            accepted = { result, image: thumb, viaThumbnail: true };
            break;
          }
        }
        await wait(200);
        continue;
      }
      accepted = { result, image, viaThumbnail: false };
      break;
    }

    if (accepted) {
      const extension = accepted.image.type.includes('png')
        ? 'png'
        : accepted.image.type.includes('webp')
          ? 'webp'
          : 'jpg';
      fs.mkdirSync(path.join(publicRoot, device.id), { recursive: true });
      const fileName = `hero.${extension}`;
      fs.writeFileSync(path.join(publicRoot, device.id, fileName), accepted.image.buffer);
      report[device.id] = {
        deviceId: device.id,
        model: device.model_name,
        file: `/devices/${device.id}/${fileName}`,
        imageUrl: accepted.viaThumbnail ? accepted.result.thumbnail : accepted.result.image,
        pageUrl: accepted.result.url,
        source: 'Web product image (DuckDuckGo image search)',
        license: 'Product photograph via web search — manufacturer/retailer imagery',
        attribution: accepted.result.title || device.manufacturer_name,
        matchTitle: accepted.result.title || '',
        query,
        score: accepted.result.score,
        bytes: accepted.image.buffer.byteLength
      };
      fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
      saved += 1;
      console.log(`OK   ${device.id} <- ${new URL(accepted.result.url).hostname} (${accepted.result.score})`);
    } else {
      failed += 1;
      console.log(`MISS ${device.id} | ${device.model_name}`);
    }
  } catch (error) {
    failed += 1;
    console.log(`ERR  ${device.id}: ${error.message}`);
  }
  await wait(1300);
}

console.log(`\nchecked=${done} saved=${saved} failed=${failed} totalReport=${Object.keys(report).length}`);

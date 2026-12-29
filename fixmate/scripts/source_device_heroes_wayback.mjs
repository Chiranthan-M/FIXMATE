import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.join(root, 'frontend', 'public', 'devices');
const reportPath = path.join(publicRoot, 'hero-sources.json');
const matchesPath = path.join(root, 'scripts', '.cache', 'gsmarena-matches.json');
const miscPath = path.join(root, 'scripts', '.cache', 'gsmarena-misc.xml');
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
    .replace(/([a-z])(\d)/g, '$1 $2')
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

const PARENT = {
  poco: 'xiaomi',
  redmi: 'xiaomi',
  iqoo: 'vivo',
  cmf: 'nothing',
  redmagic: 'nubia',
  'black shark': 'xiaomi'
};

function stripBrand(value, brands) {
  const tokens = normalize(value).split(' ').filter(Boolean);
  let changed = true;
  while (changed) {
    changed = false;
    for (const brand of brands) {
      const brandTokens = normalize(brand).split(' ').filter(Boolean);
      if (brandTokens.length && brandTokens.every((token, index) => tokens[index] === token)) {
        tokens.splice(0, brandTokens.length);
        changed = true;
      }
    }
  }
  return tokens.join(' ');
}

const CN = ['air', 'pro', 'max', 'plus', 'mini', 'ultra', 'fe', 'lite', 'se', 'edge', 'fold', 'flip'];

function nameMatches(device, name) {
  const brands = [device.manufacturer_name, ...(PARENT[normalize(device.manufacturer_name)] || [])];
  const model = stripBrand(device.model_name, brands);
  const candidate = stripBrand(name, brands);
  if (!model || !candidate) return false;
  if (model === candidate) return true;
  const modelTokens = model.split(' ');
  const candidateTokens = candidate.split(' ');
  const numbers = modelTokens.filter((token) => /^\d+$/.test(token));
  if (numbers.some((token) => !candidateTokens.includes(token))) return false;
  if (CN.some((token) => candidateTokens.includes(token) && !modelTokens.includes(token))) return false;
  if (candidate.startsWith(`${model} `) || model.startsWith(`${candidate} `)) return true;
  return modelTokens.every((token) => candidateTokens.includes(token)) &&
    Math.abs(candidateTokens.length - modelTokens.length) <= 2;
}

function parseTitle(html) {
  return html.match(/<h1[^>]*specs-phone-name-title[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').trim() || '';
}

function parseImage(html) {
  return (
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
    html.match(/https:\/\/fdn2?\.gsmarena\.com\/vv\/bigpic\/[^"'\s>]+\.(?:jpe?g|png|webp)/i)?.[0] ||
    ''
  );
}

function parseAnnounced(html) {
  const value = html.match(/Announced[\s\S]{0,160}?((?:19|20)\d{2})/i)?.[1];
  return value ? Number(value) : null;
}

function parseBrandEntries(html) {
  const entries = [];
  const regex = /<a href="([a-z0-9_+().-]+-[0-9]+\.php)"><img src=(https:\/\/fdn2?\.gsmarena\.com\/vv\/bigpic\/[^\s>]+)[^>]*><strong><span>([^<]+)<\/span>/gi;
  let match;
  while ((match = regex.exec(html))) {
    entries.push({ slug: match[1], image: match[2], name: match[3] });
  }
  return entries;
}

async function archived(url, year) {
  const response = await fetch(`https://web.archive.org/web/${year}id_/${url}`, {
    headers: { 'user-agent': USER_AGENT },
    redirect: 'follow',
    signal: AbortSignal.timeout(45000)
  });
  if (!response.ok) throw new Error(`Wayback HTTP ${response.status}`);
  return response.text();
}

async function download(imageUrl, device) {
  const response = await fetch(imageUrl, {
    headers: { 'user-agent': USER_AGENT, accept: 'image/*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(30000)
  });
  const type = response.headers.get('content-type') || '';
  if (!response.ok || !type.startsWith('image/')) return null;
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength < 5000) return null;
  fs.mkdirSync(path.join(publicRoot, device.id), { recursive: true });
  const extension = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg';
  const fileName = `hero.${extension}`;
  fs.writeFileSync(path.join(publicRoot, device.id, fileName), buffer);
  return { fileName, bytes: buffer.byteLength, imageUrl };
}

const devices = await fetch(API).then((response) => response.json());
const matches = JSON.parse(fs.readFileSync(matchesPath, 'utf8'));
const matchById = new Map(matches.map((entry) => [entry.id, entry]));
const report = fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, 'utf8')) : {};

const brandPages = new Map();
if (fs.existsSync(miscPath)) {
  const xml = fs.readFileSync(miscPath, 'utf8');
  for (const match of xml.matchAll(/https:\/\/www\.gsmarena\.com\/([a-z0-9-]+)-phones-(\d+)\.php/g)) {
    brandPages.set(match[1], `https://www.gsmarena.com/${match[1]}-phones-${match[2]}.php`);
  }
}

const missing = devices.filter((device) => {
  if (onlyId && device.id !== onlyId) return false;
  if (device.category_name !== 'Smartphones' && device.category_name !== 'Tablets & E-Readers' && device.category_name !== 'Wearables & Smartwatches') return false;
  const dir = path.join(publicRoot, device.id);
  const hasHero = fs.existsSync(dir) && fs.readdirSync(dir).some((file) => /^hero\.(jpe?g|png|webp|avif)$/i.test(file));
  return !hasHero;
});

const brandCache = new Map();
let done = 0;
let saved = 0;
let failed = 0;

for (const device of missing) {
  if (done >= limit) break;
  done += 1;
  const brandKey = normalize(device.manufacturer_name);
  const parent = PARENT[brandKey] || brandKey;
  let accepted = null;

  // 1. Exact sitemap-matched model page from the archive.
  const candidates = matchById.get(device.id)?.candidates || [];
  for (const candidate of candidates.slice(0, 2)) {
    for (const year of [2026, 2024, 2020]) {
      try {
        const pageUrl = `https://www.gsmarena.com/${candidate.slug}.php`;
        const html = await archived(pageUrl, year);
        const title = parseTitle(html);
        const image = parseImage(html);
        const announced = parseAnnounced(html);
        if (!image || !title) continue;
        if (!nameMatches(device, title)) continue;
        if (announced && device.release_year && Math.abs(announced - device.release_year) > 2) continue;
        const downloaded = await download(image, device);
        if (downloaded) {
          accepted = { html, image, pageUrl, title, announced, downloaded };
          break;
        }
      } catch {
        // try the next snapshot year
      }
      await wait(250);
    }
    if (accepted) break;
  }

  // 2. Archived brand listing for newer models that are missing from the sitemap.
  if (!accepted) {
    const pageUrl = brandPages.get(parent) || brandPages.get(brandKey);
    if (pageUrl) {
      for (let page = 1; page <= 4 && !accepted; page += 1) {
        const pageSuffix = page === 1 ? '' : `-f-${pageUrl.match(/-phones-(\d+)/)?.[1]}-0-p${page}`;
        const url = page === 1 ? pageUrl : pageUrl.replace(/-phones-(\d+)\.php$/, `-phones${pageSuffix}.php`);
        const cacheKey = `${device.id}:${url}`;
        let html = brandCache.get(cacheKey);
        if (!html) {
          try {
            html = await archived(url, 2026);
            brandCache.set(cacheKey, html);
          } catch {
            break;
          }
        }
        const entries = parseBrandEntries(html);
        const match = entries.find((entry) => nameMatches(device, entry.name));
        if (match) {
          const downloaded = await download(match.image, device);
          if (downloaded) {
            accepted = { image: match.image, pageUrl: url, title: match.name, downloaded };
          }
        }
        await wait(300);
      }
    }
  }

  if (accepted) {
    report[device.id] = {
      deviceId: device.id,
      model: device.model_name,
      file: `/devices/${device.id}/${accepted.downloaded.fileName}`,
      imageUrl: accepted.image,
      pageUrl: accepted.pageUrl,
      source: 'GSMArena product image via Internet Archive',
      license: 'Manufacturer press image via GSMArena',
      attribution: `${device.manufacturer_name} product image`,
      matchTitle: accepted.title,
      announcedYear: accepted.announced || null,
      bytes: accepted.downloaded.bytes
    };
    fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
    saved += 1;
    console.log(`OK   ${device.id} <- ${accepted.title} (${accepted.downloaded.bytes})`);
  } else {
    failed += 1;
    console.log(`MISS ${device.id} | ${device.model_name}`);
  }
  await wait(250);
}

console.log(`\nchecked=${done} saved=${saved} failed=${failed} report=${Object.keys(report).length}`);

// Replace any remaining sub-300px hero thumbnails with full-size product photos.
// Candidates are accepted only when the image filename contains every model
// token (letters and numbers, no substring matches) plus the manufacturer.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.join(root, 'frontend', 'public');
const reportPath = path.join(publicRoot, 'devices', 'hero-sources.json');
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const devices = await fetch('http://127.0.0.1:8000/api/devices/').then((response) => response.json());

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const BRAND_ALIASES = {
  'sony ericsson': ['sony', 'ericsson'],
  'black shark': ['black', 'shark'],
  cmf: ['cmf'],
  iqoo: ['iqoo'],
  leeco: ['leeco'],
  yu: ['yu'],
  redmagic: ['redmagic', 'red', 'magic']
};
const COLOR_WORDS = new Set([
  'black', 'white', 'blue', 'green', 'red', 'gold', 'silver', 'grey', 'gray', 'purple', 'pink',
  'titanium', 'violet', 'orange', 'yellow', 'graphite', 'midnight', 'starlight', 'lunar', 'emerald'
]);
const NOISE_WORDS = new Set([
  'official', 'image', 'images', 'photo', 'photos', 'product', 'render', 'review', 'front', 'back',
  'price', 'buy', 'online', 'gb', 'ram', 'storage', 'inch', 'gen', 'series', 'phone', 'smartphone',
  'mobile', 'the', 'and', 'with', 'for', 'new', 'used', 'unlocked', 'dual', 'sim', 'edition',
  'of', 'in', 'on', 'at', 'by', 'to', 'a', 'an', 'mit', 'und', 'modell', 'konsole', 'dock', 'controller'
]);
const VARIANTS = ['pro', 'plus', 'max', 'mini', 'ultra', 'lite', 'fe', 'premium', 'air', 'se'];

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/([a-z])(\d)/g, '$1 $2')
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokens(value) {
  return normalize(value).split(' ').filter(Boolean);
}

function brandTokens(device) {
  const key = device.manufacturer_name.toLowerCase();
  return BRAND_ALIASES[key] || key.split(/[^a-z0-9]+/).filter(Boolean);
}

function modelTokens(device) {
  const brands = new Set(brandTokens(device));
  return tokens(device.model_name.replace(/\s*\(.*?\)/g, ''))
    .filter((token) => !brands.has(token))
    .filter((token) => !COLOR_WORDS.has(token))
    .filter((token) => token !== 'inch')
    .filter((token) => token !== 'gen');
}

function filenameOf(url) {
  try {
    return decodeURIComponent(url.split('?')[0].split('/').pop() || '');
  } catch {
    return url.split('?')[0].split('/').pop() || '';
  }
}

function score(url, device) {
  const brandList = brandTokens(device);
  const brand = new Set(brandList);
  const model = modelTokens(device);
  if (!model.length) return -1;
  const clean = filenameOf(url)
    .replace(/\b\d{2,4}x\d{2,4}\b/g, ' ')
    .replace(/[-_ ]\d{1,2}$/g, ' ')
    .replace(/[-_ ]\d{8,}$/g, ' ');
  const titleTokens = tokens(clean).filter((token) => !NOISE_WORDS.has(token));
  if (!model.every((token) => titleTokens.includes(token))) return -1;
  if (!brandList.some((token) => titleTokens.includes(token))) return -1;

  const extraLetters = titleTokens.filter(
    (token) => /^[a-z]$/.test(token) && !model.includes(token) && !brand.has(token)
  );
  if (extraLetters.length) return -1;

  const extraVariants = VARIANTS.filter((token) => titleTokens.includes(token) && !model.includes(token));
  if (extraVariants.length) return -1;

  const numbers = titleTokens.filter(
    (token) =>
      /^\d+$/.test(token) &&
      !(token.length === 4 && Number(token) >= 1900 && Number(token) <= 2100) &&
      token.length < 8
  );
  if (numbers.some((number) => !model.includes(number))) return -1;

  let value = 40;
  if (normalize(clean).includes(normalize(device.model_name))) value += 20;
  if (brandList.some((token) => normalize(clean).includes(token))) value += 10;
  if (/gsmarena|phonearena|kimovil|smartprix|gizmochina|91mobiles|devicespecifications|gadgets360|wikipedia|wikimedia|fonearena/.test(clean.toLowerCase())) value += 15;
  return value;
}

function jpegSize(buffer) {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) return null;
    const marker = buffer[offset + 1];
    const length = buffer.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  return null;
}

function pngSize(buffer) {
  if (buffer.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function webpSize(buffer) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = buffer.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
  if (chunk === 'VP8 ') return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
  return null;
}

function imageSize(buffer) {
  return jpegSize(buffer) || pngSize(buffer) || webpSize(buffer);
}

async function search(query) {
  const response = await fetch(`https://yandex.com/images/search?text=${encodeURIComponent(query)}`, {
    headers: { 'user-agent': USER_AGENT, 'accept-language': 'en-US,en;q=0.9' },
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error(`Yandex HTTP ${response.status}`);
  const html = await response.text();
  if (/captcha|showcaptcha/i.test(html)) throw new Error('Yandex captcha');
  const results = [];
  const seen = new Set();
  const regex = /origUrl&quot;:&quot;(.*?)&quot;/g;
  let match;
  while ((match = regex.exec(html))) {
    const url = match[1].replace(/&amp;/g, '&');
    if (seen.has(url)) continue;
    seen.add(url);
    results.push(url);
  }
  return results;
}

async function download(url) {
  const response = await fetch(url, {
    headers: {
      'user-agent': USER_AGENT,
      accept: 'image/avif,image/webp,image/png,image/jpeg,image/*',
      referer: 'https://yandex.com/'
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(30000)
  });
  const type = response.headers.get('content-type') || '';
  if (!response.ok || !type.startsWith('image/')) return null;
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 10000) return null;
  const size = imageSize(buffer);
  if (!size || Math.min(size.width, size.height) < 300) return null;
  return { buffer, size, type };
}

const missing = devices
  .map((device) => ({ device, entry: report[device.id] }))
  .filter(({ device }) => {
    const dir = path.join(publicRoot, 'devices', device.id);
    if (!fs.existsSync(dir)) return true;
    const file = fs.readdirSync(dir).find((name) => /^hero\.(jpe?g|png|webp|avif)$/i.test(name));
    if (!file) return true;
    const buffer = fs.readFileSync(path.join(dir, file));
    const size = imageSize(buffer);
    return !size || Math.min(size.width, size.height) < 300;
  });

console.log(`devices with small/missing hero: ${missing.length}`);

let upgraded = 0;
let failed = 0;
for (const { device } of missing) {
  const queries = [
    `${device.manufacturer_name} ${device.model_name.replace(/\s*\(.*?\)/g, '')}`,
    `${device.manufacturer_name} ${device.model_name.replace(/\s*\(.*?\)/g, '')} phone`
  ];
  let accepted = null;
  for (const query of queries) {
    try {
      const urls = await search(query);
      const ranked = urls
        .map((url) => ({ url, value: score(url, device) }))
        .filter((item) => item.value > 0)
        .sort((a, b) => b.value - a.value)
        .slice(0, 8);
      for (const candidate of ranked) {
        const image = await download(candidate.url);
        if (image) {
          accepted = { ...candidate, image };
          break;
        }
      }
    } catch (error) {
      console.log(`ERR ${device.id}: ${error.message}`);
    }
    if (accepted) break;
    await wait(1200);
  }

  if (!accepted) {
    failed += 1;
    console.log(`MISS ${device.id}`);
    continue;
  }

  const dir = path.join(publicRoot, 'devices', device.id);
  fs.mkdirSync(dir, { recursive: true });
  for (const name of fs.readdirSync(dir)) {
    if (/^hero\.(jpe?g|png|webp|avif)$/i.test(name)) fs.unlinkSync(path.join(dir, name));
  }
  const extension = accepted.image.type.includes('png') ? 'png' : accepted.image.type.includes('webp') ? 'webp' : 'jpg';
  const fileName = `hero.${extension}`;
  fs.writeFileSync(path.join(dir, fileName), accepted.image.buffer);
  report[device.id] = {
    deviceId: device.id,
    model: device.model_name,
    file: `/devices/${device.id}/${fileName}`,
    imageUrl: accepted.url,
    pageUrl: '',
    source: 'Yandex image search (high-res)',
    license: 'Product photograph via web search — manufacturer/retailer imagery',
    attribution: filenameOf(accepted.url),
    matchTitle: filenameOf(accepted.url),
    bytes: accepted.image.buffer.length,
    width: accepted.image.size.width,
    height: accepted.image.size.height
  };
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  upgraded += 1;
  console.log(`OK   ${device.id} ${accepted.image.size.width}x${accepted.image.size.height} <- ${filenameOf(accepted.url)}`);
}

fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(`upgraded=${upgraded} failed=${failed}`);

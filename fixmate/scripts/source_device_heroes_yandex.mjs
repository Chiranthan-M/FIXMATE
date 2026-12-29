import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.join(root, 'frontend', 'public', 'devices');
const reportPath = path.join(publicRoot, 'hero-sources.json');
const API = 'http://127.0.0.1:8000/api/devices/';
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const args = process.argv.slice(2);
const limitArg = args.indexOf('--limit');
const limit = limitArg >= 0 ? Number(args[limitArg + 1]) : Infinity;
const onlyArg = args.indexOf('--only');
const onlyId = onlyArg >= 0 ? args[onlyArg + 1] : null;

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

const PARENTS = {
  poco: ['xiaomi'],
  redmi: ['xiaomi'],
  iqoo: ['vivo'],
  cmf: ['nothing'],
  redmagic: ['zte', 'nubia'],
  nubia: ['zte'],
  'black shark': ['xiaomi']
};

const BAD = ['logo', 'icon', 'clipart', 'avatar', 'banner', 'wallpaper', 'case', 'cover', 'tempered', 'dummy'];
const CATEGORY_WORD = {
  Smartphones: 'phone',
  'Tablets & E-Readers': 'tablet',
  'Laptops & Ultrabooks': 'laptop',
  'Audio, Earbuds & Headphones': 'headphones',
  'Wearables & Smartwatches': 'smartwatch',
  'Gaming Consoles & Handhelds': 'console',
  'Desktops & All-in-Ones': 'desktop',
  'Cameras & Imaging': 'camera',
  'Drones & Aerial Imaging': 'drone',
  'XR & Spatial Computing': 'headset'
};

function tokensFor(device) {
  const brand = normalize(device.manufacturer_name).split(' ')[0];
  const parents = PARENTS[brand] || [];
  return normalize(device.model_name)
    .split(' ')
    .filter((token) => token && token !== brand && !parents.includes(token));
}

function score(url, title, width, height, device) {
  const haystack = normalize(`${url} ${title}`);
  const tokens = tokensFor(device);
  if (!tokens.length || tokens.some((token) => !haystack.includes(token))) return -1;
  if (BAD.some((term) => haystack.includes(term))) return -1;

  let value = 20;
  const modelPhrase = normalize(device.model_name);
  if (haystack.includes(modelPhrase)) value += 25;
  const variants = ['plus', 'pro', 'max', 'mini', 'ultra', 'premium', 'lite', 'fe', 'air'];
  const modelWords = new Set(modelPhrase.split(' '));
  for (const variant of variants) {
    if (haystack.includes(variant) && !modelWords.has(variant)) value -= 20;
  }
  if (width >= 700) value += 12;
  if (width >= 400) value += 6;
  if (width && height) {
    const ratio = width / height;
    if (ratio > 2.8 || ratio < 0.3) value -= 25;
  }
  if (/gsmarena|phonearena|kimovil|smartprix|gizmochina|91mobiles|devicespecifications|gadgets360|pcquest|wikipedia|wikimedia/.test(haystack)) value += 12;
  return value;
}

async function search(device) {
  const query = `${device.manufacturer_name} ${device.model_name} ${CATEGORY_WORD[device.category_name] || 'product'}`;
  const url = `https://yandex.com/images/search?text=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    headers: { 'user-agent': USER_AGENT, 'accept-language': 'en-US,en;q=0.9' },
    signal: AbortSignal.timeout(35000)
  });
  if (!response.ok) throw new Error(`Yandex HTTP ${response.status}`);
  const html = await response.text();
  if (/captcha|showcaptcha/i.test(html)) throw new Error('Yandex captcha');

  const items = [];
  const regex = /origUrl&quot;:&quot;(.*?)&quot;/g;
  let match;
  const seen = new Set();
  while ((match = regex.exec(html))) {
    const imageUrl = match[1].replace(/&amp;/g, '&');
    if (!imageUrl || seen.has(imageUrl)) continue;
    seen.add(imageUrl);
    const window = html.slice(Math.max(0, match.index - 260), match.index);
    const width = Number(window.match(/origWidth&quot;:(\d+)/)?.[1] || 0);
    const height = Number(window.match(/origHeight&quot;:(\d+)/)?.[1] || 0);
    const file = (imageUrl.split('/').pop() || '').replace(/%20/g, ' ');
    items.push({ imageUrl, width, height, title: file, value: score(imageUrl, file, width, height, device) });
  }
  return items.filter((item) => item.value >= 25).sort((a, b) => b.value - a.value).slice(0, 6);
}

async function download(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': USER_AGENT, accept: 'image/avif,image/webp,image/png,image/jpeg,image/*', referer: 'https://yandex.com/' },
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
  return !fs.existsSync(dir) || !fs.readdirSync(dir).some((file) => /^hero\.(jpe?g|png|webp|avif)$/i.test(file));
});

let done = 0;
let saved = 0;
let failed = 0;
for (const device of missing) {
  if (done >= limit) break;
  done += 1;
  try {
    const results = await search(device);
    let accepted = null;
    for (const result of results) {
      const image = await download(result.imageUrl);
      if (!image) continue;
      accepted = { result, image };
      break;
    }
    if (accepted) {
      const extension = accepted.image.type.includes('png') ? 'png' : accepted.image.type.includes('webp') ? 'webp' : 'jpg';
      const fileName = `hero.${extension}`;
      fs.mkdirSync(path.join(publicRoot, device.id), { recursive: true });
      fs.writeFileSync(path.join(publicRoot, device.id, fileName), accepted.image.buffer);
      report[device.id] = {
        deviceId: device.id,
        model: device.model_name,
        file: `/devices/${device.id}/${fileName}`,
        imageUrl: accepted.result.imageUrl,
        pageUrl: '',
        source: 'Yandex image search',
        license: 'Product photograph via web search — manufacturer/retailer imagery',
        attribution: accepted.result.title,
        matchTitle: accepted.result.title,
        score: accepted.result.value,
        bytes: accepted.image.buffer.byteLength
      };
      fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
      saved += 1;
      console.log(`OK   ${device.id} <- ${accepted.result.imageUrl.split('/').pop()} (${accepted.result.value})`);
    } else {
      failed += 1;
      console.log(`MISS ${device.id} | ${device.model_name}`);
    }
  } catch (error) {
    failed += 1;
    console.log(`ERR  ${device.id}: ${error.message}`);
  }
  await wait(1400);
}

console.log(`\nchecked=${done} saved=${saved} failed=${failed} report=${Object.keys(report).length}`);

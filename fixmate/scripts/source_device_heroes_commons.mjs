import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.join(root, 'frontend', 'public', 'devices');
const reportPath = path.join(publicRoot, 'hero-sources.json');
const API = 'http://127.0.0.1:8000/api/devices/';
const USER_AGENT = 'FixMateImageImporter/1.0 (https://fixmate.local; photo-audit@fixmate.local)';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

function keyTokens(device) {
  return normalize(device.model_name)
    .split(' ')
    .filter((token) => token.length > 1 && !/^\d+$/.test(token));
}

function titleMatches(device, title) {
  const model = normalize(device.model_name);
  const candidate = normalize(title.replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, ''));
  if (!candidate) return false;
  if (candidate.includes(model)) return true;
  const tokens = keyTokens(device);
  return tokens.length > 0 && tokens.every((token) => candidate.includes(token));
}

async function wikipedia(device) {
  const query = `${device.manufacturer_name} ${device.model_name}`;
  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=4&prop=pageimages&piprop=original|thumbnail&pithumbsize=1400&format=json`;
  const response = await fetch(url, { headers: { 'user-agent': USER_AGENT } });
  if (!response.ok) throw new Error(`Wikipedia HTTP ${response.status}`);
  const json = await response.json();
  const pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
  for (const page of pages) {
    if (!page.title || /disambiguation/i.test(page.title)) continue;
    if (!titleMatches(device, page.title)) continue;
    if (/logo|icon/i.test(page.title)) continue;
    const image = page.original?.source || page.thumbnail?.source;
    if (!image || /\.svg($|\?)/i.test(image)) continue;
    return {
      image,
      pageUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
      title: page.title,
      source: 'Wikipedia page image',
      license: 'Wikimedia Commons',
      attribution: 'Wikipedia contributors'
    };
  }
  return null;
}

async function commons(device) {
  const query = `${device.manufacturer_name} ${device.model_name}`;
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query
  )}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1400&format=json`;
  const response = await fetch(url, { headers: { 'user-agent': USER_AGENT } });
  if (!response.ok) throw new Error(`Commons HTTP ${response.status}`);
  const json = await response.json();
  const pages = Object.values(json?.query?.pages || {});
  const candidates = [];

  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (!info) continue;
    if (!titleMatches(device, page.title)) continue;
    if (/logo|icon|diagram|drawing|schema/i.test(page.title)) continue;
    const image = info.thumburl || info.url;
    if (!image || /\.svg($|\?)/i.test(image)) continue;
    const meta = info.extmetadata || {};
    candidates.push({
      image,
      pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
      title: page.title,
      source: 'Wikimedia Commons',
      license: meta.LicenseShortName?.value || 'Wikimedia Commons',
      attribution: (meta.Artist?.value || '').replace(/<[^>]+>/g, '').trim() || 'Wikimedia Commons contributor',
      score: (info.width || 0) * (info.height || 0)
    });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0] || null;
}

async function download(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': USER_AGENT, accept: 'image/avif,image/webp,image/png,image/jpeg,image/*' },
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
const includePhones = process.argv.includes('--include-phones');
const missing = devices.filter((device) => {
  if (!includePhones && device.category_name === 'Smartphones') return false;
  const dir = path.join(publicRoot, device.id);
  return !fs.existsSync(dir) || !fs.readdirSync(dir).some((file) => /^hero\.(jpe?g|png|webp|avif)$/i.test(file));
});

let saved = 0;
for (const device of missing) {
  let result = null;
  try {
    result = await wikipedia(device);
    if (!result) {
      await wait(700);
      result = await commons(device);
    }
  } catch (error) {
    console.log(`ERR  ${device.id}: ${error.message}`);
  }

  if (result) {
    const image = await download(result.image);
    if (image) {
      const extension = image.type.includes('png') ? 'png' : image.type.includes('webp') ? 'webp' : 'jpg';
      const fileName = `hero.${extension}`;
      fs.mkdirSync(path.join(publicRoot, device.id), { recursive: true });
      fs.writeFileSync(path.join(publicRoot, device.id, fileName), image.buffer);
      report[device.id] = {
        deviceId: device.id,
        model: device.model_name,
        file: `/devices/${device.id}/${fileName}`,
        imageUrl: result.image,
        pageUrl: result.pageUrl,
        source: result.source,
        license: result.license,
        attribution: result.attribution,
        matchTitle: result.title,
        bytes: image.buffer.byteLength
      };
      fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
      saved += 1;
      console.log(`OK   ${device.id} <- ${result.title} (${result.license})`);
    } else {
      console.log(`FAIL ${device.id}: image download failed`);
    }
  } else {
    console.log(`MISS ${device.id} | ${device.model_name}`);
  }
  await wait(1500);
}

console.log(`\nnonPhoneMissing=${missing.length} saved=${saved} report=${Object.keys(report).length}`);

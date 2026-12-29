import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.join(root, 'frontend', 'public');
const reportPath = path.join(publicRoot, 'devices', 'hero-sources.json');
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const ids = [
  'framework-laptop-16',
  'apple-macbook-air-13-m3',
  'apple-airpods-pro-2-usbc',
  'apple-watch-ultra-2',
  'gopro-hero-12-black',
  'sony-playstation-5-slim',
  'valve-steam-deck-oled',
  'sony-wh-1000xm5',
  'dyson-v15-detect'
];
const devices = await fetch('http://127.0.0.1:8000/api/devices/').then((response) => response.json());
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function norm(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/([a-z])(\d)/g, '$1 $2')
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}
const BRANDS = { apple: 'apple', sony: 'sony', valve: 'valve', gopro: 'gopro', dyson: 'dyson', framework: 'framework' };

function jpegSize(b) {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  let o = 2;
  while (o + 9 < b.length) {
    if (b[o] !== 0xff) return null;
    const m = b[o + 1];
    const len = b.readUInt16BE(o + 2);
    if (m >= 0xc0 && m <= 0xc3) return { height: b.readUInt16BE(o + 5), width: b.readUInt16BE(o + 7) };
    o += 2 + len;
  }
  return null;
}
function pngSize(b) {
  if (b.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
function imageSize(b) {
  return jpegSize(b) || pngSize(b);
}

for (const id of ids) {
  const device = devices.find((d) => d.id === id);
  if (!device) continue;
  const brand = BRANDS[device.manufacturer_name.split(' ')[0].toLowerCase()] || device.manufacturer_name.split(' ')[0].toLowerCase();
  const model = norm(device.model_name.replace(/\s*\(.*?\)/g, ''))
    .split(' ')
    .filter((t) => t && t !== brand);
  const query = `${device.manufacturer_name} ${device.model_name.replace(/\s*\(.*?\)/g, '')}`;
  try {
    const response = await fetch(`https://yandex.com/images/search?text=${encodeURIComponent(query)}`, {
      headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' },
      signal: AbortSignal.timeout(35000)
    });
    const html = await response.text();
    const regex = /origUrl&quot;:&quot;(.*?)&quot;/g;
    const seen = new Set();
    let match;
    let saved = false;
    while ((match = regex.exec(html)) && !saved) {
      const url = match[1].replace(/&amp;/g, '&');
      if (seen.has(url)) continue;
      seen.add(url);
      const file = decodeURIComponent(url.split('?')[0].split('/').pop() || '');
      const titleTokens = norm(file.replace(/\b\d{2,4}x\d{2,4}\b/g, ' '))
        .split(' ')
        .filter(Boolean);
      if (!model.every((t) => titleTokens.includes(t))) continue;
      if (!titleTokens.includes(brand) && model.length < 2) continue;
      const extraVariants = ['pro', 'plus', 'max', 'mini', 'ultra', 'lite', 'fe'].filter(
        (v) => titleTokens.includes(v) && !model.includes(v)
      );
      if (extraVariants.length) continue;
      try {
        const imageResponse = await fetch(url, {
          headers: { 'user-agent': UA, accept: 'image/*', referer: 'https://yandex.com/' },
          redirect: 'follow',
          signal: AbortSignal.timeout(30000)
        });
        const type = imageResponse.headers.get('content-type') || '';
        if (!imageResponse.ok || !/jpeg|png/.test(type)) continue;
        const buffer = Buffer.from(await imageResponse.arrayBuffer());
        const size = imageSize(buffer);
        if (!size || size.width < 600 || size.height < 600) continue;
        const dir = path.join(publicRoot, 'devices', id);
        fs.mkdirSync(dir, { recursive: true });
        for (const name of fs.readdirSync(dir)) {
          if (/^hero\.(jpe?g|png|webp|avif)$/i.test(name)) fs.unlinkSync(path.join(dir, name));
        }
        const extension = type.includes('png') ? 'png' : 'jpg';
        const dest = path.join(dir, `hero.${extension}`);
        if (extension === 'png') fs.writeFileSync(dest, buffer);
        else fs.writeFileSync(dest, buffer);
        report[id] = {
          deviceId: id,
          model: device.model_name,
          file: `/devices/${id}/hero.${extension}`,
          imageUrl: url,
          pageUrl: '',
          source: 'Yandex image search (high-res)',
          license: 'Product photograph via web search — manufacturer/retailer imagery',
          attribution: file,
          matchTitle: file,
          bytes: buffer.length,
          width: size.width,
          height: size.height
        };
        fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
        console.log(`OK   ${id} ${size.width}x${size.height} <- ${file}`);
        saved = true;
      } catch {
        // try next candidate
      }
    }
    if (!saved) console.log(`MISS ${id}`);
  } catch (error) {
    console.log(`ERR ${id}: ${error.message}`);
  }
  await wait(1300);
}
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);

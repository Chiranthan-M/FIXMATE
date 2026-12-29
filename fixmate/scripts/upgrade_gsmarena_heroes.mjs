// Upgrade 160x212 GSMArena thumbnails to the 500-700px `vv/pics` product images.
// GSMArena's `vv/bigpic` endpoint now serves small thumbnails, while the same
// product has a full-size photo under `vv/pics/<brand>/<slug>-1.jpg`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = path.join(root, 'frontend', 'public');
const reportPath = path.join(publicRoot, 'devices', 'hero-sources.json');
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));

const BRAND_FOLDER = {
  'sony ericsson': ['sony-ericsson', 'sony'],
  'black shark': ['black-shark', 'xiaomi'],
  poco: ['xiaomi'],
  redmi: ['xiaomi'],
  iqoo: ['vivo'],
  cmf: ['nothing'],
  redmagic: ['zte', 'nubia'],
  nubia: ['zte', 'nubia']
};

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
  if (chunk === 'VP8X') {
    return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
  }
  if (chunk === 'VP8 ') {
    return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
  }
  return null;
}

function imageSize(buffer) {
  return jpegSize(buffer) || pngSize(buffer) || webpSize(buffer);
}

async function download(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36' },
    signal: AbortSignal.timeout(25000)
  });
  if (!response.ok) return null;
  const type = response.headers.get('content-type') || '';
  if (!type.startsWith('image/')) return null;
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 5000) return null;
  const size = imageSize(buffer);
  if (!size || size.width < 300 || size.height < 300) return null;
  return { buffer, size, type };
}

const target = Object.entries(report).filter(([, entry]) => {
  if (!entry.imageUrl || !entry.imageUrl.includes('/vv/bigpic/')) return false;
  const file = path.join(publicRoot, entry.file.replace(/^\//, ''));
  const buffer = fs.existsSync(file) ? fs.readFileSync(file) : null;
  const size = buffer ? imageSize(buffer) : null;
  return size && Math.min(size.width, size.height) < 300;
});

console.log(`thumbnails to upgrade: ${target.length}`);

let upgraded = 0;
let failed = 0;
for (const [id, entry] of target) {
  const device = { id, ...entry };
  const base = entry.imageUrl.split('/').pop().replace(/\.(jpe?g|png|webp)$/i, '').replace(/-+$/, '');
  const brand = base.startsWith('sony-ericsson') ? 'sony ericsson' : base.split('-')[0];
  const folders = BRAND_FOLDER[brand] || [brand.replace(/[^a-z0-9]+/g, '-')];
  const candidates = [];
  for (const folder of folders) {
    for (let n = 1; n <= 4; n += 1) candidates.push(`https://fdn2.gsmarena.com/vv/pics/${folder}/${base}-${n}.jpg`);
    candidates.push(`https://fdn2.gsmarena.com/vv/pics/${folder}/${base}.jpg`);
  }

  let found = null;
  for (const url of candidates) {
    try {
      found = await download(url);
    } catch {
      found = null;
    }
    if (found) {
      found.url = url;
      break;
    }
  }

  if (!found) {
    failed += 1;
    console.log(`MISS ${id}`);
    continue;
  }

  const filePath = path.join(publicRoot, entry.file.replace(/^\//, ''));
  fs.writeFileSync(filePath, found.buffer);
  entry.imageUrl = found.url;
  entry.source = 'GSMArena product image (high-res)';
  entry.bytes = found.buffer.length;
  entry.width = found.size.width;
  entry.height = found.size.height;
  upgraded += 1;
  console.log(`OK   ${id} ${found.size.width}x${found.size.height}`);
}

fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(`upgraded=${upgraded} failed=${failed}`);

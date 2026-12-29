import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frontendRoot = path.join(root, 'frontend');
const publicRoot = path.join(frontendRoot, 'public', 'devices');
const matchesPath = path.join(root, 'scripts', '.cache', 'gsmarena-matches.json');
const reportPath = path.join(publicRoot, 'hero-sources.json');
const API = 'http://127.0.0.1:8000/api/devices/';
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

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

function stripKnownBrands(value, brands) {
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

function titleMatches(modelText, titleText, brands) {
  const stripped = stripKnownBrands(titleText, brands);
  if (!stripped || !modelText) return false;
  if (stripped === modelText) return true;
  if (stripped.startsWith(`${modelText} `) || modelText.startsWith(`${stripped} `)) {
    const modelTokens = modelText.split(' ');
    const titleTokens = stripped.split(' ');
    const modelNumbers = modelTokens.filter((token) => /^\d+$/.test(token));
    if (modelNumbers.some((token) => !titleTokens.includes(token))) return false;
    const variants = ['air', 'pro', 'max', 'plus', 'mini', 'ultra', 'fe', 'lite', 'se', 'edge', 'fold', 'flip'];
    if (variants.some((token) => titleTokens.includes(token) && !modelTokens.includes(token))) return false;
    return Math.abs(titleTokens.length - modelTokens.length) <= 3;
  }
  const titleTokens = stripped.split(' ');
  const modelTokens = modelText.split(' ');
  return modelTokens.every((token) => titleTokens.includes(token)) && Math.abs(titleTokens.length - modelTokens.length) <= 2;
}

function readReport() {
  if (!fs.existsSync(reportPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  } catch {
    return {};
  }
}

function writeReport(report) {
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      'user-agent': USER_AGENT,
      accept: 'text/html,application/xhtml+xml,image/avif,image/webp,image/*;q=0.8',
      'accept-language': 'en-US,en;q=0.9'
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response;
}

function extensionFor(contentType, imageUrl) {
  if (contentType.includes('png')) return 'png';
  if (contentType.includes('webp')) return 'webp';
  if (contentType.includes('avif')) return 'avif';
  const urlExt = (imageUrl.split('?')[0].match(/\.(jpe?g|png|webp|avif)$/i) || [])[1]?.toLowerCase();
  if (urlExt) return urlExt === 'jpeg' ? 'jpg' : urlExt;
  return 'jpg';
}

async function downloadImage(imageUrl, deviceId) {
  const response = await fetchText(imageUrl);
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.startsWith('image/')) throw new Error(`Not an image: ${contentType}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength < 4096) throw new Error(`Image too small: ${buffer.byteLength} bytes`);
  const extension = extensionFor(contentType, imageUrl);
  fs.mkdirSync(path.join(publicRoot, deviceId), { recursive: true });
  const fileName = `hero.${extension}`;
  fs.writeFileSync(path.join(publicRoot, deviceId, fileName), buffer);
  return { fileName, bytes: buffer.byteLength, contentType };
}

function parseGsmarenaPage(html) {
  const title = html
    .match(/<h1[^>]*specs-phone-name-title[^>]*>([\s\S]*?)<\/h1>/i)?.[1]
    ?.replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .trim();
  const image =
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
    html.match(/https:\/\/fdn2?\.gsmarena\.com\/vv\/bigpic\/[^"'\s>]+\.(?:jpe?g|png|webp)/i)?.[0];
  const announced = html.match(/Announced[\s\S]{0,160}?((?:19|20)\d{2})/i)?.[1];
  return {
    title: title || '',
    image: image ? image.replace(/&amp;/g, '&') : '',
    announcedYear: announced ? Number(announced) : null
  };
}

const devices = await fetch(API).then((response) => response.json());
const matches = JSON.parse(fs.readFileSync(matchesPath, 'utf8'));
const report = readReport();
let downloaded = 0;
let attempted = 0;
let failed = 0;

for (const match of matches) {
  if (attempted >= limit) break;
  if (onlyId && match.id !== onlyId) continue;
  const device = devices.find((entry) => entry.id === match.id);
  if (!device) continue;
  if (device.hero_image_kind === 'VERIFIED') continue;
  if (report[device.id] && fs.existsSync(path.join(publicRoot, device.id, report[device.id].file.split('/').pop()))) continue;
  if (match.category !== 'Smartphones' && match.category !== 'Tablets & E-Readers' && match.category !== 'Wearables & Smartwatches') continue;
  if (!match.candidates?.length) continue;

  const brandWords = [match.manufacturer, ...String(match.manufacturer).split(/\s+/)];
  let accepted = null;

  for (const candidate of match.candidates.slice(0, 3)) {
    attempted += 1;
    try {
      const pageUrl = `https://www.gsmarena.com/${candidate.slug}.php`;
      const response = await fetchText(pageUrl);
      const html = await response.text();
      const parsed = parseGsmarenaPage(html);
      const titleOkay = titleMatches(match.modelText, parsed.title, brandWords);
      const yearOkay =
        !parsed.announcedYear || !match.year || Math.abs(parsed.announcedYear - match.year) <= 2;
      if (!parsed.image || !titleOkay || !yearOkay) {
        console.log(`SKIP ${device.id}: ${candidate.slug} title="${parsed.title}" year=${parsed.announcedYear}`);
        await delay(180);
        continue;
      }

      await delay(180);
      const saved = await downloadImage(parsed.image, device.id);
      accepted = {
        deviceId: device.id,
        model: device.model_name,
        file: `/devices/${device.id}/${saved.fileName}`,
        imageUrl: parsed.image,
        pageUrl,
        source: 'GSMArena product image',
        license: 'Manufacturer press image via GSMArena',
        attribution: `${device.manufacturer_name} product image`,
        matchTitle: parsed.title,
        announcedYear: parsed.announcedYear,
        bytes: saved.bytes
      };
      console.log(`OK   ${device.id} -> ${candidate.slug} (${saved.bytes} bytes)`);
      break;
    } catch (error) {
      console.log(`FAIL ${device.id}: ${candidate.slug} ${error.message}`);
      await delay(300);
    }
  }

  if (accepted) {
    report[device.id] = accepted;
    writeReport(report);
    downloaded += 1;
  } else {
    failed += 1;
  }
  await delay(120);
}

console.log(`\nattempted=${attempted} downloaded=${downloaded} failed=${failed}`);

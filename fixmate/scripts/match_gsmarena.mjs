import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sitemapPath = path.join(root, 'scripts', '.cache', 'gsmarena-phones.xml');
const outPath = path.join(root, 'scripts', '.cache', 'gsmarena-matches.json');
const API = 'http://127.0.0.1:8000/api/devices/';

const BRAND_ALIASES = {
  apple: ['apple'],
  samsung: ['samsung'],
  motorola: ['motorola'],
  oppo: ['oppo'],
  honor: ['honor'],
  oneplus: ['oneplus'],
  poco: ['poco'],
  nothing: ['nothing'],
  google: ['google'],
  huawei: ['huawei'],
  realme: ['realme'],
  vivo: ['vivo'],
  sony: ['sony', 'ericsson'],
  iqoo: ['iqoo', 'vivo'],
  cmf: ['cmf', 'nothing'],
  energizer: ['energizer'],
  infinix: ['infinix'],
  'asus rog': ['asus', 'rog'],
  redmi: ['redmi', 'xiaomi'],
  hmd: ['hmd'],
  xiaomi: ['xiaomi'],
  lava: ['lava'],
  zopo: ['zopo'],
  yu: ['yu'],
  xolo: ['xolo'],
  zen: ['zen'],
  cellecor: ['cellecor'],
  micromax: ['micromax'],
  alcatel: ['alcatel'],
  doogee: ['doogee'],
  oukitel: ['oukitel'],
  blackview: ['blackview'],
  cubot: ['cubot'],
  umidigi: ['umidigi'],
  tecno: ['tecno'],
  itel: ['itel'],
  tcl: ['tcl'],
  sharp: ['sharp'],
  meizu: ['meizu'],
  zte: ['zte'],
  nokia: ['nokia'],
  lg: ['lg'],
  htc: ['htc'],
  asus: ['asus'],
  microsoft: ['microsoft'],
  acer: ['acer'],
  lenovo: ['lenovo'],
  dji: ['dji'],
  framework: ['framework'],
  'hp inc.': ['hp']
};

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

function stripBrand(value, manufacturer) {
  let result = normalize(value);
  const aliases = BRAND_ALIASES[String(manufacturer || '').toLowerCase()] || [normalize(manufacturer).split(' ')[0]];
  const tokens = result.split(' ');
  let changed = true;
  while (changed) {
    changed = false;
    for (const alias of aliases) {
      const aliasTokens = alias.split(' ').filter(Boolean);
      if (aliasTokens.length && aliasTokens.every((token, index) => tokens[index] === token)) {
        tokens.splice(0, aliasTokens.length);
        changed = true;
      }
    }
  }
  return tokens.join(' ').trim();
}

function yearFromSlug(slug) {
  const match = slug.match(/\((\d{4})\)/) || slug.match(/-((?:19|20)\d{2})(?:-|$)/);
  return match ? Number(match[1]) : null;
}

function scoreMatch(modelText, slugText, deviceYear, slug) {
  if (!modelText || !slugText) return 0;
  const modelTokens = modelText.split(' ').filter(Boolean);
  const slugTokens = slugText.split(' ').filter(Boolean);
  const modelSet = new Set(modelTokens);
  const slugSet = new Set(slugTokens);
  let score = 0;

  if (modelText === slugText) score = 110;
  else if (slugText.startsWith(`${modelText} `)) {
    const extra = slugTokens.length - modelTokens.length;
    score = 96 - extra * 4;
  } else {
    const shared = modelTokens.filter((token) => slugSet.has(token)).length;
    const coverage = shared / Math.max(modelTokens.length, 1);
    const reverseCoverage = shared / Math.max(slugTokens.length, 1);
    if (coverage === 1 && reverseCoverage >= 0.5) score = 90 - (slugTokens.length - modelTokens.length) * 2;
    else score = 70 * coverage * Math.max(reverseCoverage, 0.4);
  }

  // Every number in the catalogue model must appear in the candidate slug;
  // otherwise "iPhone 18 Pro" could match the original "iPhone".
  const modelNumbers = modelTokens.filter((token) => /^\d+$/.test(token));
  if (modelNumbers.some((token) => !slugSet.has(token))) return 0;

  // Never substitute a different edition (Air, Ultra, Max, FE, ...) for the
  // base model when the catalogue name does not mention that edition.
  const variantTokens = ['air', 'pro', 'max', 'plus', 'mini', 'ultra', 'fe', 'lite', 'se', 'edge', 'fold', 'flip', 'neo', 'prime'];
  if (variantTokens.some((token) => slugSet.has(token) && !modelSet.has(token))) return 0;

  const slugYear = yearFromSlug(slug);
  if (slugYear && deviceYear && Math.abs(slugYear - deviceYear) > 1) return 0;

  // Prefer plain model pages over color/variant suffixes when scores are close.
  if (slugText !== modelText) score -= Math.max(0, slugTokens.length - modelTokens.length) * 0.6;

  return score;
}

const devices = await fetch(API).then((response) => response.json());
const xml = fs.readFileSync(sitemapPath, 'utf8');
const pageRegex = /<loc>https:\/\/www\.gsmarena\.com\/([a-z0-9_+().-]+)-(\d+)\.php<\/loc>/gi;
const pages = [];
let match;
while ((match = pageRegex.exec(xml))) {
  const slug = `${match[1]}-${match[2]}`;
    if (/(pictures|reviews?|opinions?|news|videos?|price|specs|3d-spin|compare|related)$/i.test(match[1])) continue;
  pages.push({ slug, name: match[1].replace(/_/g, ' ') });
}

const index = pages.map((page) => {
  const slugBrand = page.name.split(' ')[0];
  return {
    ...page,
    normalized: normalize(page.name),
    slugBrand,
    year: yearFromSlug(page.slug)
  };
});

const results = [];
const usedPages = new Map();

for (const device of devices) {
  const modelText = stripBrand(device.model_name, device.manufacturer_name);
  const brandNorm = normalize(device.manufacturer_name).split(' ')[0];
  const scored = [];

  const allowedBrandPrefixes = new Set([brandNorm, ...(BRAND_ALIASES[brandNorm] || [])]);

  for (const page of index) {
    const pageTokens = normalize(page.name).split(' ');
    const firstToken = pageTokens[0];
    const brandOkay = allowedBrandPrefixes.has(firstToken)
      || (modelText.includes('nexus') && pageTokens.includes('nexus'))
      || (modelText.includes('redmi') && pageTokens.includes('redmi'))
      || (modelText.includes('poco') && pageTokens.includes('poco'))
      || (modelText.includes('iqoo') && pageTokens.includes('iqoo'))
      || (modelText.includes('cmf') && pageTokens.includes('cmf'));
    const brandTokenOkay = pageTokens.includes(brandNorm)
      || (modelText.includes('nexus') && pageTokens.includes('nexus'));
    if (!brandOkay || !brandTokenOkay) continue;
    let stripped = stripBrand(page.name, device.manufacturer_name);
    if (modelText.includes('nexus')) {
      const nexusIndex = normalize(page.name).indexOf('nexus');
      if (nexusIndex > 0) stripped = normalize(page.name).slice(nexusIndex);
    }
    if (!stripped) continue;
    const score = scoreMatch(modelText, stripped, device.release_year, page.slug);
    if (score < 55) continue;
    scored.push({ ...page, stripped, score });
  }

  scored.sort((a, b) => b.score - a.score || a.slug.length - b.slug.length);
  const unique = [];
  for (const entry of scored) {
    if (unique.some((item) => item.slug === entry.slug)) continue;
    unique.push(entry);
    if (unique.length === 5) break;
  }

  results.push({
    id: device.id,
    model: device.model_name,
    manufacturer: device.manufacturer_name,
    category: device.category_name,
    year: device.release_year,
    kind: device.hero_image_kind,
    modelText,
    candidates: unique.map(({ slug, name, score, year }) => ({ slug, name, score: Math.round(score), year }))
  });
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
const good = results.filter((entry) => entry.candidates[0]?.score >= 90);
const weak = results.filter((entry) => entry.candidates.length === 0);
console.log(`devices=${results.length} strong=${good.length} none=${weak.length}`);
console.log('--- no candidate ---');
for (const entry of weak) console.log(`${entry.id} | ${entry.model} | ${entry.manufacturer}`);
console.log('--- sample matches ---');
for (const entry of results.filter((e) => e.candidates.length).slice(0, 25)) {
  console.log(`${entry.model} -> ${entry.candidates[0].slug} (${entry.candidates[0].score})`);
}

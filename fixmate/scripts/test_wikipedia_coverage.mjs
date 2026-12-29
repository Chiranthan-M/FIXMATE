import fs from 'node:fs';

const API = 'http://127.0.0.1:8000/api/devices/';
const report = JSON.parse(fs.readFileSync('frontend/public/devices/hero-sources.json', 'utf8'));
const devices = (await fetch(API).then((r) => r.json())).filter(
  (d) => d.hero_image_kind === 'CONCEPT' && !report[d.id]
);

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/&/g, ' and ')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function lookup(device) {
  const query = `${device.manufacturer_name} ${device.model_name} smartphone`;
  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=3&prop=pageimages&piprop=original&format=json&origin=*`;
  const response = await fetch(url, { headers: { 'user-agent': 'FixMatePhotoAudit/1.0' } });
  const json = await response.json();
  const pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
  for (const page of pages) {
    const title = page.title || '';
    if (!title || /\(disambiguation\)/i.test(title)) continue;
    const titleText = normalize(title);
    const modelText = normalize(device.model_name);
    const brandText = normalize(device.manufacturer_name).split(' ')[0];
    const modelTokens = modelText.split(' ').filter(Boolean);
    const titleTokens = titleText.split(' ');
    const matches = modelTokens.every((token) => titleTokens.includes(token));
    const brandMatches = titleTokens.includes(brandText) || /iphone|galaxy|pixel|nexus/.test(modelText);
    if (!matches || !brandMatches) continue;
    if (page.original?.source) {
      return { title, image: page.original.source, width: page.original.width, height: page.original.height };
    }
  }
  return null;
}

let hits = 0;
for (const device of devices.slice(0, 30)) {
  try {
    const result = await lookup(device);
    if (result) {
      hits += 1;
      console.log(`HIT  ${device.id} | ${device.model_name} -> ${result.title} | ${result.width}x${result.height}`);
    } else {
      console.log(`MISS ${device.id} | ${device.model_name}`);
    }
  } catch (error) {
    console.log(`ERR  ${device.id} ${error.message}`);
  }
  await new Promise((resolve) => setTimeout(resolve, 180));
}
console.log(`hits=${hits}/30`);

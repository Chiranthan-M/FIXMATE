import http from 'http';
import fs from 'fs';
import path from 'path';
import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';

const PORT = 5588;
const HOST = '127.0.0.1';
const DIST_DIR = path.resolve('frontend/dist');
const OUTPUT_DIR = path.resolve('docs/qa-stills');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json'
};

const server = http.createServer((req, res) => {
  let urlPath = req.url.split('?')[0];
  if (urlPath === '/' || urlPath === '') urlPath = '/index.html';

  let filePath = path.join(DIST_DIR, urlPath);
  if (!fs.existsSync(filePath)) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
    } else {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
      });
      res.end(content);
    }
  });
});

const KEY_MOMENTS = [
  { name: '01-assembled-hero', query: 'progress=0.0&preset=hero', title: 'Assembled Hero 3/4 View (0% Disassembly)' },
  { name: '02-first-rear-cover-removal', query: 'progress=0.15&preset=hero', title: 'First Rear-Cover Removal (Frosted Glass Debond)' },
  { name: '03-battery-safety-disconnect', query: 'progress=0.28&preset=hero', title: 'Safety Protocol: Battery Connector Cowling Release' },
  { name: '04-camera-module-stage', query: 'progress=0.45&preset=hero', title: 'Triple Camera Array & LiDAR Monoblock Removal' },
  { name: '05-motherboard-removal-stage', query: 'progress=0.65&preset=hero', title: 'A18 Pro Double-Stacked Logic Board Removal' },
  { name: '06-full-explode', query: 'progress=1.0&preset=hero', title: 'Full Exploded Studio View (100% Teardown)' },
  { name: '07-mid-reassembly-stage', query: 'progress=0.35&preset=hero', title: 'Mid-Reassembly Stage (Reverse Kinematics)' },
  { name: '08-final-assembly', query: 'progress=0.0&preset=hero', title: 'Final Assembly Complete (Deterministic Return Home)' },
  { name: '09-focus-display-cutaway', query: 'subsystem=display&cutaway=true&preset=front', title: 'Display Subsystem Focus & Shell Cutaway' },
  { name: '10-focus-battery-cutaway', query: 'subsystem=battery&cutaway=true&preset=hero', title: 'Battery Subsystem Focus & Shell Cutaway' },
  { name: '11-focus-camera-cutaway', query: 'subsystem=camera&cutaway=true&preset=hero', title: 'Camera Subsystem Focus & Shell Cutaway' },
  { name: '12-focus-motherboard-cutaway', query: 'subsystem=motherboard&cutaway=true&preset=hero', title: 'Motherboard Subsystem Focus & Soldered Dies' },
  { name: '13-focus-charging-cutaway', query: 'subsystem=charging&cutaway=true&preset=hero', title: 'USB-C Charging Port & Acoustic Flex Focus' },
  { name: '14-focus-speaker-cutaway', query: 'subsystem=speaker&cutaway=true&preset=hero', title: 'Bottom & Top Receiver Speaker Acoustics' },
  { name: '15-focus-sensors-cutaway', query: 'subsystem=sensors&cutaway=true&preset=hero', title: 'TrueDepth & Taptic Engine Sensor Focus' },
  { name: '16-focus-frame-cutaway', query: 'subsystem=frame&cutaway=true&preset=hero', title: 'Titanium Grade 5 Chassis Frame Anchor' },
  { name: '17-preset-front-view', query: 'preset=front&progress=0.2', title: 'Camera Preset: Orthographic Front Elevation' },
  { name: '18-preset-side-view', query: 'preset=side&progress=0.4', title: 'Camera Preset: Orthographic Side Lateral' },
  { name: '19-preset-top-view', query: 'preset=top&progress=0.3', title: 'Camera Preset: Orthographic Top Plan' },
  { name: '20-stress-test-critical-failure', query: 'load=420&progress=0.0&preset=hero', title: 'Stress Demo: 420N Bending Load & Glass Fracture Diagnostic' },
  { name: '21-diagnostic-workspace', query: 'view=diagnostics', title: 'Component-Level Hardware Diagnostic Workspace (Evidence-Based)' },
  { name: '22-technician-workbench', query: 'workbench=true', title: 'Technician Workbench: Case Management & QA Sign-Off' },
  { name: '23-admin-control-center', query: 'admin=true', title: 'Admin Control Center: Diagnostic Tests & Asset Ingestion' },
  { name: '24-device-catalog-browser', query: 'view=device-catalog', title: 'Universal Device Catalog & Discovery System' },
  { name: '25-repair-hub-viewer', query: 'view=repair-hub', title: 'Interactive Repair Hub & 3D Step-by-Step Viewer' }
];

async function run() {
  await new Promise(resolve => server.listen(PORT, HOST, resolve));
  console.log(`Snapshot server running at http://${HOST}:${PORT}`);

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    userDataDir: 'D:\\Downloads\\fixmate\\docs\\puppeteer_profile',
    args: ['--no-sandbox', '--disable-gpu', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

  const generatedStills = [];

  for (const moment of KEY_MOMENTS) {
    const url = `http://${HOST}:${PORT}/?${moment.query}`;
    console.log(`Capturing: ${moment.name}...`);

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    // Wait for Three.js render loop to draw frame
    await new Promise(r => setTimeout(r, 1000));

    const outPath = path.join(OUTPUT_DIR, `${moment.name}.png`);
    await page.screenshot({ path: outPath });
    generatedStills.push({ ...moment, file: `${moment.name}.png` });
  }

  // Generate 1200x630 Open Graph preview image
  console.log('Capturing 1200x630 Open Graph preview card...');
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.goto(`http://${HOST}:${PORT}/?progress=0.38&preset=hero`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await new Promise(r => setTimeout(r, 1000));

  const ogDistPath = path.join(DIST_DIR, 'og-preview.png');
  const ogDocsPath = path.join(path.resolve('docs'), 'og-preview.png');
  await page.screenshot({ path: ogDistPath });
  fs.copyFileSync(ogDistPath, ogDocsPath);

  await browser.close();
  server.close();

  // Generate Visual QA Contact Sheet HTML
  const contactSheetHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>FixMate Visual QA Contact Sheet</title>
  <style>
    body { background: #0c0e14; color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, sans-serif; margin: 0; padding: 32px; }
    h1 { font-size: 24px; font-weight: 800; margin-bottom: 6px; }
    p { color: #94a3b8; font-size: 13px; margin-bottom: 24px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(440px, 1fr)); gap: 24px; }
    .card { background: #131720; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    img { width: 100%; height: auto; display: block; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .info { padding: 14px 18px; }
    .title { font-weight: bold; font-size: 14px; margin-bottom: 4px; color: #38bdf8; }
    .query { font-family: monospace; font-size: 11px; color: #64748b; }
  </style>
</head>
<body>
  <h1>FixMate Teardown Lab — Key-Moment Contact Sheet & Visual QA</h1>
  <p>Deterministic capture at 1920×1080 across all mandated disassembly stages, subsystem focus cutaways, and camera views.</p>
  <div class="grid">
    ${generatedStills.map(s => `
      <div class="card">
        <img src="${s.file}" alt="${s.title}" loading="lazy" />
        <div class="info">
          <div class="title">${s.title}</div>
          <div class="query">/?${s.query}</div>
        </div>
      </div>
    `).join('')}
  </div>
</body>
</html>`;

  fs.writeFileSync(path.join(OUTPUT_DIR, 'contact-sheet.html'), contactSheetHtml);
  console.log(`\nAll 20 key-moment stills and contact sheet successfully generated in: ${OUTPUT_DIR}`);
}

run().catch(err => {
  console.error('Error during key-moment capture:', err);
  server.close();
  process.exit(1);
});

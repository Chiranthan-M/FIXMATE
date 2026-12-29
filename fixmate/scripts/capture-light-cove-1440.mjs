/**
 * Captures the Light Cove as a true 1440x900 desktop frame.
 *
 * No CSS zoom, no emulated viewport scaling and no post-capture resize: the
 * page is laid out and rasterised at a 1440 CSS-pixel viewport with DPR 1, so
 * the PNG is exactly 1440x900 and one pixel equals one CSS pixel. Reduced
 * motion is emulated so the cove settles on its deterministic still frame,
 * which makes the lane spacing and floor fan directly comparable between runs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const theme = process.env.LIGHT_COVE_THEME === 'dark' ? 'dark' : 'light';
const onlyCove = process.env.LIGHT_COVE_ONLY === '1';
const baseName = onlyCove ? 'light-cove-clean-1440x900' : 'light-cove-1440x900';
const output = path.join(
  root,
  'docs',
  'qa-stills',
  theme === 'dark' ? `${baseName}-dark.png` : `${baseName}.png`
);
const url = process.env.LIGHT_COVE_URL ?? 'http://127.0.0.1:5173/';

const profile = fs.mkdtempSync(path.join(root, 'chrome-temp', 'light-cove-'));
const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
  userDataDir: profile,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--hide-scrollbars'
  ]
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([
    { name: 'prefers-reduced-motion', value: 'reduce' },
    { name: 'prefers-color-scheme', value: theme }
  ]);
  await page.evaluateOnNewDocument((nextTheme) => {
    try {
      localStorage.setItem('fixmate.theme', nextTheme);
    } catch {
      // The document still defaults to light if storage is blocked.
    }
  }, theme);

  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));

  // The catalogue API is additive and may be offline during visual work; wait
  // for the document and canvas rather than for network quiet.
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });

  // Wait for the cove canvas to exist, be sized by the layout and have a
  // WebGL context that actually clears to the rendered scene. Poll with a
  // timer rather than rAF: a reduced-motion page has no animation loop.
  let canvasReady = false;
  let attempts = 0;
  for (; attempts < 120 && !canvasReady; attempts += 1) {
    canvasReady = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (!canvas || canvas.width < window.innerWidth * 0.9) return false;
      const gl = canvas.getContext('webgl');
      return Boolean(gl) && !gl.isContextLost();
    });
    if (!canvasReady) await new Promise((resolve) => setTimeout(resolve, 250));
  }
  if (!canvasReady) throw new Error('Light Cove canvas did not become ready');
  console.log(`canvas ready after ${attempts} poll(s)`);

  const diagnostics = await page.evaluate(async () => {
    await document.fonts.ready;
    const canvas = document.querySelector('canvas');
    const gl = canvas.getContext('webgl');
    return {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      theme: document.documentElement.getAttribute('data-theme'),
      devicePixelRatio: window.devicePixelRatio,
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      canvasCssWidth: canvas.clientWidth,
      canvasCssHeight: canvas.clientHeight,
      glRenderer: gl.getParameter(gl.RENDERER),
      glVersion: gl.getParameter(gl.VERSION),
      cssZoom: getComputedStyle(document.documentElement).zoom
    };
  });

  // Optional clean plate: hide every sibling at every level so only the fixed
  // cove layer remains, for judging lane density and the floor fan directly.
  if (onlyCove) {
    await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      let node = canvas;
      while (node.parentElement) {
        for (const sibling of node.parentElement.children) {
          if (sibling !== node) sibling.style.visibility = 'hidden';
        }
        node = node.parentElement;
      }
    });
  }

  // Let the palette settle and the reduced-motion still frame draw.
  await new Promise((resolve) => setTimeout(resolve, 800));

  fs.mkdirSync(path.dirname(output), { recursive: true });
  await page.screenshot({ path: output, clip: { x: 0, y: 0, width: 1440, height: 900 } });

  const png = fs.readFileSync(output);
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);

  console.log(
    JSON.stringify({ output, width, height, theme, bytes: png.length, diagnostics, errors }, null, 2)
  );
  if (width !== 1440 || height !== 900) {
    throw new Error(`Expected a 1440x900 PNG, got ${width}x${height}`);
  }
} finally {
  // A polite close can block on a WebGL page; killing the browser after the
  // PNG is written is deterministic and fast.
  browser.process()?.kill('SIGKILL');
}

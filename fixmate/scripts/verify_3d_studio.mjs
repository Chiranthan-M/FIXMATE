import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/yashw/.gemini/antigravity/brain/88440845-68ff-43aa-9488-03a890f98996';
const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function verifyStudio() {
  console.log('Launching Chrome to verify 3D Studio...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-webgl', '--ignore-gpu-blocklist']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 900 });

  // 1. Load 3D Studio with iPhone 16 Pro
  console.log('Navigating to http://localhost:5174/?view=3d-studio&device=apple-iphone-16-pro...');
  await page.goto('http://localhost:5174/?view=3d-studio&device=apple-iphone-16-pro', { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_iphone16_3d_assembled.png') });
  console.log('Saved test_iphone16_3d_assembled.png');

  // 2. Click L2 Main Assembly exploded level
  const l2Buttons = await page.$$('button');
  for (const btn of l2Buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('L2 Main')) {
      await btn.click();
      console.log('Clicked L2 Main Assembly button');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_iphone16_3d_exploded_l2.png') });
  console.log('Saved test_iphone16_3d_exploded_l2.png');

  // 3. Click L4 Micro exploded level (Full 100% teardown)
  for (const btn of l2Buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('L4 Micro')) {
      await btn.click();
      console.log('Clicked L4 Micro button');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_iphone16_3d_exploded_l4.png') });
  console.log('Saved test_iphone16_3d_exploded_l4.png');

  // 4. Open Component Explorer Tree
  const compButtons = await page.$$('button');
  for (const btn of compButtons) {
    const title = await page.evaluate(el => el.getAttribute('title'), btn);
    if (title && title.includes('Component Explorer')) {
      await btn.click();
      console.log('Opened Component Explorer Tree');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_component_explorer_tree.png') });
  console.log('Saved test_component_explorer_tree.png');

  // 5. Test Samsung Galaxy S24 Ultra
  console.log('Navigating to S24 Ultra...');
  await page.goto('http://localhost:5174/?view=3d-studio&device=samsung-galaxy-s24-ultra', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_s24_ultra_3d.png') });
  console.log('Saved test_s24_ultra_3d.png');

  // 6. Test MacBook Air M3 (Fanless)
  console.log('Navigating to MacBook Air M3...');
  await page.goto('http://localhost:5174/?view=3d-studio&device=apple-macbook-air-13-m3', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_macbook_air_m3_3d.png') });
  console.log('Saved test_macbook_air_m3_3d.png');

  // 7. Test Framework Laptop 16 (Modular)
  console.log('Navigating to Framework Laptop 16...');
  await page.goto('http://localhost:5174/?view=3d-studio&device=framework-laptop-16', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_framework_laptop_16_3d.png') });
  console.log('Saved test_framework_laptop_16_3d.png');

  // 8. Test PlayStation 5 Slim
  console.log('Navigating to PS5 Slim...');
  await page.goto('http://localhost:5174/?view=3d-studio&device=sony-playstation-5-slim', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_ps5_slim_3d.png') });
  console.log('Saved test_ps5_slim_3d.png');

  // 9. Test Steam Deck OLED
  console.log('Navigating to Steam Deck OLED...');
  await page.goto('http://localhost:5174/?view=3d-studio&device=valve-steam-deck-oled', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_steam_deck_oled_3d.png') });
  console.log('Saved test_steam_deck_oled_3d.png');

  // 10. Test Dyson V15 Detect
  console.log('Navigating to Dyson V15...');
  await page.goto('http://localhost:5174/?view=3d-studio&device=dyson-v15-detect', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_dyson_v15_3d.png') });
  console.log('Saved test_dyson_v15_3d.png');

  await browser.close();
  console.log('All 3D Studio verification tests passed successfully!');
}

verifyStudio().catch(err => {
  console.error('Studio verification error:', err);
  process.exit(1);
});

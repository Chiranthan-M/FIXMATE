import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/yashw/.gemini/antigravity/brain/88440845-68ff-43aa-9488-03a890f98996';
const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function captureWhiteTitaniumFrontBack() {
  console.log('Launching Chrome to verify White Titanium Front & Back...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-webgl', '--ignore-gpu-blocklist']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 960 });

    // 1. Navigate to 3D Studio with iPhone 16 Pro in assembled state
    console.log('Navigating to 3D Studio with iPhone 16 Pro...');
    await page.goto('http://localhost:5174/?view=3d-studio&device=apple-iphone-16-pro&progress=0', {
      waitUntil: 'networkidle0',
      timeout: 35000
    });
    await new Promise(r => setTimeout(r, 2500));

    // 2. Click Front preset button to view FRONT
    const buttons = await page.$$('button');
    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && (text.includes('Front') || text.includes('FRONT'))) {
        await btn.click();
        console.log('Clicked Front preset button');
        break;
      }
    }
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_white_titanium_front_3d.png') });
    console.log('Saved iphone16pro_white_titanium_front_3d.png');

    // 3. Click Hero 3/4 Perspective to view the White Titanium rails & Camera Control
    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && (text.includes('Hero') || text.includes('HERO'))) {
        await btn.click();
        console.log('Clicked Hero preset button');
        break;
      }
    }
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_white_titanium_hero_3d.png') });
    console.log('Saved iphone16pro_white_titanium_hero_3d.png');

    // 4. Rotate camera 180 degrees to view the BACK (White Titanium frosted glass + Apple logo + Cameras)
    // Orbit by dragging the canvas
    const canvas = await page.$('canvas');
    if (canvas) {
      const box = await canvas.boundingBox();
      if (box) {
        const startX = box.x + box.width / 2;
        const startY = box.y + box.height / 2;
        await page.mouse.move(startX, startY);
        await page.mouse.down();
        // Drag horizontally by 450px to rotate to the rear
        await page.mouse.move(startX + 420, startY, { steps: 25 });
        await page.mouse.up();
        console.log('Rotated canvas to rear view');
      }
    }
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_white_titanium_back_3d.png') });
    console.log('Saved iphone16pro_white_titanium_back_3d.png');

    // 5. Open Device Explorer / Video Tour modal to verify the gallery cards
    await page.goto('http://localhost:5174/?view=device-catalog', { waitUntil: 'networkidle0', timeout: 25000 });
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_white_titanium_catalog_card.png') });
    console.log('Saved iphone16pro_white_titanium_catalog_card.png');

  } catch (err) {
    console.error('Error during capture:', err);
  } finally {
    await browser.close();
    console.log('Chrome closed.');
  }
}

captureWhiteTitaniumFrontBack();

import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/yashw/.gemini/antigravity/brain/88440845-68ff-43aa-9488-03a890f98996';
const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function verifyWhiteTitaniumRender() {
  console.log('Launching Chrome to capture pristine White Titanium 3D Studio views...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-webgl', '--ignore-gpu-blocklist']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 960 });

    console.log('Navigating to 3D Studio with iPhone 16 Pro (A3297)...');
    await page.goto('http://localhost:5174/?view=3d-studio&device=apple-iphone-16-pro&progress=0', {
      waitUntil: 'networkidle0',
      timeout: 35000
    });
    await new Promise(r => setTimeout(r, 2500));

    // Helper to click preset buttons in CameraControls
    async function clickPreset(name) {
      const buttons = await page.$$('button');
      for (const btn of buttons) {
        const text = await page.evaluate(el => el.textContent, btn);
        if (text && text.toLowerCase().includes(name.toLowerCase())) {
          await btn.click();
          console.log(`Clicked ${name} preset button.`);
          await new Promise(r => setTimeout(r, 1200));
          return true;
        }
      }
      return false;
    }

    // 1. CAPTURE DIRECT FRONT VIEW (OLED Wallpaper + Dynamic Island + Bezels)
    console.log('Switching to Front view...');
    await clickPreset('Front');
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_white_titanium_front_3d.png') });
    console.log('Saved iphone16pro_white_titanium_front_3d.png');

    // 2. CAPTURE DIRECT REAR VIEW (Frosted White Titanium Satin Glass + Mirror Chrome Apple Emblem + Camera Plateau)
    console.log('Switching to Rear view...');
    await clickPreset('Rear');
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_white_titanium_back_3d.png') });
    console.log('Saved iphone16pro_white_titanium_back_3d.png');

    // 3. CAPTURE HERO 3/4 VIEW (Brushed Titanium Rails + Recessed Camera Control Sapphire Switch + Plateau)
    console.log('Switching to Hero 3/4 view...');
    await clickPreset('Hero');
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_white_titanium_hero_3d.png') });
    console.log('Saved iphone16pro_white_titanium_hero_3d.png');

    // 4. CAPTURE EXPLODED TEARDOWN VIEW (Kinematic separation of all 6 physical hardware layers)
    console.log('Switching to Exploded view...');
    await page.evaluate(() => {
      const studio = window.__studio;
      if (studio && studio.proceduralHardwareAssembly) {
        studio.proceduralHardwareAssembly.updateProgress(0.70);
        studio.camera.position.set(180, 85, 210);
        studio.camera.lookAt(0, 0, 0);
        studio.render();
      }
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_white_titanium_exploded_3d.png') });
    console.log('Saved iphone16pro_white_titanium_exploded_3d.png');

  } catch (err) {
    console.error('Error during capture:', err);
  } finally {
    await browser.close();
    console.log('Done.');
  }
}

verifyWhiteTitaniumRender();

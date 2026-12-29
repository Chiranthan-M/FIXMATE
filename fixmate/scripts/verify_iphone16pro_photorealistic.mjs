import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/yashw/.gemini/antigravity/brain/88440845-68ff-43aa-9488-03a890f98996';
const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function verifyPhotorealisticIPhone16() {
  console.log('Launching Chrome to verify Photorealistic iPhone 16 Pro 3D Studio...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-webgl', '--ignore-gpu-blocklist']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 960 });

    // 1. Navigate to 3D Studio with iPhone 16 Pro
    console.log('Navigating to http://localhost:5174/?view=3d-studio&device=apple-iphone-16-pro...');
    await page.goto('http://localhost:5174/?view=3d-studio&device=apple-iphone-16-pro', { waitUntil: 'networkidle0', timeout: 35000 });
    await new Promise(r => setTimeout(r, 2500));

    // Capture Assembled View
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_photorealistic_assembled.png') });
    console.log('Saved iphone16pro_photorealistic_assembled.png');

    // 2. Click L2 Main Assembly button
    const buttons = await page.$$('button');
    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && text.includes('L2 Main')) {
        await btn.click();
        console.log('Clicked L2 Main Assembly button');
        break;
      }
    }
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_photorealistic_exploded_l2.png') });
    console.log('Saved iphone16pro_photorealistic_exploded_l2.png');

    // 3. Click L4 Micro Teardown button
    const buttonsL4 = await page.$$('button');
    for (const btn of buttonsL4) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && text.includes('L4 Micro')) {
        await btn.click();
        console.log('Clicked L4 Micro button');
        break;
      }
    }
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_photorealistic_exploded_l4.png') });
    console.log('Saved iphone16pro_photorealistic_exploded_l4.png');

    // 4. Click Battery component in Component Tree
    const treeItems = await page.$$('div, button, span');
    let batteryFound = false;
    for (const item of treeItems) {
      const text = await page.evaluate(el => el.textContent, item);
      if (text && (text.includes('Battery') || text.includes('3,582 mAh')) && text.length < 50) {
        try {
          await item.click();
          batteryFound = true;
          console.log('Clicked Battery component:', text);
          break;
        } catch (e) {}
      }
    }
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_battery_inspection.png') });
    console.log('Saved iphone16pro_battery_inspection.png');

    // 5. Click Logic Board / Motherboard component
    const boardItems = await page.$$('div, button, span');
    for (const item of boardItems) {
      const text = await page.evaluate(el => el.textContent, item);
      if (text && (text.includes('Logic Board') || text.includes('A18 Pro')) && text.length < 50) {
        try {
          await item.click();
          console.log('Clicked Logic Board component:', text);
          break;
        } catch (e) {}
      }
    }
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_logic_board_inspection.png') });
    console.log('Saved iphone16pro_logic_board_inspection.png');

    // 6. Test Video Tour Mode
    const tourButtons = await page.$$('button');
    let tourStarted = false;
    for (const btn of tourButtons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && (text.includes('Tour') || text.includes('PLAY TOUR') || text.includes('Cinematic'))) {
        try {
          await btn.click();
          tourStarted = true;
          console.log('Clicked Tour button:', text);
          break;
        } catch (e) {}
      }
    }
    // Let tour run for 4 seconds so camera animates smoothly along the path
    await new Promise(r => setTimeout(r, 4000));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_video_tour_active.png') });
    console.log('Saved iphone16pro_video_tour_active.png');

    // 7. Check Repair Guidance Tool
    console.log('Navigating to Repair Guide tab/view...');
    await page.goto('http://localhost:5174/?view=repair-guide&device=apple-iphone-16-pro', { waitUntil: 'networkidle0', timeout: 25000 });
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_repair_guidance_active.png') });
    console.log('Saved iphone16pro_repair_guidance_active.png');

  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
    console.log('Chrome closed.');
  }
}

verifyPhotorealisticIPhone16();

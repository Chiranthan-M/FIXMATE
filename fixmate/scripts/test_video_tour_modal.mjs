import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import path from 'path';

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ARTIFACTS_DIR = 'C:/Users/yashw/.gemini/antigravity/brain/88440845-68ff-43aa-9488-03a890f98996';

async function testVideoTourModal() {
  console.log('Testing 360 Video Tour Modal in Device Explorer...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1000 });
  await page.goto('http://localhost:5174/?view=device-catalog', {
    waitUntil: 'networkidle0',
    timeout: 30000
  });
  await new Promise(r => setTimeout(r, 2000));

  // Find and click "360° 3D Video Tour" button on iPhone 16 Pro card
  const buttons = await page.$$('button');
  let tourBtn = null;
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('360° 3D Video Tour')) {
      tourBtn = b;
      console.log('Found 360 Video Tour button on card!');
      break;
    }
  }

  if (tourBtn) {
    await tourBtn.click();
    console.log('Clicked 360 Video Tour button!');
    await new Promise(r => setTimeout(r, 1500));

    // Capture initial hero stage in modal
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'video_tour_modal_hero.png') });
    console.log('Saved video_tour_modal_hero.png');

    // Click Battery stage in timeline tab
    const tabs = await page.$$('button');
    for (const t of tabs) {
      const text = await page.evaluate(el => el.textContent, t);
      if (text && text.includes('Battery')) {
        await t.click();
        console.log('Clicked Battery stage tab in modal!');
        break;
      }
    }
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'video_tour_modal_battery.png') });
    console.log('Saved video_tour_modal_battery.png');

    // Click Teardown stage tab
    for (const t of tabs) {
      const text = await page.evaluate(el => el.textContent, t);
      if (text && (text.includes('Teardown') || text.includes('Bench'))) {
        await t.click();
        console.log('Clicked Teardown stage tab in modal!');
        break;
      }
    }
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'video_tour_modal_teardown.png') });
    console.log('Saved video_tour_modal_teardown.png');
  } else {
    console.log('Could not find 360 Video Tour button on device explorer page');
  }

  await browser.close();
  console.log('Video tour modal test completed.');
}

testVideoTourModal();

import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import path from 'path';

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ARTIFACTS_DIR = 'C:/Users/yashw/.gemini/antigravity/brain/88440845-68ff-43aa-9488-03a890f98996';

async function testVideoTour() {
  console.log('Testing live video tour in 3D Studio...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 960 });
  await page.goto('http://localhost:5174/?view=3d-studio&device=apple-iphone-16-pro&progress=0', {
    waitUntil: 'networkidle0',
    timeout: 30000
  });
  await new Promise(r => setTimeout(r, 2000));

  // Find and click "Play Tour" button in TransportBar
  const buttons = await page.$$('button');
  let tourBtn = null;
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && (text.includes('Tour') || text.includes('Play'))) {
      tourBtn = b;
      console.log('Found tour button:', text.trim());
      break;
    }
  }

  if (tourBtn) {
    await tourBtn.click();
    console.log('Clicked Play Tour button!');
    
    // Wait for tour to progress to Stage 1 (Display separation)
    await new Promise(r => setTimeout(r, 2500));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'tour_stage_1_display.png') });
    console.log('Captured tour_stage_1_display.png');

    // Wait for tour to progress to Stage 2 (Battery system)
    await new Promise(r => setTimeout(r, 3500));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'tour_stage_2_battery.png') });
    console.log('Captured tour_stage_2_battery.png');

    // Wait for tour to progress to Stage 3 (A18 Pro logic board)
    await new Promise(r => setTimeout(r, 3500));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'tour_stage_3_logicboard.png') });
    console.log('Captured tour_stage_3_logicboard.png');
  } else {
    console.log('No tour button found in TransportBar');
  }

  await browser.close();
  console.log('Video tour verification completed.');
}

testVideoTour();

import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/yashw/.gemini/antigravity/brain/88440845-68ff-43aa-9488-03a890f98996';
const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function captureRepairHub() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1000 });
  
  await page.goto('http://localhost:5174/?view=repair-hub&device=apple-iphone-16-pro', { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_repair_hub_full.png') });
  console.log('Saved iphone16pro_repair_hub_full.png');

  // Click on the Battery Replacement guide card
  const cards = await page.$$('div, button, h3, h4');
  for (const c of cards) {
    const text = await page.evaluate(el => el.textContent, c);
    if (text && text.includes('Steel-Cased Battery Replacement') && text.length < 100) {
      try {
        await c.click();
        console.log('Clicked battery guide card');
        break;
      } catch (e) {}
    }
  }
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'iphone16pro_battery_guide_details.png') });
  console.log('Saved iphone16pro_battery_guide_details.png');

  await browser.close();
}

captureRepairHub();

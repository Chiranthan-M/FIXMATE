import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/yashw/.gemini/antigravity/brain/88440845-68ff-43aa-9488-03a890f98996';
const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function checkDefaultRoot() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'default_root_view.png') });
  
  // Also get the title and text of current view
  const title = await page.title();
  const currentUrl = page.url();
  console.log('Current URL:', currentUrl);
  console.log('Title:', title);
  
  // Get active device name from UI
  const text = await page.evaluate(() => document.body.innerText);
  console.log('First 500 chars of body text:\n', text.substring(0, 500));

  await browser.close();
}

checkDefaultRoot();

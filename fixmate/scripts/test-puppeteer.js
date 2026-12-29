import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';

async function main() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    userDataDir: 'D:\\Downloads\\fixmate\\docs\\puppeteer_profile',
    args: ['--no-sandbox', '--disable-gpu', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.setContent('<div style="background:#0e1118;color:#38bdf8;width:100vw;height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;font-size:36px;">FixMate Studio Headless Renderer OK</div>');
  await page.screenshot({ path: 'docs/qa-stills/test-ok.png' });
  await browser.close();
  console.log('Successfully captured test-ok.png via puppeteer-core!');
}

main().catch(console.error);

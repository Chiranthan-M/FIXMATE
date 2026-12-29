import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import path from 'path';

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function generateBackTexture() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1024, height: 2200 });

  // Official Apple logo SVG with polished liquid silver chrome gradient matching Apple's official marketing photos
  const svgApple = `
  <svg viewBox="0 0 170 170" width="280" height="280" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="liquidSilver" x1="18%" y1="12%" x2="82%" y2="88%">
        <stop offset="0%" stop-color="#6b7787" />
        <stop offset="18%" stop-color="#93a0b0" />
        <stop offset="38%" stop-color="#ffffff" />
        <stop offset="55%" stop-color="#dce3ec" />
        <stop offset="75%" stop-color="#9ca8b8" />
        <stop offset="90%" stop-color="#7a8797" />
        <stop offset="100%" stop-color="#556070" />
      </linearGradient>
      <filter id="mirrorDepth" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="3.5" stdDeviation="3.0" flood-color="rgba(0,0,0,0.28)" />
      </filter>
    </defs>
    <g filter="url(#mirrorDepth)">
      <path fill="url(#liquidSilver)" stroke="rgba(255,255,255,0.7)" stroke-width="0.8" d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.06-7.66-7.89-11.91-14.49-5.9-9.12-10.4-19.16-13.5-30.12-3.1-10.96-4.65-21.72-4.65-32.28 0-14.07 3.51-26.06 10.53-35.98 7.02-9.92 16.03-15.02 27.02-15.31 5.38 0 11.27 1.5 17.67 4.5 6.4 3.01 10.33 4.57 11.78 4.69 1.83-.24 5.92-1.87 12.28-4.89 6.35-3.01 11.9-4.38 16.64-4.11 12.07.74 21.84 5.4 29.31 13.99-10.55 6.39-15.72 15.22-15.52 26.51.24 9.12 3.65 16.79 10.22 23.01 6.58 6.22 14.46 9.68 23.64 10.38-2.58 7.9-5.74 15.75-9.49 23.55zM119.22 31.81c0-7.39 2.66-14.4 7.98-21.03 5.32-6.63 11.83-10.47 19.53-11.52.12 1.08.18 2.04.18 2.87 0 7.27-2.73 14.28-8.19 21.03-5.46 6.75-12.12 10.5-19.98 11.25-.12-.84-.18-1.57-.18-2.18z" />
    </g>
  </svg>
  `;

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        width: 1024px;
        height: 2200px;
        background: linear-gradient(155deg, #fbfcfd 0%, #edf1f7 38%, #e1e7f0 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
      }
      /* Realistic satin frosted sheen */
      .frosted-overlay {
        position: absolute;
        top: 0; left: 0; width: 100%; height: 100%;
        background-image: radial-gradient(circle at 28% 18%, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0) 65%),
                          radial-gradient(circle at 75% 82%, rgba(180,195,215,0.45) 0%, rgba(180,195,215,0) 55%);
        pointer-events: none;
      }
      .logo-container {
        position: relative;
        z-index: 10;
        margin-top: -20px; /* Exact physical center of iPhone 16 Pro back */
      }
    </style>
  </head>
  <body>
    <div class="frosted-overlay"></div>
    <div class="logo-container">
      ${svgApple}
    </div>
  </body>
  </html>
  `;

  await page.setContent(html);
  const outPath = 'frontend/public/devices/apple-iphone-16-pro/white_titanium_back_satin_hd.png';
  await page.screenshot({ path: outPath });
  console.log('Successfully regenerated:', outPath);

  await browser.close();
}

generateBackTexture();

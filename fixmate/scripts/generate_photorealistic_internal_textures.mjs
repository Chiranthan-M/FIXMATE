import puppeteer from '../frontend/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import path from 'path';
import fs from 'fs';

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TARGET_DIR = path.resolve('d:/Downloads/fixmate/frontend/public/devices/apple-iphone-16-pro');

async function generatePhotorealisticTextures() {
  console.log('Generating photorealistic internal textures matching TechFixGarage7 teardown & OEM benchmarks...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();

  // =========================================================================
  // 1. STAINLESS STEEL ENCASED BATTERY TEXTURE (1024 x 1800)
  // Exact replica of the revolutionary iPhone 16 Pro metal-jacketed cell
  // =========================================================================
  {
    await page.setViewport({ width: 1024, height: 1800 });
    const batteryHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          width: 1024px;
          height: 1800px;
          background: linear-gradient(135deg, #d2d8e2 0%, #edf1f7 35%, #cbd4e0 70%, #b8c4d4 100%);
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif;
          color: #1a202c;
          position: relative;
          overflow: hidden;
          padding: 60px 50px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        /* Brushed steel anisotropic grain */
        .steel-grain {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          background: repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(0,0,0,0.04) 1px, rgba(255,255,255,0) 2px, rgba(255,255,255,0) 4px);
          pointer-events: none;
        }
        /* Laser welded perimeter seam */
        .weld-seam {
          position: absolute;
          top: 18px; left: 18px; right: 18px; bottom: 18px;
          border: 3px solid rgba(130, 145, 165, 0.45);
          border-radius: 24px;
          pointer-events: none;
        }
        .header {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-top: 40px;
        }
        .apple-logo {
          width: 90px;
          height: 90px;
          fill: #222938;
          margin-bottom: 25px;
        }
        .title {
          font-size: 26px;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: #1e293b;
        }
        .subtitle {
          font-size: 19px;
          font-weight: 500;
          color: #475569;
          margin-top: 6px;
        }
        .specs-box {
          border-top: 2px solid rgba(71, 85, 105, 0.35);
          border-bottom: 2px solid rgba(71, 85, 105, 0.35);
          padding: 28px 0;
          margin: 30px 0;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          font-family: "SF Mono", Menlo, Consolas, monospace;
          font-size: 17px;
          color: #1e293b;
        }
        .specs-box div span {
          color: #64748b;
          font-family: -apple-system, sans-serif;
          font-size: 15px;
          display: block;
        }
        .warning-section {
          background: rgba(255, 255, 255, 0.45);
          border-left: 6px solid #475569;
          padding: 24px 28px;
          border-radius: 8px;
          font-size: 15px;
          line-height: 1.6;
          color: #334155;
        }
        .warning-title {
          font-weight: 800;
          font-size: 16px;
          color: #0f172a;
          margin-bottom: 8px;
          letter-spacing: 0.8px;
        }
        .regulatory-grid {
          display: flex;
          align-items: center;
          justify-content: space-around;
          margin: 40px 0;
          padding: 20px 0;
          border-top: 1px solid rgba(71,85,105,0.25);
        }
        .reg-badge {
          border: 2.5px solid #334155;
          padding: 8px 18px;
          font-weight: 800;
          font-size: 20px;
          border-radius: 6px;
          letter-spacing: 1px;
        }
        .recycle-symbol {
          text-align: center;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.2;
        }
        .recycle-symbol span {
          display: block;
          font-size: 32px;
          margin-bottom: 2px;
        }
        .footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-family: "SF Mono", monospace;
          font-size: 14px;
          color: #475569;
          padding-bottom: 20px;
        }
        .qr-placeholder {
          width: 90px;
          height: 90px;
          background: #1e293b;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 11px;
          letter-spacing: 0.5px;
          font-weight: 700;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="steel-grain"></div>
      <div class="weld-seam"></div>
      
      <div class="header">
        <svg class="apple-logo" viewBox="0 0 170 170">
          <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.06-7.66-7.89-11.91-14.49-5.9-9.12-10.4-19.16-13.5-30.12-3.1-10.96-4.65-21.72-4.65-32.28 0-14.07 3.51-26.06 10.53-35.98 7.02-9.92 16.03-15.02 27.02-15.31 5.38 0 11.27 1.5 17.67 4.5 6.4 3.01 10.33 4.57 11.78 4.69 1.83-.24 5.92-1.87 12.28-4.89 6.35-3.01 11.9-4.38 16.64-4.11 12.07.74 21.84 5.4 29.31 13.99-10.55 6.39-15.72 15.22-15.52 26.51.24 9.12 3.65 16.79 10.22 23.01 6.58 6.22 14.46 9.68 23.64 10.38-2.58 7.9-5.74 15.75-9.49 23.55zM119.22 31.81c0-7.39 2.66-14.4 7.98-21.03 5.32-6.63 11.83-10.47 19.53-11.52.12 1.08.18 2.04.18 2.87 0 7.27-2.73 14.28-8.19 21.03-5.46 6.75-12.12 10.5-19.98 11.25-.12-.84-.18-1.57-.18-2.18z"/>
        </svg>
        <div class="title">Rechargeable Li-ion Battery</div>
        <div class="subtitle">Model A3328 • 1ICP5/48/92 • Stainless Steel Enclosure</div>
      </div>

      <div class="specs-box">
        <div><span>NOMINAL VOLTAGE</span>3.87 V⎓</div>
        <div><span>RATED CAPACITY</span>3,582 mAh / 13.94 Wh</div>
        <div><span>LIMITED CHARGE VOLTAGE</span>4.48 V⎓</div>
        <div><span>DEBONDING INTERFACE</span>Electrochemical 9V Release</div>
      </div>

      <div class="warning-section">
        <div class="warning-title">WARNING / AVERTISSEMENT / ATTENTION</div>
        Authorized Service Provider Only. Use specified Apple charger only. Risk of fire, explosion, or burn. Do not disassemble, crush, heat above 60°C (140°F), or incinerate. Apply 9V-12V current to adhesive tabs for safe removal. Do not bend or puncture metal casing.
      </div>

      <div class="regulatory-grid">
        <div class="reg-badge">CE</div>
        <div class="reg-badge">UKCA</div>
        <div class="recycle-symbol">
          <span>♻️</span>
          Li-ion 00<br>Recycle
        </div>
        <div class="reg-badge">cURus</div>
        <div class="reg-badge">PSE</div>
      </div>

      <div class="footer">
        <div>
          <div>APPLE INC. CUPERTINO, CALIFORNIA</div>
          <div style="margin-top: 4px; color: #64748b;">SERIAL: F5D42840003K8971B • REV 3.0</div>
        </div>
        <div class="qr-placeholder">
          DATA<br>MATRIX
        </div>
      </div>
    </body>
    </html>
    `;
    await page.setContent(batteryHtml);
    const outBatt = path.join(TARGET_DIR, 'steel_cased_battery_texture.png');
    await page.screenshot({ path: outBatt });
    console.log('Saved:', outBatt);
  }

  // =========================================================================
  // 2. A18 PRO LOGIC BOARD MULTI-LAYER PCB TEXTURE (1200 x 1800)
  // Exact layout matching TechFixGarage7 teardown mat
  // =========================================================================
  {
    await page.setViewport({ width: 1200, height: 1800 });
    const pcbHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          width: 1200px;
          height: 1800px;
          background: #0f141c;
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif;
          position: relative;
          overflow: hidden;
          padding: 40px;
        }
        /* Copper grounding traces & bus lines */
        .copper-traces {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          background-image: 
            radial-gradient(circle at 30% 25%, rgba(202, 138, 4, 0.15) 0%, transparent 40%),
            radial-gradient(circle at 70% 75%, rgba(202, 138, 4, 0.12) 0%, transparent 45%);
          pointer-events: none;
        }
        /* Grid of test vias */
        .vias {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          background-image: radial-gradient(#ca8a04 1.2px, transparent 1.2px);
          background-size: 24px 24px;
          opacity: 0.35;
        }
        /* Main Apple A18 Pro Laser-Welded EMI Shield */
        .shield-a18 {
          position: absolute;
          top: 140px; left: 90px; width: 480px; height: 520px;
          background: linear-gradient(145deg, #a8b4c4 0%, #cbd5e1 45%, #94a3b8 100%);
          border: 3px solid #64748b;
          border-radius: 12px;
          box-shadow: 0 12px 32px rgba(0,0,0,0.65), inset 0 2px 4px rgba(255,255,255,0.8);
          padding: 30px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .shield-title {
          font-size: 32px;
          font-weight: 800;
          color: #1e293b;
          letter-spacing: 2px;
        }
        .shield-desc {
          font-size: 17px;
          font-weight: 600;
          color: #334155;
          line-height: 1.5;
        }
        .laser-lines {
          border-top: 2px dashed #475569;
          margin-top: 15px;
          padding-top: 15px;
          font-family: monospace;
          font-size: 15px;
          color: #334155;
        }
        /* Secondary RF Transceiver Shield */
        .shield-rf {
          position: absolute;
          top: 700px; left: 90px; width: 480px; height: 380px;
          background: linear-gradient(145deg, #94a3b8 0%, #b8c4d4 50%, #7e8d9f 100%);
          border: 3px solid #64748b;
          border-radius: 10px;
          box-shadow: 0 10px 28px rgba(0,0,0,0.6);
          padding: 24px;
        }
        /* NAND Flash Storage Shield */
        .shield-nand {
          position: absolute;
          top: 1120px; left: 90px; width: 480px; height: 420px;
          background: linear-gradient(145deg, #8292a4 0%, #b0bece 50%, #6e7f91 100%);
          border: 3px solid #64748b;
          border-radius: 10px;
          box-shadow: 0 10px 28px rgba(0,0,0,0.6);
          padding: 24px;
        }
        /* Right Side: Micro B2B Connectors & IC array */
        .connector-strip {
          position: absolute;
          top: 100px; right: 80px; width: 440px; height: 1500px;
          display: flex;
          flex-direction: column;
          gap: 32px;
        }
        .b2b-socket {
          background: #020617;
          border: 2px solid #ca8a04;
          border-radius: 8px;
          padding: 16px 20px;
          box-shadow: 0 6px 16px rgba(0,0,0,0.7);
        }
        .b2b-pins {
          display: flex;
          gap: 6px;
          margin-top: 10px;
        }
        .pin {
          width: 8px;
          height: 18px;
          background: #eab308;
          border-radius: 2px;
        }
        .socket-label {
          font-size: 14px;
          font-family: monospace;
          color: #94a3b8;
          font-weight: 700;
        }
        .smd-cluster {
          background: #1e293b;
          border: 1px solid #334155;
          border-radius: 6px;
          padding: 14px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
        }
        .smd-chip {
          background: #090d16;
          border: 1px solid #475569;
          height: 26px;
          border-radius: 3px;
          position: relative;
        }
        .smd-chip::before, .smd-chip::after {
          content: "";
          position: absolute;
          top: 0; bottom: 0; width: 4px;
          background: #cbd5e1;
        }
        .smd-chip::before { left: 0; }
        .smd-chip::after { right: 0; }
      </style>
    </head>
    <body>
      <div class="copper-traces"></div>
      <div class="vias"></div>

      <!-- A18 Pro SoC Package Shield -->
      <div class="shield-a18">
        <div>
          <div class="shield-title">APPLE A18 PRO</div>
          <div class="shield-desc" style="margin-top: 10px;">
            TSMC 3nm Second-Gen (N3E)<br>
            6-Core CPU • 6-Core GPU<br>
            16-Core Neural Engine (35 TOPS)<br>
            8GB LPDDR5X-7500 Package-on-Package
          </div>
        </div>
        <div class="laser-lines">
          PN: APL1V07 • BATCH: 2438 • REV 3.0<br>
          LASER-WELDED NICKEL-SILVER SHIELD
        </div>
      </div>

      <!-- RF / 5G Modem Subsystem Shield -->
      <div class="shield-rf">
        <div style="font-size: 24px; font-weight: 800; color: #1e293b; letter-spacing: 1px;">QUALCOMM X75 5G</div>
        <div style="font-size: 15px; color: #334155; margin-top: 8px;">
          Sub-6GHz + mmWave RF Transceiver<br>
          Wi-Fi 7 (802.11be) 2x2 MIMO • Bluetooth 5.3<br>
          Apple Second-Gen Ultra Wideband (U2)
        </div>
        <div style="margin-top: 40px; font-family: monospace; font-size: 13px; color: #475569;">
          RF-EMC SHIELD CAN #2
        </div>
      </div>

      <!-- 3D NAND Flash Memory Shield -->
      <div class="shield-nand">
        <div style="font-size: 24px; font-weight: 800; color: #1e293b; letter-spacing: 1px;">KIOXIA BiCS 3D NAND</div>
        <div style="font-size: 15px; color: #334155; margin-top: 8px;">
          NVMe High-Speed Solid-State Controller<br>
          Apple Custom SSD Storage Accelerator
        </div>
        <div style="margin-top: 40px; font-family: monospace; font-size: 13px; color: #475569;">
          STORAGE SUBSYSTEM CAN #3
        </div>
      </div>

      <!-- Right Column: Micro B2B Flex Sockets & Component Array -->
      <div class="connector-strip">
        <div class="b2b-socket">
          <div class="socket-label">J3200 // DUAL BATTERY INTERCONNECT</div>
          <div class="b2b-pins">
            ${Array(12).fill('<div class="pin"></div>').join('')}
          </div>
        </div>

        <div class="b2b-socket">
          <div class="socket-label">J4100 // OLED DISPLAY & TOUCH DIGITIZER</div>
          <div class="b2b-pins">
            ${Array(16).fill('<div class="pin"></div>').join('')}
          </div>
        </div>

        <div class="b2b-socket">
          <div class="socket-label">J5500 // TRIPLE CAMERA & TETRAPRISM</div>
          <div class="b2b-pins">
            ${Array(16).fill('<div class="pin"></div>').join('')}
          </div>
        </div>

        <div class="b2b-socket">
          <div class="socket-label">J6000 // CAMERA CONTROL SAPPHIRE SWITCH</div>
          <div class="b2b-pins">
            ${Array(10).fill('<div class="pin"></div>').join('')}
          </div>
        </div>

        <div class="b2b-socket">
          <div class="socket-label">J7200 // MODULAR USB-C & TAPTIC ENGINE</div>
          <div class="b2b-pins">
            ${Array(14).fill('<div class="pin"></div>').join('')}
          </div>
        </div>

        <!-- High density surface-mount passive components -->
        <div class="smd-cluster">
          ${Array(24).fill('<div class="smd-chip"></div>').join('')}
        </div>
      </div>
    </body>
    </html>
    `;
    await page.setContent(pcbHtml);
    const outPcb = path.join(TARGET_DIR, 'a18_pro_logic_board_real.png');
    await page.screenshot({ path: outPcb });
    console.log('Saved:', outPcb);
  }

  // =========================================================================
  // 3. INTERNAL TITANIUM-ALUMINUM CHASSIS MIDFRAME (1024 x 2200)
  // Exact layout matching TechFixGarage7 teardown mat top-left midframe
  // =========================================================================
  {
    await page.setViewport({ width: 1024, height: 2200 });
    const chassisHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          width: 1024px;
          height: 2200px;
          background: #c5cbd6;
          position: relative;
          overflow: hidden;
          padding: 50px;
          font-family: -apple-system, sans-serif;
        }
        /* Brushed aluminum micro texture */
        .midframe-plate {
          width: 100%; height: 100%;
          background: linear-gradient(135deg, #cbd2dd 0%, #b8c1ce 50%, #aeb8c6 100%);
          border-radius: 40px;
          border: 14px solid #8f9ba9;
          box-shadow: inset 0 0 40px rgba(0,0,0,0.3);
          position: relative;
          overflow: hidden;
        }
        /* CNC Battery Bay Cavity */
        .battery-bay {
          position: absolute;
          top: 140px; left: 60px; width: 410px; height: 1540px;
          background: #9aa7b7;
          border-radius: 18px;
          box-shadow: inset 0 8px 24px rgba(0,0,0,0.45);
          border: 3px solid #788596;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #475569;
          font-family: monospace;
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 1px;
        }
        /* CNC Logic Board Bay Cavity */
        .motherboard-bay {
          position: absolute;
          top: 140px; right: 60px; width: 380px; height: 1180px;
          background: #8b99a9;
          border-radius: 18px;
          box-shadow: inset 0 8px 24px rgba(0,0,0,0.45);
          border: 3px solid #788596;
          padding: 30px;
          font-family: monospace;
          font-size: 15px;
          color: #334155;
          font-weight: 700;
        }
        /* Central MagSafe & Apple Emblem Aperture */
        .magsafe-hole {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 360px; height: 360px;
          border-radius: 50%;
          border: 8px dashed rgba(71,85,105,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }
        .apple-silhouette {
          width: 140px;
          height: 140px;
          fill: rgba(30, 41, 59, 0.45);
        }
        /* Standoff bosses */
        .standoff {
          position: absolute;
          width: 24px; height: 24px;
          border-radius: 50%;
          background: #f1f5f9;
          border: 4px solid #475569;
          box-shadow: 0 4px 8px rgba(0,0,0,0.5);
        }
      </style>
    </head>
    <body>
      <div class="midframe-plate">
        <div class="battery-bay">
          <div>BATTERY COMPARTMENT</div>
          <div style="font-size: 13px; color: #64748b; margin-top: 8px;">ELECTROCHEMICAL DEBONDING BED</div>
        </div>

        <div class="motherboard-bay">
          <div>A18 PRO LOGIC BOARD CAVITY</div>
          <div style="font-size: 13px; color: #475569; margin-top: 8px;">THERMAL GRAPHITE HEAT SPREADER INTERFACE</div>
        </div>

        <!-- MagSafe Aperture showing rear Apple logo through frame -->
        <div class="magsafe-hole">
          <svg class="apple-silhouette" viewBox="0 0 170 170">
            <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.06-7.66-7.89-11.91-14.49-5.9-9.12-10.4-19.16-13.5-30.12-3.1-10.96-4.65-21.72-4.65-32.28 0-14.07 3.51-26.06 10.53-35.98 7.02-9.92 16.03-15.02 27.02-15.31 5.38 0 11.27 1.5 17.67 4.5 6.4 3.01 10.33 4.57 11.78 4.69 1.83-.24 5.92-1.87 12.28-4.89 6.35-3.01 11.9-4.38 16.64-4.11 12.07.74 21.84 5.4 29.31 13.99-10.55 6.39-15.72 15.22-15.52 26.51.24 9.12 3.65 16.79 10.22 23.01 6.58 6.22 14.46 9.68 23.64 10.38-2.58 7.9-5.74 15.75-9.49 23.55zM119.22 31.81c0-7.39 2.66-14.4 7.98-21.03 5.32-6.63 11.83-10.47 19.53-11.52.12 1.08.18 2.04.18 2.87 0 7.27-2.73 14.28-8.19 21.03-5.46 6.75-12.12 10.5-19.98 11.25-.12-.84-.18-1.57-.18-2.18z"/>
          </svg>
        </div>

        <!-- Precision standoff screw holes -->
        <div class="standoff" style="top: 100px; left: 80px;"></div>
        <div class="standoff" style="top: 100px; right: 80px;"></div>
        <div class="standoff" style="top: 700px; right: 80px;"></div>
        <div class="standoff" style="bottom: 120px; left: 100px;"></div>
        <div class="standoff" style="bottom: 120px; right: 100px;"></div>
      </div>
    </body>
    </html>
    `;
    await page.setContent(chassisHtml);
    const outChassis = path.join(TARGET_DIR, 'teardown_internal_chassis_layout.png');
    await page.screenshot({ path: outChassis });
    console.log('Saved:', outChassis);
  }

  // =========================================================================
  // 4. DISPLAY REAR GRAPHITE THERMAL SHIELD & COPPER FOIL (1024 x 2200)
  // Back of the OLED panel when disassembled
  // =========================================================================
  {
    await page.setViewport({ width: 1024, height: 2200 });
    const dispRearHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          width: 1024px;
          height: 2200px;
          background: #0d0f14;
          position: relative;
          overflow: hidden;
          padding: 40px;
          font-family: -apple-system, sans-serif;
        }
        .graphite-sheet {
          width: 100%; height: 100%;
          background: linear-gradient(145deg, #181d26 0%, #0d1017 60%, #151922 100%);
          border-radius: 36px;
          border: 4px solid #2d3748;
          position: relative;
          overflow: hidden;
        }
        /* Copper grounding foil strip */
        .copper-strip {
          position: absolute;
          top: 300px; left: 0; right: 0; height: 180px;
          background: linear-gradient(90deg, #9a3412 0%, #ea580c 40%, #c2410c 100%);
          opacity: 0.85;
          box-shadow: 0 4px 16px rgba(0,0,0,0.5);
        }
        /* Display Flex Ribbon Cable Tail */
        .flex-tail {
          position: absolute;
          bottom: 100px; right: 120px; width: 280px; height: 420px;
          background: #b45309;
          border: 3px solid #78350f;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.8);
          padding: 24px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .flex-ic {
          background: #020617;
          border: 2px solid #ca8a04;
          height: 120px;
          border-radius: 8px;
          padding: 14px;
          color: #ca8a04;
          font-family: monospace;
          font-size: 13px;
        }
      </style>
    </head>
    <body>
      <div class="graphite-sheet">
        <div class="copper-strip"></div>
        <div style="position: absolute; top: 120px; left: 80px; color: #64748b; font-family: monospace; font-size: 18px; font-weight: 700;">
          APPLE PYROLYTIC GRAPHITE HEAT DISSIPATION SUBSTRATE<br>
          SUPER RETINA XDR PROMOTION 120Hz ASSEMBLY
        </div>
        <div class="flex-tail">
          <div class="flex-ic">
            DISPLAY DRIVER IC (DDIC)<br>
            TOUCH DIGITIZER CONTROLLER<br>
            REV 3.0 • PIN COUNT: 64
          </div>
          <div style="font-family: monospace; font-size: 12px; color: #fde68a;">
            J4100 GOLD CONNECTOR TERMINALS
          </div>
        </div>
      </div>
    </body>
    </html>
    `;
    await page.setContent(dispRearHtml);
    const outDispRear = path.join(TARGET_DIR, 'display_backing_graphite_copper.png');
    await page.screenshot({ path: outDispRear });
    console.log('Saved:', outDispRear);
  }

  // =========================================================================
  // 5. TRIPLE CAMERA MODULE MACRO TEXTURE (1024 x 1024)
  // Exact layout matching TechFixGarage7 teardown mat bottom-right camera
  // =========================================================================
  {
    await page.setViewport({ width: 1024, height: 1024 });
    const camMacroHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          width: 1024px;
          height: 1024px;
          background: #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: -apple-system, sans-serif;
        }
        .cam-housing {
          width: 900px; height: 900px;
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          border: 8px solid #334155;
          border-radius: 120px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.8);
          position: relative;
        }
        .bracket-label {
          position: absolute;
          bottom: 60px; left: 50%;
          transform: translateX(-50%);
          font-family: monospace;
          font-size: 20px;
          color: #94a3b8;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-align: center;
        }
        .lens-macro {
          position: absolute;
          border-radius: 50%;
          box-shadow: 0 16px 36px rgba(0,0,0,0.9);
          border: 8px solid #cbd5e1;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .iris {
          width: 70%; height: 70%;
          border-radius: 50%;
          background: radial-gradient(circle, #38183c 0%, #020306 70%);
          border: 4px solid #475569;
        }
      </style>
    </head>
    <body>
      <div class="cam-housing">
        <!-- 48MP Main Fusion Camera (Top Left) -->
        <div class="lens-macro" style="top: 80px; left: 80px; width: 340px; height: 340px;">
          <div class="iris"></div>
        </div>

        <!-- 48MP Ultra Wide Camera (Bottom Left) -->
        <div class="lens-macro" style="bottom: 140px; left: 80px; width: 320px; height: 320px;">
          <div class="iris"></div>
        </div>

        <!-- 5x Tetraprism Telephoto Periscope (Right) -->
        <div class="lens-macro" style="top: 240px; right: 80px; width: 340px; height: 340px;">
          <div class="iris" style="border-radius: 18px; width: 60%; height: 50%;"></div>
        </div>

        <div class="bracket-label">
          APPLE TRIPLE CAMERA OPTICAL SYSTEM<br>
          48MP FUSION • 48MP ULTRA WIDE • 12MP 5X TETRAPRISM
        </div>
      </div>
    </body>
    </html>
    `;
    await page.setContent(camMacroHtml);
    const outCamMacro = path.join(TARGET_DIR, 'triple_camera_module_macro.png');
    await page.screenshot({ path: outCamMacro });
    console.log('Saved:', outCamMacro);
  }

  // =========================================================================
  // 6. TEARDOWN BENCH MAT OVERALL LAYOUT (2000 x 1200)
  // Exact layout matching TechFixGarage7 video teardown mat
  // =========================================================================
  {
    await page.setViewport({ width: 2000, height: 1200 });
    const matHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          width: 2000px;
          height: 1200px;
          background: #1e3a5f; /* Blue silicone repair work mat */
          position: relative;
          overflow: hidden;
          font-family: -apple-system, sans-serif;
          padding: 40px;
        }
        .mat-grid {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          background-image: 
            linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px);
          background-size: 50px 50px;
          pointer-events: none;
        }
        .header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: white;
          border-bottom: 2px solid rgba(255,255,255,0.2);
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .grid-container {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 30px;
          height: 1020px;
        }
        .mat-slot {
          background: rgba(15, 23, 42, 0.45);
          border: 2px dashed rgba(255,255,255,0.3);
          border-radius: 20px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          color: white;
        }
        .slot-title {
          font-family: monospace;
          font-size: 18px;
          font-weight: 700;
          letter-spacing: 1px;
          color: #93c5fd;
        }
        .slot-preview {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
        }
      </style>
    </head>
    <body>
      <div class="mat-grid"></div>
      <div class="header-bar">
        <div style="font-size: 28px; font-weight: 800; letter-spacing: 1px;">
          TECHFIX GARAGE // FIXMATE 3D DISASSEMBLY BENCH
        </div>
        <div style="font-family: monospace; font-size: 18px; color: #93c5fd;">
          DEVICE: APPLE IPHONE 16 PRO (A3297) • STAGE: FULL TEARDOWN
        </div>
      </div>

      <div class="grid-container">
        <!-- Slot 1: Midframe Chassis -->
        <div class="mat-slot">
          <div class="slot-title">[01] TITANIUM-ALUMINUM MIDFRAME</div>
          <div class="slot-preview">
            <div style="width: 220px; height: 380px; background: #94a3b8; border-radius: 24px; border: 4px solid #64748b;"></div>
          </div>
          <div style="font-size: 14px; color: #cbd5e1;">Structural Substrate with CNC Cavities</div>
        </div>

        <!-- Slot 2: OLED Display Panel -->
        <div class="mat-slot">
          <div class="slot-title">[02] SUPER RETINA XDR OLED DISPLAY</div>
          <div class="slot-preview">
            <div style="width: 220px; height: 380px; background: #020617; border-radius: 24px; border: 4px solid #334155;"></div>
          </div>
          <div style="font-size: 14px; color: #cbd5e1;">1.44mm Ultra-Thin Bezel + Dynamic Island</div>
        </div>

        <!-- Slot 3: A18 Pro Logic Board & Cowling -->
        <div class="mat-slot">
          <div class="slot-title">[03] APPLE A18 PRO LOGIC BOARD</div>
          <div class="slot-preview">
            <div style="width: 220px; height: 340px; background: #1e293b; border-radius: 12px; border: 4px solid #ca8a04;"></div>
          </div>
          <div style="font-size: 14px; color: #cbd5e1;">TSMC 3nm SoC + RF EMI Shielding Cans</div>
        </div>

        <!-- Slot 4: Steel-Cased Battery -->
        <div class="mat-slot">
          <div class="slot-title">[04] STEEL-JACKETED BATTERY PACK</div>
          <div class="slot-preview">
            <div style="width: 200px; height: 350px; background: #cbd5e1; border-radius: 14px; border: 3px solid #64748b;"></div>
          </div>
          <div style="font-size: 14px; color: #cbd5e1;">3,582 mAh Cell + 9V Electrochemical Release</div>
        </div>

        <!-- Slot 5: White Titanium Rear Glass -->
        <div class="mat-slot">
          <div class="slot-title">[05] WHITE TITANIUM FROSTED BACK GLASS</div>
          <div class="slot-preview">
            <div style="width: 220px; height: 380px; background: #f8fafc; border-radius: 24px; border: 4px solid #e2e8f0;"></div>
          </div>
          <div style="font-size: 14px; color: #cbd5e1;">Molded Camera Plateau + Mirror Silver Logo</div>
        </div>

        <!-- Slot 6: Modular Triple Camera & Tetraprism -->
        <div class="mat-slot">
          <div class="slot-title">[06] MODULAR TRIPLE CAMERA ARRAY</div>
          <div class="slot-preview">
            <div style="width: 220px; height: 220px; background: #0f172a; border-radius: 30px; border: 4px solid #475569;"></div>
          </div>
          <div style="font-size: 14px; color: #cbd5e1;">48MP Fusion + 5x Tetraprism Periscope</div>
        </div>
      </div>
    </body>
    </html>
    `;
    await page.setContent(matHtml);
    const outMat = path.join(TARGET_DIR, 'teardown_bench_mat_layout.jpg');
    await page.screenshot({ path: outMat });
    console.log('Saved:', outMat);
  }

  await browser.close();
  console.log('All photorealistic internal textures generated successfully!');
}

generatePhotorealisticTextures();

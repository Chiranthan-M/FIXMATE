import * as THREE from 'three';
import type { DeviceProfile, FixMateFrame } from '@fixmate/model';
import {
  DeviceBuilderContext,
  buildIPhone16Pro,
  buildGalaxyS24Ultra,
  buildPixel9Pro,
  buildOnePlus12,
  buildGalaxyM31s,
  buildMacBookAirM3,
  buildFrameworkLaptop16,
  buildPS5Slim,
  buildSteamDeckOLED,
  buildIPadProM4,
  buildAppleWatchUltra2,
  buildSonyWH1000XM5,
  buildAirPodsPro2,
  buildGoProHero12,
  buildDysonV15
} from './deviceBuilders';

/**
 * Creates high-contrast illuminated procedural screen canvas texture tailored to smartphone/tablet device type.
 */
export function createScreenTexture(profile: DeviceProfile): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallback = document.createElement('canvas');
    fallback.width = 32;
    fallback.height = 32;
    return new THREE.CanvasTexture(fallback);
  }

  const id = profile.id;
  const name = profile.name;

  if (id.includes('iphone-16-pro')) {
    // =========================================================================
    // AUTHENTIC OFFICIAL APPLE IPHONE 16 PRO DISPLAY WALLPAPER (MATCHING IMAGE 1)
    // Deep OLED true black with luminous titanium overlapping spheres & cyan neon rim
    // =========================================================================
    ctx.fillStyle = '#06080b';
    ctx.fillRect(0, 0, 1024, 2048);

    // Deep ambient radial glow behind spheres
    const ambientGrad = ctx.createRadialGradient(512, 1180, 80, 512, 1180, 720);
    ambientGrad.addColorStop(0, '#102a38');
    ambientGrad.addColorStop(0.35, '#0a1924');
    ambientGrad.addColorStop(0.70, '#060d14');
    ambientGrad.addColorStop(1, '#06080b');
    ctx.fillStyle = ambientGrad;
    ctx.beginPath();
    ctx.arc(512, 1180, 720, 0, Math.PI * 2);
    ctx.fill();

    // Primary overlapping titanium sphere rim (metallic dark titanium with subtle bronze falloff)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(512, 1150, 420, 510, 0, 0, Math.PI * 2);
    ctx.lineWidth = 140;
    const ringGrad = ctx.createLinearGradient(120, 650, 880, 1650);
    ringGrad.addColorStop(0, '#2e3a47');
    ringGrad.addColorStop(0.35, '#1e2630');
    ringGrad.addColorStop(0.70, '#11161d');
    ringGrad.addColorStop(1, '#06080b');
    ctx.strokeStyle = ringGrad;
    ctx.stroke();
    ctx.restore();

    // Signature radiant cyan/teal specular rim arc (Official iPhone 16 Pro wallpaper motif)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(512, 1130, 400, 490, -0.15, Math.PI * 0.85, Math.PI * 1.85);
    ctx.lineWidth = 10;
    const cyanGrad = ctx.createLinearGradient(280, 700, 750, 1150);
    cyanGrad.addColorStop(0, 'rgba(56, 189, 248, 0.98)');
    cyanGrad.addColorStop(0.4, 'rgba(34, 211, 238, 0.85)');
    cyanGrad.addColorStop(0.8, 'rgba(6, 182, 212, 0.35)');
    cyanGrad.addColorStop(1, 'rgba(6, 182, 212, 0.0)');
    ctx.strokeStyle = cyanGrad;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.restore();

    // Secondary intersecting sphere crescent (upper right)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(680, 780, 310, 360, 0.4, Math.PI * 0.5, Math.PI * 1.4);
    ctx.lineWidth = 6;
    const secondArcGrad = ctx.createLinearGradient(500, 600, 850, 1000);
    secondArcGrad.addColorStop(0, 'rgba(125, 211, 252, 0.90)');
    secondArcGrad.addColorStop(0.6, 'rgba(56, 189, 248, 0.40)');
    secondArcGrad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.strokeStyle = secondArcGrad;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.restore();

    // Dynamic Island pill at top center (x=512, y=105)
    const pillW = 290;
    const pillH = 76;
    const pillX = (1024 - pillW) / 2;
    const pillY = 92;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Dual optical apertures inside Dynamic Island (Front Camera + Face ID IR sensor)
    ctx.fillStyle = '#0b101b';
    ctx.beginPath();
    ctx.arc(pillX + 54, pillY + pillH / 2, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#080d15';
    ctx.beginPath();
    ctx.arc(pillX + pillW - 54, pillY + pillH / 2, 14, 0, Math.PI * 2);
    ctx.fill();

    // iOS Status Bar typography
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('9:41', 85, 138);

    // 5G & Battery Icons
    ctx.font = 'bold 32px monospace';
    ctx.fillText('5G', 810, 135);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(872, 110, 56, 30);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(876, 114, 48, 22);
    ctx.fillRect(928, 120, 5, 10);

    // Bottom Home Indicator Bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.beginPath();
    ctx.roundRect(322, 1990, 380, 10, 5);
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    return texture;
  }

  // 1. Wallpaper background tailored by device brand/type
  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 2048);
  if (id.includes('ipad')) {
    bgGrad.addColorStop(0, '#0c192c');
    bgGrad.addColorStop(0.5, '#1e1b4b');
    bgGrad.addColorStop(1, '#020617');
  } else if (id.includes('s24') || id.includes('m31s')) {
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(0.4, '#1e293b');
    bgGrad.addColorStop(0.8, '#0369a1');
    bgGrad.addColorStop(1, '#082f49');
  } else if (id.includes('pixel')) {
    bgGrad.addColorStop(0, '#1c1917');
    bgGrad.addColorStop(0.5, '#292524');
    bgGrad.addColorStop(1, '#0c0a09');
  } else if (id.includes('oneplus')) {
    bgGrad.addColorStop(0, '#064e3b');
    bgGrad.addColorStop(0.5, '#0f172a');
    bgGrad.addColorStop(1, '#020617');
  } else {
    // iPhone 16 Pro signature
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(0.3, '#1e293b');
    bgGrad.addColorStop(0.65, '#0f2942');
    bgGrad.addColorStop(1, '#020617');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 2048);

  // 2. Luminous sphere / abstract architectural ring motif
  ctx.save();
  const ringGrad = ctx.createRadialGradient(512, 1050, 80, 512, 1050, 500);
  ringGrad.addColorStop(0, 'rgba(56, 189, 248, 0.95)');
  ringGrad.addColorStop(0.4, 'rgba(37, 99, 235, 0.70)');
  ringGrad.addColorStop(0.7, 'rgba(129, 140, 248, 0.35)');
  ringGrad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(512, 1050, 500, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.30)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(512, 1050, 400, 440, 0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 3. Status Bar & UI
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('9:41', 90, 120);

  ctx.font = 'bold 34px monospace';
  ctx.fillText('5G', 810, 118);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(870, 92, 58, 32);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(874, 96, 50, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(928, 103, 6, 10);

  // 4. Punch hole / Dynamic Island
  if (id.includes('iphone-16-pro')) {
    const pillW = 320;
    const pillH = 76;
    const pillX = (1024 - pillW) / 2;
    const pillY = 90;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (id.includes('s24') || id.includes('pixel') || id.includes('oneplus') || id.includes('m31s')) {
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(512, 120, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // 5. Hardware Info & Diagnostic Badge
  const cardW = 860;
  const cardH = 260;
  const cardX = (1024 - cardW) / 2;
  const cardY = 320;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 32);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('FIXMATE 3D STUDIO • TELEMETRY LINK', cardX + 40, cardY + 65);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(name.toUpperCase(), cardX + 40, cardY + 128);

  ctx.fillStyle = '#22c55e';
  ctx.font = '600 28px monospace';
  ctx.fillText('STATUS: HARDWARE BUS NOMINAL • 60 FPS', cardX + 40, cardY + 185);

  // Bottom Home Bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.roundRect(312, 1990, 400, 10, 5);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
}

/**
 * Creates wide 16:10 laptop screen desktop canvas texture (MacBook Air / Framework 16).
 */
export function createLaptopScreenTexture(profile: DeviceProfile): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(document.createElement('canvas'));

  // Desktop Gradient Wallpaper
  const bgGrad = ctx.createLinearGradient(0, 0, 2048, 1280);
  bgGrad.addColorStop(0, '#0f172a');
  bgGrad.addColorStop(0.35, '#1e1b4b');
  bgGrad.addColorStop(0.7, '#312e81');
  bgGrad.addColorStop(1, '#020617');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 2048, 1280);

  // Luminous geometric artwork
  ctx.save();
  const aura = ctx.createRadialGradient(1024, 640, 100, 1024, 640, 800);
  aura.addColorStop(0, 'rgba(99, 102, 241, 0.45)');
  aura.addColorStop(0.5, 'rgba(56, 189, 248, 0.20)');
  aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 2048, 1280);
  ctx.restore();

  // Top Menu Bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(0, 0, 2048, 48);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(' FixMate Studio', 32, 33);
  ctx.font = '18px monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('File  Edit  View  Diagnostics  Telemetry  Window  Help', 240, 32);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('M3 PRO / OCTA-CORE HARDWARE ACTIVE • 100% HEALTH', 1400, 32);

  // Central Studio App Window
  const winW = 1400;
  const winH = 820;
  const winX = (2048 - winW) / 2;
  const winY = (1280 - winH) / 2 + 10;

  ctx.fillStyle = 'rgba(11, 15, 23, 0.94)';
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Window Title Bar
  ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, 54, [20, 20, 0, 0]);
  ctx.fill();

  // Window control dots
  const dotColors = ['#ef4444', '#f59e0b', '#22c55e'];
  dotColors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(winX + 28 + i * 24, winY + 27, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`${profile.name.toUpperCase()} • REAL-TIME HARDWARE KINEMATICS`, winX + 120, winY + 34);

  // Telemetry Cards
  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.fillRect(winX + 40, winY + 90, 620, 320);
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.5)';
  ctx.strokeRect(winX + 40, winY + 90, 620, 320);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('SUBSYSTEM STATUS: ALL BUSES NOMINAL', winX + 65, winY + 140);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px monospace';
  ctx.fillText('• CPU ARCHITECTURE: UNIFIED SILICON', winX + 65, winY + 190);
  ctx.fillText('• LIQUID RETINA DISPLAY: 60Hz P3 COLOR', winX + 65, winY + 230);
  ctx.fillText('• BATTERY DEGRADATION: 0.00% (NEW CELL)', winX + 65, winY + 270);
  ctx.fillText('• FORCE TOUCH SENSORS: 4/4 CALIBRATED', winX + 65, winY + 310);

  // Right card: 3D Studio HUD
  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.fillRect(winX + 700, winY + 90, 660, 320);
  ctx.strokeRect(winX + 700, winY + 90, 660, 320);
  ctx.fillStyle = '#22c55e';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('TEARDOWN KINEMATICS: SYNCHRONIZED', winX + 725, winY + 140);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px sans-serif';
  ctx.fillText('FixMate Universal Kinematic Scrubber linked to internal assembly.', winX + 725, winY + 190);
  ctx.fillText('Explore components in 360° orbital rotation.', winX + 725, winY + 230);

  // Bottom Dock
  const dockW = 600;
  const dockH = 68;
  const dockX = (2048 - dockW) / 2;
  const dockY = 1280 - dockH - 12;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.beginPath();
  ctx.roundRect(dockX, dockY, dockW, dockH, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
}

/**
 * Creates Steam Deck OLED SteamOS launcher canvas texture.
 */
export function createHandheldScreenTexture(profile: DeviceProfile): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(document.createElement('canvas'));

  // SteamOS Dark Gradient
  const grad = ctx.createLinearGradient(0, 0, 1280, 800);
  grad.addColorStop(0, '#0a0d14');
  grad.addColorStop(0.5, '#151b26');
  grad.addColorStop(1, '#07090e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 800);

  // Status Bar Top
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('STEAM DECK OLED • FIXMATE 3D HUD', 30, 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px sans-serif';
  ctx.fillText('9:41 AM', 1130, 40);
  ctx.fillStyle = '#22c55e';
  ctx.fillText('100%', 1220, 40);

  // SteamOS Game Hero Banner
  const cardW = 1220;
  const cardH = 460;
  const cardX = 30;
  const cardY = 70;
  const bannerGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  bannerGrad.addColorStop(0, '#1e293b');
  bannerGrad.addColorStop(0.4, '#0f172a');
  bannerGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = bannerGrad;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('FIXMATE HARDWARE LAB', cardX + 50, cardY + 90);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('VALVE STEAM DECK OLED 1TB EDITION', cardX + 50, cardY + 140);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '20px sans-serif';
  ctx.fillText('AMD Sephiroth 6nm APU • 90Hz HDR OLED • 50Wh Battery Cell', cardX + 50, cardY + 190);
  ctx.fillText('Dual Capacitive Thumbsticks • Custom SteamOS Linux Kernel', cardX + 50, cardY + 230);

  // Play Button
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.roundRect(cardX + 50, cardY + 280, 220, 60, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('▶ START TOUR', cardX + 85, cardY + 318);

  // Bottom Library Shelf Cards
  const shelfY = 560;
  for (let i = 0; i < 4; i++) {
    const sw = 280;
    const sx = 30 + i * 310;
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(sx, shelfY, sw, 190, 16);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px monospace';
    const titles = ['DISASSEMBLY', 'DIAGNOSTICS', 'SCHEMATICS', 'PARTS'];
    ctx.fillText(titles[i], sx + 25, shelfY + 45);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
}

/**
 * Creates Apple Watch Ultra 2 Modular OLED Watch Face canvas texture.
 */
export function createWatchFaceTexture(profile: DeviceProfile): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(document.createElement('canvas'));

  // True OLED Black Base
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 1024, 1200);

  // Perimeter Depth / Altitude Circular Gauge Ring (High-vis orange)
  ctx.strokeStyle = '#ff5722';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(512, 600, 480, -Math.PI * 0.8, Math.PI * 0.8);
  ctx.stroke();

  // Large Bold Digital Clock Time
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 180px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('09:41', 512, 540);

  ctx.fillStyle = '#ff5722';
  ctx.font = 'bold 48px monospace';
  ctx.fillText('ULTRA 2 • 3000 NITS', 512, 620);

  // Complications: Altitude, Compass, Depth
  const drawComplication = (x: number, y: number, label: string, val: string, color: string) => {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x - 140, y - 50, 280, 100, 24);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(label, x, y - 10);
    ctx.fillStyle = color;
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(val, x, y + 30);
  };

  drawComplication(260, 800, 'ALTITUDE', '8,420 FT', '#38bdf8');
  drawComplication(764, 800, 'DEPTH', '0.0 M', '#22c55e');
  drawComplication(512, 1000, 'S9 SiP HEALTH', 'NOMINAL', '#ff5722');

  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
}

/**
 * Creates battery pack warning and specifications label texture
 */
export function createBatteryLabelTexture(deviceName: string): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallback = document.createElement('canvas');
    fallback.width = 16;
    fallback.height = 16;
    return new THREE.CanvasTexture(fallback);
  }

  ctx.fillStyle = '#1e2430';
  ctx.fillRect(0, 0, 512, 1024);

  // Brushed texture lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 1024; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Warning Header
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(30, 50, 452, 60);
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('⚠ HIGH VOLTAGE LI-ION POWER CELL', 45, 90);

  // Specs
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('RECHARGEABLE POWER UNIT', 40, 170);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '22px monospace';
  ctx.fillText(`DEVICE: ${deviceName.toUpperCase()}`, 40, 220);
  ctx.fillText('VOLTAGE: 3.87V == 13.94 Wh', 40, 260);
  ctx.fillText('CAPACITY: HIGH-DENSITY CELL', 40, 300);

  // Warning Box
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 380, 432, 130);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px sans-serif';
  ctx.fillText('WARNING: Do not puncture or incinerate.', 55, 420);
  ctx.fillText('ESD and fire-safe workbench mandatory.', 55, 455);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('FIXMATE LAB CERTIFIED HARDWARE', 40, 570);
  ctx.fillStyle = '#22c55e';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('✓ 100% HEALTH • ZERO DEGRADATION', 40, 610);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Generates procedural high-resolution multi-layer PCB texture with gold/copper traces,
 * circular vias, stamped EMI shield cans, etched processor markings, and SMT capacitor arrays.
 */
export function createDetailedMotherboardTexture(
  deviceName: string,
  socName: string,
  theme: 'emerald' | 'sapphire' | 'obsidian' = 'obsidian'
): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallback = document.createElement('canvas');
    fallback.width = 16;
    fallback.height = 16;
    return new THREE.CanvasTexture(fallback);
  }

  // Solder mask base
  let baseColor = '#0b131c';
  let traceColor1 = '#ca8a04';
  let traceColor2 = '#eab308';
  if (theme === 'emerald') {
    baseColor = '#061d15';
    traceColor1 = '#059669';
    traceColor2 = '#eab308';
  } else if (theme === 'sapphire') {
    baseColor = '#081728';
    traceColor1 = '#0284c7';
    traceColor2 = '#f59e0b';
  }
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 1024, 1024);

  // Micro-texture ground plane noise
  const imgData = ctx.getImageData(0, 0, 1024, 1024);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * 8;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  // Circuit trace buses (horizontal, vertical, 45-deg angled routes)
  ctx.strokeStyle = traceColor1;
  ctx.lineWidth = 1.8;
  for (let y = 60; y < 980; y += 48) {
    ctx.beginPath();
    ctx.moveTo(30, y);
    ctx.lineTo(260, y);
    ctx.lineTo(320, y + 30);
    ctx.lineTo(520, y + 30);
    ctx.stroke();
  }

  ctx.strokeStyle = traceColor2;
  ctx.lineWidth = 1.4;
  for (let x = 80; x < 940; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x, 320);
    ctx.lineTo(x + 40, 360);
    ctx.lineTo(x + 40, 720);
    ctx.stroke();
  }

  // Circular Gold Vias
  ctx.fillStyle = '#ffd700';
  for (let vx = 40; vx < 980; vx += 36) {
    for (let vy = 40; vy < 980; vy += 36) {
      if ((vx + vy) % 72 === 0) {
        ctx.beginPath();
        ctx.arc(vx, vy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#050a10';
        ctx.beginPath();
        ctx.arc(vx, vy, 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd700';
      }
    }
  }

  // Stamped EMI Shield Cans
  const drawShield = (x: number, y: number, w: number, h: number, title: string, subtitle: string) => {
    const sGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    sGrad.addColorStop(0, '#64748b');
    sGrad.addColorStop(0.5, '#475569');
    sGrad.addColorStop(1, '#334155');
    ctx.fillStyle = sGrad;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Stamped micro-vent perforations
    ctx.fillStyle = '#1e293b';
    for (let px = x + 24; px < x + w - 20; px += 20) {
      for (let py = y + 24; py < y + h - 20; py += 20) {
        if ((px + py) % 40 === 0) {
          ctx.fillRect(px, py, 4, 4);
        }
      }
    }

    // Laser-etched chip text
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(title, x + 20, y + 42);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '16px monospace';
    ctx.fillText(subtitle, x + 20, y + 70);
    ctx.fillText('FIXMATE HW LAB • TELEMETRY LINK', x + 20, y + h - 18);
  };

  drawShield(60, 80, 420, 260, socName.toUpperCase(), '3nm SILICON • UNIFIED HIGH-SPEED BUS');
  drawShield(540, 80, 420, 260, 'LPDDR5X / UFS 4.0 STORAGE', '512GB NON-VOLATILE NVMe CACHE');
  drawShield(60, 400, 420, 240, 'POWER MANAGEMENT IC (PMIC)', 'DUAL BUCK REGULATOR • 98.4% EFFICIENCY');
  drawShield(540, 400, 420, 240, 'RF TRANSCEIVER & MODEM', '5G SUB-6GHz & mmWAVE • Wi-Fi 7');

  // Surface Mount SMT Capacitors (MLCC) & Resistors
  const drawSMDBank = (x: number, y: number, rows: number, cols: number) => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = x + c * 24;
        const cy = y + r * 14;
        // Ceramic body (tan)
        ctx.fillStyle = '#d4b996';
        ctx.fillRect(cx, cy, 14, 8);
        // Silver solder terminations
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(cx - 3, cy, 3, 8);
        ctx.fillRect(cx + 14, cy, 3, 8);
      }
    }
  };

  drawSMDBank(100, 680, 8, 12);
  drawSMDBank(460, 680, 8, 12);

  // High-Density B2B Connectors (Board-to-Board micro pin sockets)
  const drawB2B = (x: number, y: number, w: number, h: number, pins: number) => {
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#f59e0b';
    const pitch = (w - 20) / pins;
    for (let i = 0; i < pins; i++) {
      ctx.fillRect(x + 10 + i * pitch, y + 4, pitch * 0.6, 4);
      ctx.fillRect(x + 10 + i * pitch, y + h - 8, pitch * 0.6, 4);
    }
  };

  drawB2B(760, 680, 210, 40, 16);
  drawB2B(760, 750, 210, 40, 16);
  drawB2B(760, 820, 210, 40, 16);

  // Technical silkscreen typography
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`${deviceName.toUpperCase()} • LOGIC BOARD REV 4.2`, 80, 960);
  ctx.fillStyle = '#22c55e';
  ctx.fillText('STATUS: TELEMETRY LINK NOMINAL • NO FAULT DETECTED', 80, 995);

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates procedural authentic MagSafe copper induction coil texture with
 * 36 neodymium permanent magnets arranged radially in a ring and thermal graphite backing.
 */
export function createMagsafeCoilTexture(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(document.createElement('canvas'));

  // Dark graphite ferrite backing disc
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(256, 256, 250, 0, Math.PI * 2);
  ctx.fill();

  // Spiral Copper Induction Wire Turns (18 concentric wire turns)
  for (let r = 110; r <= 200; r += 5) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 10 === 0 ? '#f59e0b' : '#d97706';
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Dark insulation separation trench
    ctx.beginPath();
    ctx.arc(256, 256, r + 2.5, 0, Math.PI * 2);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }

  // Radial Neodymium Magnet Array Ring (Exactly 36 rectangular magnet segments)
  const magnetCount = 36;
  const innerR = 212;
  const outerR = 244;
  for (let i = 0; i < magnetCount; i++) {
    const a1 = (i / magnetCount) * Math.PI * 2 + 0.015;
    const a2 = ((i + 1) / magnetCount) * Math.PI * 2 - 0.015;

    ctx.beginPath();
    ctx.arc(256, 256, outerR, a1, a2);
    ctx.arc(256, 256, innerR, a2, a1, true);
    ctx.closePath();

    // Polished nickel metallic gradient
    const midAngle = (a1 + a2) / 2;
    const gx = 256 + Math.cos(midAngle) * 228;
    const gy = 256 + Math.sin(midAngle) * 228;
    const mGrad = ctx.createRadialGradient(gx, gy, 2, gx, gy, 20);
    mGrad.addColorStop(0, '#f8fafc');
    mGrad.addColorStop(0.5, '#cbd5e1');
    mGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = mGrad;
    ctx.fill();

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Orientation notch at 12 o'clock
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(256, 256 - outerR - 4, 3, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates procedural camera CMOS image sensor die texture with iridescent
 * photodiode pixel matrix and perimeter gold wire bonds.
 */
export function createCameraSensorTexture(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(document.createElement('canvas'));

  // Silicon substrate
  ctx.fillStyle = '#060a12';
  ctx.fillRect(0, 0, 256, 256);

  // Iridescent active pixel array with emerald/magenta specular shimmer
  const rad = ctx.createRadialGradient(128, 128, 10, 128, 128, 110);
  rad.addColorStop(0, '#065f46');
  rad.addColorStop(0.4, '#1e1b4b');
  rad.addColorStop(0.8, '#082f49');
  rad.addColorStop(1, '#020617');
  ctx.fillStyle = rad;
  ctx.fillRect(28, 28, 200, 200);

  // Micro-lens grid pattern
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 32; i < 224; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, 28);
    ctx.lineTo(i, 228);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(28, i);
    ctx.lineTo(228, i);
    ctx.stroke();
  }

  // Gold wire bond pads around edge
  ctx.fillStyle = '#ffd700';
  for (let p = 36; p < 224; p += 16) {
    ctx.fillRect(p, 16, 8, 8);
    ctx.fillRect(p, 232, 8, 8);
    ctx.fillRect(16, p, 8, 8);
    ctx.fillRect(232, p, 8, 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates procedural Torx / Pentalobe precision screw head texture.
 */
export function createScrewHeadTexture(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(document.createElement('canvas'));

  // Stainless steel beveled screw head
  const grad = ctx.createRadialGradient(64, 64, 5, 64, 64, 60);
  grad.addColorStop(0, '#f8fafc');
  grad.addColorStop(0.5, '#cbd5e1');
  grad.addColorStop(0.85, '#64748b');
  grad.addColorStop(1, '#334155');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();

  // Torx Plus 5-point star head slot
  ctx.fillStyle = '#0f172a';
  ctx.save();
  ctx.translate(64, 64);
  ctx.beginPath();
  const points = 5;
  const outerR = 26;
  const innerR = 12;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates procedural Frosted Satin Matte Back Glass texture with official brand emblem.
 */
export function createFrostedGlassBackTexture(
  profile: DeviceProfile
): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(document.createElement('canvas'));

  const id = profile.id;
  let baseColor = '#181b22';
  if (id.includes('iphone-16-pro')) baseColor = '#f3f4f6'; // White Titanium Signature Pearlescent Satin
  else if (id.includes('s24')) baseColor = '#1e2430';
  else if (id.includes('pixel')) baseColor = '#1c1917';
  else if (id.includes('oneplus')) baseColor = '#062820';
  else if (id.includes('playstation')) baseColor = '#f1f5f9';

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 1024, 2048);

  // Micro-noise grain for frosted glass dispersion
  const imgData = ctx.getImageData(0, 0, 1024, 2048);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * 6;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  // Brand emblem centered at (512, 1060)
  ctx.save();
  ctx.translate(512, 1060);

  if (id.includes('iphone') || id.includes('ipad') || id.includes('macbook') || id.includes('watch') || id.includes('airpods')) {
    // Apple logo in metallic silver
    ctx.scale(0.85, 0.85);
    ctx.fillStyle = id.includes('iphone-16-pro') ? 'rgba(100, 116, 139, 0.85)' : 'rgba(255, 255, 255, 0.35)';

    // Leaf
    ctx.beginPath();
    ctx.moveTo(0, -82);
    ctx.bezierCurveTo(20, -82, 34, -64, 34, -42);
    ctx.bezierCurveTo(16, -42, 0, -60, 0, -82);
    ctx.fill();

    // Apple body
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.bezierCurveTo(24, -32, 38, -20, 54, -20);
    ctx.bezierCurveTo(76, -20, 86, -4, 86, 26);
    ctx.bezierCurveTo(86, 54, 70, 78, 54, 78);
    ctx.bezierCurveTo(42, 78, 34, 68, 18, 68);
    ctx.bezierCurveTo(0, 68, -10, 78, -26, 78);
    ctx.bezierCurveTo(-46, 78, -62, 56, -62, 26);
    ctx.bezierCurveTo(-62, -4, -50, -20, -30, -20);
    ctx.bezierCurveTo(-16, -20, -4, -32, 0, -32);
    ctx.fill();

    // Bite cutout
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(68, 12, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  } else if (id.includes('s24') || id.includes('m31s')) {
    ctx.font = 'bold 44px sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.30)';
    ctx.textAlign = 'center';
    ctx.fillText('SAMSUNG', 0, 0);
  } else if (id.includes('pixel')) {
    ctx.font = 'bold 64px sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.textAlign = 'center';
    ctx.fillText('G', 0, 0);
  } else if (id.includes('oneplus')) {
    ctx.font = 'bold 54px sans-serif';
    ctx.fillStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.textAlign = 'center';
    ctx.fillText('1+', 0, 0);
  } else {
    ctx.font = 'bold 36px monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.textAlign = 'center';
    ctx.fillText(profile.name.toUpperCase(), 0, 0);
  }
  ctx.restore();

  // Subtle CE & FCC regulatory markings at bottom
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Designed by FixMate Hardware Engineering • Model A3102 • Assembled in Cleanroom', 512, 1960);

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates soft Gaussian-falloff ambient occlusion contact shadow texture for the workbench floor.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(document.createElement('canvas'));

  const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 240);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.88)');
  grad.addColorStop(0.35, 'rgba(2, 6, 23, 0.60)');
  grad.addColorStop(0.65, 'rgba(2, 6, 23, 0.22)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural Multi-Layer Hardware Model Instance.
 * Encapsulates the authentic 6 physical hardware layers tailored to each device form factor:
 * - Smartphones: iPhone 16 Pro, Galaxy S24 Ultra, Pixel 9 Pro, OnePlus 12, Galaxy M31s
 * - Tablets: iPad Pro 13" (M4)
 * - Laptops: MacBook Air 13" M3, Framework Laptop 16
 * - Consoles: PlayStation 5 Slim
 * - Handhelds: Steam Deck OLED
 * - Smartwatches: Apple Watch Ultra 2
 * - Earbuds: AirPods Pro 2 USB-C
 * - Headphones: Sony WH-1000XM5
 * - Action Cameras: GoPro HERO12 Black
 * - Appliances: Dyson V15 Detect
 */
export class ProceduralHardwareAssembly {
  group: THREE.Group;
  profile: DeviceProfile;

  // The 6 Distinct Physical Layers
  displayLayer: THREE.Group;
  midplateLayer: THREE.Group;
  motherboardLayer: THREE.Group;
  batteryLayer: THREE.Group;
  cameraLayer: THREE.Group;
  chassisLayer: THREE.Group;

  // Interactive Meshes
  interactiveMeshes: THREE.Mesh[] = [];

  // Set of component IDs handled inside this procedural model
  handledComponentIds: Set<string> = new Set();

  // Landing-only presentation flag. Never changes the shared kinematic profile.
  presentationMode = false;
  presentationDirection = -1;

  // Home and Displaced Z-Transforms (in mm)
  layerZOffsets = {
    display: { home: 0, exploded: 65 },
    midplate: { home: 0, exploded: 25 },
    motherboard: { home: 0, exploded: -28 },
    battery: { home: 0, exploded: -52 },
    camera: { home: 0, exploded: -72 },
    chassis: { home: 0, exploded: -94 }
  };

  constructor(profile: DeviceProfile) {
    this.profile = profile;
    this.group = new THREE.Group();
    this.group.name = `procedural-assembly-${profile.id}`;

    this.displayLayer = new THREE.Group();
    this.midplateLayer = new THREE.Group();
    this.motherboardLayer = new THREE.Group();
    this.batteryLayer = new THREE.Group();
    this.cameraLayer = new THREE.Group();
    this.chassisLayer = new THREE.Group();

    const devId = profile.id;

    const ctx: DeviceBuilderContext = {
      profile: this.profile,
      displayLayer: this.displayLayer,
      midplateLayer: this.midplateLayer,
      motherboardLayer: this.motherboardLayer,
      batteryLayer: this.batteryLayer,
      cameraLayer: this.cameraLayer,
      chassisLayer: this.chassisLayer,
      layerZOffsets: this.layerZOffsets,
      registerMesh: (mesh, componentId, layerKey) => this.registerMesh(mesh, componentId, layerKey),
      makeRoundedShape: (w, h, r) => this.makeRoundedShape(w, h, r),
      createScrewMesh: (radius, depth) => this.createScrewMesh(radius, depth)
    };

    if (devId.includes('playstation') || devId.includes('ps5')) {
      buildPS5Slim(ctx);
    } else if (devId.includes('macbook')) {
      buildMacBookAirM3(ctx);
    } else if (devId.includes('framework')) {
      buildFrameworkLaptop16(ctx);
    } else if (devId.includes('steam-deck')) {
      buildSteamDeckOLED(ctx);
    } else if (devId.includes('watch')) {
      buildAppleWatchUltra2(ctx);
    } else if (devId.includes('airpods')) {
      buildAirPodsPro2(ctx);
    } else if (devId.includes('wh-1000xm5') || devId.includes('headphone')) {
      buildSonyWH1000XM5(ctx);
    } else if (devId.includes('gopro')) {
      buildGoProHero12(ctx);
    } else if (devId.includes('dyson')) {
      buildDysonV15(ctx);
    } else if (devId.includes('ipad')) {
      buildIPadProM4(ctx);
    } else if (devId.includes('s24')) {
      buildGalaxyS24Ultra(ctx);
    } else if (devId.includes('pixel')) {
      buildPixel9Pro(ctx);
    } else if (devId.includes('oneplus')) {
      buildOnePlus12(ctx);
    } else if (devId.includes('m31s')) {
      buildGalaxyM31s(ctx);
    } else {
      buildIPhone16Pro(ctx);
    }

    this.group.add(this.displayLayer);
    this.group.add(this.midplateLayer);
    this.group.add(this.motherboardLayer);
    this.group.add(this.batteryLayer);
    this.group.add(this.cameraLayer);
    this.group.add(this.chassisLayer);
  }

  createScrewMesh(radius: number = 0.9, depth: number = 0.8): THREE.Mesh {
    const geom = new THREE.CylinderGeometry(radius, radius, depth, 16);
    const screwTex = createScrewHeadTexture();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: screwTex,
      metalness: 0.92,
      roughness: 0.30
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }

  private makeRoundedShape(w: number, h: number, r: number): THREE.Shape {
    const shape = new THREE.Shape();
    const hw = w / 2;
    const hh = h / 2;
    shape.moveTo(-hw + r, -hh);
    shape.lineTo(hw - r, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    shape.lineTo(hw, hh - r);
    shape.quadraticCurveTo(hw, hh, hw - r, hh);
    shape.lineTo(-hw + r, hh);
    shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
    shape.lineTo(-hw, -hh + r);
    shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return shape;
  }

  private registerMesh(mesh: THREE.Mesh, componentId: string, layerKey: string) {
    mesh.userData = { componentId, layerKey };
    this.interactiveMeshes.push(mesh);
    this.handledComponentIds.add(componentId);
  }

  // =========================================================================
  // 1. LAPTOP FORM FACTOR (MacBook Air 13 M3, Framework Laptop 16)
  // =========================================================================
  private buildLaptopModel() {
    const { width, height, thickness } = this.profile.nominalDimensions;
    const isMba = this.profile.id.includes('macbook');
    const lidCompId = isMba ? 'mba13-display-lid' : 'fw16-display-lid';
    const deckCompId = isMba ? 'mba13-trackpad' : 'fw16-keyboard-deck';
    const boardCompId = isMba ? 'mba13-m3-logic-board' : 'fw16-motherboard';
    const batCompId = isMba ? 'mba13-battery' : 'fw16-battery';
    const baseCompId = isMba ? 'mba13-top-case' : 'fw16-main-chassis';
    const botCompId = isMba ? 'mba13-bottom-plate' : 'fw16-bottom-cover';

    // Layer 1: Display Lid Assembly (Opens forward along +Z)
    this.layerZOffsets.display = { home: 1.5, exploded: 75 };
    this.displayLayer.position.z = this.layerZOffsets.display.home;

    const lidShape = this.makeRoundedShape(width - 2, height - 2, 6.0);
    const lidGeom = new THREE.ExtrudeGeometry(lidShape, { depth: 2.2, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
    lidGeom.center();
    const lidTex = createLaptopScreenTexture(this.profile);
    const lidMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: lidTex, roughness: 0.46, metalness: 0.2, emissive: new THREE.Color(0x38bdf8), emissiveIntensity: 0.15 });
    const lidMesh = new THREE.Mesh(lidGeom, lidMat);
    lidMesh.castShadow = true;
    this.displayLayer.add(lidMesh);
    this.registerMesh(lidMesh, lidCompId, 'display');

    // Camera Notch on top bezel
    const notchGeom = new THREE.BoxGeometry(28, 4, 0.4);
    const notchMat = new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.6 });
    const notchMesh = new THREE.Mesh(notchGeom, notchMat);
    notchMesh.position.set(0, height / 2 - 5, 1.2);
    this.displayLayer.add(notchMesh);

    // Layer 2: Keyboard & Trackpad Deck (Midplate)
    this.layerZOffsets.midplate = { home: 0.5, exploded: 30 };
    this.midplateLayer.position.z = this.layerZOffsets.midplate.home;

    // Recessed Keyboard Deck
    const kbW = width * 0.86;
    const kbH = height * 0.48;
    const kbGeom = new THREE.BoxGeometry(kbW, kbH, 0.8);
    const kbMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
    const kbMesh = new THREE.Mesh(kbGeom, kbMat);
    kbMesh.position.set(0, height * 0.18, 0);
    this.midplateLayer.add(kbMesh);

    // Keyboard Key Rows
    const keyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.60 });
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 14; c++) {
        const kw = (kbW - 30) / 14;
        const kh = (kbH - 20) / 5;
        const key = new THREE.Mesh(new THREE.BoxGeometry(kw - 1.5, kh - 1.5, 0.5), keyMat);
        key.position.set(-kbW / 2 + 15 + c * kw + kw / 2, kbH / 2 - 10 - r * kh - kh / 2 + height * 0.18, 0.5);
        this.midplateLayer.add(key);
      }
    }

    // Force Touch Glass Trackpad
    const padW = width * 0.42;
    const padH = height * 0.34;
    const padGeom = new THREE.BoxGeometry(padW, padH, 0.6);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.40 });
    const padMesh = new THREE.Mesh(padGeom, padMat);
    padMesh.position.set(0, -height * 0.26, 0);
    this.midplateLayer.add(padMesh);
    this.registerMesh(padMesh, deckCompId, 'midplate');

    // Layer 3: Logic Board PCB
    this.layerZOffsets.motherboard = { home: -0.8, exploded: -28 };
    this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home;

    const boardW = width * 0.70;
    const boardH = height * 0.36;
    const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.2);
    const mbTex = createDetailedMotherboardTexture(this.profile.name, isMba ? 'APPLE M3 UNIFIED SILICON' : 'AMD RYZEN 7040 OCTA-CORE', 'obsidian');
    const boardMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: mbTex, roughness: 0.42, metalness: 0.35 });
    const boardMesh = new THREE.Mesh(boardGeom, boardMat);
    boardMesh.position.set(0, height * 0.22, 0);
    this.motherboardLayer.add(boardMesh);
    this.registerMesh(boardMesh, boardCompId, 'motherboard');

    // CPU SoC Laser Heat Spreader
    const socGeom = new THREE.BoxGeometry(32, 32, 1.4);
    const socMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.40 });
    const socMesh = new THREE.Mesh(socGeom, socMat);
    socMesh.position.set(0, height * 0.22, 0.8);
    this.motherboardLayer.add(socMesh);

    // Copper Heat Pipes / Cooling Fins
    const pipeGeom = new THREE.BoxGeometry(boardW * 0.85, 8, 1.0);
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.90, roughness: 0.35 });
    const pipe = new THREE.Mesh(pipeGeom, pipeMat);
    pipe.position.set(0, height * 0.22, 0.7);
    this.motherboardLayer.add(pipe);

    // Layer 4: Multi-Cell Laptop Battery Pack
    this.layerZOffsets.battery = { home: -1.6, exploded: -55 };
    this.batteryLayer.position.z = this.layerZOffsets.battery.home;

    const batW = width * 0.84;
    const batH = height * 0.44;
    const batGeom = new THREE.BoxGeometry(batW, batH, 3.5);
    const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: createBatteryLabelTexture(this.profile.name) });
    const batMesh = new THREE.Mesh(batGeom, batMat);
    batMesh.position.set(0, -height * 0.20, 0);
    this.batteryLayer.add(batMesh);
    this.registerMesh(batMesh, batCompId, 'battery');

    // 4 Distinct Cell Dividers
    for (let i = 0; i < 4; i++) {
      const cellW = (batW - 20) / 4;
      const cellGeom = new THREE.BoxGeometry(cellW - 3, batH - 8, 0.8);
      const cellMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.7 });
      const cell = new THREE.Mesh(cellGeom, cellMat);
      cell.position.set(-batW / 2 + 10 + i * cellW + cellW / 2, -height * 0.20, 1.8);
      this.batteryLayer.add(cell);
    }

    // Layer 5: I/O Ports & Peripheral Modules
    this.layerZOffsets.camera = { home: -2.0, exploded: -75 };
    this.cameraLayer.position.z = this.layerZOffsets.camera.home;

    [-width / 2 + 3, width / 2 - 3].forEach((px) => {
      const portGeom = new THREE.BoxGeometry(4, 28, 4);
      const portMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.38 });
      const port = new THREE.Mesh(portGeom, portMat);
      port.position.set(px, height * 0.28, 0);
      this.cameraLayer.add(port);
    });

    // Layer 6: Chassis Frame & Bottom Cover Plate
    this.layerZOffsets.chassis = { home: -3.0, exploded: -95 };
    this.chassisLayer.position.z = this.layerZOffsets.chassis.home;

    const baseShape = this.makeRoundedShape(width, height, 6.0);
    const baseGeom = new THREE.ExtrudeGeometry(baseShape, { depth: thickness * 0.6, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
    baseGeom.center();
    const baseColor = isMba ? 0x94a3b8 : 0x64748b;
    const baseMat = new THREE.MeshStandardMaterial({ color: baseColor, metalness: 0.65, roughness: 0.38 });
    const baseMesh = new THREE.Mesh(baseGeom, baseMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    this.chassisLayer.add(baseMesh);
    this.registerMesh(baseMesh, baseCompId, 'frame');

    // Bottom Pentalobe Screws
    [
      { x: -width * 0.46, y: height * 0.44 },
      { x: width * 0.46, y: height * 0.44 },
      { x: -width * 0.46, y: -height * 0.44 },
      { x: width * 0.46, y: -height * 0.44 }
    ].forEach((sp) => {
      const screw = this.createScrewMesh(1.2, 0.8);
      screw.position.set(sp.x, sp.y, -thickness * 0.35);
      this.chassisLayer.add(screw);
    });

    // 4 Rubber Feet on bottom
    const footMat = new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.85 });
    [
      { x: -width * 0.42, y: height * 0.42 },
      { x: width * 0.42, y: height * 0.42 },
      { x: -width * 0.42, y: -height * 0.42 },
      { x: width * 0.42, y: -height * 0.42 }
    ].forEach((fp) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1.2, 20), footMat);
      foot.rotation.x = Math.PI / 2;
      foot.position.set(fp.x, fp.y, -thickness * 0.35);
      this.chassisLayer.add(foot);
    });

    // Register bottom plate
    this.handledComponentIds.add(botCompId);
  }

  // =========================================================================
  // 2. CONSOLE FORM FACTOR (PlayStation 5 Slim)
  // =========================================================================
  private buildConsoleModel() {
    const { width, height, thickness } = this.profile.nominalDimensions;

    // Layer 1: Curved White Left Wing Faceplate
    this.layerZOffsets.display = { home: 18, exploded: 90 };
    this.displayLayer.position.z = this.layerZOffsets.display.home;

    const wingGeom = new THREE.BoxGeometry(width * 0.15, height * 0.95, thickness * 0.92);
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.15, roughness: 0.40 });
    const leftWing = new THREE.Mesh(wingGeom, wingMat);
    leftWing.position.set(-width * 0.48, 0, 0);
    leftWing.castShadow = true;
    this.displayLayer.add(leftWing);
    this.registerMesh(leftWing, 'ps5-left-panels', 'display');

    // Layer 2: Modular Ultra HD Blu-ray Optical Disc Drive
    this.layerZOffsets.midplate = { home: 6, exploded: 40 };
    this.midplateLayer.position.z = this.layerZOffsets.midplate.home;

    const driveGeom = new THREE.BoxGeometry(width * 0.35, height * 0.48, thickness * 0.65);
    const driveMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.80, roughness: 0.40 });
    const driveMesh = new THREE.Mesh(driveGeom, driveMat);
    driveMesh.position.set(width * 0.28, -height * 0.16, 0);
    this.midplateLayer.add(driveMesh);
    this.registerMesh(driveMesh, 'ps5-bluray-drive', 'midplate');

    // Disc Slot Aperture
    const slotGeom = new THREE.BoxGeometry(width * 0.36, 3.5, thickness * 0.55);
    const slotMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
    const slot = new THREE.Mesh(slotGeom, slotMat);
    slot.position.set(width * 0.28, -height * 0.16, 0);
    this.midplateLayer.add(slot);

    // Layer 3: Oberon Plus 6nm APU Mainboard
    this.layerZOffsets.motherboard = { home: 0, exploded: -25 };
    this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home;

    const apuBoardGeom = new THREE.BoxGeometry(width * 0.45, height * 0.75, thickness * 0.70);
    const mbTex = createDetailedMotherboardTexture('PlayStation 5 Slim', 'AMD OBERON PLUS 6nm APU', 'emerald');
    const apuBoardMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: mbTex, roughness: 0.42, metalness: 0.35 });
    const apuMesh = new THREE.Mesh(apuBoardGeom, apuBoardMat);
    apuMesh.position.set(0, height * 0.05, 0);
    this.motherboardLayer.add(apuMesh);
    this.registerMesh(apuMesh, 'ps5-apu-motherboard', 'motherboard');

    // Giant APU Die & Heatsink Base
    const dieGeom = new THREE.BoxGeometry(26, 26, thickness * 0.4);
    const dieMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.90, roughness: 0.35 });
    const die = new THREE.Mesh(dieGeom, dieMat);
    die.position.set(0, height * 0.10, 0);
    this.motherboardLayer.add(die);

    // Layer 4: 372W Internal Switched Mode Power Supply Unit
    this.layerZOffsets.battery = { home: -8, exploded: -55 };
    this.batteryLayer.position.z = this.layerZOffsets.battery.home;

    const psuGeom = new THREE.BoxGeometry(width * 0.50, height * 0.35, thickness * 0.50);
    const psuMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.45 });
    const psuMesh = new THREE.Mesh(psuGeom, psuMat);
    psuMesh.position.set(0, -height * 0.28, 0);
    this.batteryLayer.add(psuMesh);
    this.registerMesh(psuMesh, 'ps5-power-supply', 'battery');

    // Layer 5: 120mm Centrifugal Blower Cooling Fan
    this.layerZOffsets.camera = { home: 10, exploded: 60 };
    this.cameraLayer.position.z = this.layerZOffsets.camera.home;

    const fanR = Math.min(width * 0.5, thickness * 0.4);
    const fanGeom = new THREE.CylinderGeometry(fanR, fanR, 38, 36);
    const fanMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
    const fanMesh = new THREE.Mesh(fanGeom, fanMat);
    fanMesh.rotation.z = Math.PI / 2;
    fanMesh.position.set(0, height * 0.26, 0);
    this.cameraLayer.add(fanMesh);
    this.registerMesh(fanMesh, 'ps5-fan-assembly', 'camera');

    // Aerodynamic Curved Centrifugal Fan Blades
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(fanR * 0.65, 1.4, 30), bladeMat);
      blade.position.set(Math.cos(a) * fanR * 0.45, height * 0.26 + Math.sin(a) * fanR * 0.45, 0);
      blade.rotation.z = a + 0.35;
      this.cameraLayer.add(blade);
    }

    // Layer 6: Black High-Gloss Central Spine Core & Right Wing
    this.layerZOffsets.chassis = { home: -15, exploded: -95 };
    this.chassisLayer.position.z = this.layerZOffsets.chassis.home;

    const spineGeom = new THREE.BoxGeometry(width * 0.65, height, thickness);
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.40, metalness: 0.3 });
    const spineMesh = new THREE.Mesh(spineGeom, spineMat);
    this.chassisLayer.add(spineMesh);
    this.registerMesh(spineMesh, 'ps5-central-chassis', 'frame');

    // Right Curved Wing
    const rightWing = new THREE.Mesh(wingGeom, wingMat);
    rightWing.position.set(width * 0.48, 0, 0);
    this.chassisLayer.add(rightWing);
    this.registerMesh(rightWing, 'ps5-right-panels', 'frame');

    // Glowing Blue LED Light Fins
    const finMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.8 });
    const fin1 = new THREE.Mesh(new THREE.BoxGeometry(2, height * 0.9, 4), finMat);
    fin1.position.set(-width * 0.32, 0, thickness * 0.48);
    this.chassisLayer.add(fin1);
    const fin2 = new THREE.Mesh(new THREE.BoxGeometry(2, height * 0.9, 4), finMat);
    fin2.position.set(width * 0.32, 0, thickness * 0.48);
    this.chassisLayer.add(fin2);
  }

  // =========================================================================
  // 3. HANDHELD CONSOLE (Valve Steam Deck OLED)
  // =========================================================================
  private buildHandheldModel() {
    const { width, height, thickness } = this.profile.nominalDimensions;

    // Layer 1: 7.4" OLED Screen
    this.layerZOffsets.display = { home: 1.5, exploded: 65 };
    this.displayLayer.position.z = this.layerZOffsets.display.home;

    const screenW = width * 0.58;
    const screenH = height * 0.78;
    const screenGeom = new THREE.BoxGeometry(screenW, screenH, 1.4);
    const screenTex = createHandheldScreenTexture(this.profile);
    const screenMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: screenTex, roughness: 0.46, metalness: 0.2, emissive: new THREE.Color(0x38bdf8), emissiveIntensity: 0.15 });
    const screenMesh = new THREE.Mesh(screenGeom, screenMat);
    this.displayLayer.add(screenMesh);
    this.registerMesh(screenMesh, 'sd-oled-screen', 'display');

    // Layer 2: Magnesium Midframe & Thumbsticks / Trackpads
    this.layerZOffsets.midplate = { home: 0.5, exploded: 25 };
    this.midplateLayer.position.z = this.layerZOffsets.midplate.home;

    const stickMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
    [-width * 0.38, width * 0.38].forEach((sx) => {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 8, 24), stickMat);
      stick.rotation.x = Math.PI / 2;
      stick.position.set(sx, sx < 0 ? 15 : 0, 4);
      this.midplateLayer.add(stick);

      // Trackpad
      const pad = new THREE.Mesh(new THREE.BoxGeometry(24, 24, 1.2), stickMat);
      pad.position.set(sx < 0 ? sx + 16 : sx - 16, -10, 2);
      this.midplateLayer.add(pad);
    });
    this.registerMesh(this.midplateLayer.children[0] as THREE.Mesh, 'sd-thumbsticks', 'midplate');

    // Layer 3: AMD Sephiroth APU Motherboard & Fan
    this.layerZOffsets.motherboard = { home: -1.0, exploded: -28 };
    this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home;

    const mbGeom = new THREE.BoxGeometry(width * 0.55, height * 0.65, 1.4);
    const mbTex = createDetailedMotherboardTexture('Steam Deck OLED', 'AMD SEPHIROTH 6nm APU', 'obsidian');
    const mbMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: mbTex, roughness: 0.42, metalness: 0.35 });
    const mbMesh = new THREE.Mesh(mbGeom, mbMat);
    this.motherboardLayer.add(mbMesh);
    this.registerMesh(mbMesh, 'sd-motherboard-fan', 'motherboard');

    // Micro Blower Fan
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 5, 24), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 }));
    fan.rotation.x = Math.PI / 2;
    fan.position.set(width * 0.12, 10, 2);
    this.motherboardLayer.add(fan);

    // Layer 4: 50Wh L-Shaped Battery Pack
    this.layerZOffsets.battery = { home: -2.0, exploded: -55 };
    this.batteryLayer.position.z = this.layerZOffsets.battery.home;

    const batGeom = new THREE.BoxGeometry(width * 0.40, height * 0.60, 4.0);
    const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: createBatteryLabelTexture(this.profile.name) });
    const batMesh = new THREE.Mesh(batGeom, batMat);
    batMesh.position.set(-width * 0.12, -4, 0);
    this.batteryLayer.add(batMesh);
    this.registerMesh(batMesh, 'sd-battery', 'battery');

    // Layer 5: Magnesium EMI Shield & Top Triggers
    this.layerZOffsets.camera = { home: -2.5, exploded: -75 };
    this.cameraLayer.position.z = this.layerZOffsets.camera.home;

    const shieldGeom = new THREE.BoxGeometry(width * 0.50, height * 0.60, 0.8);
    const shieldMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.38 });
    const shieldMesh = new THREE.Mesh(shieldGeom, shieldMat);
    this.cameraLayer.add(shieldMesh);
    this.registerMesh(shieldMesh, 'sd-emi-shield', 'camera');

    // Layer 6: Chassis Frame with Ergonomic Handgrips & Rear Shell
    this.layerZOffsets.chassis = { home: -3.5, exploded: -95 };
    this.chassisLayer.position.z = this.layerZOffsets.chassis.home;

    const frontChassisGeom = new THREE.BoxGeometry(width, height, thickness * 0.7);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.35 });
    const frontChassis = new THREE.Mesh(frontChassisGeom, bodyMat);
    frontChassis.castShadow = true;
    this.chassisLayer.add(frontChassis);
    this.registerMesh(frontChassis, 'sd-front-chassis', 'frame');

    const backShell = new THREE.Mesh(new THREE.BoxGeometry(width - 4, height - 4, 3), bodyMat);
    backShell.position.z = -thickness * 0.35;
    this.chassisLayer.add(backShell);
    this.registerMesh(backShell, 'sd-back-shell', 'frame');
  }

  // =========================================================================
  // 4. SMARTWATCH FORM FACTOR (Apple Watch Ultra 2)
  // =========================================================================
  private buildSmartwatchModel() {
    const { width, height, thickness } = this.profile.nominalDimensions;

    // Layer 1: Flat Sapphire Display
    this.layerZOffsets.display = { home: 1.2, exploded: 45 };
    this.displayLayer.position.z = this.layerZOffsets.display.home;

    const shape = this.makeRoundedShape(width - 2, height - 2, 8.0);
    const dispGeom = new THREE.ExtrudeGeometry(shape, { depth: 1.5, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.3, bevelThickness: 0.3 });
    dispGeom.center();
    const watchTex = createWatchFaceTexture(this.profile);
    const dispMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: watchTex, roughness: 0.46, metalness: 0.2, emissive: new THREE.Color(0xff5722), emissiveIntensity: 0.15 });
    const dispMesh = new THREE.Mesh(dispGeom, dispMat);
    this.displayLayer.add(dispMesh);
    this.registerMesh(dispMesh, 'awu2-display', 'display');

    // Layer 2: Midplate & Antenna Ring
    this.layerZOffsets.midplate = { home: 0.4, exploded: 20 };
    this.midplateLayer.position.z = this.layerZOffsets.midplate.home;

    const midGeom = new THREE.BoxGeometry(width - 4, height - 4, 0.8);
    const midMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.48 });
    const midMesh = new THREE.Mesh(midGeom, midMat);
    this.midplateLayer.add(midMesh);

    // Layer 3: S9 SiP (System in Package)
    this.layerZOffsets.motherboard = { home: -0.8, exploded: -18 };
    this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home;

    const s9Geom = new THREE.BoxGeometry(width * 0.65, height * 0.65, 1.2);
    const s9Tex = createDetailedMotherboardTexture('Apple Watch Ultra 2', 'APPLE S9 SiP', 'obsidian');
    const s9Mat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: s9Tex, roughness: 0.42, metalness: 0.35 });
    const s9Mesh = new THREE.Mesh(s9Geom, s9Mat);
    this.motherboardLayer.add(s9Mesh);
    this.registerMesh(s9Mesh, 'awu2-s9-sip', 'motherboard');

    // Layer 4: 564 mAh Li-ion Battery
    this.layerZOffsets.battery = { home: -1.8, exploded: -35 };
    this.batteryLayer.position.z = this.layerZOffsets.battery.home;

    const batGeom = new THREE.BoxGeometry(width * 0.55, height * 0.55, 3.0);
    const batMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.40 });
    const batMesh = new THREE.Mesh(batGeom, batMat);
    this.batteryLayer.add(batMesh);
    this.registerMesh(batMesh, 'awu2-battery', 'battery');

    // Layer 5: Taptic Engine & Controls (Crown / Action Button)
    this.layerZOffsets.camera = { home: -2.4, exploded: -50 };
    this.cameraLayer.position.z = this.layerZOffsets.camera.home;

    const tapticGeom = new THREE.BoxGeometry(width * 0.40, 10, 2.5);
    const tapticMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.38 });
    const tapticMesh = new THREE.Mesh(tapticGeom, tapticMat);
    tapticMesh.position.set(0, -height * 0.25, 0);
    this.cameraLayer.add(tapticMesh);
    this.registerMesh(tapticMesh, 'awu2-taptic-engine', 'camera');

    // International Orange Action Button on Left
    const actBtn = new THREE.Mesh(new THREE.BoxGeometry(1.5, 12, 4), new THREE.MeshStandardMaterial({ color: 0xff5722, metalness: 0.6, roughness: 0.46 }));
    actBtn.position.set(-width / 2 - 0.8, 0, 0);
    this.cameraLayer.add(actBtn);

    // Digital Crown on Right
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 3.5, 24), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.38 }));
    crown.rotation.z = Math.PI / 2;
    crown.position.set(width / 2 + 1.8, 6, 0);
    this.cameraLayer.add(crown);

    // Layer 6: Titanium Unibody Case & Ceramic Back
    this.layerZOffsets.chassis = { home: -3.2, exploded: -65 };
    this.chassisLayer.position.z = this.layerZOffsets.chassis.home;

    const caseShape = this.makeRoundedShape(width, height, 9.0);
    const caseGeom = new THREE.ExtrudeGeometry(caseShape, { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.6, bevelThickness: 0.6 });
    caseGeom.center();
    const caseMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.70, roughness: 0.38 });
    const caseMesh = new THREE.Mesh(caseGeom, caseMat);
    this.chassisLayer.add(caseMesh);
    this.registerMesh(caseMesh, 'awu2-titanium-case', 'frame');

    // Zirconia Ceramic Sensor Back
    const backGeom = new THREE.CylinderGeometry(15, 15, 1.6, 32);
    const backMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.40, metalness: 0.3 });
    const backMesh = new THREE.Mesh(backGeom, backMat);
    backMesh.rotation.x = Math.PI / 2;
    backMesh.position.set(0, 0, -thickness / 2 - 0.8);
    this.chassisLayer.add(backMesh);
    this.registerMesh(backMesh, 'awu2-ceramic-back', 'frame');
  }

  // =========================================================================
  // 5. WIRELESS EARBUDS (AirPods Pro 2 USB-C)
  // =========================================================================
  private buildEarbudsModel() {
    const { width, height, thickness } = this.profile.nominalDimensions;

    // Layer 1: Magnetic Case Lid
    this.layerZOffsets.display = { home: height * 0.35, exploded: height * 0.35 + 40 };
    this.displayLayer.position.z = 0;
    this.displayLayer.position.y = this.layerZOffsets.display.home;

    const lidShape = this.makeRoundedShape(width, height * 0.35, width * 0.25);
    const lidGeom = new THREE.ExtrudeGeometry(lidShape, { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 1.0, bevelThickness: 1.0 });
    lidGeom.center();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.46, metalness: 0.15 });
    const lidMesh = new THREE.Mesh(lidGeom, whiteMat);
    this.displayLayer.add(lidMesh);
    this.registerMesh(lidMesh, 'app2-case-lid', 'display');

    // Layer 2: Dual AirPods Pro Earbuds (hovering / exploding upward)
    this.layerZOffsets.midplate = { home: 0, exploded: 50 };
    this.midplateLayer.position.z = 0;
    this.midplateLayer.position.y = this.layerZOffsets.midplate.home;

    [-14, 14].forEach((ex) => {
      // Stem
      const stemGeom = new THREE.CylinderGeometry(2.4, 2.4, 24, 16);
      const stem = new THREE.Mesh(stemGeom, whiteMat);
      stem.position.set(ex, 5, 0);
      this.midplateLayer.add(stem);

      // Head & Silicone Tip
      const headGeom = new THREE.SphereGeometry(6.5, 16, 16);
      const head = new THREE.Mesh(headGeom, whiteMat);
      head.position.set(ex, 17, 3);
      this.midplateLayer.add(head);

      const tipGeom = new THREE.ConeGeometry(4.5, 6, 16);
      const tipMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
      const tip = new THREE.Mesh(tipGeom, tipMat);
      tip.rotation.x = Math.PI / 2;
      tip.position.set(ex, 17, 9);
      this.midplateLayer.add(tip);
    });
    this.registerMesh(this.midplateLayer.children[0] as THREE.Mesh, 'app2-earbuds-pair', 'midplate');

    // Layer 3: Logic Board & Find My Transducer
    this.layerZOffsets.motherboard = { home: -1.0, exploded: -20 };
    this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home;

    const boardGeom = new THREE.BoxGeometry(width * 0.7, 10, 4);
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.55 });
    const boardMesh = new THREE.Mesh(boardGeom, boardMat);
    boardMesh.position.set(0, -height * 0.25, 0);
    this.motherboardLayer.add(boardMesh);
    this.registerMesh(boardMesh, 'app2-usbc-board', 'motherboard');

    // Layer 4: Cylindrical Battery Cell
    this.layerZOffsets.battery = { home: -2.0, exploded: -35 };
    this.batteryLayer.position.z = this.layerZOffsets.battery.home;

    const batGeom = new THREE.CylinderGeometry(6, 6, 28, 20);
    const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.46 });
    const batMesh = new THREE.Mesh(batGeom, batMat);
    batMesh.rotation.z = Math.PI / 2;
    batMesh.position.set(0, -6, 0);
    this.batteryLayer.add(batMesh);
    this.registerMesh(batMesh, 'app2-case-battery', 'battery');

    // Layer 5: Metal Lanyard Loop Anchor & Front LED
    this.layerZOffsets.camera = { home: 0, exploded: 0 };
    const lanyardGeom = new THREE.TorusGeometry(3.0, 0.8, 12, 24);
    const lanyardMat = new THREE.MeshStandardMaterial({ color: 0xa8b0bd, metalness: 0.92, roughness: 0.45 });
    const lanyard = new THREE.Mesh(lanyardGeom, lanyardMat);
    lanyard.rotation.y = Math.PI / 2;
    lanyard.position.set(width / 2 + 1.2, -6, 0);
    this.cameraLayer.add(lanyard);

    // Front Status LED dot
    const ledGeom = new THREE.CylinderGeometry(0.8, 0.8, 0.4, 16);
    const ledMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.9 });
    const led = new THREE.Mesh(ledGeom, ledMat);
    led.rotation.x = Math.PI / 2;
    led.position.set(0, -2, thickness / 2 + 0.5);
    this.cameraLayer.add(led);

    // Layer 6: Lower Case Body
    this.layerZOffsets.chassis = { home: -height * 0.15, exploded: -height * 0.15 - 35 };
    this.chassisLayer.position.y = this.layerZOffsets.chassis.home;

    const bodyShape = this.makeRoundedShape(width, height * 0.70, width * 0.25);
    const bodyGeom = new THREE.ExtrudeGeometry(bodyShape, { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 1.0, bevelThickness: 1.0 });
    bodyGeom.center();
    const bodyMesh = new THREE.Mesh(bodyGeom, whiteMat);
    this.chassisLayer.add(bodyMesh);
    this.registerMesh(bodyMesh, 'app2-case-body', 'frame');

    // USB-C Port
    const usbcGeom = new THREE.BoxGeometry(7, 1.2, 2.8);
    const usbc = new THREE.Mesh(usbcGeom, lanyardMat);
    usbc.position.set(0, -height * 0.35 - 0.4, 0);
    this.chassisLayer.add(usbc);
  }

  // =========================================================================
  // 6. HEADPHONES (Sony WH-1000XM5)
  // =========================================================================
  private buildHeadphonesModel() {
    const { width, height, thickness } = this.profile.nominalDimensions;

    // Layer 1: Memory Foam Ear Cushions
    this.layerZOffsets.display = { home: 12, exploded: 65 };
    this.displayLayer.position.z = this.layerZOffsets.display.home;

    const cushionMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
    [-width * 0.35, width * 0.35].forEach((cx) => {
      const ringGeom = new THREE.TorusGeometry(28, 8, 16, 32);
      const ring = new THREE.Mesh(ringGeom, cushionMat);
      ring.position.set(cx, -height * 0.15, 0);
      this.displayLayer.add(ring);
    });
    this.registerMesh(this.displayLayer.children[0] as THREE.Mesh, 'xm5-ear-cushions', 'display');

    // Layer 2: 30mm Carbon Driver Baffles
    this.layerZOffsets.midplate = { home: 4, exploded: 35 };
    this.midplateLayer.position.z = this.layerZOffsets.midplate.home;

    const driverMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.80, roughness: 0.40 });
    [-width * 0.35, width * 0.35].forEach((cx) => {
      const drv = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 3, 24), driverMat);
      drv.rotation.x = Math.PI / 2;
      drv.position.set(cx, -height * 0.15, 0);
      this.midplateLayer.add(drv);
    });
    this.registerMesh(this.midplateLayer.children[0] as THREE.Mesh, 'xm5-driver-baffle', 'midplate');

    // Layer 3: ANC PCB & QN1 Processors
    this.layerZOffsets.motherboard = { home: -4, exploded: -25 };
    this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home;

    const pcb = new THREE.Mesh(new THREE.BoxGeometry(32, 32, 1.2), new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.45 }));
    pcb.position.set(width * 0.35, -height * 0.15, 0);
    this.motherboardLayer.add(pcb);
    this.registerMesh(pcb, 'xm5-anc-pcb', 'motherboard');

    // Layer 4: 1200 mAh Battery Cell
    this.layerZOffsets.battery = { home: -8, exploded: -50 };
    this.batteryLayer.position.z = this.layerZOffsets.battery.home;

    const bat = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 4, 24), new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.40 }));
    bat.rotation.x = Math.PI / 2;
    bat.position.set(-width * 0.35, -height * 0.15, 0);
    this.batteryLayer.add(bat);
    this.registerMesh(bat, 'xm5-battery', 'battery');

    // Layer 6: Stepless Stainless Headband & Outer Yoke Shells
    this.layerZOffsets.chassis = { home: -12, exploded: -85 };
    this.chassisLayer.position.z = this.layerZOffsets.chassis.home;

    // Curved Headband Arch
    const bandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-width * 0.36, -height * 0.05, 0),
      new THREE.Vector3(-width * 0.28, height * 0.38, 0),
      new THREE.Vector3(0, height * 0.45, 0),
      new THREE.Vector3(width * 0.28, height * 0.38, 0),
      new THREE.Vector3(width * 0.36, -height * 0.05, 0)
    ]);
    const bandGeom = new THREE.TubeGeometry(bandCurve, 40, 4.5, 16, false);
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.60 });
    const bandMesh = new THREE.Mesh(bandGeom, bandMat);
    this.chassisLayer.add(bandMesh);
    this.registerMesh(bandMesh, 'xm5-headband-frame', 'frame');

    // Outer Earcup Domes
    [-width * 0.35, width * 0.35].forEach((cx) => {
      const cupGeom = new THREE.CylinderGeometry(30, 26, 18, 32);
      const cup = new THREE.Mesh(cupGeom, bandMat);
      cup.rotation.x = Math.PI / 2;
      cup.position.set(cx, -height * 0.15, 0);
      this.chassisLayer.add(cup);
    });
  }

  // =========================================================================
  // 7. ACTION CAMERA (GoPro HERO12 Black)
  // =========================================================================
  private buildActionCameraModel() {
    const { width, height, thickness } = this.profile.nominalDimensions;

    // Layer 1: Front Twist-Off Lens Cover & Front LCD
    this.layerZOffsets.display = { home: thickness * 0.5 + 2, exploded: thickness * 0.5 + 45 };
    this.displayLayer.position.z = this.layerZOffsets.display.home;

    // Large Round Lens Hood
    const lensRimMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.38 });
    const lensHood = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 5, 32), lensRimMat);
    lensHood.rotation.x = Math.PI / 2;
    lensHood.position.set(width * 0.22, 4, 0);
    this.displayLayer.add(lensHood);
    this.registerMesh(lensHood, 'gopro-lens-cover', 'display');

    // Sapphire Cyan AR Optical Glass
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0284c7, metalness: 0.2, roughness: 0.15, transmission: 0.5 });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 1, 24), glassMat);
    glass.rotation.x = Math.PI / 2;
    glass.position.set(width * 0.22, 4, 2.5);
    this.displayLayer.add(glass);

    // Front Preview Mini LCD
    const frontLcd = new THREE.Mesh(new THREE.BoxGeometry(22, 22, 1.2), new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.40 }));
    frontLcd.position.set(-width * 0.22, 4, 0);
    this.displayLayer.add(frontLcd);

    // Layer 3: GP2 Processor Motherboard
    this.layerZOffsets.motherboard = { home: 0, exploded: -20 };
    this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home;

    const gp2Geom = new THREE.BoxGeometry(width * 0.75, height * 0.75, 1.4);
    const gp2Mat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.45 });
    const gp2Mesh = new THREE.Mesh(gp2Geom, gp2Mat);
    this.motherboardLayer.add(gp2Mesh);
    this.registerMesh(gp2Mesh, 'gopro-gp2-motherboard', 'motherboard');

    // Layer 4: 1720 mAh Enduro Cold-Weather Battery
    this.layerZOffsets.battery = { home: -4, exploded: -45 };
    this.batteryLayer.position.z = this.layerZOffsets.battery.home;

    const enduroGeom = new THREE.BoxGeometry(width * 0.40, height * 0.65, thickness * 0.50);
    const enduroMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.40 });
    const enduroMesh = new THREE.Mesh(enduroGeom, enduroMat);
    enduroMesh.position.set(-width * 0.18, 0, 0);
    this.batteryLayer.add(enduroMesh);
    this.registerMesh(enduroMesh, 'gopro-enduro-battery', 'battery');

    // Blue Pull Tab
    const tab = new THREE.Mesh(new THREE.BoxGeometry(6, 12, 0.5), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
    tab.position.set(-width * 0.18, height * 0.38, 0);
    this.batteryLayer.add(tab);

    // Layer 5: Battery Door & Mount Fingers
    this.layerZOffsets.camera = { home: -6, exploded: -65 };
    this.cameraLayer.position.z = this.layerZOffsets.camera.home;

    const door = new THREE.Mesh(new THREE.BoxGeometry(4, height * 0.7, thickness * 0.6), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }));
    door.position.set(width / 2 + 1, 0, 0);
    this.cameraLayer.add(door);
    this.registerMesh(door, 'gopro-battery-door', 'camera');

    // Bottom Folding Mount Fingers
    [-6, 6].forEach((mx) => {
      const finger = new THREE.Mesh(new THREE.BoxGeometry(3, 10, 8), lensRimMat);
      finger.position.set(mx, -height / 2 - 5, 0);
      this.cameraLayer.add(finger);
    });

    // Layer 6: Ruggedized Monocoque Housing & Rear Touchscreen
    this.layerZOffsets.chassis = { home: -thickness * 0.5, exploded: -thickness * 0.5 - 80 };
    this.chassisLayer.position.z = this.layerZOffsets.chassis.home;

    const bodyGeom = new THREE.BoxGeometry(width, height, thickness);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.30 });
    const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat);
    this.chassisLayer.add(bodyMesh);
    this.registerMesh(bodyMesh, 'gopro-main-housing', 'frame');

    // Rear Touch LCD Screen
    const rearLcd = new THREE.Mesh(new THREE.BoxGeometry(width * 0.85, height * 0.80, 0.8), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.40 }));
    rearLcd.position.set(0, 0, -thickness / 2 - 0.4);
    this.chassisLayer.add(rearLcd);
    this.registerMesh(rearLcd, 'gopro-touch-screen', 'frame');
  }

  // =========================================================================
  // 8. CYCLONE APPLIANCE (Dyson V15 Detect)
  // =========================================================================
  private buildCycloneApplianceModel() {
    const { width, height, thickness } = this.profile.nominalDimensions;

    // Layer 1: Clear Polycarbonate Debris Collection Bin
    this.layerZOffsets.display = { home: 15, exploded: 75 };
    this.displayLayer.position.z = this.layerZOffsets.display.home;

    const binR = width * 0.38;
    const binH = height * 0.45;
    const binGeom = new THREE.CylinderGeometry(binR, binR, binH, 32);
    const binMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, transmission: 0.75, opacity: 0.85, transparent: true });
    const binMesh = new THREE.Mesh(binGeom, binMat);
    binMesh.position.set(0, height * 0.12, 0);
    this.displayLayer.add(binMesh);
    this.registerMesh(binMesh, 'dyson-clear-bin', 'display');

    // Red wiper collar
    const wiperGeom = new THREE.TorusGeometry(binR + 0.5, 1.5, 16, 32);
    const wiper = new THREE.Mesh(wiperGeom, new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 }));
    wiper.rotation.x = Math.PI / 2;
    wiper.position.set(0, height * 0.25, 0);
    this.displayLayer.add(wiper);

    // Layer 2: 14 Concentric Root Cyclones Radial Array
    this.layerZOffsets.midplate = { home: 5, exploded: 40 };
    this.midplateLayer.position.z = this.layerZOffsets.midplate.home;

    const cycloneMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.35 });
    const coneCount = 14;
    const coneRadius = width * 0.32;
    for (let i = 0; i < coneCount; i++) {
      const angle = (i / coneCount) * Math.PI * 2;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(6, binH * 0.65, 16), cycloneMat);
      cone.position.set(Math.cos(angle) * coneRadius, height * 0.15, Math.sin(angle) * coneRadius);
      this.midplateLayer.add(cone);
    }
    this.registerMesh(this.midplateLayer.children[0] as THREE.Mesh, 'dyson-root-cyclone', 'midplate');

    // Layer 3: Dyson Hyperdymium 125,000 RPM Motor Stator
    this.layerZOffsets.motherboard = { home: -6, exploded: -25 };
    this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home;

    const motorGeom = new THREE.CylinderGeometry(width * 0.25, width * 0.25, height * 0.25, 24);
    const motorMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.80, roughness: 0.40 });
    const motorMesh = new THREE.Mesh(motorGeom, motorMat);
    motorMesh.position.set(0, -height * 0.08, 0);
    this.motherboardLayer.add(motorMesh);
    this.registerMesh(motorMesh, 'dyson-motor-assembly', 'motherboard');

    // Layer 4: Click-In 25.2V 7-Cell Lithium-Ion Battery Handle Base
    this.layerZOffsets.battery = { home: -14, exploded: -60 };
    this.batteryLayer.position.z = this.layerZOffsets.battery.home;

    const batGeom = new THREE.BoxGeometry(width * 0.45, height * 0.32, thickness * 0.55);
    const batMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.35 });
    const batMesh = new THREE.Mesh(batGeom, batMat);
    batMesh.position.set(0, -height * 0.32, -20);
    this.batteryLayer.add(batMesh);
    this.registerMesh(batMesh, 'dyson-clickin-battery', 'battery');

    // Layer 5: Top Fluted Royal Purple HEPA Filter Cap
    this.layerZOffsets.camera = { home: 18, exploded: 90 };
    this.cameraLayer.position.z = this.layerZOffsets.camera.home;

    const filterGeom = new THREE.CylinderGeometry(binR * 0.85, binR * 0.85, 28, 32);
    const filterMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.45 });
    const filterMesh = new THREE.Mesh(filterGeom, filterMat);
    filterMesh.position.set(0, height * 0.38, 0);
    this.cameraLayer.add(filterMesh);
    this.registerMesh(filterMesh, 'dyson-hepa-filter', 'camera');

    // Layer 6: Main Housing & Pistol Grip Handle with Red Trigger
    this.layerZOffsets.chassis = { home: -10, exploded: -85 };
    this.chassisLayer.position.z = this.layerZOffsets.chassis.home;

    const handleGeom = new THREE.CylinderGeometry(14, 14, height * 0.45, 16);
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45 });
    const handle = new THREE.Mesh(handleGeom, handleMat);
    handle.position.set(0, -height * 0.18, -35);
    handle.rotation.x = -0.3;
    this.chassisLayer.add(handle);
    this.registerMesh(handle, 'dyson-main-body', 'frame');

    // Red Power Trigger
    const trig = new THREE.Mesh(new THREE.BoxGeometry(6, 12, 10), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.46 }));
    trig.position.set(0, -height * 0.08, -25);
    this.chassisLayer.add(trig);
  }

  // =========================================================================
  // 9. TABLET FORM FACTOR (iPad Pro 13" M4)
  // =========================================================================
  private buildTabletModel() {
    const { width, height, thickness } = this.profile.nominalDimensions;

    // Layer 1: Tandem OLED Display Stack
    this.layerZOffsets.display = { home: 1.0, exploded: 65 };
    this.displayLayer.position.z = this.layerZOffsets.display.home;

    const dispShape = this.makeRoundedShape(width - 1.5, height - 1.5, 9.0);
    const dispGeom = new THREE.ExtrudeGeometry(dispShape, { depth: 1.2, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.3, bevelThickness: 0.3 });
    dispGeom.center();
    const screenTex = createScreenTexture(this.profile);
    const dispMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: screenTex, roughness: 0.46, metalness: 0.15, emissive: new THREE.Color(0x38bdf8), emissiveIntensity: 0.30 });
    const dispMesh = new THREE.Mesh(dispGeom, dispMat);
    dispMesh.castShadow = true;
    this.displayLayer.add(dispMesh);
    this.registerMesh(dispMesh, 'ipad-display', 'display');

    // Layer 3: Apple M4 SoC Logic Board (Center Spine)
    this.layerZOffsets.motherboard = { home: -0.6, exploded: -28 };
    this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home;

    const boardGeom = new THREE.BoxGeometry(width * 0.28, height * 0.72, 1.0);
    const mbTex = createDetailedMotherboardTexture('iPad Pro 13 M4', 'APPLE M4 10-CORE UNIFIED SILICON', 'obsidian');
    const boardMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: mbTex, roughness: 0.42, metalness: 0.35 });
    const boardMesh = new THREE.Mesh(boardGeom, boardMat);
    this.motherboardLayer.add(boardMesh);
    this.registerMesh(boardMesh, 'ipad-m4-logic-board', 'motherboard');

    // M4 SoC Die
    const m4Die = new THREE.Mesh(new THREE.BoxGeometry(22, 22, 1.2), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.90, roughness: 0.40 }));
    m4Die.position.set(0, height * 0.12, 0.8);
    this.motherboardLayer.add(m4Die);

    // Layer 4: Dual-Cell Split Planar Battery Pack (flanking logic board)
    this.layerZOffsets.battery = { home: -1.2, exploded: -52 };
    this.batteryLayer.position.z = this.layerZOffsets.battery.home;

    const batW = width * 0.32;
    const batH = height * 0.74;
    [-width * 0.30, width * 0.30].forEach((bx) => {
      const batMesh = new THREE.Mesh(new THREE.BoxGeometry(batW, batH, 2.8), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: createBatteryLabelTexture(this.profile.name) }));
      batMesh.position.set(bx, 0, 0);
      this.batteryLayer.add(batMesh);
    });
    this.registerMesh(this.batteryLayer.children[0] as THREE.Mesh, 'ipad-battery-split', 'battery');

    // Layer 5: Quad Speakers & Camera Array
    this.layerZOffsets.camera = { home: -1.8, exploded: -72 };
    this.cameraLayer.position.z = this.layerZOffsets.camera.home;

    const camIsland = new THREE.Mesh(new THREE.BoxGeometry(32, 32, 2.2), new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.80, roughness: 0.40 }));
    camIsland.position.set(-width * 0.38, height * 0.38, 0);
    this.cameraLayer.add(camIsland);
    this.registerMesh(camIsland, 'ipad-camera-lidar', 'camera');

    // Layer 6: Ultra-Slim 5.1mm Aluminum Unibody Enclosure
    this.layerZOffsets.chassis = { home: -2.4, exploded: -94 };
    this.chassisLayer.position.z = this.layerZOffsets.chassis.home;

    const bodyShape = this.makeRoundedShape(width, height, 9.0);
    const bodyGeom = new THREE.ExtrudeGeometry(bodyShape, { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
    bodyGeom.center();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.70, roughness: 0.38 });
    const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat);
    this.chassisLayer.add(bodyMesh);
    this.registerMesh(bodyMesh, 'ipad-enclosure', 'frame');
  }

  // =========================================================================
  // 10. SMARTPHONE FORM FACTOR (iPhone 16 Pro, S24 Ultra, Pixel 9 Pro, etc.)
  // =========================================================================
  private buildPhoneModel() {
    const { width, height, thickness } = this.profile.nominalDimensions;
    const wHalf = width / 2;
    const hHalf = height / 2;
    const tHalf = thickness / 2;
    const devId = this.profile.id;

    let cornerR = Math.max(3.0, Math.min(10.0, width * 0.12));
    if (devId.includes('s24')) {
      cornerR = 1.6; // Sharp corners for Galaxy Ultra
    }

    // Determine SoC name and theme
    let socName = 'APPLE A18 PRO 3nm';
    let theme: 'emerald' | 'sapphire' | 'obsidian' = 'obsidian';
    if (devId.includes('s24')) {
      socName = 'QUALCOMM SNAPDRAGON 8 GEN 3';
      theme = 'obsidian';
    } else if (devId.includes('pixel')) {
      socName = 'GOOGLE TENSOR G4';
      theme = 'sapphire';
    } else if (devId.includes('oneplus')) {
      socName = 'QUALCOMM SNAPDRAGON 8 GEN 3';
      theme = 'emerald';
    } else if (devId.includes('m31s')) {
      socName = 'EXYNOS 9611 OCTA-CORE';
      theme = 'sapphire';
    }

    // LAYER 1: ADVANCED DISPLAY ASSEMBLY (Clearcoat Glass, COF IC, Kapton Flex & Backing Plate)
    this.layerZOffsets.display = { home: tHalf + 0.4, exploded: 65 };
    this.displayLayer.position.z = this.layerZOffsets.display.home;

    const screenShape = this.makeRoundedShape(width - 0.4, height - 0.4, cornerR);
    const screenGeom = new THREE.ExtrudeGeometry(screenShape, { depth: 1.2, bevelEnabled: true, bevelSegments: 4, bevelSize: 0.35, bevelThickness: 0.35 });
    screenGeom.center();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x050811,
      metalness: 0.25,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.90
    });
    const displayMesh = new THREE.Mesh(screenGeom, glassMat);
    displayMesh.castShadow = true;
    displayMesh.receiveShadow = true;
    this.displayLayer.add(displayMesh);

    // Active OLED Display Screen (PlaneGeometry guarantees exact [0, 1] normalized UV mapping)
    const screenTex = createScreenTexture(this.profile);
    const activeScreenGeom = new THREE.PlaneGeometry(width - 3.2, height - 3.2);
    const activeScreenMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: screenTex,
      roughness: 0.25,
      metalness: 0.10,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.10
    });
    const activeScreenMesh = new THREE.Mesh(activeScreenGeom, activeScreenMat);
    activeScreenMesh.position.z = 0.62;
    this.displayLayer.add(activeScreenMesh);

    const dispId = devId.includes('s24') ? 's24-front-display' : devId.includes('pixel') ? 'pixel-display' : devId.includes('oneplus') ? 'op12-display' : devId.includes('m31s') ? 'm31s-display' : 'front-glass';
    this.registerMesh(activeScreenMesh, dispId, 'display');
    this.registerMesh(displayMesh, 'display-glass-housing', 'display');

    // Ear-piece speaker acoustic micro-slit
    const earMesh = new THREE.Mesh(
      new THREE.BoxGeometry(18, 1.0, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x050810, roughness: 0.8 })
    );
    earMesh.position.set(0, hHalf - 2.8, 0.65);
    this.displayLayer.add(earMesh);

    // Stainless steel display backing shield plate on underside
    const backShieldGeom = new THREE.BoxGeometry(width - 4, height - 4, 0.35);
    const backShieldMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.82, roughness: 0.35 });
    const backShield = new THREE.Mesh(backShieldGeom, backShieldMat);
    backShield.position.z = -0.65;
    this.displayLayer.add(backShield);

    // Copper graphite heat dissipation foil on underside
    const copperFoil = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.65, height * 0.55, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.90, roughness: 0.30 })
    );
    copperFoil.position.set(0, -height * 0.05, -0.85);
    this.displayLayer.add(copperFoil);

    // Display flex ribbon cable with Chip-on-Film (COF) driver IC and gold B2B connector
    const dispFlex = new THREE.Mesh(
      new THREE.BoxGeometry(14, 28, 0.15),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35 })
    );
    dispFlex.position.set(-width * 0.22, -height * 0.25, -0.9);
    this.displayLayer.add(dispFlex);

    const cofIC = new THREE.Mesh(
      new THREE.BoxGeometry(8, 6, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x0a0e17, roughness: 0.5 })
    );
    cofIC.position.set(-width * 0.22, -height * 0.22, -1.05);
    this.displayLayer.add(cofIC);

    const goldB2B = new THREE.Mesh(
      new THREE.BoxGeometry(7, 3, 0.5),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.95, roughness: 0.25 })
    );
    goldB2B.position.set(-width * 0.22, -height * 0.32, -1.05);
    this.displayLayer.add(goldB2B);

    // LAYER 2: STRUCTURAL MIDPLATE & MAGSAFE INDUCTION COIL
    this.layerZOffsets.midplate = { home: 0.8, exploded: 25 };
    this.midplateLayer.position.z = this.layerZOffsets.midplate.home;

    const midplateGeom = new THREE.BoxGeometry(width - 2.6, height - 2.6, 0.7);
    const midplateMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.38 });
    const midplateMesh = new THREE.Mesh(midplateGeom, midplateMat);
    this.midplateLayer.add(midplateMesh);
    const coilId = devId.includes('s24') ? 's24-vapor-chamber' : devId.includes('pixel') ? 'pixel-midplate' : devId.includes('oneplus') ? 'op12-vapor-chamber' : devId.includes('m31s') ? 'm31s-midplate' : 'wireless-coil';
    this.registerMesh(midplateMesh, coilId, 'midplate');

    // MagSafe 36-Neodymium-Magnet Array Ring & Spiral Copper Induction Coil
    const coilOuterR = Math.min(26, width * 0.32);
    const coilInnerR = Math.max(12, coilOuterR - 7.5);
    const magsafeTex = createMagsafeCoilTexture();
    const coilMesh = new THREE.Mesh(
      new THREE.RingGeometry(coilInnerR, coilOuterR, 64),
      new THREE.MeshStandardMaterial({
        map: magsafeTex,
        roughness: 0.28,
        metalness: 0.85,
        side: THREE.DoubleSide
      })
    );
    coilMesh.position.set(0, -6.0, 0.45);
    this.midplateLayer.add(coilMesh);

    // Lower Vertical Alignment Magnet Bar (at 6 o'clock)
    const alignBar = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 12.0, 0.6),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.95, roughness: 0.25 })
    );
    alignBar.position.set(0, -6.0 - coilOuterR - 7.5, 0.45);
    this.midplateLayer.add(alignBar);

    // Amber Kapton Flex Ribbon to Motherboard
    const coilFlex = new THREE.Mesh(
      new THREE.BoxGeometry(10, 22, 0.15),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35 })
    );
    coilFlex.position.set(width * 0.18, 6.0, 0.45);
    this.midplateLayer.add(coilFlex);

    // Precision Torx screws securing midplate tabs to frame
    [
      { x: -width * 0.42, y: height * 0.42 },
      { x: width * 0.42, y: height * 0.42 },
      { x: -width * 0.42, y: -height * 0.42 },
      { x: width * 0.42, y: -height * 0.42 }
    ].forEach((sp) => {
      const screw = this.createScrewMesh(1.1, 0.8);
      screw.position.set(sp.x, sp.y, 0.45);
      this.midplateLayer.add(screw);
    });

    // LAYER 3: MULTI-LAYER LOGIC BOARD PCB (SMD Capacitors, EMI Shields & Silicon SoC Die)
    this.layerZOffsets.motherboard = { home: -0.6, exploded: -28 };
    this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home;

    const boardW = width * 0.42;
    const boardH = height * 0.58;
    const boardGeom = new THREE.BoxGeometry(boardW, boardH, 0.9);
    const mbTex = createDetailedMotherboardTexture(this.profile.name, socName, theme);
    const boardMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: mbTex,
      roughness: 0.42,
      metalness: 0.35
    });
    const boardMesh = new THREE.Mesh(boardGeom, boardMat);
    boardMesh.position.set(width * 0.23, height * 0.14, 0);
    this.motherboardLayer.add(boardMesh);
    const mbId = devId.includes('s24') ? 's24-mainboard' : devId.includes('pixel') ? 'tensor-g4' : devId.includes('oneplus') ? 'op12-motherboard' : devId.includes('m31s') ? 'm31s-motherboard' : 'motherboard';
    this.registerMesh(boardMesh, mbId, 'motherboard');

    // Stamped Nickel-Silver EMI Shield Can
    const shieldGeom = new THREE.BoxGeometry(boardW * 0.84, boardH * 0.36, 1.2);
    const shieldMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.35 });
    const shield = new THREE.Mesh(shieldGeom, shieldMat);
    shield.position.set(width * 0.23, height * 0.05, 0.8);
    this.motherboardLayer.add(shield);

    // Raised Silicon SoC Die with Laser-Etched Heat Spreader
    const socGeom = new THREE.BoxGeometry(16, 16, 1.4);
    const socMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.40 });
    const soc = new THREE.Mesh(socGeom, socMat);
    soc.position.set(width * 0.23, height * 0.24, 0.9);
    this.motherboardLayer.add(soc);

    // Silicon Chamfer Rim
    const socRim = new THREE.Mesh(
      new THREE.BoxGeometry(17, 17, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.90, roughness: 0.30 })
    );
    socRim.position.set(width * 0.23, height * 0.24, 0.5);
    this.motherboardLayer.add(socRim);

    // Surface-mount MLCC capacitor arrays
    const mlccMat = new THREE.MeshStandardMaterial({ color: 0xd4b996, metalness: 0.4, roughness: 0.5 });
    for (let ci = 0; ci < 6; ci++) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.2, 1.0), mlccMat);
      cap.position.set(width * 0.23 - 10 + ci * 3.8, height * 0.33, 0.65);
      this.motherboardLayer.add(cap);
    }

    // Battery Connector Bracket Cowling & Torx Screws
    const b2bBracket = new THREE.Mesh(
      new THREE.BoxGeometry(7, 14, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.35 })
    );
    b2bBracket.position.set(width * 0.10, -height * 0.08, 0.7);
    this.motherboardLayer.add(b2bBracket);

    const b2bScrew1 = this.createScrewMesh(0.8, 0.6);
    b2bScrew1.position.set(width * 0.10, -height * 0.08 + 4.5, 1.05);
    this.motherboardLayer.add(b2bScrew1);

    const b2bScrew2 = this.createScrewMesh(0.8, 0.6);
    b2bScrew2.position.set(width * 0.10, -height * 0.08 - 4.5, 1.05);
    this.motherboardLayer.add(b2bScrew2);

    // LAYER 4: LITHIUM-ION BATTERY PACK (Crimped Seams, Pull Tabs & BMS Board)
    this.layerZOffsets.battery = { home: -1.2, exploded: -52 };
    this.batteryLayer.position.z = this.layerZOffsets.battery.home;

    const batW = width * 0.48;
    const batH = height * 0.68;
    const batT = thickness * 0.62;
    const batShape = this.makeRoundedShape(batW, batH, 4.0);
    const batGeom = new THREE.ExtrudeGeometry(batShape, { depth: batT, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.3, bevelThickness: 0.3 });
    batGeom.center();
    const batMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, map: createBatteryLabelTexture(this.profile.name), metalness: 0.55, roughness: 0.35 });
    const batMesh = new THREE.Mesh(batGeom, batMat);
    batMesh.position.set(-width * 0.20, -height * 0.08, 0);
    this.batteryLayer.add(batMesh);
    const batId = devId.includes('s24') ? 's24-battery' : devId.includes('pixel') ? 'pixel-battery' : devId.includes('oneplus') ? 'op12-dual-battery' : devId.includes('m31s') ? 'm31s-battery' : 'battery';
    this.registerMesh(batMesh, batId, 'battery');

    // Crimped pouch seams top & bottom
    const crimpMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.40 });
    [-1, 1].forEach((dir) => {
      const crimp = new THREE.Mesh(new THREE.BoxGeometry(batW, 3.5, 0.6), crimpMat);
      crimp.position.set(-width * 0.20, -height * 0.08 + dir * (batH / 2 + 1.2), 0);
      this.batteryLayer.add(crimp);
    });

    // Dual black adhesive pull tabs at bottom
    const tabMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.65 });
    [-1, 1].forEach((dir) => {
      const tab = new THREE.Mesh(new THREE.BoxGeometry(12, 3.8, 0.4), tabMat);
      tab.position.set(-width * 0.20 + 8 * dir, -height * 0.08 - batH / 2 - 2.8, 0.4);
      this.batteryLayer.add(tab);
    });

    // Battery Management System (BMS) protection circuit board
    const bms = new THREE.Mesh(
      new THREE.BoxGeometry(batW * 0.88, 4.5, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x051b14, roughness: 0.45 })
    );
    bms.position.set(-width * 0.20, -height * 0.08 + batH / 2 + 1.2, 0);
    this.batteryLayer.add(bms);

    const bmsFlex = new THREE.Mesh(
      new THREE.BoxGeometry(8, 12, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35 })
    );
    bmsFlex.position.set(-width * 0.20 + batW / 2 - 4, -height * 0.08 + batH / 2 + 6.0, 0.3);
    this.batteryLayer.add(bmsFlex);

    // LAYER 5: ADVANCED MULTI-ELEMENT CAMERA ARRAY (Sapphire Lenses, Iris, Sensor & LiDAR)
    this.layerZOffsets.camera = { home: -2.2, exploded: -72 };
    this.cameraLayer.position.z = this.layerZOffsets.camera.home;

    const lensRimMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.90, roughness: 0.30 });
    const sapphireLensMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      metalness: 0.20,
      roughness: 0.08,
      transmission: 0.86,
      ior: 1.76,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04
    });
    const irisMat = new THREE.MeshStandardMaterial({ color: 0x05070e, roughness: 0.90 });
    const cmosTex = createCameraSensorTexture();
    const sensorMat = new THREE.MeshStandardMaterial({ map: cmosTex, roughness: 0.30, metalness: 0.70 });

    if (devId.includes('pixel')) {
      const visorW = width - 1.2;
      const visorGeom = new THREE.BoxGeometry(visorW, 26, 2.6);
      const visorMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.80, roughness: 0.35 });
      const visorMesh = new THREE.Mesh(visorGeom, visorMat);
      visorMesh.position.set(0, height * 0.28, 0);
      this.cameraLayer.add(visorMesh);
      this.registerMesh(visorMesh, 'pixel-visor-bar', 'camera');

      // Pill cutout with multi lenses
      [-width * 0.22, 0, width * 0.22].forEach((lx) => {
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.8, 2.2, 32), lensRimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(lx, height * 0.28, -1.4);
        this.cameraLayer.add(rim);

        const glass = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.0, 0.4, 24), sapphireLensMat);
        glass.rotation.x = Math.PI / 2;
        glass.position.set(lx, height * 0.28, -2.5);
        this.cameraLayer.add(glass);
      });
    } else if (devId.includes('s24')) {
      const s24Positions = [
        { x: -width * 0.26, y: height * 0.38, r: 6.8, isPeriscope: false },
        { x: -width * 0.26, y: height * 0.24, r: 6.4, isPeriscope: false },
        { x: -width * 0.26, y: height * 0.10, r: 5.8, isPeriscope: true },
        { x: -width * 0.10, y: height * 0.31, r: 4.8, isPeriscope: false }
      ];
      s24Positions.forEach((lp) => {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(lp.r, lp.r, 2.8, 32), lensRimMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(lp.x, lp.y, -1.4);
        this.cameraLayer.add(ring);

        if (lp.isPeriscope) {
          const peri = new THREE.Mesh(new THREE.BoxGeometry(lp.r * 1.1, lp.r * 0.75, 0.6), irisMat);
          peri.position.set(lp.x, lp.y, -2.5);
          this.cameraLayer.add(peri);
        } else {
          const iris = new THREE.Mesh(new THREE.CylinderGeometry(lp.r - 1.2, lp.r - 1.2, 0.4, 24), irisMat);
          iris.rotation.x = Math.PI / 2;
          iris.position.set(lp.x, lp.y, -2.2);
          this.cameraLayer.add(iris);

          const glass = new THREE.Mesh(new THREE.CylinderGeometry(lp.r - 0.6, lp.r - 0.6, 0.4, 24), sapphireLensMat);
          glass.rotation.x = Math.PI / 2;
          glass.position.set(lp.x, lp.y, -2.6);
          this.cameraLayer.add(glass);
        }
      });
      this.registerMesh(this.cameraLayer.children[0] as THREE.Mesh, 's24-lenses', 'camera');
    } else {
      // iPhone 16 Pro Triple Lens Matrix with Tetraprism, LiDAR & TrueTone Flash
      const camIslandGeom = new THREE.BoxGeometry(width * 0.52, width * 0.52, 2.5);
      const camIslandMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.35 });
      const camIslandMesh = new THREE.Mesh(camIslandGeom, camIslandMat);
      camIslandMesh.position.set(-width * 0.21, height * 0.32, 0);
      this.cameraLayer.add(camIslandMesh);
      const camId = devId.includes('oneplus') ? 'op12-camera-island' : devId.includes('m31s') ? 'm31s-camera-module' : 'camera-module';
      this.registerMesh(camIslandMesh, camId, 'camera');

      const lensRadius = Math.min(6.5, width * 0.09);
      [
        { x: -width * 0.21 - 8, y: height * 0.32 + 8 },
        { x: -width * 0.21 - 8, y: height * 0.32 - 8 },
        { x: -width * 0.21 + 8, y: height * 0.32 }
      ].forEach((pos) => {
        // Precision knurled outer titanium rim
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(lensRadius, lensRadius, 2.8, 32), lensRimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(pos.x, pos.y, -1.8);
        this.cameraLayer.add(rim);

        // Stepped inner barrel
        const innerBarrel = new THREE.Mesh(new THREE.CylinderGeometry(lensRadius - 0.8, lensRadius - 0.8, 0.6, 24), irisMat);
        innerBarrel.rotation.x = Math.PI / 2;
        innerBarrel.position.set(pos.x, pos.y, -2.6);
        this.cameraLayer.add(innerBarrel);

        // Anti-reflective sapphire glass element
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(lensRadius - 0.5, lensRadius - 0.5, 0.4, 24), sapphireLensMat);
        glass.rotation.x = Math.PI / 2;
        glass.position.set(pos.x, pos.y, -3.0);
        this.cameraLayer.add(glass);

        // CMOS Sensor Die beneath
        const sensor = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 0.2), sensorMat);
        sensor.position.set(pos.x, pos.y, -3.3);
        this.cameraLayer.add(sensor);
      });

      // TrueTone Quad-LED Flash Unit
      const flashMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.35, roughness: 0.4 });
      const flash = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 1.2, 20), flashMat);
      flash.rotation.x = Math.PI / 2;
      flash.position.set(-width * 0.21 + 8, height * 0.32 + 8, -1.2);
      this.cameraLayer.add(flash);

      // LiDAR Scanner Window
      const lidarMat = new THREE.MeshStandardMaterial({ color: 0x050711, roughness: 0.2, metalness: 0.8 });
      const lidar = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.0, 20), lidarMat);
      lidar.rotation.x = Math.PI / 2;
      lidar.position.set(-width * 0.21 + 8, height * 0.32 - 8, -1.2);
      this.cameraLayer.add(lidar);

      // Microphone noise cancellation hole
      const micHole = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.8, 12), irisMat);
      micHole.rotation.x = Math.PI / 2;
      micHole.position.set(-width * 0.21 + 13, height * 0.32 - 4, -1.2);
      this.cameraLayer.add(micHole);
    }

    // LAYER 6: GRADE 5 TITANIUM / ALUMINUM CHASSIS, PORTS, BUTTONS & FROSTED BACK
    this.layerZOffsets.chassis = { home: 0.0, exploded: -94 };
    this.chassisLayer.position.z = this.layerZOffsets.chassis.home;

    const outerShape = this.makeRoundedShape(width, height, cornerR);
    const holeShape = this.makeRoundedShape(width - 3.2, height - 3.2, Math.max(1.0, cornerR - 1.6));
    outerShape.holes.push(holeShape as unknown as THREE.Path);
    const frameGeom = new THREE.ExtrudeGeometry(outerShape, { depth: thickness, bevelEnabled: true, bevelSegments: 4, bevelSize: 0.45, bevelThickness: 0.45 });
    frameGeom.center();

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.32 });
    const frameMesh = new THREE.Mesh(frameGeom, frameMat);
    this.chassisLayer.add(frameMesh);
    const frId = devId.includes('s24') ? 's24-frame' : devId.includes('pixel') ? 'pixel-frame' : devId.includes('oneplus') ? 'op12-frame' : devId.includes('m31s') ? 'm31s-chassis' : 'frame';
    this.registerMesh(frameMesh, frId, 'frame');

    // Polycarbonate Antenna Isolation Bands (6 strategic lines)
    const antennaMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.7 });
    [
      { x: -wHalf, y: hHalf - 18, z: 0, w: 1.2, h: 2.2, d: thickness + 0.2 },
      { x: wHalf, y: hHalf - 18, z: 0, w: 1.2, h: 2.2, d: thickness + 0.2 },
      { x: -wHalf, y: -hHalf + 18, z: 0, w: 1.2, h: 2.2, d: thickness + 0.2 },
      { x: wHalf, y: -hHalf + 18, z: 0, w: 1.2, h: 2.2, d: thickness + 0.2 },
      { x: -14, y: hHalf, z: 0, w: 2.2, h: 1.2, d: thickness + 0.2 },
      { x: 14, y: hHalf, z: 0, w: 2.2, h: 1.2, d: thickness + 0.2 }
    ].forEach((ap) => {
      const band = new THREE.Mesh(new THREE.BoxGeometry(ap.w, ap.h, ap.d), antennaMat);
      band.position.set(ap.x, ap.y, ap.z);
      this.chassisLayer.add(band);
    });

    // CNC Bottom Acoustic Speaker Grilles
    for (let si = 0; si < 5; si++) {
      const holeL = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.2, 12), antennaMat);
      holeL.position.set(-18 + si * 2.8, -hHalf - 0.2, 0);
      this.chassisLayer.add(holeL);

      const holeR = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.2, 12), antennaMat);
      holeR.position.set(7 + si * 2.8, -hHalf - 0.2, 0);
      this.chassisLayer.add(holeR);
    }

    // USB-C Receptacle Port with Internal Tongue & Ground Pins
    const usbcHole = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 0.8, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x050811, roughness: 0.70 })
    );
    usbcHole.position.set(0, -hHalf - 0.2, 0);
    this.chassisLayer.add(usbcHole);

    const usbcTongue = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 0.4, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.90, roughness: 0.35 })
    );
    usbcTongue.position.set(0, -hHalf - 0.2, 0);
    this.chassisLayer.add(usbcTongue);

    // Bottom P2 Pentalobe Security Screws
    [-5.6, 5.6].forEach((sx) => {
      const p2Screw = this.createScrewMesh(0.9, 0.8);
      p2Screw.rotation.x = Math.PI / 2;
      p2Screw.position.set(sx, -hHalf - 0.2, 0);
      this.chassisLayer.add(p2Screw);
    });

    // Tactile Buttons on Chassis Sides
    const btnMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.35 });
    // Left: Action Button, Volume Up, Volume Down
    const actBtn = new THREE.Mesh(new THREE.BoxGeometry(1.2, 7.5, 1.8), btnMat);
    actBtn.position.set(-wHalf - 0.4, height * 0.25, 0);
    this.chassisLayer.add(actBtn);

    const volUpBtn = new THREE.Mesh(new THREE.BoxGeometry(1.2, 10.5, 1.8), btnMat);
    volUpBtn.position.set(-wHalf - 0.4, height * 0.14, 0);
    this.chassisLayer.add(volUpBtn);

    const volDnBtn = new THREE.Mesh(new THREE.BoxGeometry(1.2, 10.5, 1.8), btnMat);
    volDnBtn.position.set(-wHalf - 0.4, height * 0.04, 0);
    this.chassisLayer.add(volDnBtn);

    // Right: Power / Side Button
    const pwrBtn = new THREE.Mesh(new THREE.BoxGeometry(1.2, 15.0, 1.8), btnMat);
    pwrBtn.position.set(wHalf + 0.4, height * 0.14, 0);
    this.chassisLayer.add(pwrBtn);

    // Lower Right: iPhone 16 Pro Flush Sapphire Camera Control Button
    const camCtrl = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 14.2, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.6, roughness: 0.4 })
    );
    camCtrl.position.set(wHalf + 0.2, -height * 0.16, 0);
    this.chassisLayer.add(camCtrl);

    // S24 S-Pen Slot
    if (devId.includes('s24')) {
      const spen = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.2, 16), new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.55 }));
      spen.rotation.x = Math.PI / 2;
      spen.position.set(-wHalf + 10, -hHalf - 0.6, 0);
      this.chassisLayer.add(spen);
      this.registerMesh(spen, 's24-spen', 'frame');
    }

    // Frosted Satin Back Glass Panel Housing
    const backGlassGeom = new THREE.BoxGeometry(width - 0.6, height - 0.6, 0.8);
    const backGlassMat = new THREE.MeshStandardMaterial({
      color: 0x1e2430,
      metalness: 0.65,
      roughness: 0.38
    });
    const backGlassMesh = new THREE.Mesh(backGlassGeom, backGlassMat);
    backGlassMesh.position.z = -tHalf - 0.3;
    this.chassisLayer.add(backGlassMesh);

    // Back Emblem Surface with PlaneGeometry (exact [0, 1] normalized UV mapping)
    const backTex = createFrostedGlassBackTexture(this.profile);
    const activeBackGeom = new THREE.PlaneGeometry(width - 2.8, height - 2.8);
    const activeBackMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: backTex,
      metalness: 0.35,
      roughness: 0.35
    });
    const activeBackMesh = new THREE.Mesh(activeBackGeom, activeBackMat);
    activeBackMesh.rotation.y = Math.PI; // Face outwards to rear
    activeBackMesh.position.z = -tHalf - 0.72;
    this.chassisLayer.add(activeBackMesh);

    const bgId = devId.includes('s24') ? 's24-back-glass' : devId.includes('pixel') ? 'pixel-back-glass' : devId.includes('oneplus') ? 'op12-back-glass' : devId.includes('m31s') ? 'm31s-back-cover' : 'back-glass';
    this.registerMesh(backGlassMesh, bgId, 'frame');
    this.registerMesh(activeBackMesh, 'back-glass-emblem', 'frame');
  }

  private smoothstep(u: number): number {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  setPresentationMode(enabled: boolean) {
    this.presentationMode = enabled;
  }

  setPresentationDirection(direction: number) {
    this.presentationDirection = direction < 0 ? -1 : 1;
  }

  updateProgress(
    progress01: number,
    frame?: FixMateFrame,
    activeAccentColor: string = '#2563eb',
    diagnosticStatuses?: Record<string, string>,
    selectedComponentId?: string | null,
    spreadScale: number = 1
  ) {
    const p = Math.max(0, Math.min(1, progress01));
    const fanScale = Math.max(0, spreadScale);

    if (this.presentationMode) {
      // Right-to-left exploded assembly for the landing teardown. Each layer starts
      // in sequence and slides left; the profile's terminal positions are untouched.
      const layers = [
        [this.displayLayer, this.layerZOffsets.display, 0],
        [this.midplateLayer, this.layerZOffsets.midplate, 40],
        [this.motherboardLayer, this.layerZOffsets.motherboard, 80],
        [this.batteryLayer, this.layerZOffsets.battery, 120],
        [this.cameraLayer, this.layerZOffsets.camera, 160],
        [this.chassisLayer, this.layerZOffsets.chassis, 200]
      ] as const;

      layers.forEach(([layer, offsets, spread], index) => {
        const local = this.smoothstep(Math.min(1, Math.max(0, (p - index * 0.1) / 0.36)));
        layer.position.z = offsets.home + local * offsets.exploded;
        layer.position.x = this.presentationDirection * local * spread * fanScale;
      });
    } else {
      const ease = this.smoothstep(p);

      this.displayLayer.position.x = 0;
      this.midplateLayer.position.x = 0;
      this.motherboardLayer.position.x = 0;
      this.batteryLayer.position.x = 0;
      this.cameraLayer.position.x = 0;
      this.chassisLayer.position.x = 0;

      // 1. Display Assembly: explodes forward along +Z
      this.displayLayer.position.z = this.layerZOffsets.display.home + ease * this.layerZOffsets.display.exploded;

      // 2. Midplate Layer: separates along +Z
      this.midplateLayer.position.z = this.layerZOffsets.midplate.home + ease * this.layerZOffsets.midplate.exploded;

      // 3. Logic Board PCB: separates rearward along -Z
      this.motherboardLayer.position.z = this.layerZOffsets.motherboard.home + ease * this.layerZOffsets.motherboard.exploded;

      // 4. Battery Pack: separates rearward along -Z
      this.batteryLayer.position.z = this.layerZOffsets.battery.home + ease * this.layerZOffsets.battery.exploded;

      // 5. Camera / Subsystem: separates rearward along -Z
      this.cameraLayer.position.z = this.layerZOffsets.camera.home + ease * this.layerZOffsets.camera.exploded;

      // 6. Chassis Frame & Back Cover: separates rearward along -Z
      this.chassisLayer.position.z = this.layerZOffsets.chassis.home + ease * this.layerZOffsets.chassis.exploded;
    }

    // Dynamic diagnostic, tour stage, and selection highlight overlays
    const tourStage = frame?.tour?.stageNumber || 0;

    for (const mesh of this.interactiveMeshes) {
      const compId = mesh.userData.componentId;
      const layerKey = mesh.userData.layerKey;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!mat || !mat.emissive) continue;

      if (selectedComponentId && compId === selectedComponentId) {
        mat.emissive.set(activeAccentColor);
        mat.emissiveIntensity = 0.50;
      } else if (diagnosticStatuses?.[compId] === 'CONFIRMED_FAILED') {
        mat.emissive.set(0xef4444);
        mat.emissiveIntensity = 0.80;
      } else if (diagnosticStatuses?.[compId] === 'SUSPECTED') {
        mat.emissive.set(0xf59e0b);
        mat.emissiveIntensity = 0.55;
      } else if (diagnosticStatuses?.[compId] === 'HEALTHY_PASSED') {
        mat.emissive.set(0x10b981);
        mat.emissiveIntensity = 0.40;
      } else if (tourStage > 0) {
        // Synchronized Video Tour Stage Illumination with single accent color
        const isTourActive = (tourStage === 1 && layerKey === 'display') ||
          (tourStage === 2 && layerKey === 'battery') ||
          (tourStage === 3 && (layerKey === 'motherboard' || layerKey === 'midplate')) ||
          (tourStage === 4 && (layerKey === 'camera' || layerKey === 'frame'));
        if (isTourActive) {
          mat.emissive.set(activeAccentColor);
          mat.emissiveIntensity = 0.45;
        } else {
          mat.emissive.set(0x000000);
          mat.emissiveIntensity = 0;
        }
      } else {
        // Natural material appearance without artificial emissive glow
        mat.emissive.set(0x000000);
        mat.emissiveIntensity = 0;
      }
    }
  }

  dispose() {
    this.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    });
  }
}

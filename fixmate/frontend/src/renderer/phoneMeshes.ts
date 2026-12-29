import * as THREE from 'three';
import type { ComponentDefinition, EvaluatedComponent } from '@fixmate/model';

/**
 * Generates procedural canvas texture for the iPhone 16 Pro Super Retina XDR OLED display.
 * Includes the warm bronze/amber metallic sphere wallpaper (matching official SKU presentation)
 * and the iconic Dynamic Island pill cutout with dual camera/FaceID optical apertures.
 */
function createOledDisplayTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  // Render the procedural wallpaper at 2× for close-up landing shots.
  const textureScale = 2;
  canvas.width = 1024 * textureScale;
  canvas.height = 2048 * textureScale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(textureScale, textureScale);

  // 1. Deep OLED true black base
  ctx.fillStyle = '#06080b';
  ctx.fillRect(0, 0, 1024, 2048);

  // 2. Sourced reference wallpaper: Warm amber/bronze metallic sphere motif
  // Ambient radial glow behind the sphere
  const ambientGrad = ctx.createRadialGradient(512, 1120, 80, 512, 1120, 680);
  ambientGrad.addColorStop(0, '#4a2c13');
  ambientGrad.addColorStop(0.35, '#241407');
  ambientGrad.addColorStop(0.75, '#0d0f14');
  ambientGrad.addColorStop(1, '#06080b');
  ctx.fillStyle = ambientGrad;
  ctx.beginPath();
  ctx.arc(512, 1120, 680, 0, Math.PI * 2);
  ctx.fill();

  // Primary luminous titanium crescent / sphere rim
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(512, 1100, 410, 490, 0, 0, Math.PI * 2);
  ctx.lineWidth = 150;
  const ringGrad = ctx.createLinearGradient(150, 600, 850, 1600);
  ringGrad.addColorStop(0, '#ebaf6d');
  ringGrad.addColorStop(0.25, '#d48d48');
  ringGrad.addColorStop(0.55, '#874f22');
  ringGrad.addColorStop(0.85, '#2b1909');
  ringGrad.addColorStop(1, '#0b0c10');
  ctx.strokeStyle = ringGrad;
  ctx.stroke();
  ctx.restore();

  // Secondary fine-line specular highlight crescent
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(512, 1080, 390, 470, -0.1, Math.PI * 0.9, Math.PI * 1.8);
  ctx.lineWidth = 8;
  const specGrad = ctx.createLinearGradient(300, 650, 650, 1050);
  specGrad.addColorStop(0, 'rgba(255, 230, 195, 0.95)');
  specGrad.addColorStop(0.6, 'rgba(235, 175, 109, 0.6)');
  specGrad.addColorStop(1, 'rgba(135, 79, 34, 0.0)');
  ctx.strokeStyle = specGrad;
  ctx.stroke();
  ctx.restore();

  // Dark spherical core with subtle bronze falloff
  const coreGrad = ctx.createRadialGradient(512, 1100, 30, 512, 1100, 330);
  coreGrad.addColorStop(0, '#0a0c11');
  coreGrad.addColorStop(0.65, '#121216');
  coreGrad.addColorStop(0.92, '#382312');
  coreGrad.addColorStop(1, '#5a371a');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(512, 1100, 330, 0, Math.PI * 2);
  ctx.fill();

  // 3. Ultra-thin perimeter border frame (simulating 1.44mm active bezel)
  ctx.strokeStyle = '#050608';
  ctx.lineWidth = 20;
  ctx.strokeRect(10, 10, 1004, 2028);

  // 4. Dynamic Island pill cutout at top
  // In canvas coordinates, top is y=0. Pill is centered horizontally at x=512.
  const pillW = 290;
  const pillH = 80;
  const pillX = (1024 - pillW) / 2;
  const pillY = 145;
  const pillR = pillH / 2;

  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, pillR);
  ctx.fill();

  // Subtle gloss rim on Dynamic Island
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, pillR);
  ctx.stroke();

  // FaceID dot projector / IR camera (left side of pill)
  ctx.fillStyle = '#0a101d';
  ctx.beginPath();
  ctx.arc(435, pillY + pillR, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c2536';
  ctx.beginPath();
  ctx.arc(435, pillY + pillR, 9, 0, Math.PI * 2);
  ctx.fill();

  // Front TrueDepth selfie camera lens with anti-reflective sapphire sheen (right side of pill)
  ctx.fillStyle = '#091524';
  ctx.beginPath();
  ctx.arc(588, pillY + pillR, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#030811';
  ctx.beginPath();
  ctx.arc(588, pillY + pillR, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.beginPath();
  ctx.arc(584, pillY + pillR - 4, 3.5, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Generates procedural canvas texture for the iPhone 16 Pro Frosted Matte Back Glass.
 * Includes subtle micro-texture and the centered metallic Apple logo.
 */
function createBackGlassTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Matte Black Titanium tinted back glass surface
  ctx.fillStyle = '#14171d';
  ctx.fillRect(0, 0, 1024, 2048);

  // Subtle frosted glass micro-grain
  const imgData = ctx.getImageData(0, 0, 1024, 2048);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 6;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);

  // Sourced Apple logo centered at (512, 1040)
  ctx.save();
  ctx.translate(512, 1040);
  ctx.scale(0.85, 0.85);

  ctx.fillStyle = '#272d38';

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

  // Bite cutout on right
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(68, 12, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for Samsung Galaxy S24 Ultra Corning Gorilla Armor Flat Display.
 * Official titanium crystal shards wallpaper & centered punch-hole camera.
 */
function createS24UltraDisplayTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // 1. Deep dynamic AMOLED dark violet base
  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 2048);
  bgGrad.addColorStop(0, '#0a0b12');
  bgGrad.addColorStop(0.35, '#19152b');
  bgGrad.addColorStop(0.7, '#241b3d');
  bgGrad.addColorStop(1, '#0c0e17');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 2048);

  // 2. Geometric Titanium Shards
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(100, 400);
  ctx.lineTo(900, 850);
  ctx.lineTo(650, 1500);
  ctx.lineTo(200, 1300);
  ctx.closePath();
  const shardGrad1 = ctx.createLinearGradient(100, 400, 900, 1500);
  shardGrad1.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
  shardGrad1.addColorStop(0.5, 'rgba(236, 72, 153, 0.25)');
  shardGrad1.addColorStop(1, 'rgba(30, 27, 75, 0.05)');
  ctx.fillStyle = shardGrad1;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(350, 600);
  ctx.lineTo(950, 1100);
  ctx.lineTo(500, 1750);
  ctx.closePath();
  const shardGrad2 = ctx.createLinearGradient(350, 600, 500, 1750);
  shardGrad2.addColorStop(0, 'rgba(234, 179, 8, 0.35)');
  shardGrad2.addColorStop(0.5, 'rgba(249, 115, 22, 0.2)');
  shardGrad2.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = shardGrad2;
  ctx.fill();
  ctx.restore();

  // 3. Ultra-thin 1.2mm border
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, 1008, 2032);

  // 4. Centered Infinity-O punch hole selfie camera
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.arc(512, 110, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
  ctx.beginPath();
  ctx.arc(509, 107, 5, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for Google Pixel 9 Pro Super Actua Display.
 * Official Obsidian organic mineral curves & centered selfie camera.
 */
function createPixel9ProDisplayTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#090d12';
  ctx.fillRect(0, 0, 1024, 2048);

  // Obsidian mineral curve gradients
  const rad = ctx.createRadialGradient(512, 900, 100, 512, 900, 750);
  rad.addColorStop(0, '#164e63');
  rad.addColorStop(0.4, '#0f2935');
  rad.addColorStop(0.75, '#08131a');
  rad.addColorStop(1, '#090d12');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(512, 900, 750, 0, Math.PI * 2);
  ctx.fill();

  // Flowing organic pebble rings
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(512, 1000, 420, 520, Math.PI * 0.15, 0, Math.PI * 2);
  ctx.lineWidth = 90;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
  ctx.stroke();
  ctx.restore();

  // Centered punch-hole selfie camera
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(512, 115, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(45, 212, 191, 0.5)';
  ctx.beginPath();
  ctx.arc(509, 112, 4, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for OnePlus 12 2K Oriental Display.
 * Flowy Emerald silky ripples & camera aperture.
 */
function createOnePlus12DisplayTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#021814';
  ctx.fillRect(0, 0, 1024, 2048);

  const rad = ctx.createRadialGradient(512, 1100, 50, 512, 1100, 700);
  rad.addColorStop(0, '#065f46');
  rad.addColorStop(0.5, '#042f2e');
  rad.addColorStop(1, '#021814');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(512, 1100, 700, 0, Math.PI * 2);
  ctx.fill();

  // Emerald light ribbons
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(512, 1050, 400, 550, -0.2, 0, Math.PI * 2);
  ctx.lineWidth = 110;
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.stroke();
  ctx.restore();

  // Punch hole camera
  ctx.fillStyle = '#010f0d';
  ctx.beginPath();
  ctx.arc(512, 110, 22, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for Samsung Galaxy M31s Infinity-O Display.
 */
function createGalaxyM31sDisplayTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 2048);
  bgGrad.addColorStop(0, '#0c1220');
  bgGrad.addColorStop(0.4, '#1e1b4b');
  bgGrad.addColorStop(0.7, '#312e81');
  bgGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 2048);

  ctx.fillStyle = '#040711';
  ctx.beginPath();
  ctx.arc(512, 120, 25, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for Apple iPad Pro 13" M4 Tandem OLED Display.
 */
function createiPadProM4DisplayTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, 1024, 1024);

  const rad = ctx.createRadialGradient(512, 512, 40, 512, 512, 450);
  rad.addColorStop(0, '#3b0764');
  rad.addColorStop(0.4, '#1e1b4b');
  rad.addColorStop(0.7, '#0f172a');
  rad.addColorStop(1, '#05070f');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(512, 512, 450, 0, Math.PI * 2);
  ctx.fill();

  // High-dynamic color ribbon
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(512, 512, 320, 240, Math.PI * 0.25, 0, Math.PI * 2);
  ctx.lineWidth = 80;
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.45)';
  ctx.stroke();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for Apple MacBook Air 13" M3 Display Lid.
 * macOS Sequoia wallpaper with top camera notch.
 */
function createMacBookAirM3DisplayTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 680);
  bgGrad.addColorStop(0, '#09152b');
  bgGrad.addColorStop(0.5, '#1e3a5f');
  bgGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 680);

  // Top camera notch
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.roundRect(432, 0, 160, 36, [0, 0, 12, 12]);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for Valve Steam Deck OLED Display.
 * SteamOS 3.5 Game UI layout.
 */
function createSteamDeckDisplayTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#0e141b';
  ctx.fillRect(0, 0, 1024, 640);

  // Steam banner
  ctx.fillStyle = '#1a2430';
  ctx.fillRect(40, 40, 944, 60);

  // Game tiles
  ctx.fillStyle = '#223042';
  ctx.fillRect(40, 130, 280, 440);
  ctx.fillRect(350, 130, 280, 440);
  ctx.fillRect(660, 130, 280, 440);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for Sony PlayStation 5 Slim Cover Plates.
 * Matte white finish with Sony PS emblem and embossed geometric micro-texture.
 */
function createPS5PlateTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle PlayStation micro-geometry pattern
  ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
  for (let x = 40; x < 1000; x += 80) {
    for (let y = 40; y < 1000; y += 80) {
      ctx.fillRect(x, y, 6, 6);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for Apple Watch Ultra 2 Sapphire Display.
 * Wayfinder Compass Dial with orange telemetry markings.
 */
function createAppleWatchUltraTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 512, 512);

  // Orange Wayfinder compass dial ring
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  // Center coordinate reticle
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 120, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for GoPro HERO12 Black Touchscreen.
 * 4K 120FPS Recording HUD Interface.
 */
function createGoProHERO12DisplayTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#080d12';
  ctx.fillRect(0, 0, 512, 340);

  // Red REC dot
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(40, 40, 10, 0, Math.PI * 2);
  ctx.fill();

  // Framing guide
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 452, 280);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for Samsung matte satin back covers.
 */
function createSamsungBackTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#1a1e26';
  ctx.fillRect(0, 0, 512, 1024);

  // Clean SAMSUNG text emblem
  ctx.font = 'bold 36px sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.textAlign = 'center';
  ctx.fillText('SAMSUNG', 256, 820);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for Google Pixel matte back covers.
 */
function createGoogleBackTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#161a22';
  ctx.fillRect(0, 0, 512, 1024);

  // Google "G" emblem
  ctx.font = 'bold 54px sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.textAlign = 'center';
  ctx.fillText('G', 256, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Procedural canvas texture for OnePlus matte back covers.
 */
function createOnePlusBackTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#0d221c';
  ctx.fillRect(0, 0, 512, 1024);

  // 1+ badge
  ctx.font = 'bold 44px sans-serif';
  ctx.fillStyle = 'rgba(52, 211, 153, 0.4)';
  ctx.textAlign = 'center';
  ctx.fillText('1+', 256, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Cached textures
const cachedDisplayTextures: Record<string, THREE.CanvasTexture | null> = {};
const cachedBackTextures: Record<string, THREE.CanvasTexture | null> = {};

function getDisplayTextureForComponent(compId: string): THREE.CanvasTexture | null {
  if (cachedDisplayTextures[compId] !== undefined) {
    return cachedDisplayTextures[compId];
  }
  let tex: THREE.CanvasTexture | null = null;
  if (compId === 'oled-panel') {
    tex = createOledDisplayTexture();
  } else if (compId === 's24-front-display') {
    tex = createS24UltraDisplayTexture();
  } else if (compId === 'pixel-display' || compId === 'p9p-display') {
    tex = createPixel9ProDisplayTexture();
  } else if (compId === 'op12-display') {
    tex = createOnePlus12DisplayTexture();
  } else if (compId === 'm31s-display') {
    tex = createGalaxyM31sDisplayTexture();
  } else if (compId === 'ipad-display') {
    tex = createiPadProM4DisplayTexture();
  } else if (compId === 'mba13-display-lid' || compId === 'fw16-screen') {
    tex = createMacBookAirM3DisplayTexture();
  } else if (compId === 'sd-screen') {
    tex = createSteamDeckDisplayTexture();
  } else if (compId === 'ps5-cover-plates') {
    tex = createPS5PlateTexture();
  } else if (compId === 'awu2-screen-sapphire') {
    tex = createAppleWatchUltraTexture();
  } else if (compId === 'hero12-rear-touchscreen' || compId === 'hero12-front-screen') {
    tex = createGoProHERO12DisplayTexture();
  }
  cachedDisplayTextures[compId] = tex;
  return tex;
}

function getBackCoverTextureForComponent(compId: string): THREE.CanvasTexture | null {
  if (cachedBackTextures[compId] !== undefined) {
    return cachedBackTextures[compId];
  }
  let tex: THREE.CanvasTexture | null = null;
  if (compId === 'back-glass') {
    tex = createBackGlassTexture();
  } else if (compId === 's24-back-glass' || compId === 'm31s-back-cover') {
    tex = createSamsungBackTexture();
  } else if (compId === 'pixel-visor-bar' || compId === 'p9p-back-glass') {
    tex = createGoogleBackTexture();
  } else if (compId === 'op12-back-cover') {
    tex = createOnePlusBackTexture();
  }
  cachedBackTextures[compId] = tex;
  return tex;
}

/**
 * Creates procedural 3D geometries and meshes for phone components in physical millimeters.
 * 1 Three.js world unit = 1.0 millimeter.
 */
export function createComponentMesh(
  comp: ComponentDefinition
): { group: THREE.Group; mainMesh: THREE.Mesh; outlineLines?: THREE.LineSegments } {
  const group = new THREE.Group();
  group.name = `comp-${comp.id}`;

  const { width, height, thickness } = comp.dimensions;
  let geom: THREE.BufferGeometry;

  // Strict constraint: No metal roughness below 0.45
  const roughness = Math.max(0.45, comp.material.roughness);
  
  // Calibrate material color for high contrast & visibility against dark #0b0f17 background
  const baseColor = new THREE.Color(comp.material.color);
  const hsl = { h: 0, s: 0, l: 0 };
  baseColor.getHSL(hsl);
  if (hsl.l < 0.18) {
    baseColor.setHSL(hsl.h, hsl.s, Math.max(0.22, hsl.l * 1.8));
  }
  const color = baseColor;

  let mat: THREE.Material;

  const displayTex = getDisplayTextureForComponent(comp.id);
  const backTex = getBackCoverTextureForComponent(comp.id);

  if (displayTex) {
    // High-resolution display panel with official presentation wallpaper and UI layout
    mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: displayTex,
      metalness: 0.15,
      roughness: 0.46,
      transparent: false,
      opacity: 1.0,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.22 // High-visibility luminous screen pop
    });
  } else if (backTex) {
    // Frosted matte back glass panel with official brand emblem
    mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: backTex,
      metalness: 0.25,
      roughness: 0.55,
      transparent: comp.material.transparent,
      opacity: comp.material.opacity
    });
  } else if (comp.id === 'front-glass') {
    // Front Ceramic Shield glass with specular reflections and clear visibility
    mat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      metalness: 0.25,
      roughness: 0.46, // strictly >= 0.45
      transmission: 0.35,
      transparent: true,
      opacity: 0.72,
      ior: 1.52,
      reflectivity: 0.75
    });
  } else {
    // Engineered materials with high visibility
    mat = new THREE.MeshStandardMaterial({
      color,
      metalness: comp.material.metalness,
      roughness,
      transparent: comp.material.transparent,
      opacity: comp.material.opacity
    });
  }

  // -------------------------------------------------------------
  // SPECIALIZED PROCEDURAL GEOMETRIES
  // -------------------------------------------------------------
  if (comp.id === 'frame') {
    // Outer Grade 5 Titanium band with inner cavity
    const shape = new THREE.Shape();
    const w = width / 2;
    const h = height / 2;
    const r = 9.0;

    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const hole = new THREE.Path();
    const iw = w - 1.6;
    const ih = h - 1.6;
    const ir = 7.5;
    hole.moveTo(-iw + ir, -ih);
    hole.lineTo(iw - ir, -ih);
    hole.quadraticCurveTo(iw, -ih, iw, -ih + ir);
    hole.lineTo(iw, ih - ir);
    hole.quadraticCurveTo(iw, ih, iw - ir, ih);
    hole.lineTo(-iw + ir, ih);
    hole.quadraticCurveTo(-iw, ih, -iw, ih - ir);
    hole.lineTo(-iw, -ih + ir);
    hole.quadraticCurveTo(-iw, -ih, -iw + ir, -ih);
    shape.holes.push(hole);

    const extrudeSettings = {
      depth: thickness,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.45,
      bevelThickness: 0.45
    };
    geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();

    // 1. Structural Aluminum Midplate
    const midplateGeom = new THREE.BoxGeometry(width - 3.4, height - 3.4, 0.6);
    const midplateMat = new THREE.MeshStandardMaterial({
      color: 0x333945,
      metalness: 0.85,
      roughness: 0.48
    });
    const midplateMesh = new THREE.Mesh(midplateGeom, midplateMat);
    midplateMesh.receiveShadow = true;
    group.add(midplateMesh);

    // 2. Exterior Hardware Buttons in Titanium
    const buttonMat = new THREE.MeshStandardMaterial({
      color: 0x22262e,
      metalness: 0.88,
      roughness: 0.46
    });

    // Left side buttons (facing front): Action Button, Volume Up, Volume Down
    const actionBtnGeom = new THREE.BoxGeometry(0.8, 7.5, 1.6);
    const actionBtn = new THREE.Mesh(actionBtnGeom, buttonMat);
    actionBtn.position.set(-w - 0.35, 38.0, 0);
    group.add(actionBtn);

    const volUpGeom = new THREE.BoxGeometry(0.8, 10.5, 1.6);
    const volUpBtn = new THREE.Mesh(volUpGeom, buttonMat);
    volUpBtn.position.set(-w - 0.35, 22.0, 0);
    group.add(volUpBtn);

    const volDownGeom = new THREE.BoxGeometry(0.8, 10.5, 1.6);
    const volDownBtn = new THREE.Mesh(volDownGeom, buttonMat);
    volDownBtn.position.set(-w - 0.35, 7.0, 0);
    group.add(volDownBtn);

    // Right side buttons: Power / Side button
    const powerBtnGeom = new THREE.BoxGeometry(0.8, 15.0, 1.6);
    const powerBtn = new THREE.Mesh(powerBtnGeom, buttonMat);
    powerBtn.position.set(w + 0.35, 22.0, 0);
    group.add(powerBtn);

    // New iPhone 16 Pro Camera Control Button (flush capacitive sapphire pad on lower right)
    const camControlGeom = new THREE.BoxGeometry(0.5, 14.2, 1.8);
    const camControlMat = new THREE.MeshStandardMaterial({
      color: 0x181b22,
      metalness: 0.90,
      roughness: 0.45
    });
    const camControlBtn = new THREE.Mesh(camControlGeom, camControlMat);
    camControlBtn.position.set(w + 0.20, -24.0, 0);
    group.add(camControlBtn);

    // Bottom USB-C Port & Acoustic Grilles
    const usbcPortGeom = new THREE.BoxGeometry(7.2, 0.6, 2.6);
    const usbcPortMat = new THREE.MeshStandardMaterial({
      color: 0x07090d,
      roughness: 0.70
    });
    const usbcPort = new THREE.Mesh(usbcPortGeom, usbcPortMat);
    usbcPort.position.set(0, -h - 0.25, 0);
    group.add(usbcPort);

  } else if (comp.id === 's24-frame') {
    // Samsung Galaxy S24 Ultra Titanium Frame (79.0 x 162.3 x 8.6 mm)
    // Sharp rectangular corners with 1.6mm bevel
    const shape = new THREE.Shape();
    const w = width / 2;
    const h = height / 2;
    const r = 1.6; // Sharp Galaxy Ultra corner
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const hole = new THREE.Path();
    const iw = w - 1.8;
    const ih = h - 1.8;
    const ir = 1.0;
    hole.moveTo(-iw + ir, -ih);
    hole.lineTo(iw - ir, -ih);
    hole.quadraticCurveTo(iw, -ih, iw, -ih + ir);
    hole.lineTo(iw, ih - ir);
    hole.quadraticCurveTo(iw, ih, iw - ir, ih);
    hole.lineTo(-iw + ir, ih);
    hole.quadraticCurveTo(-iw, ih, -iw, ih - ir);
    hole.lineTo(-iw, -ih + ir);
    hole.quadraticCurveTo(-iw, -ih, -iw + ir, -ih);
    shape.holes.push(hole);

    const extrudeSettings = {
      depth: thickness,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.35,
      bevelThickness: 0.35
    };
    geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();

    // Aluminum Midplate
    const midplateGeom = new THREE.BoxGeometry(width - 3.6, height - 3.6, 0.65);
    const midplateMat = new THREE.MeshStandardMaterial({ color: 0x3b3f47, metalness: 0.85, roughness: 0.48 });
    const midplateMesh = new THREE.Mesh(midplateGeom, midplateMat);
    midplateMesh.receiveShadow = true;
    group.add(midplateMesh);

    // S-Pen Silo Tunnel Cutout (lower left bottom edge)
    const spenSiloGeom = new THREE.CylinderGeometry(2.8, 2.8, 12.0, 16);
    const spenSiloMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.80 });
    const spenSilo = new THREE.Mesh(spenSiloGeom, spenSiloMat);
    spenSilo.position.set(-34.5, -h + 5.0, -1.0);
    group.add(spenSilo);

    // USB-C port & bottom speaker slit
    const usbcGeom = new THREE.BoxGeometry(8.0, 0.6, 2.8);
    const usbcMat = new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.70 });
    const usbc = new THREE.Mesh(usbcGeom, usbcMat);
    usbc.position.set(0, -h - 0.25, 0);
    group.add(usbc);

    // Right-side Titanium buttons (Volume Rocker and Side key)
    const btnMat = new THREE.MeshStandardMaterial({ color: 0x33363d, metalness: 0.88, roughness: 0.46 });
    const volGeom = new THREE.BoxGeometry(0.8, 18.0, 1.8);
    const volBtn = new THREE.Mesh(volGeom, btnMat);
    volBtn.position.set(w + 0.35, 35.0, 0);
    group.add(volBtn);

    const pwrGeom = new THREE.BoxGeometry(0.8, 11.0, 1.8);
    const pwrBtn = new THREE.Mesh(pwrGeom, btnMat);
    pwrBtn.position.set(w + 0.35, 12.0, 0);
    group.add(pwrBtn);

  } else if (comp.id === 's24-back-glass') {
    // S24 Ultra Flat Frosted Satin Back Glass with 4 Separate Floating Titanium Camera Rings
    const shape = new THREE.Shape();
    const w = width / 2;
    const h = height / 2;
    const r = 1.5;
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const extrudeSettings = {
      depth: thickness,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.25,
      bevelThickness: 0.25
    };
    geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();

    // 4 Floating Titanium Lens Rings + Laser AF / Flash
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x4a4d52, metalness: 0.90, roughness: 0.46 });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x05080f, metalness: 0.20, roughness: 0.10, transmission: 0.85, ior: 1.76 });
    const irisMat = new THREE.MeshStandardMaterial({ color: 0x020306, roughness: 0.90 });

    const s24Lenses = [
      { x: -26.0, y: 58.0, r: 4.8, d: 2.2, isPeriscope: false, isSensor: false },
      { x: -26.0, y: 44.0, r: 5.2, d: 2.4, isPeriscope: false, isSensor: false },
      { x: -26.0, y: 30.0, r: 5.0, d: 2.2, isPeriscope: true, isSensor: false },
      { x: -13.0, y: 44.0, r: 4.4, d: 2.0, isPeriscope: false, isSensor: false },
      { x: -13.0, y: 56.0, r: 2.4, d: 1.2, isPeriscope: false, isSensor: true }
    ];

    s24Lenses.forEach(lp => {
      const ringGeom = new THREE.CylinderGeometry(lp.r, lp.r, lp.d, 32);
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(lp.x, lp.y, -thickness / 2 - lp.d / 2);
      group.add(ring);

      if (lp.isPeriscope) {
        const periGeom = new THREE.BoxGeometry(lp.r * 1.1, lp.r * 0.75, 0.4);
        const peri = new THREE.Mesh(periGeom, irisMat);
        peri.position.set(lp.x, lp.y, -thickness / 2 - lp.d);
        group.add(peri);
      } else if (!lp.isSensor) {
        const irisGeom = new THREE.CylinderGeometry(lp.r - 0.9, lp.r - 0.9, 0.2, 24);
        const iris = new THREE.Mesh(irisGeom, irisMat);
        iris.rotation.x = Math.PI / 2;
        iris.position.set(lp.x, lp.y, -thickness / 2 - lp.d + 0.2);
        group.add(iris);

        const glassGeom = new THREE.CylinderGeometry(lp.r - 0.5, lp.r - 0.5, 0.3, 24);
        const glass = new THREE.Mesh(glassGeom, lensGlassMat);
        glass.rotation.x = Math.PI / 2;
        glass.position.set(lp.x, lp.y, -thickness / 2 - lp.d + 0.1);
        group.add(glass);
      } else {
        const flashMat = new THREE.MeshStandardMaterial({ color: 0xfff0d0, metalness: 0.1, roughness: 0.5 });
        const flash = new THREE.Mesh(new THREE.CylinderGeometry(lp.r - 0.4, lp.r - 0.4, 0.3, 16), flashMat);
        flash.rotation.x = Math.PI / 2;
        flash.position.set(lp.x, lp.y, -thickness / 2 - lp.d + 0.1);
        group.add(flash);
      }
    });

  } else if (comp.id === 's24-spen') {
    // S-Pen Stylus with clickable push-cap and conical writing tip
    const penBodyGeom = new THREE.CylinderGeometry(width / 2, width / 2, height - 12.0, 16);
    geom = penBodyGeom;
    const tipGeom = new THREE.ConeGeometry(width / 2, 8.0, 16);
    const tipMat = new THREE.MeshStandardMaterial({ color: 0x111215, roughness: 0.85 });
    const tip = new THREE.Mesh(tipGeom, tipMat);
    tip.rotation.x = Math.PI;
    tip.position.set(0, -height / 2 + 4.0, 0);
    group.add(tip);

    const capGeom = new THREE.CylinderGeometry(width / 2 + 0.2, width / 2 + 0.2, 5.0, 16);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x4a4d52, metalness: 0.90, roughness: 0.46 });
    const cap = new THREE.Mesh(capGeom, capMat);
    cap.position.set(0, height / 2 - 2.5, 0);
    group.add(cap);

  } else if (comp.id === 'pixel-frame') {
    // Google Pixel 9 Pro Rounded Aluminum Unibody Frame (12mm pill radius)
    const shape = new THREE.Shape();
    const w = width / 2;
    const h = height / 2;
    const r = 12.0;
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const hole = new THREE.Path();
    const iw = w - 1.7;
    const ih = h - 1.7;
    const ir = 10.5;
    hole.moveTo(-iw + ir, -ih);
    hole.lineTo(iw - ir, -ih);
    hole.quadraticCurveTo(iw, -ih, iw, -ih + ir);
    hole.lineTo(iw, ih - ir);
    hole.quadraticCurveTo(iw, ih, iw - ir, ih);
    hole.lineTo(-iw + ir, ih);
    hole.quadraticCurveTo(-iw, ih, -iw, ih - ir);
    hole.lineTo(-iw, -ih + ir);
    hole.quadraticCurveTo(-iw, -ih, -iw + ir, -ih);
    shape.holes.push(hole);

    const extrudeSettings = { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 };
    geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();

    const midplateGeom = new THREE.BoxGeometry(width - 3.4, height - 3.4, 0.6);
    const midplateMat = new THREE.MeshStandardMaterial({ color: 0x22262d, metalness: 0.85, roughness: 0.48 });
    const midplateMesh = new THREE.Mesh(midplateGeom, midplateMat);
    group.add(midplateMesh);

  } else if (comp.id === 'pixel-visor-bar') {
    // Google Pixel 9 Pro Iconic Protruding Aluminum Camera Visor Bar with Glass Pill Window
    const shape = new THREE.Shape();
    const w = width / 2;
    const h = height / 2;
    const r = h;
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, 0);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, 0);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const extrudeSettings = { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.5, bevelThickness: 0.5 };
    geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();

    // Dark Glossy Camera Glass Pill Insert
    const glassPillShape = new THREE.Shape();
    const gw = 48.0 / 2;
    const gh = 18.0 / 2;
    const gr = gh;
    glassPillShape.moveTo(-gw + gr, -gh);
    glassPillShape.lineTo(gw - gr, -gh);
    glassPillShape.quadraticCurveTo(gw, -gh, gw, 0);
    glassPillShape.quadraticCurveTo(gw, gh, gw - gr, gh);
    glassPillShape.lineTo(-gw + gr, gh);
    glassPillShape.quadraticCurveTo(-gw, gh, -gw, 0);
    glassPillShape.quadraticCurveTo(-gw, -gh, -gw + gr, -gh);

    const glassPillGeom = new THREE.ExtrudeGeometry(glassPillShape, { depth: 0.6, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.2, bevelThickness: 0.2 });
    glassPillGeom.center();
    const glassPillMat = new THREE.MeshPhysicalMaterial({ color: 0x05070b, roughness: 0.1, transmission: 0.85, ior: 1.65 });
    const glassPillMesh = new THREE.Mesh(glassPillGeom, glassPillMat);
    glassPillMesh.position.set(-6.0, 0, -thickness / 2 - 0.4);
    group.add(glassPillMesh);

    // 3 Lenses inside the pill window
    const lensRimMat = new THREE.MeshStandardMaterial({ color: 0x1f232b, metalness: 0.92, roughness: 0.46 });
    const pixelLenses = [
      { x: -17.0, r: 4.8 },
      { x: -6.0, r: 4.4 },
      { x: 5.0, r: 4.6 }
    ];
    pixelLenses.forEach(l => {
      const lGeom = new THREE.CylinderGeometry(l.r, l.r, 1.2, 24);
      const lMesh = new THREE.Mesh(lGeom, lensRimMat);
      lMesh.rotation.x = Math.PI / 2;
      lMesh.position.set(l.x, 0, -thickness / 2 - 0.3);
      group.add(lMesh);
    });

    // Right-side LED flash & temp sensor window
    const flashGeom = new THREE.CylinderGeometry(2.5, 2.5, 0.6, 20);
    const flashMat = new THREE.MeshStandardMaterial({ color: 0xfff0d4, metalness: 0.2, roughness: 0.45 });
    const flashMesh = new THREE.Mesh(flashGeom, flashMat);
    flashMesh.rotation.x = Math.PI / 2;
    flashMesh.position.set(22.0, 3.5, -thickness / 2 - 0.2);
    group.add(flashMesh);

  } else if (comp.id === 'op12-camera-island') {
    // OnePlus 12 Signature Hasselblad "Watch Dial" Circular Camera Module
    const outerRadius = width / 2;
    const dialGeom = new THREE.CylinderGeometry(outerRadius, outerRadius, thickness, 48);
    geom = dialGeom;

    const knurlRimGeom = new THREE.TorusGeometry(outerRadius - 0.8, 1.0, 16, 48);
    const knurlRimMat = new THREE.MeshStandardMaterial({ color: 0x33403a, metalness: 0.90, roughness: 0.46 });
    const knurlRim = new THREE.Mesh(knurlRimGeom, knurlRimMat);
    knurlRim.position.set(0, 0, -thickness / 2);
    group.add(knurlRim);

    const lensPositions = [
      { x: -8.5, y: 8.5, r: 5.2 },
      { x: 8.5, y: 8.5, r: 5.0 },
      { x: -8.5, y: -8.5, r: 5.0 },
      { x: 8.5, y: -8.5, r: 4.5 }
    ];
    lensPositions.forEach(lp => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(lp.r, lp.r, 1.8, 24), knurlRimMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(lp.x, lp.y, -thickness / 2 - 0.8);
      group.add(ring);
    });

  } else if (comp.id === 'sd-front-chassis') {
    // Valve Steam Deck OLED Handheld Chassis with Ergonomic Palm Grips
    geom = new THREE.BoxGeometry(width, height, thickness * 0.45);
    const chassisBase = new THREE.Mesh(geom, mat);
    chassisBase.castShadow = true;
    group.add(chassisBase);

    // Left and Right Contoured Palm Grips
    const gripGeom = new THREE.BoxGeometry(45.0, height, thickness);
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x18191d, roughness: 0.60 });
    const leftGrip = new THREE.Mesh(gripGeom, gripMat);
    leftGrip.position.set(-width / 2 + 22.5, 0, 0);
    group.add(leftGrip);
    const rightGrip = new THREE.Mesh(gripGeom, gripMat);
    rightGrip.position.set(width / 2 - 22.5, 0, 0);
    group.add(rightGrip);

    // Dual Analog Thumbsticks
    const stickPostGeom = new THREE.CylinderGeometry(3.5, 3.5, 8.0, 16);
    const stickCapGeom = new THREE.CylinderGeometry(8.5, 8.0, 3.0, 24);
    const stickMat = new THREE.MeshStandardMaterial({ color: 0x111215, roughness: 0.70 });

    [-105.0, 105.0].forEach(sx => {
      const post = new THREE.Mesh(stickPostGeom, stickMat);
      post.rotation.x = Math.PI / 2;
      post.position.set(sx, sx < 0 ? 25.0 : 0.0, thickness * 0.35);
      group.add(post);

      const cap = new THREE.Mesh(stickCapGeom, stickMat);
      cap.rotation.x = Math.PI / 2;
      cap.position.set(sx, sx < 0 ? 25.0 : 0.0, thickness * 0.35 + 4.5);
      group.add(cap);
    });

    // Dual Square Haptic Trackpads
    const padGeom = new THREE.BoxGeometry(32.0, 32.0, 1.2);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x222429, roughness: 0.55 });
    const leftPad = new THREE.Mesh(padGeom, padMat);
    leftPad.position.set(-80.0, -8.0, thickness * 0.25);
    group.add(leftPad);
    const rightPad = new THREE.Mesh(padGeom, padMat);
    rightPad.position.set(80.0, -8.0, thickness * 0.25);
    group.add(rightPad);

    // D-Pad Cross on Left
    const dpadHGeom = new THREE.BoxGeometry(22.0, 7.5, 2.5);
    const dpadVGeom = new THREE.BoxGeometry(7.5, 22.0, 2.5);
    const dpadMat = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.65 });
    const dpadH = new THREE.Mesh(dpadHGeom, dpadMat);
    dpadH.position.set(-105.0, -12.0, thickness * 0.25);
    group.add(dpadH);
    const dpadV = new THREE.Mesh(dpadVGeom, dpadMat);
    dpadV.position.set(-105.0, -12.0, thickness * 0.25);
    group.add(dpadV);

    return { group, mainMesh: chassisBase };

  } else if (comp.id === 'ps5-left-panels' || comp.id === 'ps5-right-panels') {
    // Sony PS5 Slim Sculpted Matte White Aerodynamic Wing Panels
    const isRight = comp.id === 'ps5-right-panels';
    geom = new THREE.BoxGeometry(width, height, thickness);
    const wingMesh = new THREE.Mesh(geom, mat);
    wingMesh.castShadow = true;
    group.add(wingMesh);

    if (isRight) {
      const driveBulgeGeom = new THREE.BoxGeometry(24.0, 150.0, 120.0);
      const driveBulgeMat = new THREE.MeshStandardMaterial({ color: 0xe8ecf2, roughness: 0.52 });
      const driveBulge = new THREE.Mesh(driveBulgeGeom, driveBulgeMat);
      driveBulge.position.set(12.0, -45.0, 15.0);
      driveBulge.castShadow = true;
      group.add(driveBulge);

      const slotGeom = new THREE.BoxGeometry(25.0, 3.0, 95.0);
      const slotMat = new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.80 });
      const slot = new THREE.Mesh(slotGeom, slotMat);
      slot.position.set(13.0, -45.0, 15.0);
      group.add(slot);
    }
    return { group, mainMesh: wingMesh };

  } else if (comp.id === 'awu2-titanium-case') {
    // Apple Watch Ultra 2 49mm Aerospace Titanium Case
    const shape = new THREE.Shape();
    const w = width / 2;
    const h = height / 2;
    const r = 9.0;
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const extrudeSettings = { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.6, bevelThickness: 0.6 };
    geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();

    // Raised Bezel Lip Protecting Display
    const lipGeom = new THREE.TorusGeometry(width * 0.46, 0.8, 16, 36);
    const lipMat = new THREE.MeshStandardMaterial({ color: 0x5a5d66, metalness: 0.90, roughness: 0.46 });
    const lipMesh = new THREE.Mesh(lipGeom, lipMat);
    lipMesh.position.set(0, 0, thickness / 2 + 0.4);
    group.add(lipMesh);

    // Left International Orange Action Button
    const actionBtnGeom = new THREE.BoxGeometry(1.2, 12.0, 4.5);
    const actionBtnMat = new THREE.MeshStandardMaterial({ color: 0xff5722, metalness: 0.70, roughness: 0.46 });
    const actionBtn = new THREE.Mesh(actionBtnGeom, actionBtnMat);
    actionBtn.position.set(-w - 0.5, 0, 0);
    group.add(actionBtn);

    // Right Digital Crown with Orange Ring
    const crownGeom = new THREE.CylinderGeometry(4.0, 4.0, 3.5, 24);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x4a4d55, metalness: 0.90, roughness: 0.46 });
    const crown = new THREE.Mesh(crownGeom, crownMat);
    crown.rotation.z = Math.PI / 2;
    crown.position.set(w + 1.6, 8.0, 0);
    group.add(crown);

    const orangeRingGeom = new THREE.TorusGeometry(2.5, 0.4, 12, 24);
    const orangeRing = new THREE.Mesh(orangeRingGeom, actionBtnMat);
    orangeRing.rotation.y = Math.PI / 2;
    orangeRing.position.set(w + 3.2, 8.0, 0);
    group.add(orangeRing);

  } else if (comp.id === 'app2-case-body') {
    // AirPods Pro 2 Glossy White Pebble Case
    const shape = new THREE.Shape();
    const w = width / 2;
    const h = height / 2;
    const r = Math.min(w * 0.5, h * 0.5);
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const extrudeSettings = { depth: thickness, bevelEnabled: true, bevelSegments: 4, bevelSize: 1.2, bevelThickness: 1.2 };
    geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();

    // Right Metal Lanyard Loop Anchor Ring
    const lanyardGeom = new THREE.TorusGeometry(2.5, 0.6, 12, 24);
    const lanyardMat = new THREE.MeshStandardMaterial({ color: 0xa8b0bd, metalness: 0.92, roughness: 0.45 });
    const lanyard = new THREE.Mesh(lanyardGeom, lanyardMat);
    lanyard.rotation.y = Math.PI / 2;
    lanyard.position.set(w + 1.2, 0, 0);
    group.add(lanyard);

    // Bottom USB-C Port
    const usbcGeom = new THREE.BoxGeometry(6.0, 0.4, 2.4);
    const usbc = new THREE.Mesh(usbcGeom, lanyardMat);
    usbc.position.set(0, -h - 0.4, 0);
    group.add(usbc);

  } else if (comp.id === 'dyson-root-cyclone') {
    // Dyson V15 14 Concentric Root Cyclone Array
    const centerTubeGeom = new THREE.CylinderGeometry(width * 0.25, width * 0.25, height, 32);
    geom = centerTubeGeom;
    const cycloneMat = new THREE.MeshStandardMaterial({ color: 0xc49b45, metalness: 0.85, roughness: 0.46 });

    const coneCount = 14;
    const coneRadius = width * 0.42;
    for (let i = 0; i < coneCount; i++) {
      const angle = (i / coneCount) * Math.PI * 2;
      const cx = Math.cos(angle) * coneRadius;
      const cz = Math.sin(angle) * coneRadius;
      const coneGeom = new THREE.ConeGeometry(7.5, height * 0.75, 16);
      const cone = new THREE.Mesh(coneGeom, cycloneMat);
      cone.position.set(cx, 0, cz);
      group.add(cone);
    }

  } else if (comp.id === 'dyson-clear-bin') {
    // Clear transparent dust bin with red wiper ring
    const binGeom = new THREE.CylinderGeometry(width / 2, width / 2, height, 32);
    geom = binGeom;
    const redRingGeom = new THREE.TorusGeometry(width / 2 + 0.5, 1.2, 16, 36);
    const redRingMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });
    const redRing = new THREE.Mesh(redRingGeom, redRingMat);
    redRing.rotation.x = Math.PI / 2;
    redRing.position.set(0, height * 0.35, 0);
    group.add(redRing);

  } else if (comp.id === 'dyson-hepa-filter') {
    // Royal Purple Fluted Top HEPA Filter Cap
    const filterGeom = new THREE.CylinderGeometry(width / 2, width / 2, height, 32);
    geom = filterGeom;
    const purpleMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.55 });
    const capRibGeom = new THREE.TorusGeometry(width / 2 + 0.6, 1.0, 16, 32);
    const capRib = new THREE.Mesh(capRibGeom, purpleMat);
    capRib.rotation.x = Math.PI / 2;
    capRib.position.set(0, height / 2 - 2, 0);
    group.add(capRib);

  } else if (comp.id === 'mba13-top-case') {
    // Apple MacBook Air 13 M3 Wedge Unibody Base with Keyboard & Trackpad
    geom = new THREE.BoxGeometry(width, height, thickness);
    const baseMesh = new THREE.Mesh(geom, mat);
    baseMesh.castShadow = true;
    group.add(baseMesh);

    // Recessed Magic Keyboard Deck
    const kbGeom = new THREE.BoxGeometry(width * 0.88, height * 0.48, 0.4);
    const kbMat = new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.65 });
    const kb = new THREE.Mesh(kbGeom, kbMat);
    kb.position.set(0, height * 0.18, thickness / 2 + 0.2);
    group.add(kb);

    // Large Force Touch Haptic Glass Trackpad
    const padGeom = new THREE.BoxGeometry(width * 0.40, height * 0.35, 0.3);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x1f242e, metalness: 0.2, roughness: 0.46 });
    const trackpad = new THREE.Mesh(padGeom, padMat);
    trackpad.position.set(0, -height * 0.26, thickness / 2 + 0.2);
    group.add(trackpad);

    return { group, mainMesh: baseMesh };

  } else if (comp.id === 'front-glass' || comp.id === 'back-glass') {
    const shape = new THREE.Shape();
    const w = width / 2;
    const h = height / 2;
    const r = 8.5;

    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const extrudeSettings = {
      depth: thickness,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.3,
      bevelThickness: 0.3
    };
    geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();

    // For iPhone Back Glass: Add the raised sculpted camera plateau
    if (comp.id === 'back-glass') {
      const plateauShape = new THREE.Shape();
      const pw = 37.0 / 2;
      const ph = 39.0 / 2;
      const pr = 7.5;

      plateauShape.moveTo(-pw + pr, -ph);
      plateauShape.lineTo(pw - pr, -ph);
      plateauShape.quadraticCurveTo(pw, -ph, pw, -ph + pr);
      plateauShape.lineTo(pw, ph - pr);
      plateauShape.quadraticCurveTo(pw, ph, pw - pr, ph);
      plateauShape.lineTo(-pw + pr, ph);
      plateauShape.quadraticCurveTo(-pw, ph, -pw, ph - pr);
      plateauShape.lineTo(-pw, -ph + pr);
      plateauShape.quadraticCurveTo(-pw, -ph, -pw + pr, -ph);

      const plateauExtrude = {
        depth: 1.4,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.4,
        bevelThickness: 0.4
      };
      const plateauGeom = new THREE.ExtrudeGeometry(plateauShape, plateauExtrude);
      plateauGeom.center();

      const plateauMat = new THREE.MeshStandardMaterial({
        color: 0x171a21,
        metalness: 0.25,
        roughness: 0.50
      });
      const plateauMesh = new THREE.Mesh(plateauGeom, plateauMat);
      // Positioned on the back glass upper-left (rear view: x=-15.5, y=52.5, z=-thickness/2 - 0.7)
      plateauMesh.position.set(-15.5, 52.5, -thickness / 2 - 0.7);
      plateauMesh.castShadow = true;
      group.add(plateauMesh);
    }

  } else if (comp.id === 'camera-module') {
    geom = new THREE.BoxGeometry(width, height, thickness - 2.5);
    const baseMesh = new THREE.Mesh(geom, mat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    group.add(baseMesh);

    // 3 prominent camera lenses with titanium rings & sapphire crystal elements
    const lensPositions = [
      { x: -7.5, y: 7.5, r: 6.2, name: 'Main Fusion 48MP (OIS)' },
      { x: -7.5, y: -7.5, r: 6.0, name: 'Tetraprism 5x Telephoto' },
      { x: 7.0, y: 0.0, r: 5.8, name: 'Ultra Wide 48MP' }
    ];

    const lensRimMat = new THREE.MeshStandardMaterial({
      color: 0x1f232b,
      metalness: 0.92,
      roughness: 0.46
    });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x05080f,
      metalness: 0.20,
      roughness: 0.10,
      transmission: 0.85,
      ior: 1.76
    });
    const lensApertureMat = new THREE.MeshStandardMaterial({
      color: 0x020306,
      roughness: 0.90
    });

    lensPositions.forEach(lp => {
      // Outer stepped titanium rim
      const ringGeom = new THREE.CylinderGeometry(lp.r, lp.r, 2.8, 32);
      const ring = new THREE.Mesh(ringGeom, lensRimMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(lp.x, lp.y, -thickness / 2);
      group.add(ring);

      // Inner camera sensor iris disc
      const irisGeom = new THREE.CylinderGeometry(lp.r - 1.2, lp.r - 1.2, 0.2, 24);
      const iris = new THREE.Mesh(irisGeom, lensApertureMat);
      iris.rotation.x = Math.PI / 2;
      iris.position.set(lp.x, lp.y, -thickness / 2 - 0.8);
      group.add(iris);

      // Sapphire protective lens cover with antireflective reflection
      const glassGeom = new THREE.CylinderGeometry(lp.r - 0.7, lp.r - 0.7, 0.4, 32);
      const glass = new THREE.Mesh(glassGeom, lensGlassMat);
      glass.rotation.x = Math.PI / 2;
      glass.position.set(lp.x, lp.y, -thickness / 2 - 1.3);
      group.add(glass);
    });

    // LiDAR Scanner disc
    const lidarGeom = new THREE.CylinderGeometry(2.4, 2.4, 1.2, 24);
    const lidar = new THREE.Mesh(lidarGeom, lensGlassMat);
    lidar.rotation.x = Math.PI / 2;
    lidar.position.set(7.0, -9.0, -thickness / 2);
    group.add(lidar);

    // True Tone Dual-LED Flash with concentric diffuser
    const flashGeom = new THREE.CylinderGeometry(2.6, 2.6, 1.2, 24);
    const flashMat = new THREE.MeshStandardMaterial({ color: 0xfff2d4, metalness: 0.2, roughness: 0.48 });
    const flash = new THREE.Mesh(flashGeom, flashMat);
    flash.rotation.x = Math.PI / 2;
    flash.position.set(7.0, 9.0, -thickness / 2);
    group.add(flash);

    return { group, mainMesh: baseMesh };

  } else if (comp.id === 'wireless-coil') {
    geom = new THREE.RingGeometry(width / 2 - 8, width / 2, 48);
    geom.center();

  } else if (comp.id === 'p2-screws') {
    const screwGroup = new THREE.Group();
    const screwGeom = new THREE.CylinderGeometry(0.8, 0.5, 3.5, 16);
    const s1 = new THREE.Mesh(screwGeom, mat);
    s1.position.set(-6.5, 0, 0);
    s1.castShadow = true;
    const s2 = new THREE.Mesh(screwGeom, mat);
    s2.position.set(6.5, 0, 0);
    s2.castShadow = true;
    screwGroup.add(s1);
    screwGroup.add(s2);
    group.add(screwGroup);
    return { group, mainMesh: s1 };

  } else if (comp.subsystem === 'battery') {
    // Realistic Li-ion Battery Pouch with corner fillets and flex connector
    const shape = new THREE.Shape();
    const w = width / 2;
    const h = height / 2;
    const r = Math.min(w * 0.12, h * 0.08, 4.0);

    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const extrudeSettings = {
      depth: thickness,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.25,
      bevelThickness: 0.25
    };
    geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();

    // Top gold/copper B2B flex connector tab
    const flexGeom = new THREE.BoxGeometry(Math.min(14, width * 0.35), 5.5, 0.4);
    const flexMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.85,
      roughness: 0.46
    });
    const flexMesh = new THREE.Mesh(flexGeom, flexMat);
    flexMesh.position.set(width * 0.15, height / 2 + 1.5, 0);
    group.add(flexMesh);

  } else if (comp.subsystem === 'motherboard') {
    geom = new THREE.BoxGeometry(width, height, thickness);
    // Silver/nickel metal EMI shield cans on top of PCB
    const canMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.90,
      roughness: 0.46
    });
    const can1Geom = new THREE.BoxGeometry(width * 0.40, height * 0.42, 0.7);
    const can1 = new THREE.Mesh(can1Geom, canMat);
    can1.position.set(-width * 0.22, 0, thickness / 2 + 0.35);
    can1.castShadow = true;
    group.add(can1);

    const can2Geom = new THREE.BoxGeometry(width * 0.35, height * 0.35, 0.7);
    const can2 = new THREE.Mesh(can2Geom, canMat);
    can2.position.set(width * 0.22, height * 0.12, thickness / 2 + 0.35);
    can2.castShadow = true;
    group.add(can2);

  } else if (comp.subsystem === 'camera' && !comp.id.includes('cover') && !comp.id.includes('island') && !comp.id.includes('visor')) {
    geom = new THREE.BoxGeometry(width, height, thickness);
    const lensRimMat = new THREE.MeshStandardMaterial({
      color: 0x1f232b,
      metalness: 0.92,
      roughness: 0.46
    });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x05080f,
      metalness: 0.20,
      roughness: 0.10,
      transmission: 0.85,
      ior: 1.76
    });
    const lensR = Math.min(width, height) * 0.26;
    const lensGeom = new THREE.CylinderGeometry(lensR, lensR, 2.0, 24);
    const lensMesh = new THREE.Mesh(lensGeom, lensRimMat);
    lensMesh.rotation.x = Math.PI / 2;
    lensMesh.position.set(0, 0, -thickness / 2 - 0.9);
    group.add(lensMesh);

    const glassGeom = new THREE.CylinderGeometry(lensR * 0.8, lensR * 0.8, 0.3, 24);
    const glassMesh = new THREE.Mesh(glassGeom, lensGlassMat);
    glassMesh.rotation.x = Math.PI / 2;
    glassMesh.position.set(0, 0, -thickness / 2 - 1.9);
    group.add(glassMesh);

  } else if (comp.subsystem === 'display' && comp.id !== 'display-assembly') {
    const shape = new THREE.Shape();
    const w = width / 2;
    const h = height / 2;
    const r = Math.min(w * 0.12, h * 0.08, 6.0);

    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    const extrudeSettings = {
      depth: thickness,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.3,
      bevelThickness: 0.3
    };
    geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();

  } else {
    geom = new THREE.BoxGeometry(width, height, thickness);
  }

  const mainMesh = new THREE.Mesh(geom, mat);
  mainMesh.castShadow = true;
  mainMesh.receiveShadow = true;
  group.add(mainMesh);

  // Requirement: Give near-white parts a thin dark outline
  let outlineLines: THREE.LineSegments | undefined;
  if (comp.material.hasDarkOutline) {
    const edgesGeom = new THREE.EdgesGeometry(geom, 25);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x090d14, // Thin crisp dark outline
      linewidth: 1.5,
      transparent: true,
      opacity: 0.90
    });
    outlineLines = new THREE.LineSegments(edgesGeom, edgeMat);
    group.add(outlineLines);
  }

  return { group, mainMesh, outlineLines };
}

/**
 * Updates component 3D mesh transforms, colors, and visibility from evaluated FixMateFrame.
 * Respects procedural texture maps when updating color and focus highlights.
 * Supports diagnostic status overlays: CONFIRMED_FAILED (Red), SUSPECTED (Amber), HEALTHY_PASSED (Green).
 */
export function updateMeshFromEvaluated(
  group: THREE.Group,
  mainMesh: THREE.Mesh,
  evaluated: EvaluatedComponent,
  outlineLines?: THREE.LineSegments,
  activeAccentColor: string = '#2563eb',
  diagnosticStatus?: 'CONFIRMED_FAILED' | 'SUSPECTED' | 'HEALTHY_PASSED' | 'INCONCLUSIVE' | 'NOT_TESTED',
  isOtherComponentIsolated: boolean = false
) {
  group.position.set(evaluated.position.x, evaluated.position.y, evaluated.position.z);
  group.rotation.set(evaluated.rotation.x, evaluated.rotation.y, evaluated.rotation.z);

  group.visible = evaluated.isVisible;

  const mat = mainMesh.material as THREE.MeshStandardMaterial;
  if (mat) {
    const hasTexture = Boolean(mat.map);

    if (isOtherComponentIsolated) {
      // Ghost non-isolated components
      mat.color.set(hasTexture ? 0x444444 : evaluated.color);
      mat.emissive.set(0x000000);
      mat.emissiveIntensity = 0;
      mat.opacity = 0.10;
      mat.transparent = true;
    } else if (diagnosticStatus === 'CONFIRMED_FAILED') {
      // Critical confirmed failure: Crimson Red pulse/glow
      mat.color.set(0xef4444);
      mat.emissive.set(0xef4444);
      mat.emissiveIntensity = 0.75;
      mat.opacity = 1.0;
    } else if (diagnosticStatus === 'SUSPECTED') {
      // Suspected hardware fault: Amber Gold alert
      mat.color.set(0xf59e0b);
      mat.emissive.set(0xf59e0b);
      mat.emissiveIntensity = 0.55;
      mat.opacity = 1.0;
    } else if (diagnosticStatus === 'HEALTHY_PASSED') {
      // Verified healthy passed component: Emerald Green
      mat.color.set(0x10b981);
      mat.emissive.set(0x10b981);
      mat.emissiveIntensity = 0.40;
      mat.opacity = 1.0;
    } else if (diagnosticStatus === 'INCONCLUSIVE') {
      // Inconclusive: Violet Purple
      mat.color.set(0xa855f7);
      mat.emissive.set(0xa855f7);
      mat.emissiveIntensity = 0.40;
      mat.opacity = 1.0;
    } else if (evaluated.isFocused) {
      // User active selected component: Accent color
      mat.color.set(activeAccentColor);
      mat.emissive.set(activeAccentColor);
      mat.emissiveIntensity = 0.45;
      mat.opacity = 1.0;
    } else if (evaluated.isDimmed) {
      mat.color.set(hasTexture ? 0x666666 : evaluated.color);
      mat.emissive.set(0x000000);
      mat.emissiveIntensity = 0;
      mat.opacity = 0.16;
      mat.transparent = true;
    } else {
      const targetColor = new THREE.Color(hasTexture ? 0xffffff : evaluated.color);
      mat.color.copy(targetColor);
      mat.emissive.set(0x000000);
      mat.emissiveIntensity = 0;
      mat.opacity = evaluated.opacity;
      mat.transparent = evaluated.opacity < 1.0;
    }
  }

  if (outlineLines) {
    const hsl = { h: 0, s: 0, l: 0 };
    new THREE.Color(evaluated.color).getHSL(hsl);
    const isNearlyWhite = hsl.l > 0.82;
    outlineLines.visible = evaluated.isVisible && !evaluated.isDimmed && !isOtherComponentIsolated && isNearlyWhite;
    if (outlineLines.visible) {
      (outlineLines.material as THREE.LineBasicMaterial).color.set(0x303437);
      (outlineLines.material as THREE.LineBasicMaterial).opacity = 0.65;
    }
  }
}

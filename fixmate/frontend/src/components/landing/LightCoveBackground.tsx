import React, { useEffect, useRef } from 'react';
import { useTheme, type Theme } from '../../hooks/useTheme';

/**
 * "Light Cove" — lanes of light running down a back wall, folding over a
 * rounded cove and out across a mirrored floor toward the viewer.
 *
 * The geometry is a real little room rather than a 2D pattern: the camera sits
 * at eye height looking slightly down at a wall `WALL_D` away, and every lane
 * is a strip of constant world X, so lanes stay upright and evenly spaced on
 * the wall, then fan out with true floor perspective toward the viewer.
 *
 * The layer is decorative: aria-hidden, pointer-events-none, and it settles on
 * a single still frame when the visitor prefers reduced motion.
 */
interface Props {
  className?: string;
}

type Rgb = [number, number, number];

interface Palette {
  base: Rgb;
  lane: Rgb;
  warm: Rgb;
  cool: Rgb;
  bloom: Rgb;
  intensity: number;
  /** Warm shading between the lanes; light theme needs it to read on linen. */
  gapShade: number;
  /** How much bloom the filaments throw; near zero on linen, full at night. */
  glow: number;
  /** 1 draws subtractive ink on linen; 0 draws emitted light in the dark. */
  ink: number;
}

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uBase;
uniform vec3 uLane;
uniform vec3 uWarm;
uniform vec3 uCool;
uniform vec3 uBloom;
uniform float uIntensity;
uniform float uGapShade;
uniform float uGlow;
uniform float uInk;

// A small room: near-level camera, a tall back wall, a flat floor, and a real
// quarter-cylinder fillet joining them. The fillet is what makes every lane
// bend continuously from wall to floor instead of breaking at a horizon line.
const float CAM_H    = 1.15;
const float WALL_D   = 5.0;
const float PITCH    = 0.0;
const float FILLET   = 1.8;
const float WALL_TOP = 7.0;

// Lanes are strips of constant world X. The field is deliberately finite: on
// the wall it reads as a centred thicket, while the near floor lets the same
// lanes fan out to the frame edges.
const float LANE_SPACING = 0.20;
const float FIELD_HALF = 4.5;

float hash(float n) {
  return fract(sin(n * 127.1 + 311.7) * 43758.5453);
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  p.x *= uResolution.x / max(uResolution.y, 1.0);

  // ---- Surface lookup -----------------------------------------------------
  float dirY = p.y + PITCH;

  // Back wall, valid above the fillet's wall tangent.
  float tWall = WALL_D;
  float wallY = CAM_H + dirY * WALL_D;
  bool wallHit = wallY >= FILLET;

  // Flat floor, valid in front of the fillet's floor tangent.
  float tFloor = dirY < 0.0 ? CAM_H / max(-dirY, 0.001) : 1e6;
  bool floorHit = dirY < 0.0 && tFloor <= (WALL_D - FILLET);

  // Quarter-cylinder fillet. In the (z, y) plane the ray is
  // z = -t, y = CAM_H + dirY * t; the centre is at z = -(WALL_D - FILLET), y = FILLET.
  float qa = 1.0 + dirY * dirY;
  float qb = 2.0 * ((FILLET - WALL_D) + dirY * (CAM_H - FILLET));
  float qc = (WALL_D - FILLET) * (WALL_D - FILLET)
    + (CAM_H - FILLET) * (CAM_H - FILLET) - FILLET * FILLET;
  float disc = qb * qb - 4.0 * qa * qc;
  float tCove = 1e6;

  if (disc > 0.0) {
    float root = sqrt(disc);

    float t0 = (-qb - root) / (2.0 * qa);
    float u0 = t0 - (WALL_D - FILLET);
    float v0 = (FILLET - CAM_H) - dirY * t0;
    if (t0 > 0.0 && u0 >= 0.0 && v0 >= 0.0) tCove = t0;

    float t1 = (-qb + root) / (2.0 * qa);
    float u1 = t1 - (WALL_D - FILLET);
    float v1 = (FILLET - CAM_H) - dirY * t1;
    if (t1 > 0.0 && u1 >= 0.0 && v1 >= 0.0 && t1 < tCove) tCove = t1;
  }

  float t = 1e6;
  int surface = 0;
  if (wallHit) { t = tWall; surface = 0; }
  if (floorHit && tFloor < t) { t = tFloor; surface = 1; }
  if (tCove < t) { t = tCove; surface = 2; }
  if (t > 1e5) { t = WALL_D; surface = 0; }

  // World X is shared by wall, fillet and floor, so each lane is one unbroken
  // strip that rounds the cove and opens across the floor.
  float xWorld = p.x * t;
  float s;
  if (surface == 0) {
    s = WALL_TOP - wallY;
  } else if (surface == 1) {
    s = (WALL_TOP - FILLET) + FILLET * 1.5707963 + ((WALL_D - FILLET) - t);
  } else {
    float u = t - (WALL_D - FILLET);
    float v = (FILLET - CAM_H) - dirY * t;
    s = (WALL_TOP - FILLET) + FILLET * atan(v, u);
  }

  bool onWall = surface == 0;
  bool onFloor = surface == 1;
  bool onCove = surface == 2;

  // ---- Filament field -----------------------------------------------------
  float lx = xWorld / LANE_SPACING;
  float laneId = floor(lx + 0.5);
  float seed = hash(laneId);
  float seedB = hash(laneId * 1.73 + 19.0);
  float seedC = hash(laneId * 3.17 + 7.0);

  // The reference reads as broad, softly glowing ribbons rather than hairlines.
  float d = abs(fract(lx + 0.5) - 0.5) * 2.0;
  float core = 1.0 - smoothstep(0.0, 0.34, d);
  float halo = pow(max(0.0, 1.0 - d), 3.0) * 0.35;

  float fieldMask = 1.0 - smoothstep(FIELD_HALF - 0.9, FIELD_HALF, abs(xWorld));
  float wallFade = onWall ? (1.0 - smoothstep(WALL_TOP - 1.2, WALL_TOP, wallY)) : 1.0;
  float surfaceBoost = onWall ? 1.0 : (onCove ? 1.18 : 1.06);

  // ---- Light packets ------------------------------------------------------
  // Two trains pour down from the top edge and out across the floor; a third
  // climbs back up from the near floor. Light arrives from both edges of the
  // frame, meets along the cove, and keeps travelling on the same lane.
  float phaseA = s * 2.4 - uTime * 0.85 + seed * 6.2831;
  float phaseB = s * 4.6 + uTime * 1.15 + seedB * 6.2831;
  float phaseC = s * 9.5 - uTime * 2.2 + seedC * 6.2831;

  float packets =
      pow(max(0.0, sin(phaseA)), 4.0) * 0.85
    + pow(max(0.0, sin(phaseB)), 12.0) * 0.55
    + pow(max(0.0, sin(phaseC)), 26.0) * 0.35;

  float laneGain = 0.55 + seedB * 0.7;
  float baseThread = (0.2 + seed * 0.12) * laneGain;

  float light = (core * (baseThread + packets) + halo * (0.07 + packets * 0.35) * uGlow)
    * fieldMask * wallFade * surfaceBoost * laneGain;

  // Cool and warm lanes alternate, with a slow drift along the lane so the
  // field never reads as flat two-colour striping.
  float warmPick = smoothstep(0.16, 0.84, hash(laneId * 5.71 + 3.0));
  float drift = 0.18 * sin(s * 0.55 + seed * 6.2831);
  vec3 tint = mix(uCool, uWarm, clamp(warmPick + drift, 0.0, 1.0));
  tint = mix(tint, uLane, step(0.8, seedB) * 0.7);

  // Daylight keeps only a selection of stronger lanes, so the same continuous
  // geometry reads as airy negative space instead of dense hatching.
  float airy = mix(1.0, 0.55 + 0.45 * smoothstep(0.25, 0.7, seedB), uInk);
  light *= airy;

  // A second, finer ribbon field fades in only on the foreground floor. The
  // physical lane pitch grows too wide as the floor approaches the camera;
  // this keeps the fan as dense as the wall without packing the cove.
  float fineLx = xWorld / (LANE_SPACING * 0.34);
  float fineId = floor(fineLx + 0.5);
  float fSeed = hash(fineId * 2.31 + 5.0);
  float fSeedB = hash(fineId * 4.13 + 31.0);
  float fd = abs(fract(fineLx + 0.5) - 0.5) * 2.0;
  float fCore = 1.0 - smoothstep(0.0, 0.32, fd);
  float fHalo = pow(max(0.0, 1.0 - fd), 3.0) * 0.35;
  float fineFade = onFloor ? smoothstep(3.4, 1.6, t) : 0.0;
  float fPackets =
      pow(max(0.0, sin(s * 2.1 - uTime * 0.9 + fSeed * 6.2831)), 4.0) * 0.7
    + pow(max(0.0, sin(s * 4.4 + uTime * 1.2 + fSeedB * 6.2831)), 12.0) * 0.4;
  float fGain = 0.6 + fSeedB * 0.8;
  float fLight = (fCore * ((0.18 + fSeed * 0.08) + fPackets) + fHalo * (0.06 + fPackets * 0.4) * uGlow)
    * fieldMask * fineFade * fGain;
  vec3 fTint = mix(uCool, uWarm, smoothstep(0.2, 0.8, hash(fineId * 7.3 + 2.0)));
  float fAiry = mix(1.0, 0.45 + 0.55 * smoothstep(0.25, 0.7, fSeedB), uInk);
  fLight *= fAiry;

  // ---- The cove itself ----------------------------------------------------
  // The bright lip sits where the fillet becomes floor again.
  float junction = -CAM_H / (WALL_D - FILLET);
  float coveBand = exp(-pow((p.y - junction) / 0.06, 2.0));
  float coveLip = exp(-pow((p.y - junction) / 0.02, 2.0));
  float floorSheen = onFloor ? smoothstep(1.2, 3.4, t) : 0.0;

  // ---- Colour -------------------------------------------------------------
  // In daylight the gaps take a warm shade so the ink lanes read on linen.
  float gap = (1.0 - core) * uGapShade * fieldMask;
  vec3 col = uBase * (1.0 - gap * vec3(1.0, 0.77, 0.5));
  col *= 1.0 - smoothstep(1.0, 1.55, abs(p.x)) * 0.18;
  col += uCool * 0.01 * fieldMask * (onWall ? 1.0 : 0.4);

  if (uInk > 0.5) {
    // Daylight is an embossed thread, not ink: a pale core catches the light
    // while a soft warm shadow sits just around it. The lane structure stays
    // continuous, but the field never lays dark hatching across the copy.
    float shade = (halo * airy + fHalo * fAiry * 0.55) * fieldMask;
    col = mix(col, vec3(0.62, 0.55, 0.47), clamp(shade * 0.85, 0.0, 1.0));
    col = mix(col, tint, clamp(light * uIntensity * 1.1, 0.0, 1.0));
    col = mix(col, fTint, clamp(fLight * uIntensity * 0.4, 0.0, 1.0));
    col *= 1.0 - coveBand * 0.012;
  } else {
    // At night the ribbons emit; the halo adds the bloom around each.
    col += tint * light * uIntensity * 1.35;
    col += fTint * fLight * uIntensity * 0.85;
    col += uBloom * coveBand * uIntensity * 0.025;
    col += uBloom * coveLip * uIntensity * 0.06;
    col += uBloom * floorSheen * uIntensity * 0.03;
  }

  float dither = fract(sin(dot(vUv * uResolution, vec2(12.9898, 78.233))) * 43758.5453);
  col += (dither - 0.5) / 255.0;

  gl_FragColor = vec4(col, 1.0);
}
`;

function tokenRgb(token: string, fallback: Rgb): Rgb {
  if (typeof document === 'undefined') return fallback;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(`--studio-${token}`)
    .trim();
  if (!raw) return fallback;
  const parts = raw
    .split(/[\s,]+/)
    .map(Number)
    .filter((value) => Number.isFinite(value))
    .slice(0, 3);
  if (parts.length !== 3) return fallback;
  return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
}

function lift(color: Rgb, amount: number): Rgb {
  return [
    color[0] + (1 - color[0]) * amount,
    color[1] + (1 - color[1]) * amount,
    color[2] + (1 - color[2]) * amount
  ];
}

function readPalette(theme: Theme): Palette {
  const fallback: Palette =
    theme === 'dark'
      ? {
          base: [0.04, 0.04, 0.05],
          lane: [0.84, 0.9, 1.0],
          warm: [1.0, 0.55, 0.22],
          cool: [0.24, 0.48, 1.0],
          bloom: [0.62, 0.78, 1.0],
          intensity: 0.72,
          gapShade: 0.0,
          glow: 1.0,
          ink: 0.0
        }
      : {
          base: [0.96, 0.94, 0.9],
          lane: [1.0, 0.99, 0.96],
          warm: [1.0, 0.95, 0.86],
          cool: [0.92, 0.96, 1.0],
          bloom: [1.0, 0.96, 0.89],
          intensity: 1.0,
          gapShade: 0.0,
          glow: 0.0,
          ink: 1.0
        };

  if (typeof document === 'undefined') return fallback;

  const base = tokenRgb('bg', fallback.base);

  if (theme === 'dark') {
    // A lacquer-black room: warm sodium and cool sky filaments, pale at the fold.
    return {
      base: [
        base[0] * 0.55,
        base[1] * 0.55,
        base[2] * 0.6
      ],
      lane: [0.86, 0.92, 1.0],
      warm: [1.0, 0.55, 0.22],
      cool: [0.24, 0.48, 1.0],
      bloom: [0.62, 0.78, 1.0],
      intensity: 0.72,
      gapShade: 0.0,
      glow: 1.0,
      ink: 0.0
    };
  }

  // On linen the reference is an airy emboss: ivory filaments with a soft warm
  // shadow, sparse enough to leave the editorial copy clean.
  return {
    base,
    lane: [1.0, 0.99, 0.96],
    warm: [1.0, 0.95, 0.86],
    cool: [0.92, 0.96, 1.0],
    bloom: [1.0, 0.96, 0.89],
    intensity: 1.0,
    gapShade: 0.0,
    glow: 0.0,
    ink: 1.0
  };
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const LightCoveBackground: React.FC<Props> = ({ className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRef = useRef<Palette | null>(null);
  const { theme } = useTheme();

  // Theme changes only retarget the uniforms; the WebGL context is never rebuilt.
  useEffect(() => {
    targetRef.current = readPalette(theme);
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    });
    if (!gl) return;

    const vertexShader = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const position = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uBase = gl.getUniformLocation(program, 'uBase');
    const uLane = gl.getUniformLocation(program, 'uLane');
    const uWarm = gl.getUniformLocation(program, 'uWarm');
    const uCool = gl.getUniformLocation(program, 'uCool');
    const uBloom = gl.getUniformLocation(program, 'uBloom');
    const uIntensity = gl.getUniformLocation(program, 'uIntensity');
    const uGapShade = gl.getUniformLocation(program, 'uGapShade');
    const uGlow = gl.getUniformLocation(program, 'uGlow');
    const uInk = gl.getUniformLocation(program, 'uInk');

    const seedPalette = targetRef.current ?? readPalette(theme);
    const current: Palette = {
      base: [...seedPalette.base] as Rgb,
      lane: [...seedPalette.lane] as Rgb,
      warm: [...seedPalette.warm] as Rgb,
      cool: [...seedPalette.cool] as Rgb,
      bloom: [...seedPalette.bloom] as Rgb,
      intensity: seedPalette.intensity,
      gapShade: seedPalette.gapShade,
      glow: seedPalette.glow,
      ink: seedPalette.ink
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
    };

    const ease = (from: number, to: number, factor: number) => from + (to - from) * factor;

    const draw = (time: number, delta: number) => {
      const target = targetRef.current ?? seedPalette;
      const factor = delta > 0 ? 1 - Math.exp(-delta * 5) : 1;
      current.base = [0, 1, 2].map((i) =>
        ease(current.base[i as 0 | 1 | 2], target.base[i as 0 | 1 | 2], factor)
      ) as Rgb;
      current.lane = [0, 1, 2].map((i) =>
        ease(current.lane[i as 0 | 1 | 2], target.lane[i as 0 | 1 | 2], factor)
      ) as Rgb;
      current.warm = [0, 1, 2].map((i) =>
        ease(current.warm[i as 0 | 1 | 2], target.warm[i as 0 | 1 | 2], factor)
      ) as Rgb;
      current.cool = [0, 1, 2].map((i) =>
        ease(current.cool[i as 0 | 1 | 2], target.cool[i as 0 | 1 | 2], factor)
      ) as Rgb;
      current.bloom = [0, 1, 2].map((i) =>
        ease(current.bloom[i as 0 | 1 | 2], target.bloom[i as 0 | 1 | 2], factor)
      ) as Rgb;
      current.intensity = ease(current.intensity, target.intensity, factor);
      current.gapShade = ease(current.gapShade, target.gapShade, factor);
      current.glow = ease(current.glow, target.glow, factor);
      current.ink = ease(current.ink, target.ink, factor);

      gl.uniform1f(uTime, time);
      gl.uniform3f(uBase, current.base[0], current.base[1], current.base[2]);
      gl.uniform3f(uLane, current.lane[0], current.lane[1], current.lane[2]);
      gl.uniform3f(uWarm, current.warm[0], current.warm[1], current.warm[2]);
      gl.uniform3f(uCool, current.cool[0], current.cool[1], current.cool[2]);
      gl.uniform3f(uBloom, current.bloom[0], current.bloom[1], current.bloom[2]);
      gl.uniform1f(uIntensity, current.intensity);
      gl.uniform1f(uGapShade, current.gapShade);
      gl.uniform1f(uGlow, current.glow);
      gl.uniform1f(uInk, current.ink);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    resize();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = 0;
    let elapsed = 18;

    const loop = (now: number) => {
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      elapsed += delta;
      draw(elapsed, delta);
      frame = window.requestAnimationFrame(loop);
    };

    const start = () => {
      if (frame || reducedMotion.matches) return;
      last = 0;
      frame = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      if (!frame) return;
      window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const drawStill = () => {
      resize();
      draw(elapsed, 0);
    };

    if (reducedMotion.matches) {
      drawStill();
    } else {
      start();
    }

    const handleResize = () => {
      resize();
      if (reducedMotion.matches) draw(elapsed, 0);
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else if (!reducedMotion.matches) start();
    };

    const handleMotionPreference = () => {
      if (reducedMotion.matches) {
        stop();
        drawStill();
      } else {
        start();
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotion.addEventListener('change', handleMotionPreference);

    return () => {
      stop();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotion.removeEventListener('change', handleMotionPreference);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
    // The context is created once; theme changes flow through targetRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden ${className ?? ''}`}
      style={{
        background:
          'radial-gradient(120% 85% at 50% 96%, rgb(var(--studio-accent) / 0.12), transparent 62%), rgb(var(--studio-bg))'
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};

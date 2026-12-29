import React, {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode
} from 'react';

type RGB = readonly [number, number, number];

interface ElasticFrameProps {
  children: ReactNode;
  className?: string;
  /** Corner radius in CSS pixels. Matches rounded-2xl. */
  radius?: number;
}

interface Sample {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

interface Palette {
  border: RGB;
  line: RGB;
  accent: RGB;
}

const PAD = 52;
const FALLBACK_PALETTE: Record<'light' | 'dark', Palette> = {
  light: {
    border: [217, 204, 190],
    line: [227, 88, 75],
    accent: [200, 50, 39]
  },
  dark: {
    border: [58, 55, 68],
    line: [198, 171, 255],
    accent: [139, 92, 246]
  }
};

function readRgb(style: CSSStyleDeclaration, variable: string, fallback: RGB): RGB {
  const raw = style.getPropertyValue(variable).trim();
  const parts = raw.match(/[\d.]+/g);
  if (!parts || parts.length < 3) return fallback;
  return [Number(parts[0]), Number(parts[1]), Number(parts[2])];
}

function rgba(color: RGB, alpha: number) {
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
}

/**
 * Sample a rounded rectangle clockwise. Each point carries its outward normal
 * so the elastic displacement can bow away from (or briefly into) the frame.
 */
function buildSamples(width: number, height: number, radius: number): Sample[] {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const samples: Sample[] = [];
  const straight = 22;
  const corners = 12;

  const add = (x: number, y: number, nx: number, ny: number) => {
    samples.push({ x, y, nx, ny });
  };

  // Top edge, left to right.
  for (let i = 0; i < straight; i += 1) {
    const t = i / straight;
    add(r + (width - 2 * r) * t, 0, 0, -1);
  }
  // Top-right corner.
  for (let i = 0; i < corners; i += 1) {
    const a = -Math.PI / 2 + (Math.PI / 2) * (i / corners);
    add(width - r + Math.cos(a) * r, r + Math.sin(a) * r, Math.cos(a), Math.sin(a));
  }
  // Right edge, top to bottom.
  for (let i = 0; i < straight; i += 1) {
    const t = i / straight;
    add(width, r + (height - 2 * r) * t, 1, 0);
  }
  // Bottom-right corner.
  for (let i = 0; i < corners; i += 1) {
    const a = (Math.PI / 2) * (i / corners);
    add(width - r + Math.cos(a) * r, height - r + Math.sin(a) * r, Math.cos(a), Math.sin(a));
  }
  // Bottom edge, right to left.
  for (let i = 0; i < straight; i += 1) {
    const t = i / straight;
    add(width - r - (width - 2 * r) * t, height, 0, 1);
  }
  // Bottom-left corner.
  for (let i = 0; i < corners; i += 1) {
    const a = Math.PI / 2 + (Math.PI / 2) * (i / corners);
    add(r + Math.cos(a) * r, height - r + Math.sin(a) * r, Math.cos(a), Math.sin(a));
  }
  // Left edge, bottom to top.
  for (let i = 0; i < straight; i += 1) {
    const t = i / straight;
    add(0, height - r - (height - 2 * r) * t, -1, 0);
  }
  // Top-left corner.
  for (let i = 0; i < corners; i += 1) {
    const a = Math.PI + (Math.PI / 2) * (i / corners);
    add(r + Math.cos(a) * r, r + Math.sin(a) * r, Math.cos(a), Math.sin(a));
  }

  return samples;
}

function addSubpath(ctx: CanvasRenderingContext2D, points: Sample[]) {
  if (points.length === 0) return;
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.closePath();
}

function strokePath(ctx: CanvasRenderingContext2D, points: Sample[]) {
  ctx.beginPath();
  addSubpath(ctx, points);
  ctx.stroke();
}

/**
 * A canvas rather than a stack of DOM nodes: the frame can bow outside the card
 * without changing its layout. The canvas only exists while a card is active,
 * so a long catalogue keeps just one backing store alive at a time.
 */
export const ElasticFrame: React.FC<ElasticFrameProps> = ({
  children,
  className = '',
  radius = 16
}) => {
  const [armed, setArmed] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const samplesRef = useRef<Sample[]>([]);
  const reversedBaseRef = useRef<Sample[]>([]);
  const sizeRef = useRef({ width: 0, height: 0 });
  const dprRef = useRef(1);
  const paletteRef = useRef<Palette>(FALLBACK_PALETTE.light);
  const armedRef = useRef(false);
  const centerReadyRef = useRef(false);
  const rafRef = useRef(0);
  const lastFrameRef = useRef(0);

  const simRef = useRef({
    amp: 0,
    ampVelocity: 0,
    centerX: 0,
    centerY: 0,
    centerVelocityX: 0,
    centerVelocityY: 0,
    targetAmp: 0,
    targetCenterX: 0,
    targetCenterY: 0
  });

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const { width, height } = sizeRef.current;
    if (!canvas || width < 2 || height < 2) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = dprRef.current;
    const backingWidth = Math.round((width + PAD * 2) * dpr);
    const backingHeight = Math.round((height + PAD * 2) * dpr);
    if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
      canvas.width = backingWidth;
      canvas.height = backingHeight;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width + PAD * 2, height + PAD * 2);
    ctx.translate(PAD, PAD);

    const base = samplesRef.current;
    if (base.length === 0) return;

    const sim = simRef.current;
    const amplitude = Math.max(-0.55, Math.min(1.2, sim.amp));
    const activity = Math.min(1, Math.abs(amplitude));
    const palette = paletteRef.current;

    if (activity < 0.015) {
      ctx.strokeStyle = rgba(palette.border, 1);
      ctx.lineWidth = 1;
      strokePath(ctx, base);
      return;
    }

    const minDimension = Math.min(width, height);
    const maxPull = Math.min(22, Math.max(14, minDimension * 0.055));
    const sigma = Math.max(42, minDimension * 0.28);
    const cx = sim.centerX;
    const cy = sim.centerY;

    // Gaussian string displacement: strongest at the pointer edge and fading
    // to the corners. Negative spring overshoot pulls briefly into the card.
    const deformed = base.map((point) => {
      const dx = point.x - cx;
      const dy = point.y - cy;
      const influence = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
      const pull = maxPull * amplitude * influence;
      return {
        x: point.x + point.nx * pull,
        y: point.y + point.ny * pull,
        nx: point.nx,
        ny: point.ny
      };
    });

    // Soft glow sitting under the bright string.
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowColor = rgba(palette.accent, 0.38 * activity);
    ctx.shadowBlur = 5 + 10 * activity;
    ctx.strokeStyle = rgba(palette.accent, 0.18 * activity);
    ctx.lineWidth = 3.2;
    strokePath(ctx, deformed);
    ctx.restore();

    // The veil: the area between the original rounded frame and the bowed one.
    ctx.beginPath();
    addSubpath(ctx, deformed);
    addSubpath(ctx, reversedBaseRef.current);
    const veilRadius = Math.max(46, maxPull * 2.3);
    const veil = ctx.createRadialGradient(cx, cy, 0, cx, cy, veilRadius);
    veil.addColorStop(0, rgba(palette.line, 0.24 * activity));
    veil.addColorStop(0.46, rgba(palette.line, 0.1 * activity));
    veil.addColorStop(1, rgba(palette.line, 0));
    ctx.fillStyle = veil;
    ctx.fill('evenodd');

    // Elastic string itself.
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = rgba(palette.line, 0.68 + 0.32 * activity);
    ctx.lineWidth = 1.25;
    strokePath(ctx, deformed);
  }, []);

  const tick = useCallback(
    (now: number) => {
      const sim = simRef.current;
      const previous = lastFrameRef.current || now;
      const dt = Math.min(0.032, Math.max(0.001, (now - previous) / 1000));
      lastFrameRef.current = now;

      // Underdamped string: it plucks quickly and returns with a small wobble.
      const ampStiffness = 220;
      const ampDamping = 12.5;
      sim.ampVelocity +=
        (sim.targetAmp - sim.amp) * ampStiffness * dt - sim.ampVelocity * ampDamping * dt;
      sim.amp += sim.ampVelocity * dt;

      const centerStiffness = 320;
      const centerDamping = 34;
      sim.centerVelocityX +=
        (sim.targetCenterX - sim.centerX) * centerStiffness * dt -
        sim.centerVelocityX * centerDamping * dt;
      sim.centerVelocityY +=
        (sim.targetCenterY - sim.centerY) * centerStiffness * dt -
        sim.centerVelocityY * centerDamping * dt;
      sim.centerX += sim.centerVelocityX * dt;
      sim.centerY += sim.centerVelocityY * dt;

      paint();

      const settled =
        Math.abs(sim.amp - sim.targetAmp) < 0.0015 &&
        Math.abs(sim.ampVelocity) < 0.006 &&
        Math.abs(sim.centerX - sim.targetCenterX) < 0.05 &&
        Math.abs(sim.centerY - sim.targetCenterY) < 0.05 &&
        Math.abs(sim.centerVelocityX) < 0.03 &&
        Math.abs(sim.centerVelocityY) < 0.03;

      if (settled) {
        sim.amp = sim.targetAmp;
        sim.ampVelocity = 0;
        sim.centerX = sim.targetCenterX;
        sim.centerY = sim.targetCenterY;
        sim.centerVelocityX = 0;
        sim.centerVelocityY = 0;
        paint();
        rafRef.current = 0;
        lastFrameRef.current = 0;

        if (sim.targetAmp <= 0.0001) {
          armedRef.current = false;
          setArmed(false);
        }
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    },
    [paint]
  );

  const startLoop = useCallback(() => {
    if (rafRef.current) return;
    lastFrameRef.current = 0;
    rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  useLayoutEffect(() => {
    if (!armed) return;

    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const fallback = FALLBACK_PALETTE[theme];

    const measure = () => {
      const width = Math.max(0, Math.round(wrapper.clientWidth));
      const height = Math.max(0, Math.round(wrapper.clientHeight));
      sizeRef.current = { width, height };
      dprRef.current = Math.min(2, window.devicePixelRatio || 1);

      if (width < 2 || height < 2) return;

      canvas.style.width = `${width + PAD * 2}px`;
      canvas.style.height = `${height + PAD * 2}px`;

      const style = getComputedStyle(wrapper);
      const accent = readRgb(style, '--studio-accent', fallback.accent);
      const accentBright = readRgb(style, '--studio-accent-bright', fallback.line);
      paletteRef.current = {
        border: readRgb(style, '--studio-border', fallback.border),
        // The deep poppy holds its edge on cream; the pale ultraviolet carries
        // the same string against graphite.
        line: theme === 'light' ? accent : accentBright,
        accent
      };

      const base = buildSamples(width, height, radius);
      samplesRef.current = base;
      reversedBaseRef.current = [...base].reverse();

      const sim = simRef.current;
      if (!centerReadyRef.current) {
        sim.centerX = sim.targetCenterX || width / 2;
        sim.centerY = sim.targetCenterY || 0;
        sim.centerVelocityX = 0;
        sim.centerVelocityY = 0;
        centerReadyRef.current = true;
      }

      paint();
      startLoop();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wrapper);

    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      lastFrameRef.current = 0;
    };
  }, [armed, paint, radius, startLoop]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const wrapper = wrapperRef.current;
    const { width, height } = sizeRef.current;
    if (!wrapper || width < 2 || height < 2) {
      if (!wrapper) return;
      // The card has not been measured yet (first entry); size it now.
      const rect = wrapper.getBoundingClientRect();
      sizeRef.current = {
        width: Math.round(rect.width),
        height: Math.round(rect.height)
      };
      if (sizeRef.current.width < 2 || sizeRef.current.height < 2) return;
    }

    const cardWidth = sizeRef.current.width;
    const cardHeight = sizeRef.current.height;
    const rect = wrapper.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const distances = [
      { edge: 'top' as const, distance: y, centerX: x, centerY: 0 },
      { edge: 'right' as const, distance: cardWidth - x, centerX: cardWidth, centerY: y },
      { edge: 'bottom' as const, distance: cardHeight - y, centerX: x, centerY: cardHeight },
      { edge: 'left' as const, distance: x, centerX: 0, centerY: y }
    ];
    const nearest = distances.reduce((a, b) => (b.distance < a.distance ? b : a));
    const triggerDistance = Math.min(130, Math.max(72, Math.min(cardWidth, cardHeight) * 0.32));

    let targetAmp = 0;
    let targetX = simRef.current.targetCenterX;
    let targetY = simRef.current.targetCenterY;

    if (nearest.distance < triggerDistance) {
      targetAmp = Math.pow(1 - Math.max(0, nearest.distance) / triggerDistance, 1.25);
      if (nearest.edge === 'top' || nearest.edge === 'bottom') {
        targetX = Math.max(radius, Math.min(cardWidth - radius, nearest.centerX));
        targetY = nearest.centerY;
      } else {
        targetX = nearest.centerX;
        targetY = Math.max(radius, Math.min(cardHeight - radius, nearest.centerY));
      }
    }

    simRef.current.targetAmp = targetAmp;
    simRef.current.targetCenterX = targetX;
    simRef.current.targetCenterY = targetY;

    if (!armedRef.current) {
      if (targetAmp > 0) {
        armedRef.current = true;
        setArmed(true);
      }
    } else {
      startLoop();
    }
  };

  const handlePointerLeave = () => {
    simRef.current.targetAmp = 0;
    if (armedRef.current) startLoop();
  };

  return (
    <div
      ref={wrapperRef}
      className={`elastic-frame relative ${className}`}
      data-armed={armed ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
    >
      {children}
      {armed && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{ left: -PAD, top: -PAD, zIndex: 30, willChange: 'transform' }}
        />
      )}
    </div>
  );
};

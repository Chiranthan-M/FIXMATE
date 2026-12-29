import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Box, Layers3, Wrench } from 'lucide-react';
import { getDeviceProfile, type ComponentDefinition, type SubsystemGroup } from '@fixmate/model';
import { RealHardwareStage3D } from '../studio3d/RealHardwareStage3D';
import type { ActiveAppView } from '../dashboard/DashboardHeader';

interface Props {
  onNavigate: (view: ActiveAppView, deviceId?: string, guideId?: string, query?: string) => void;
}

const DEVICE_ID = 'apple-iphone-16-pro';
const DEVICE_LABEL = 'iPhone 16 Pro';
const DEVICE_META = 'APPLE · A3297';

interface TeardownLayer {
  key: string;
  title: string;
  subsystems: SubsystemGroup[];
  fn: string;
}

/**
 * The six physical layers built by ProceduralHardwareAssembly. Descriptions are
 * general subsystem functions, not device-specific failure claims.
 */
const BASE_LAYERS: TeardownLayer[] = [
  {
    key: 'display',
    title: 'Display assembly',
    subsystems: ['display'],
    fn: 'Presents the visual output and carries the touch input surface.'
  },
  {
    key: 'midplate',
    title: 'Frame & midplate',
    subsystems: ['frame'],
    fn: 'Locates the internal modules and separates the display cavity from the logic board.'
  },
  {
    key: 'motherboard',
    title: 'Logic board',
    subsystems: ['motherboard', 'sensors'],
    fn: 'Hosts processing, memory, power control and the sensor interfaces.'
  },
  {
    key: 'battery',
    title: 'Battery pack',
    subsystems: ['battery'],
    fn: 'Stores and supplies electrical energy to the device.'
  },
  {
    key: 'camera',
    title: 'Camera & charging modules',
    subsystems: ['camera', 'charging'],
    fn: 'Captures images through the optical module and routes external power into the device.'
  },
  {
    key: 'chassis',
    title: 'Rear chassis & cover',
    subsystems: ['frame'],
    fn: 'Provides the outer structure, mounting points and rear surface.'
  }
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const ScrollTeardownSection: React.FC<Props> = ({ onNavigate }) => {
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // Scroll sets a target; the rendered progress follows it on a spring so fast
  // wheel notches and trackpad flicks do not snap the assembly between layers.
  const progressTargetRef = useRef(0);
  const progressRenderedRef = useRef(0);
  const progressVelocityRef = useRef(0);
  const stageLeanRef = useRef(0);
  const progressRafRef = useRef<number | null>(null);
  const progressLastPushedRef = useRef(-1);
  const progressLastTimeRef = useRef(0);

  const profile = useMemo(() => getDeviceProfile(DEVICE_ID), []);

  const layers = useMemo(() => {
    const resolved = BASE_LAYERS.map((entry) => ({
      ...entry,
      components: profile.components.filter((component) =>
        entry.subsystems.includes(component.subsystem)
      )
    })).filter((entry) => entry.components.length > 0);
    return resolved.length > 0
      ? resolved
      : [{ ...BASE_LAYERS[0], components: [] as ComponentDefinition[] }];
  }, [profile]);

  const activeIndex = Math.min(layers.length - 1, Math.floor(progress * layers.length));
  const layer = layers[activeIndex];
  const related = layer.components;
  const percent = Math.round(progress * 100);

  // Read the section's position from the custom landing scroller, then let the
  // rendered progress chase it on a critically damped spring. The page keeps its
  // native scroll; only the pinned teardown gets the weighted motion.
  useEffect(() => {
    const section = sectionRef.current;
    const scroller = document.querySelector<HTMLElement>('[data-landing-scroll]');
    if (!section || !scroller) return;

    if (prefersReducedMotion()) {
      setReducedMotion(true);
      setProgress(0.58);
      progressTargetRef.current = 0.58;
      progressRenderedRef.current = 0.58;
      progressLastPushedRef.current = 0.58;
      return;
    }

    const stage = stageRef.current;
    let disposed = false;

    const applyStageLean = (lean: number) => {
      if (!stage) return;
      stage.style.transform = `translate3d(0, ${lean.toFixed(2)}px, 0)`;
    };

    const tick = (now: number) => {
      progressRafRef.current = null;
      if (disposed) return;

      const dt = progressLastTimeRef.current
        ? Math.min((now - progressLastTimeRef.current) / 1000, 0.05)
        : 1 / 60;
      progressLastTimeRef.current = now;

      const target = progressTargetRef.current;
      const accel =
        (target - progressRenderedRef.current) * 168 - progressVelocityRef.current * 26;
      progressVelocityRef.current += accel * dt;
      const next = Math.max(
        0,
        Math.min(1, progressRenderedRef.current + progressVelocityRef.current * dt)
      );
      progressRenderedRef.current = next;

      if (Math.abs(next - progressLastPushedRef.current) > 0.0004) {
        progressLastPushedRef.current = next;
        setProgress(next);
      }

      // The object trails the wheel by a few pixels, then settles back into
      // alignment. The lean is eased so one wheel notch never snaps the stage.
      const leanTarget = Math.max(-9, Math.min(9, progressVelocityRef.current * 7));
      stageLeanRef.current += (leanTarget - stageLeanRef.current) * (1 - Math.exp(-dt * 12));
      applyStageLean(stageLeanRef.current);

      if (
        Math.abs(target - next) < 0.0005 &&
        Math.abs(progressVelocityRef.current) < 0.0005
      ) {
        progressRenderedRef.current = target;
        progressVelocityRef.current = 0;
        stageLeanRef.current = 0;
        if (Math.abs(target - progressLastPushedRef.current) > 0.00005) {
          progressLastPushedRef.current = target;
          setProgress(target);
        }
        applyStageLean(0);
        return;
      }

      progressRafRef.current = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (progressRafRef.current !== null) return;
      progressLastTimeRef.current = 0;
      progressRafRef.current = requestAnimationFrame(tick);
    };

    const readProgress = (immediate = false) => {
      const sectionRect = section.getBoundingClientRect();
      const scrollerTop = scroller.getBoundingClientRect().top;
      const span = Math.max(1, section.offsetHeight - scroller.clientHeight);
      const next = Math.min(1, Math.max(0, (scrollerTop - sectionRect.top) / span));
      progressTargetRef.current = next;

      if (immediate) {
        if (progressRafRef.current !== null) {
          cancelAnimationFrame(progressRafRef.current);
          progressRafRef.current = null;
        }
        progressRenderedRef.current = next;
        progressVelocityRef.current = 0;
        stageLeanRef.current = 0;
        progressLastPushedRef.current = next;
        progressLastTimeRef.current = 0;
        setProgress(next);
        applyStageLean(0);
        return;
      }

      if (Math.abs(next - progressRenderedRef.current) > 0.0002) startLoop();
    };

    const handleScroll = () => readProgress(false);
    const handleResize = () => readProgress(true);

    scroller.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(section);
    resizeObserver.observe(scroller);
    readProgress(true);

    return () => {
      disposed = true;
      if (progressRafRef.current !== null) cancelAnimationFrame(progressRafRef.current);
      progressRafRef.current = null;
      scroller.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      if (stage) stage.style.transform = '';
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)');
    const syncCompact = () => setCompact(query.matches);
    query.addEventListener('change', syncCompact);
    return () => query.removeEventListener('change', syncCompact);
  }, []);

  const teardownExplode = progress <= 0.01 ? 0 : Math.min(1, Math.pow(progress, 0.62) * 1.18);
  const cameraScale = 1.08 + teardownExplode * 0.1;
  const presentationScale = compact ? 0.92 : 1;

  const jumpToLayer = (index: number) => {
    const section = sectionRef.current;
    const scroller = document.querySelector<HTMLElement>('[data-landing-scroll]');
    if (!section || !scroller) return;
    const sectionTop = section.offsetTop;
    const span = Math.max(1, section.offsetHeight - scroller.clientHeight);
    const targetProgress = Math.min(0.98, (index + 0.15) / layers.length);
    scroller.scrollTo({ top: sectionTop + span * targetProgress, behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="teardown-heading"
      className={`relative bg-[#050407] text-white ${reducedMotion ? '' : 'h-[310vh] sm:h-[360vh]'}`}
    >
      <div
        className={`relative overflow-hidden bg-[#050407] ${
          reducedMotion ? 'min-h-screen' : 'sticky top-0 h-screen'
        }`}
      >
        {/* Cinematic stage lighting — cold violet at the edge, warm poppy behind the device. */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_46%,rgba(48,6,232,0.26),transparent_46%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_68%_62%,rgba(242,13,21,0.18),transparent_38%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:72px_72px] opacity-40" />
          <div className="absolute bottom-0 left-1/2 h-40 w-[70%] -translate-x-1/2 rounded-[50%] bg-studio-accent/10 blur-3xl" />
        </div>

        {/* The device is the interface. It stays large and uninterrupted across the story. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[8%] top-[12%] translate-x-3 translate-y-6 lg:bottom-0 lg:left-[26%] lg:right-[6%] lg:top-0 lg:translate-x-0 lg:translate-y-0">
          <div ref={stageRef} data-teardown-stage className="h-full w-full">
            <RealHardwareStage3D
              deviceId={DEVICE_ID}
              explode={teardownExplode}
              cameraPreset="front"
              pointerTurn={false}
              autoRotate={false}
              presentationScale={presentationScale}
              cameraDistanceScale={cameraScale}
            />
          </div>
        </div>

        {/* Keep type legible without putting the product back in a card. */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050407] via-[#050407]/5 to-[#050407]/75 lg:bg-gradient-to-r lg:from-[#050407]/85 lg:via-[#050407]/10 lg:to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[60%] bg-gradient-to-b from-[#050407] via-[#050407]/95 to-transparent lg:hidden" />

        <div className="relative z-20 flex h-full min-h-screen flex-col justify-between px-5 pb-6 pt-24 sm:px-8 lg:px-12 lg:pb-9 lg:pt-28">
          <div className="flex items-start justify-between gap-6">
            <div className="pointer-events-none max-w-[23rem]">
              <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
                <span className="h-1.5 w-1.5 rounded-full bg-studio-accent" />
                Signature teardown · one device
              </div>
              <h2
                id="teardown-heading"
                className="mt-4 max-w-[22rem] text-[2.6rem] font-semibold leading-[0.95] tracking-[-0.055em] text-white sm:text-5xl lg:text-[3.6rem] xl:text-[4.15rem]"
              >
                Take it apart <span className="text-studio-accent">without touching</span> a screwdriver.
              </h2>
              <p
                className="mt-5 max-w-[20rem] text-sm leading-relaxed text-white/55 [text-shadow:0_1px_16px_rgba(5,4,7,0.9)]"
                style={compact ? { opacity: 1 - progress * 0.6 } : undefined}
              >
                Scroll to open the {profile.components.length}-component digital twin.{' '}
                <span className="hidden sm:inline">
                  The camera stays on the object; the object does the explaining.
                </span>
              </p>
            </div>

            <div className="pointer-events-none hidden text-right lg:block">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                {String(layers.length).padStart(2, '0')} structural layers
              </p>
              <p className="mt-2 text-sm font-semibold text-white">{DEVICE_LABEL}</p>
              <p className="font-mono text-[10px] tracking-[0.12em] text-white/40">{DEVICE_META}</p>
            </div>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div className="pointer-events-none w-full max-w-sm">
              <div className="flex items-center gap-2 border-t border-white/15 pt-3 font-mono text-[9px] uppercase tracking-[0.15em] text-white/45">
                <Layers3 className="h-3 w-3 text-studio-accent" />
                <span>
                  Layer {String(activeIndex + 1).padStart(2, '0')} / {String(layers.length).padStart(2, '0')}
                </span>
                <span className="ml-auto">{related.length} components</span>
              </div>

              <div className="mt-2 flex items-end justify-between gap-4">
                <div key={layer.key} className="teardown-layer-copy">
                  <h3 className="text-lg font-semibold tracking-tight text-white sm:text-xl">{layer.title}</h3>
                  <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-white/50 sm:text-xs">{layer.fn}</p>
                </div>
                <span className="shrink-0 font-mono text-2xl font-light tabular-nums text-white/80 sm:text-3xl">
                  {String(percent).padStart(2, '0')}%
                </span>
              </div>

              <div
                className="mt-4 h-px w-full bg-white/15"
                role="progressbar"
                aria-label="Teardown progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <div
                  className="h-px bg-studio-accent"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-white/35">
                <span>{percent < 5 ? 'Assembled' : `${Math.round(teardownExplode * 100)}% separated`}</span>
                <span>{percent < 98 ? 'Keep scrolling' : 'Fully open'}</span>
              </div>
            </div>

            <div className="hidden w-56 shrink-0 flex-col items-end gap-7 lg:flex">
              <ol className="space-y-2.5" aria-label="Teardown layers">
                {layers.map((entry, index) => (
                  <li key={entry.key} className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => jumpToLayer(index)}
                      className={`pointer-events-auto flex items-center justify-end gap-2 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        index === activeIndex ? 'text-white' : 'text-white/35 hover:text-white/75'
                      }`}
                    >
                      <span>{entry.title.split(' ')[0]}</span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-colors ${
                          index === activeIndex ? 'bg-studio-accent' : 'bg-white/20'
                        }`}
                      />
                    </button>
                  </li>
                ))}
              </ol>

              <div className="flex w-full flex-col gap-2.5">
                <button
                  onClick={() => onNavigate('3d-studio', DEVICE_ID)}
                  className="group pointer-events-auto inline-flex h-10 items-center justify-center gap-2 rounded-full bg-studio-accent px-4 text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-12px_rgb(var(--studio-accent)/0.85)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-studio-accentHover active:scale-[0.98] cursor-pointer"
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>Open in 3D Lab</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
                <button
                  onClick={() => onNavigate('repair-hub', DEVICE_ID)}
                  className="pointer-events-auto inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 text-xs font-semibold text-white/80 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/10 hover:text-white active:scale-[0.98] cursor-pointer"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  <span>Repair hub</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {!reducedMotion && progress < 0.035 && (
          <div className="pointer-events-none absolute bottom-7 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-white/45 lg:flex">
            <ArrowDown className="h-3 w-3 animate-bounce text-studio-accent" />
            Scroll to disassemble
          </div>
        )}

      </div>
    </section>
  );
};

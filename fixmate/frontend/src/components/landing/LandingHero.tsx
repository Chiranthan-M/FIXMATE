import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Box,
  Camera,
  Fan,
  Gamepad2,
  Headphones,
  Home,
  Laptop,
  Monitor,
  Plane,
  Glasses,
  RotateCw,
  Smartphone,
  Sparkles,
  Speaker,
  Tablet,
  Watch,
  Wifi,
  type LucideIcon
} from 'lucide-react';
import { RealHardwareStage3D } from '../studio3d/RealHardwareStage3D';
import type { ActiveAppView } from '../dashboard/DashboardHeader';
import { apiService, type DeviceCategory } from '../../services/api';

interface Props {
  onNavigate: (view: ActiveAppView, deviceId?: string, guideId?: string, query?: string) => void;
  onOpenAIDiagnosis: (deviceId?: string) => void;
}

/**
 * Only devices with a verified kinematic profile, separable components,
 * licensed photography and at least one repair guide belong here.
 * Evidence: docs/audit/device-matrix.csv (eligible = YES).
 */
const FEATURED_DEVICES = [
  {
    id: 'apple-iphone-16-pro',
    label: 'iPhone 16 Pro',
    meta: 'Apple · A3297',
    category: 'Smartphones'
  },
  {
    id: 'valve-steam-deck-oled',
    label: 'Steam Deck OLED',
    meta: 'Valve · Model 1030',
    category: 'Gaming'
  },
  {
    id: 'samsung-galaxy-m31s',
    label: 'Galaxy M31s',
    meta: 'Samsung · SM-M317F',
    category: 'Smartphones'
  }
] as const;

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Gamepad2,
  Watch,
  Headphones,
  Camera,
  Speaker,
  Home,
  Wifi,
  Fan,
  Plane,
  Glasses
};

const FEATURED_STORAGE_KEY = 'fixmate.featured-device';

type MotionMode = 'pointer' | 'auto' | 'still';

export const LandingHero: React.FC<Props> = ({ onNavigate, onOpenAIDiagnosis }) => {
  const [featuredIndex, setFeaturedIndex] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const stored = window.sessionStorage.getItem(FEATURED_STORAGE_KEY);
    const match = FEATURED_DEVICES.findIndex((device) => device.id === stored);
    if (match >= 0) return match;
    // Ordered by verified model completeness; the other twins stay one click away.
    return 0;
  });

  const [motionMode, setMotionMode] = useState<MotionMode>(() => {
    if (typeof window === 'undefined') return 'still';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'still';
    return window.matchMedia('(pointer: fine)').matches ? 'pointer' : 'auto';
  });
  const [explodeProgress, setExplodeProgress] = useState(0);
  const [categories, setCategories] = useState<DeviceCategory[]>([]);
  const [catalogueCounts, setCatalogueCounts] = useState<{
    devices: number;
    brands: number;
    categories: number;
  } | null>(null);

  const featured = FEATURED_DEVICES[featuredIndex];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(FEATURED_STORAGE_KEY, featured.id);
    }
  }, [featured.id]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');

    const resolve = () => {
      if (reduced.matches) setMotionMode('still');
      else if (finePointer.matches) setMotionMode('pointer');
      else setMotionMode('auto');
    };

    resolve();
    reduced.addEventListener('change', resolve);
    finePointer.addEventListener('change', resolve);
    return () => {
      reduced.removeEventListener('change', resolve);
      finePointer.removeEventListener('change', resolve);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiService.getDevices(),
      apiService.getCategories(),
      apiService.getManufacturers()
    ])
      .then(([devices, categoryList, manufacturers]) => {
        if (cancelled) return;
        setCategories(categoryList.filter((category) => category.device_count > 0).slice(0, 14));
        setCatalogueCounts({
          devices: devices.length,
          brands: manufacturers.length,
          categories: categoryList.length
        });
      })
      .catch(() => {
        // The catalogue strip is additive; never invent counts if the API is down.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectDevice = (index: number) => {
    setFeaturedIndex(index);
    setExplodeProgress(0);
  };

  const pointerTurn = motionMode === 'pointer';
  const autoRotate = motionMode === 'auto';
  const motionLabel = pointerTurn ? 'Move cursor to turn' : autoRotate ? 'Slow turntable' : 'Static twin';

  return (
    <section className="relative overflow-hidden border-b border-studio-border bg-transparent">
      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 lg:px-8 lg:pb-14 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-8 xl:gap-12">
          {/* Editorial column */}
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-studio-border bg-white/95 px-3.5 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-studio-muted shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-studio-success" />
              Universal hardware intelligence
            </div>

            <h1 className="max-w-xl text-[2.65rem] font-semibold leading-[1.03] tracking-[-0.035em] text-studio-text sm:text-6xl lg:text-[4.05rem]">
              Your Devices Have a Story.
              <span className="mt-2 block text-studio-muted">Discover What&rsquo;s Inside.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-studio-muted sm:text-lg">
              Meet FixMate — an intelligent hardware platform that helps you understand your
              devices, diagnose problems with AI, explore internal components in interactive 3D
              and follow guided repairs.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('device-catalog')}
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-studio-accent px-6 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_26px_-12px_rgb(var(--studio-accent)/0.72)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-studio-accentHover active:translate-y-0 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent focus-visible:ring-offset-2"
              >
                <span>Explore Devices</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={() => onOpenAIDiagnosis(featured.id)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-studio-border bg-white/95 px-6 text-sm font-semibold text-studio-text shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-studio-accent/50 hover:bg-white hover:text-studio-accent hover:shadow-sm active:translate-y-0 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent focus-visible:ring-offset-2"
              >
                <Sparkles className="h-4 w-4 text-studio-accent" />
                <span>Try AI Diagnosis</span>
              </button>
              <button
                onClick={() =>
                  document.getElementById('discover')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-studio-muted transition-colors duration-200 hover:bg-studio-surface/75 hover:text-studio-text cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent focus-visible:ring-offset-2"
              >
                <span>Discover FixMate</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>

            {catalogueCounts && (
              <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-8 gap-y-4 border-t border-studio-border pt-6 sm:grid-cols-4">
                <div>
                  <dt className="text-[10px] font-mono uppercase tracking-[0.14em] text-studio-muted">
                    Devices
                  </dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-studio-text">
                    {catalogueCounts.devices}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-mono uppercase tracking-[0.14em] text-studio-muted">
                    Brands
                  </dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-studio-text">
                    {catalogueCounts.brands}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-mono uppercase tracking-[0.14em] text-studio-muted">
                    Categories
                  </dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-studio-text">
                    {catalogueCounts.categories}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-mono uppercase tracking-[0.14em] text-studio-muted">
                    3D Twins
                  </dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-studio-text">
                    {FEATURED_DEVICES.length}
                  </dd>
                </div>
              </dl>
            )}
          </div>

          {/* Pure unboxed 3D hardware model with soft studio key halo over the background light */}
          <div className="relative flex h-[30rem] flex-col sm:h-[37rem] lg:h-[calc(100svh-9.5rem)] lg:max-h-[46rem] lg:min-h-[37rem]">
            <div className="relative min-h-0 flex-1">
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, rgb(var(--studio-accent) / 0.16) 0%, rgb(var(--studio-bg) / 0.45) 48%, transparent 74%)'
                }}
              />
              <div className="pointer-events-none absolute inset-0">
                <RealHardwareStage3D
                  deviceId={featured.id}
                  explode={explodeProgress}
                  cameraPreset="hero"
                  pointerTurn={pointerTurn}
                  autoRotate={autoRotate}
                  cameraDistanceScale={1.16}
                  cameraTargetOffsetY={-4}
                />
              </div>

              <div className="pointer-events-none absolute right-0 top-2 z-10 text-right sm:right-2">
                <div className="flex items-center justify-end gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-studio-muted">
                  <span className="h-1 w-1 rounded-full bg-studio-success" />
                  <span>{featured.category}</span>
                  <span className="text-studio-border">/</span>
                  <span>3D twin</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-studio-text">{featured.label}</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-studio-muted">
                  {featured.meta}
                </p>
              </div>

              <div className="pointer-events-none absolute bottom-2 left-0 z-10 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-studio-muted sm:left-2">
                <RotateCw className="h-3.5 w-3.5 text-studio-accent" />
                <span>{motionLabel}</span>
              </div>
            </div>

            {/* Controls sit directly on the page — balanced spacing and crisp touch targets. */}
            <div className="relative z-20 shrink-0 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-studio-border/80 pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FEATURED_DEVICES.map((device, index) => (
                    <button
                      key={device.id}
                      onClick={() => selectDevice(index)}
                      aria-pressed={index === featuredIndex}
                      className={`group relative flex flex-col items-start gap-1 rounded-lg px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                        index === featuredIndex
                          ? 'bg-studio-surface/90 text-studio-text'
                          : 'text-studio-muted hover:bg-studio-surface/60 hover:text-studio-text'
                      }`}
                    >
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.13em]">
                        {device.label}
                      </span>
                      <span
                        className={`h-0.5 w-full rounded-full transition-colors ${
                          index === featuredIndex ? 'bg-studio-accent' : 'bg-transparent'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => onNavigate('3d-studio', featured.id)}
                  className="group inline-flex h-8 items-center gap-1.5 rounded-full border border-studio-border bg-white/95 px-3.5 text-xs font-semibold text-studio-text shadow-xs transition-all duration-200 hover:border-studio-accent/50 hover:text-studio-accent hover:shadow-sm cursor-pointer"
                >
                  <span>Open 3D Lab</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-studio-muted">
                  Assembled
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={explodeProgress}
                  onChange={(event) => setExplodeProgress(parseFloat(event.target.value))}
                  className="h-1.5 min-w-0 flex-1 cursor-pointer accent-studio-accent"
                  aria-label={`Exploded assembly progress for ${featured.label}`}
                />
                <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-studio-muted">
                  Separated
                </span>
                <span className="w-9 shrink-0 text-right font-mono text-[11px] font-semibold tabular-nums text-studio-text">
                  {Math.round(explodeProgress * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category rail */}
      {categories.length > 0 && (
        <div id="discover" className="relative border-t border-studio-border bg-white/70">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-studio-muted">
                  Built for every kind of hardware
                </p>
                <p className="mt-1 text-sm text-studio-text">
                  Browse {catalogueCounts ? catalogueCounts.devices : 'the'} indexed devices across the
                  catalogue.
                </p>
              </div>
              <button
                onClick={() => onNavigate('device-catalog')}
                className="group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-studio-accent transition-colors hover:bg-studio-accent/10 hover:text-studio-accentHover cursor-pointer"
              >
                <span>Full catalogue</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {categories.map((category) => {
                const Icon = CATEGORY_ICONS[category.icon] ?? Box;
                return (
                  <button
                    key={category.id}
                    onClick={() => onNavigate('device-catalog')}
                    className="group flex items-center gap-3 rounded-xl border border-studio-border bg-white/95 px-3.5 py-3 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-studio-accent/45 hover:bg-white hover:shadow-sm cursor-pointer"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-studio-surface text-studio-text transition-colors group-hover:bg-studio-accent/10 group-hover:text-studio-accent">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-studio-text">
                        {category.name}
                      </span>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.08em] text-studio-muted">
                        {category.device_count} {category.device_count === 1 ? 'device' : 'devices'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

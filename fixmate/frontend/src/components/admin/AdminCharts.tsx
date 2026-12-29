import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Activity, ArrowUpRight } from 'lucide-react';
import { SpotlightCard } from './AdminUI';

const EASE = [0.22, 1, 0.36, 1] as const;

export interface ChartPoint {
  label: string;
  value: number;
}

export const ChartCard: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  empty?: boolean;
  emptyText?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, children, empty, emptyText = 'No tracked data yet.', action }) => (
  <SpotlightCard className="admin-panel h-full p-4 sm:p-5">
    <div className="relative z-10 mb-5 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2">
          <span className="h-px w-5 bg-studio-accent" />
          <span className="font-mono text-[8px] font-bold uppercase tracking-[0.22em] text-studio-muted">Signal</span>
        </div>
        <h3 className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-studio-text">{title}</h3>
        {subtitle && <p className="mt-1 text-[10.5px] leading-snug text-studio-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
    {empty ? (
      <div className="relative z-10 flex h-36 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-studio-border bg-studio-surface/40 text-center">
        <Activity className="h-4 w-4 text-studio-subtle" />
        <span className="max-w-[240px] text-[10.5px] leading-snug text-studio-muted">{emptyText}</span>
      </div>
    ) : (
      <div className="relative z-10">{children}</div>
    )}
  </SpotlightCard>
);

export const BarList: React.FC<{ data: ChartPoint[]; unit?: string }> = ({ data, unit }) => {
  const reduceMotion = useReducedMotion();
  const max = Math.max(1, ...data.map((item) => item.value));

  return (
    <div className="space-y-3.5">
      {data.map((item, index) => (
        <div key={item.label} className="group/bar">
          <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px]">
            <span className="flex min-w-0 items-center gap-2">
              <span className="w-4 shrink-0 font-mono text-[8.5px] tabular-nums text-studio-subtle">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="truncate font-medium text-studio-text" title={item.label}>{item.label}</span>
            </span>
            <span className="shrink-0 rounded-full border border-studio-border bg-studio-surface px-2 py-0.5 font-mono text-[9px] tabular-nums text-studio-muted">
              {item.value}{unit ? ` ${unit}` : ''}
            </span>
          </div>
          <div className="relative h-2 overflow-hidden rounded-full bg-studio-surface">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background: 'linear-gradient(90deg, rgb(var(--studio-accent)) 0%, rgb(var(--studio-accent-bright)) 100%)',
                boxShadow: '0 0 18px rgb(var(--studio-accent) / 0.28)',
              }}
              initial={{ width: reduceMotion ? `${Math.max(3, (item.value / max) * 100)}%` : 0 }}
              animate={{ width: `${Math.max(3, (item.value / max) * 100)}%` }}
              transition={{ duration: reduceMotion ? 0 : 0.9, delay: reduceMotion ? 0 : 0.08 + index * 0.06, ease: EASE }}
            />
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/bar:translate-x-full" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const LineChart: React.FC<{ data: ChartPoint[] }> = ({ data }) => {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);

  if (data.length === 0) return null;

  const width = 460;
  const height = 170;
  const padX = 18;
  const padY = 22;
  const max = Math.max(1, ...data.map((point) => point.value));
  const stepX = data.length > 1 ? (width - padX * 2) / (data.length - 1) : 0;
  const points = data.map((point, index) => {
    const x = padX + index * stepX;
    const y = height - padY - (point.value / max) * (height - padY * 2);
    return { ...point, x, y };
  });
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const areaPath = `M ${padX} ${height - padY} L ${points.map((point) => `${point.x} ${point.y}`).join(' L ')} L ${padX + stepX * (data.length - 1)} ${height - padY} Z`;
  const activePoint = active === null ? null : points[active];

  return (
    <div className="relative text-studio-accent">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-44 w-full overflow-visible"
        role="img"
        aria-label="User registration growth"
        onMouseLeave={() => setActive(null)}
      >
        <defs>
          <linearGradient id="admin-growth-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.26" />
            <stop offset="72%" stopColor="currentColor" stopOpacity="0.06" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <filter id="admin-line-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((ratio) => (
          <line
            key={ratio}
            x1={padX}
            x2={width - padX}
            y1={height - padY - ratio * (height - padY * 2)}
            y2={height - padY - ratio * (height - padY * 2)}
            stroke="rgb(var(--studio-border))"
            strokeDasharray="2 6"
            strokeOpacity="0.85"
          />
        ))}

        <motion.path
          d={areaPath}
          fill="url(#admin-growth-fill)"
          initial={{ opacity: reduceMotion ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : 0.35 }}
        />
        <motion.path
          d={linePath}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          filter="url(#admin-line-glow)"
          initial={{ pathLength: reduceMotion ? 1 : 0, opacity: reduceMotion ? 1 : 0.35 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: reduceMotion ? 0 : 1.25, ease: EASE }}
        />

        {activePoint && (
          <line
            x1={activePoint.x}
            x2={activePoint.x}
            y1={padY - 8}
            y2={height - padY}
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeDasharray="3 4"
          />
        )}

        {points.map((point, index) => (
          <g key={point.label}>
            <motion.circle
              cx={point.x}
              cy={point.y}
              r={active === index ? 5 : 3.5}
              fill="rgb(var(--studio-surface))"
              stroke="currentColor"
              strokeWidth="2"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.35, delay: reduceMotion ? 0 : 0.55 + index * 0.05 }}
            />
            <rect
              x={point.x - Math.max(stepX / 2, 18)}
              y={0}
              width={Math.max(stepX, 36)}
              height={height}
              fill="transparent"
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
            />
          </g>
        ))}
      </svg>

      <AnimatePresence>
        {activePoint && (
          <motion.div
            key={activePoint.label}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-lg border border-studio-border bg-studio-dark px-2.5 py-1.5 text-[#f7f1e8] shadow-card"
            style={{
              left: `clamp(48px, ${(activePoint.x / width) * 100}%, calc(100% - 48px))`,
              top: `${(activePoint.y / height) * 100}%`,
            }}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 3 }}
            transition={{ duration: 0.16 }}
          >
            <span className="block font-mono text-[8px] uppercase tracking-[0.16em] text-white/50">{activePoint.label}</span>
            <span className="block text-[11px] font-bold tabular-nums">{activePoint.value.toLocaleString()}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-1 flex justify-between gap-1 font-mono text-[8.5px] text-studio-muted">
        {data.map((point) => (
          <span key={point.label} className="flex-1 truncate text-center" title={`${point.label}: ${point.value}`}>
            {point.label}
          </span>
        ))}
      </div>
    </div>
  );
};

export const ColumnChart: React.FC<{ data: ChartPoint[] }> = ({ data }) => {
  const reduceMotion = useReducedMotion();
  const max = Math.max(1, ...data.map((item) => item.value));

  return (
    <div>
      <div className="flex h-40 items-end gap-2.5">
        {data.map((item, index) => (
          <div key={item.label} className="group/col flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="font-mono text-[8.5px] tabular-nums text-studio-muted transition-colors group-hover/col:text-studio-accent">
              {item.value}
            </span>
            <div className="relative flex h-[calc(100%-18px)] w-full max-w-8 items-end justify-center">
              <motion.div
                className={`w-full rounded-t-md ${item.value > 0 ? 'bg-gradient-to-t from-studio-accent to-studio-accent-bright' : 'bg-studio-border'}`}
                style={{ boxShadow: item.value > 0 ? '0 0 18px rgb(var(--studio-accent) / 0.2)' : undefined }}
                initial={{ height: reduceMotion ? `${Math.max(3, (item.value / max) * 100)}%` : 0 }}
                animate={{ height: `${Math.max(3, (item.value / max) * 100)}%` }}
                transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : 0.08 + index * 0.05, ease: EASE }}
                title={`${item.label}: ${item.value}`}
              />
              {item.value > 0 && (
                <span className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-studio-accent-bright opacity-0 shadow-[0_0_10px_rgb(var(--studio-accent-bright))] transition-opacity group-hover/col:opacity-100" />
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 font-mono text-[8.5px] text-studio-muted">
        {data.map((item) => (
          <span key={item.label} className="flex-1 truncate text-center">{item.label}</span>
        ))}
      </div>
    </div>
  );
};

export const ChartArrow: React.FC = () => (
  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-studio-border bg-studio-surface text-studio-muted">
    <ArrowUpRight className="h-3.5 w-3.5" />
  </span>
);

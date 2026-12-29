import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/* ------------------------------------------------------------------ */
/* Count-up numbers                                                    */
/* ------------------------------------------------------------------ */

export const CountUp: React.FC<{ value: number; suffix?: string }> = ({ value, suffix = '' }) => {
  const reduceMotion = useReducedMotion();
  // Start on the final value so a throttled or background tab never shows zero;
  // the first animation frame restarts the count from zero when visible.
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    let startedAt = 0;
    let started = false;
    const duration = 900;

    setDisplay(value);

    const tick = (now: number) => {
      if (!started) {
        started = true;
        startedAt = now;
        setDisplay(0);
      }
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduceMotion]);

  return (
    <>
      {display}
      {suffix}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Interactive repair activity chart                                   */
/* ------------------------------------------------------------------ */

const CHART_W = 660;
const CHART_H = 252;
const PAD = { top: 18, right: 16, bottom: 28, left: 36 };
const CHART_DATA = [7, 10, 9, 15, 13, 19, 17, 25, 22, 28, 24, 32, 27, 35, 30];
const CHART_LABELS = ['Nov 1', 'Nov 8', 'Nov 15', 'Nov 22', 'Nov 28'];
const PEAK_INDEX = 11;

const smoothLine = (points: Array<{ x: number; y: number }>) =>
  points.reduce((path, point, index, all) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = all[index - 1];
    const handle = previous.x + (point.x - previous.x) / 2;
    return `${path} C ${handle} ${previous.y}, ${handle} ${point.y}, ${point.x} ${point.y}`;
  }, '');

export const ActivityChart: React.FC = () => {
  const [active, setActive] = useState(PEAK_INDEX);
  const svgRef = useRef<SVGSVGElement>(null);

  const maxValue = 40;
  const plotW = CHART_W - PAD.left - PAD.right;
  const plotH = CHART_H - PAD.top - PAD.bottom;
  const baseY = CHART_H - PAD.bottom;

  const points = CHART_DATA.map((value, index) => ({
    x: PAD.left + (index / (CHART_DATA.length - 1)) * plotW,
    y: baseY - (value / maxValue) * plotH,
    value
  }));

  const line = smoothLine(points);
  const area = `${line} L ${points[points.length - 1].x} ${baseY} L ${points[0].x} ${baseY} Z`;
  const focus = points[active] ?? points[PEAK_INDEX];
  const labelIndexes = [0, 3, 7, 11, 14];
  const tooltipX = Math.min(Math.max(focus.x, 54), CHART_W - 54);

  const handleMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const localX = ((event.clientX - rect.left) / rect.width) * CHART_W;
    let nearest = 0;
    let distance = Number.POSITIVE_INFINITY;
    points.forEach((point, index) => {
      const nextDistance = Math.abs(point.x - localX);
      if (nextDistance < distance) {
        distance = nextDistance;
        nearest = index;
      }
    });
    setActive(nearest);
  };

  return (
    <svg
      ref={svgRef}
      className="fm-chart"
      viewBox={`0 0 ${CHART_W} ${CHART_H}`}
      role="img"
      aria-label="Illustrative repair activity trend over 30 days"
      onPointerMove={handleMove}
      onPointerLeave={() => setActive(PEAK_INDEX)}
    >
      <defs>
        <linearGradient id="fm-chart-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" className="fm-chart-area-stop" stopOpacity="0.45" />
          <stop offset="68%" className="fm-chart-area-stop" stopOpacity="0.12" />
          <stop offset="100%" className="fm-chart-area-stop" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fm-chart-stroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" className="fm-chart-stroke-start" />
          <stop offset="55%" className="fm-chart-stroke-mid" />
          <stop offset="100%" className="fm-chart-stroke-end" />
        </linearGradient>
        <filter id="fm-chart-glow" x="-20%" y="-40%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {[0, 10, 20, 30, 40].map((tick) => {
        const y = baseY - (tick / maxValue) * plotH;
        return (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={CHART_W - PAD.right}
              y1={y}
              y2={y}
              className="fm-chart-grid"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
            <text className="fm-chart-axis" x={PAD.left - 9} y={y + 3} textAnchor="end" fontSize="12.5">
              {tick === 0 ? '0' : `${tick}`}
            </text>
          </g>
        );
      })}

      <path d={area} fill="url(#fm-chart-area)" className="fm-chart-area" />
      <path
        d={line}
        fill="none"
        stroke="url(#fm-chart-stroke)"
        strokeWidth="2.4"
        strokeLinecap="round"
        filter="url(#fm-chart-glow)"
        className="fm-chart-line"
      />

      <rect
        x={focus.x - 7}
        y={focus.y}
        width="14"
        height={baseY - focus.y}
        rx="7"
        className="fm-chart-focus-column"
        opacity="0.16"
      />
      <line
        x1={focus.x}
        x2={focus.x}
        y1={focus.y}
        y2={baseY}
        className="fm-chart-focus-line"
        strokeWidth="1"
        strokeDasharray="2 4"
        opacity="0.55"
      />
      <circle className="fm-chart-focus-dot" cx={focus.x} cy={focus.y} r="8" opacity="0.2" />
      <circle className="fm-chart-focus-core" cx={focus.x} cy={focus.y} r="3.2" strokeWidth="2" />

      <g transform={`translate(${tooltipX - 39}, ${Math.max(6, focus.y - 54)})`}>
        <rect className="fm-chart-tooltip-bg" width="78" height="36" rx="18" />
        <text className="fm-chart-tooltip-value" x="39" y="15" textAnchor="middle" fontSize="13" fontWeight="700">
          {focus.value} repairs
        </text>
        <text className="fm-chart-tooltip-label" x="39" y="27" textAnchor="middle" fontSize="12">
          sample trend
        </text>
      </g>

      {CHART_LABELS.map((label, index) => {
        const pointIndex = labelIndexes[index];
        const x = points[pointIndex]?.x ?? 0;
        const isFirst = index === 0;
        const isLast = index === CHART_LABELS.length - 1;
        return (
          <text
            key={label}
            className="fm-chart-axis"
            x={isFirst ? PAD.left : isLast ? CHART_W - PAD.right : x}
            y={CHART_H - 9}
            textAnchor={isFirst ? 'start' : isLast ? 'end' : 'middle'}
            fontSize="12.5"
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Repair activity heatmap                                             */
/* ------------------------------------------------------------------ */

const HEAT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HEAT_TIMES = ['6am', '8am', '10am', '12pm', '2pm', '4pm', '6pm', '8pm'];
const HEAT_LEVELS = [
  [1, 0, 2, 1, 3, 2, 4],
  [0, 1, 1, 2, 4, 3, 2],
  [2, 3, 1, 4, 4, 2, 3],
  [3, 2, 4, 4, 3, 1, 2],
  [4, 3, 2, 3, 4, 4, 3],
  [2, 4, 4, 3, 2, 3, 4],
  [1, 3, 2, 4, 3, 2, 3],
  [0, 2, 1, 3, 2, 1, 2]
];

export const ActivityHeatmap: React.FC = () => {
  return (
    <div className="fm-heat">
      <div className="fm-heat-legend" aria-hidden="true">
        <span><i className="is-low" /> &lt;5</span>
        <span><i className="is-mid" /> 5–12</span>
        <span><i className="is-high" /> 12+</span>
      </div>

      <div className="fm-heat-body">
        <div className="fm-heat-times" aria-hidden="true">
          {HEAT_TIMES.map((time) => (
            <span key={time}>{time}</span>
          ))}
        </div>
        <div className="fm-heat-grid">
          {HEAT_LEVELS.map((row, rowIndex) =>
            row.map((level, columnIndex) => {
              const day = HEAT_DAYS[columnIndex];
              const time = HEAT_TIMES[rowIndex];
              return (
                <span
                  key={`${day}-${time}`}
                  className={`fm-heat-cell ${level === 0 ? 'is-empty' : ''}`}
                  style={
                    {
                      '--heat-level': [0.08, 0.2, 0.36, 0.62, 0.92][level],
                      '--heat-delay': `${(rowIndex * 7 + columnIndex) * 9}ms`
                    } as React.CSSProperties
                  }
                  title={`${day} ${time} · illustrative activity`}
                />
              );
            })
          )}
        </div>
      </div>

      <div className="fm-heat-days" aria-hidden="true">
        {HEAT_DAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="fm-heat-stats">
        <div><strong>32%</strong><span>Morning</span></div>
        <div><strong>51%</strong><span>Afternoon</span></div>
        <div><strong>17%</strong><span>Evening</span></div>
      </div>
      <p className="fm-heat-sample">Sample distribution — not measured activity.</p>

      <div className="fm-ai-note">
        <span className="fm-ai-note-icon">AI</span>
        <p>
          <strong>Example forecast:</strong> a pattern like this sample would cluster mid-week, with
          battery and display jobs driving the next spike.
        </p>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Fleet health donut                                                  */
/* ------------------------------------------------------------------ */

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export const FleetDonut: React.FC<{ slices: DonutSlice[]; total: number }> = ({ slices, total }) => {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = Math.max(total, 1);
  const gap = 7;
  let offset = 0;

  return (
    <svg viewBox="0 0 160 160" className="fm-donut" role="img" aria-label={`Fleet health: ${total} devices`}>
      <circle className="fm-donut-track" cx="80" cy="80" r={radius} fill="none" strokeWidth="21" />
      {slices.map((slice) => {
        const length = Math.max(0, (slice.value / safeTotal) * circumference - gap);
        const dashOffset = -offset;
        offset += (slice.value / safeTotal) * circumference;
        return (
          <circle
            key={slice.label}
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            strokeWidth="21"
            strokeLinecap="round"
            strokeDasharray={`${length} ${circumference - length}`}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 80 80)"
            className="fm-donut-slice"
            style={{ stroke: slice.color }}
          />
        );
      })}
      <text className="fm-donut-value" x="80" y="78" textAnchor="middle" fontSize="25" fontWeight="600">
        {total}
      </text>
      <text className="fm-donut-caption" x="80" y="93" textAnchor="middle" fontSize="13">
        devices
      </text>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Segmented quality gauge                                             */
/* ------------------------------------------------------------------ */

export const QualityGauge: React.FC<{ value: number }> = ({ value }) => {
  const ticks = 16;
  const clamped = Math.min(100, Math.max(0, value));
  const filled = Math.round((clamped / 100) * ticks);

  return (
    <svg viewBox="0 0 220 150" className="fm-gauge" role="img" aria-label={`Quality score ${clamped} percent`}>
      {Array.from({ length: ticks }).map((_, index) => {
        const angle = 165 + (index / (ticks - 1)) * 210;
        const radians = (angle * Math.PI) / 180;
        const x = 110 + 78 * Math.cos(radians);
        const y = 108 + 78 * Math.sin(radians);
        const isFilled = index < filled;
        return (
          <rect
            key={index}
            x="-3.6"
            y="-11"
            width="7.2"
            height="22"
            rx="3.6"
            opacity={isFilled ? 0.55 + (index / Math.max(filled, 1)) * 0.45 : 1}
            transform={`translate(${x} ${y}) rotate(${angle + 90})`}
            className={`fm-gauge-tick ${isFilled ? 'is-filled' : ''}`}
            style={{ animationDelay: `${index * 32}ms` }}
          />
        );
      })}
      <text className="fm-gauge-value" x="110" y="99" textAnchor="middle" fontSize="31" fontWeight="600">
        {clamped}%
      </text>
      <text className="fm-gauge-caption" x="110" y="115" textAnchor="middle" fontSize="13">
        Average score
      </text>
    </svg>
  );
};

import React from 'react';

export type StepVariant = 'access' | 'adhesive' | 'connector' | 'extract';

interface Props {
  stepNumber: number;
  totalSteps: number;
  title: string;
  deviceName: string;
  componentName: string;
  variant: StepVariant;
  fastenerCount?: number;
  fastenerBit?: string;
  thermalTempC?: number;
  toolHint?: string;
}

const VARIANT_LABEL: Record<StepVariant, string> = {
  access: 'Enclosure access',
  adhesive: 'Adhesive release',
  connector: 'Connector isolation',
  extract: 'Component extraction'
};

/** Maps a step's own wording to the diagram that explains it. */
export function stepDiagramVariant(title: string, instructions = ''): StepVariant {
  const pick = (text: string): StepVariant | null => {
    if (/\bscrews?\b|fastener|torx|phillips|pentalobe|tri-?point|standoff|bracket/.test(text)) return 'access';
    if (/connector|cowling|cable|isolate|unclip|disconnect/.test(text)) return 'connector';
    if (/extract|remove|install|seat|replace|swap|release/.test(text)) return 'extract';
    if (/adhesive|debond|heat|soak|soften|separate|pry/.test(text)) return 'adhesive';
    return null;
  };
  // The step title is the primary signal. The body only decides when the title is
  // neutral, and only for specific hardware terms — a stray "disconnect power"
  // in the safety text must not turn a preparation step into a connector step.
  const titleVariant = pick(title.toLowerCase());
  if (titleVariant) return titleVariant;

  const body = instructions.toLowerCase();
  if (/adhesive|debond|heat|soak|soften|pry/.test(body)) return 'adhesive';
  if (/connector|cowling/.test(body)) return 'connector';
  if (/extract|remove|install|seat|replace|release/.test(body)) return 'extract';
  return 'access';
}

const ACCENT = '#e3584b';
const WARNING = '#f0b429';

const SCREWS: Array<[number, number]> = [
  [200, 66],
  [320, 66],
  [440, 140],
  [440, 240],
  [320, 314],
  [200, 314],
  [160, 240],
  [160, 140]
];

function shortLabel(text: string, max = 18) {
  const clean = text.toUpperCase().trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

export const StepProcedureDiagram: React.FC<Props> = ({
  title,
  componentName,
  variant,
  fastenerCount,
  thermalTempC
}) => {
  const active = (target: StepVariant) => variant === target;

  return (
    <div className="flex h-full w-full flex-col bg-[#0d1014]">
      <svg viewBox="0 0 600 380" className="h-full w-full flex-1" role="img" aria-label={`${title} procedure diagram`}>
        <defs>
          <pattern id="step-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0v24" fill="none" stroke="#1a2028" strokeWidth="1" />
          </pattern>
          <linearGradient id="step-slab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2e3948" />
            <stop offset="100%" stopColor="#1a202a" />
          </linearGradient>
        </defs>

        <rect width="600" height="380" fill="#0d1014" />
        <rect width="600" height="380" fill="url(#step-grid)" />

        {/* Device slab */}
        <rect x="120" y="46" width="360" height="288" rx="32" fill="url(#step-slab)" stroke="#3b4553" strokeWidth="1.5" />

        {/* Perimeter seam — the adhesive line */}
        <rect
          x="136"
          y="62"
          width="328"
          height="256"
          rx="24"
          fill="none"
          stroke={active('adhesive') ? ACCENT : '#5b6778'}
          strokeWidth={active('adhesive') ? 2.5 : 1.2}
          strokeDasharray={active('adhesive') ? '12 7' : '5 7'}
          opacity={active('adhesive') ? 1 : 0.65}
        />
        {active('adhesive') && thermalTempC ? (
          <g>
            <g stroke={WARNING} strokeWidth="2" strokeLinecap="round" fill="none">
              <path d="M156 300c8-7 8-16 0-23M170 306c12-10 12-24 0-34M184 312c17-14 17-33 0-47" />
            </g>
            <text x="206" y="306" fill={WARNING} fontSize="9" fontFamily="ui-monospace, monospace">
              {thermalTempC}°C SOAK
            </text>
          </g>
        ) : null}

        {/* Fasteners */}
        <g opacity={active('access') ? 1 : 0.28}>
          {SCREWS.map(([x, y], index) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="7.5" fill="#0f141a" stroke={active('access') ? ACCENT : '#5a6577'} strokeWidth={active('access') ? 2 : 1.2} />
              <path d={`M${x - 3.5} ${y}h7M${x} ${y - 3.5}v7`} stroke={active('access') ? ACCENT : '#6b7688'} strokeWidth="1.5" />
              {active('access') && index < 3 ? (
                <text x={x + 12} y={y + 4} fill="#d9e2ef" fontSize="9" fontFamily="ui-monospace, monospace">
                  {index + 1}
                </text>
              ) : null}
            </g>
          ))}
        </g>

        {/* Battery connector */}
        <g opacity={active('connector') ? 1 : 0.28}>
          <rect
            x="270"
            y="102"
            width="60"
            height="16"
            rx="4"
            fill="#0f141a"
            stroke={active('connector') ? ACCENT : '#5a6577'}
            strokeWidth={active('connector') ? 2.4 : 1.2}
          />
          {active('connector') && (
            <g stroke={ACCENT} strokeWidth="2" fill="none" strokeLinecap="round">
              <path d="M300 98V80M292 88l8-8 8 8" />
              <text x="308" y="76" fill={ACCENT} fontSize="9" fontFamily="ui-monospace, monospace">
                ISOLATE
              </text>
            </g>
          )}
        </g>

        {/* Target component */}
        <g opacity={active('extract') ? 1 : 0.28}>
          <rect
            x="212"
            y="150"
            width="176"
            height="112"
            rx="12"
            fill="#12171e"
            stroke={active('extract') ? ACCENT : '#5a6577'}
            strokeWidth={active('extract') ? 2.5 : 1.2}
          />
          <text x="300" y="198" textAnchor="middle" fill="#d3dceb" fontSize="10" fontFamily="ui-monospace, monospace" letterSpacing="1">
            {shortLabel(componentName, 20)}
          </text>
          <text x="300" y="214" textAnchor="middle" fill="#7b8798" fontSize="8" fontFamily="ui-monospace, monospace">
            TARGET ASSEMBLY
          </text>
          {active('extract') && (
            <g stroke={ACCENT} strokeWidth="2" fill="none" strokeLinecap="round">
              <path d="M300 142v-18M292 132l8-8 8 8" />
              <rect x="226" y="162" width="148" height="88" rx="8" strokeDasharray="6 6" opacity="0.5" />
            </g>
          )}
        </g>


        {/* Variant label, kept clear of the panel's own badges */}
        <text x="564" y="62" textAnchor="end" fill="#7c8798" fontSize="8.5" fontFamily="ui-monospace, monospace" letterSpacing="1.2">
          {VARIANT_LABEL[variant].toUpperCase()}
        </text>
      </svg>
    </div>
  );
};

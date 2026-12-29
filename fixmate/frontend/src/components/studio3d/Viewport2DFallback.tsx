import React, { useMemo } from 'react';
import type { FixMateFrame, ComponentDefinition } from '@fixmate/model';
import { studioColors } from '../../design-system';

interface Props {
  currentFrame: FixMateFrame;
  components: ComponentDefinition[];
  selectedComponentId: string | null;
  onSelectComponent: (id: string) => void;
  accentColor: string;
}

/**
 * 2D Orthographic Projection Viewport (Graceful Fallback & Parallel Diagram)
 * Strictly projects the same pure model coordinates (X, Y, Z) and component states.
 * 1 millimeter = 3.8 pixels on SVG canvas.
 */
export const Viewport2DFallback: React.FC<Props> = ({
  currentFrame,
  components,
  selectedComponentId,
  onSelectComponent,
  accentColor
}) => {
  const devWidth = useMemo(() => {
    return Math.max(...components.map(c => c.dimensions.width), 75.0);
  }, [components]);

  const devHeight = useMemo(() => {
    return Math.max(...components.map(c => c.dimensions.height), 150.0);
  }, [components]);

  // Dynamically scale orthographic projection so any device fits cleanly
  const scale = Number(Math.min(3.6, Math.min(340 / devWidth, 540 / devHeight)).toFixed(3));
  const centerX = 200;
  const centerY = 320;
  const isIPhone = currentFrame.profileId.includes('iphone');

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 select-none bg-white rounded-xl border border-studio-border shadow-xs">
      <div className="text-xs font-mono text-studio-muted mb-2 flex items-center justify-between w-full max-w-sm px-2">
        <span>Orthographic 2D Projection</span>
        <span className="text-studio-accent font-semibold">Scale: {scale} px/mm</span>
      </div>

      <svg
        viewBox="0 0 400 640"
        className="w-full max-w-md h-auto max-h-[580px] drop-shadow-sm"
      >
        <defs>
          <radialGradient id="grid-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(52, 120, 246, 0.08)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="400" height="640" fill={studioColors.bg} rx="12" />
        <circle cx="200" cy="320" r="180" fill="url(#grid-glow)" />

        {/* Outer chassis guideline */}
        <rect
          x={centerX - (devWidth * scale) / 2}
          y={centerY - (devHeight * scale) / 2}
          width={devWidth * scale}
          height={devHeight * scale}
          rx={Math.min(28, devWidth * scale * 0.1)}
          fill="none"
          stroke={studioColors.border}
          strokeWidth="1.5"
          strokeDasharray="4 2"
        />

        {/* Dynamic Island indication (if iPhone) */}
        {isIPhone && (
          <rect
            x={centerX - 42}
            y={centerY - (devHeight * scale) / 2 + 14}
            width="84"
            height="24"
            rx="12"
            fill={studioColors.textPrimary}
            stroke={studioColors.border}
            strokeWidth="1"
          />
        )}

        {/* Projected components */}
        {components.map(compDef => {
          const evalComp = currentFrame.components[compDef.id];
          if (!evalComp || !evalComp.isVisible) return null;

          const isSelected = selectedComponentId === compDef.id;
          const isFocused = evalComp.isFocused;

          // Orthographic projection:
          // X = centerX + pos.x * scale
          // Y = centerY - pos.y * scale (SVG Y is downward)
          const px = centerX + evalComp.position.x * scale;
          const py = centerY - evalComp.position.y * scale;
          const pw = Math.max(8, compDef.dimensions.width * scale);
          const ph = Math.max(8, compDef.dimensions.height * scale);

          // Subtle offset based on displacement Z for visual layer separation
          const zOffset = evalComp.position.z * 1.2;

          return (
            <g
              key={compDef.id}
              onClick={() => onSelectComponent(compDef.id)}
              className="cursor-pointer transition-all duration-300"
              style={{ opacity: evalComp.opacity }}
            >
              <rect
                x={px - pw / 2}
                y={py - ph / 2 + zOffset}
                width={pw}
                height={ph}
                rx={Math.min(8, pw * 0.1)}
                fill={isSelected || isFocused ? accentColor : compDef.material.color}
                stroke={isSelected ? studioColors.surfaceWhite : evalComp.hasDarkOutline ? studioColors.textPrimary : 'rgba(255,255,255,0.25)'}
                strokeWidth={isSelected ? 2.5 : 1}
              />

              {/* Component Label in 2D */}
              {pw > 35 && ph > 18 && (
                <text
                  x={px}
                  y={py + zOffset + 4}
                  textAnchor="middle"
                  fill={isSelected || isFocused ? studioColors.surfaceWhite : studioColors.border}
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight={isSelected ? 'bold' : 'normal'}
                >
                  {compDef.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

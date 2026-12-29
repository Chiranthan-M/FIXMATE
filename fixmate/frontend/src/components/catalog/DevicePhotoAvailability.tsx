import React, { useEffect, useState } from 'react';
import { Box, ImageOff } from 'lucide-react';
import type { PhotoAvailability } from '../../services/photoPolicy';
import { PHOTO_STATE_COPY } from '../../services/photoPolicy';

interface Props {
  deviceName: string;
  state?: PhotoAvailability;
  has3D?: boolean;
  className?: string;
  showBadge?: boolean;
  compact?: boolean;
  compactLabel?: boolean;
  /** Local, verified catalog photograph. Falls back to the honest placeholder if it fails. */
  src?: string;
  alt?: string;
  imageClassName?: string;
}

/**
 * Honest replacement for a device photo slot. Never renders a stock image or a
 * render presented as a photograph.
 */
export const DevicePhotoAvailability: React.FC<Props> = ({
  deviceName,
  state = 'UNAVAILABLE',
  has3D = false,
  className = '',
  showBadge = true,
  compact = false,
  compactLabel = false,
  src,
  alt,
  imageClassName = 'object-cover'
}) => {
  const copy = PHOTO_STATE_COPY[state];
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [src]);

  if (src && !imageFailed) {
    return (
      <img
        src={src}
        alt={alt || `${deviceName} hardware photograph`}
        loading="lazy"
        onError={() => setImageFailed(true)}
        className={`${className} ${imageClassName}`}
      />
    );
  }

  if (compact) {
    return (
      <div
        role="img"
        aria-label={`${deviceName}: ${copy.label}. ${copy.detail}`}
        title={`${copy.label} — ${copy.detail}`}
        className={`relative flex items-center justify-center overflow-hidden bg-studio-dark ${className}`}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '10px 10px'
          }}
        />
        <div className="relative flex flex-col items-center gap-1">
          <ImageOff className="h-4 w-4 text-white/45" />
          {compactLabel && (
            <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-white/50">No photo</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${deviceName}: ${copy.label}. ${copy.detail}`}
      className={`relative isolate flex flex-col items-center justify-center overflow-hidden bg-studio-dark text-center ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(47,109,246,0.22),transparent_62%)]" />

      <div className="relative flex flex-col items-center px-4">
        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5">
          <ImageOff className="h-5 w-5 text-white/55" />
        </div>
        <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-white/70">
          {copy.label}
        </span>
        <span className="mt-1 max-w-[190px] text-[10px] leading-snug text-white/40">
          {copy.detail}
        </span>
        {has3D && (
          <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/25 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-white/50">
            <Box className="h-2.5 w-2.5" />
            3D model available
          </span>
        )}
      </div>

      {showBadge && (
        <span className="absolute right-3 top-3 rounded border border-white/15 bg-black/35 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-white/60 backdrop-blur">
          Unverified — not shown
        </span>
      )}
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { componentImageCandidates, ComponentImageTarget } from '../../utils/componentMedia';

interface Props {
  deviceId: string;
  component: ComponentImageTarget;
  srcOverride?: string | null;
  alt?: string;
  className?: string;
  imageClassName?: string;
  compact?: boolean;
}

/**
 * Renders the best available hardware reference image for a component,
 * stepping through local candidates and finally falling back to a neutral
 * placeholder if no asset exists for the device.
 */
export const ComponentReferenceImage: React.FC<Props> = ({
  deviceId,
  component,
  srcOverride,
  alt,
  className = '',
  imageClassName = 'w-full h-full object-cover',
  compact = false
}) => {
  const candidates = useMemo(
    () => (srcOverride ? [srcOverride] : componentImageCandidates(deviceId, component)),
    [deviceId, component, srcOverride]
  );

  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [candidates.join('|')]);

  if (index >= candidates.length) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 overflow-hidden bg-studio-surface text-studio-muted ${className}`}
        role="img"
        aria-label={`${component.name} reference image unavailable`}
      >
        <ImageOff className={compact ? 'h-4 w-4 shrink-0' : 'h-6 w-6 shrink-0'} />
        {!compact && (
          <span className="text-center text-[10px] font-mono uppercase tracking-wide">
            Reference imagery unavailable
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={candidates[index]}
      alt={alt || `${component.name} hardware reference`}
      loading="lazy"
      onError={() => setIndex((value) => value + 1)}
      className={`${className} ${imageClassName}`}
    />
  );
};

import React, { useMemo } from 'react';
import { getStudioDeviceGroups, resolveCatalogId } from '../../data/hardwareLab';

export interface AccentOption {
  name: string;
  color: string;
  value: string | null;
}

interface Props {
  profileId: string;
  setProfileId: (id: string) => void;
  progressPercent: number;
  accentToken: string;
  accentOptions: AccentOption[];
  onSelectAccent: (value: string | null) => void;
}

export const StudioDeviceBar: React.FC<Props> = ({
  profileId,
  setProfileId,
  progressPercent,
  accentToken,
  accentOptions,
  onSelectAccent
}) => {
  const groups = useMemo(() => getStudioDeviceGroups(), []);
  const allValues = useMemo(
    () => new Set(groups.flatMap((group) => group.options.map((option) => option.value))),
    [groups]
  );

  // Known short aliases map to their catalogue option. A profile variant that
  // is not in the catalogue stays selectable through its own fallback entry.
  const resolvedValue = useMemo(() => {
    if (allValues.has(profileId)) return profileId;
    const catalogId = resolveCatalogId(profileId);
    if (allValues.has(catalogId)) return catalogId;
    return profileId;
  }, [profileId, allValues]);

  const includeCurrent = !allValues.has(resolvedValue);

  return (
    <div className="flex items-center gap-2 min-w-0">
      <select
        value={resolvedValue}
        onChange={(event) => setProfileId(event.target.value)}
        aria-label="Active device"
        title="Select any catalogue device for the 3D Studio"
        className="max-w-[13rem] truncate bg-transparent text-[11px] font-bold text-studio-text focus:outline-none cursor-pointer"
      >
        {includeCurrent && (
          <option value={resolvedValue} className="bg-white text-studio-text">
            {profileId}
          </option>
        )}
        {groups.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.options.map((option) => (
              <option key={option.value} value={option.value} className="bg-white text-studio-text">
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>

      <span className="text-studio-muted">›</span>
      <span className="text-studio-accent font-semibold whitespace-nowrap">3D Hardware Lab</span>

      <span
        title="Current disassembly progress"
        className="ml-1 pl-2 border-l border-studio-border font-mono text-[10px] font-bold text-studio-muted whitespace-nowrap"
      >
        {progressPercent.toFixed(1)}%
      </span>

      <div className="hidden lg:flex items-center gap-1 ml-1 pl-2 border-l border-studio-border">
        {accentOptions.map(item => (
          <button
            key={item.name}
            type="button"
            title={item.name}
            aria-label={item.name}
            onClick={() => onSelectAccent(item.value)}
            style={{ backgroundColor: item.color }}
            className={`w-3.5 h-3.5 rounded-full transition-transform ${
              accentToken === item.color ? 'scale-125 ring-2 ring-studio-border' : 'opacity-70 hover:opacity-100'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

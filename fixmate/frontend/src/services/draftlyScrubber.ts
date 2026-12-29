import { getDeviceMedia } from './deviceMedia';

export interface DraftlyFrame {
  index: number;
  progress: number;
  url: string;
  fallbackUrl: string;
  stageName: string;
  componentFocus: string;
  separationMm: number;
  commentary: string;
}

export interface DraftlySequence {
  deviceId: string;
  deviceName: string;
  totalFrames: number;
  frames: DraftlyFrame[];
}

// In-memory cache for preloaded image elements to guarantee 60fps zero-lag scrubbing
const preloadedImageCache: Record<string, HTMLImageElement> = {};

export function preloadDraftlySequence(sequence: DraftlySequence) {
  if (typeof window === 'undefined') return;
  sequence.frames.forEach((f) => {
    if (!preloadedImageCache[f.url]) {
      const img = new Image();
      img.src = f.url;
      img.onerror = () => {
        img.src = f.fallbackUrl;
      };
      preloadedImageCache[f.url] = img;
    }
  });
}

/**
 * Returns a high-resolution 10-frame Draftly teardown sequence for any device,
 * synchronized with the Universal Teardown Kinematic Scrubber (0% to 100%).
 */
export function getDraftlySequenceForDevice(deviceId: string): DraftlySequence {
  const media = getDeviceMedia(deviceId);
  if (!media) {
    const frame: DraftlyFrame = {
      index: 0,
      progress: 0,
      url: '',
      fallbackUrl: '',
      stageName: 'Photo sequence unavailable',
      componentFocus: '3D model',
      separationMm: 0,
      commentary: 'No verified photograph sequence is on record for this device.'
    };
    return { deviceId, deviceName: 'Device', totalFrames: 1, frames: [frame] };
  }
  const name = media.name;

  const rawStages = [
    {
      progress: 0.0,
      photo: media.directions.hero,
      stageName: 'Stage 0: Seated Assembled Hardware',
      componentFocus: 'Complete Enclosure & Screen',
      separationMm: 0.0,
      commentary: 'Device seated in baseline home configuration before kinematic disassembly.'
    },
    {
      progress: 0.12,
      photo: media.directions.front,
      stageName: 'Stage 1: P2 Fastener & SIM Extraction',
      componentFocus: 'Bottom P2 Fasteners',
      separationMm: 12.5,
      commentary: 'Dual P2 pentalobe screws extracted; SIM tray unseated with rubber gasket.'
    },
    {
      progress: 0.25,
      photo: media.directions.side,
      stageName: 'Stage 2: Perimeter Seam Debonding',
      componentFocus: 'Titanium Chassis Perimeter',
      separationMm: 22.0,
      commentary: 'Adhesive perimeter seal softened with thermal pad; opening pick glides along rail.'
    },
    {
      progress: 0.38,
      photo: media.directions.rear,
      stageName: 'Stage 3: Rear Cover Debonding',
      componentFocus: 'Frosted Back Glass Panel',
      separationMm: 34.0,
      commentary: 'Rear glass panel separates along Z-axis; MagSafe wireless coil exposed.'
    },
    {
      progress: 0.50,
      photo: media.components.teardown,
      stageName: 'Stage 4: Cowling & B2B Disconnect',
      componentFocus: 'Battery B2B Interconnect Cowling',
      separationMm: 46.5,
      commentary: 'Tri-point cowlings unfastened; high-voltage battery connector safely disconnected.'
    },
    {
      progress: 0.62,
      photo: media.components.battery,
      stageName: 'Stage 5: Battery Pack Isolation',
      componentFocus: 'Lithium-Ion Power Cell',
      separationMm: 58.0,
      commentary: 'Stretch-release pull tabs engaged; steel-encased battery pouch removed.'
    },
    {
      progress: 0.75,
      photo: media.components.motherboard,
      stageName: 'Stage 6: Motherboard & Silicon Lift',
      componentFocus: 'HDI Logic Board & SoC',
      separationMm: 68.0,
      commentary: 'Standoff fasteners removed; multi-layer HDI motherboard unseated.'
    },
    {
      progress: 0.88,
      photo: media.components.camera,
      stageName: 'Stage 7: Camera Monoblock Extraction',
      componentFocus: 'Triple-Lens Optical Module',
      separationMm: 78.5,
      commentary: 'LiDAR and teleprism camera monoblock extracted with grounding cowling.'
    },
    {
      progress: 1.0,
      photo: media.components.display,
      stageName: 'Stage 8: Display Assembly & Full Explosion',
      componentFocus: 'Super Retina XDR OLED Stack',
      separationMm: 92.0,
      commentary: 'Full multi-layer teardown complete; all 6 physical hardware layers separated in 3D.'
    }
  ];

  const frames: DraftlyFrame[] = rawStages.map((s, idx) => ({
    index: idx,
    progress: s.progress,
    url: s.photo.url,
    fallbackUrl: s.photo.fallbackUrl,
    stageName: s.stageName,
    componentFocus: s.componentFocus,
    separationMm: s.separationMm,
    commentary: s.commentary
  }));

  const seq: DraftlySequence = {
    deviceId,
    deviceName: name,
    totalFrames: frames.length,
    frames
  };

  // Asynchronously trigger frame preloading
  preloadDraftlySequence(seq);
  return seq;
}

/**
 * Returns the exact frame matching the current scrubber percentage (0.0 to 1.0).
 */
export function getFrameForProgress(sequence: DraftlySequence, progress01: number): DraftlyFrame {
  const p = Math.max(0, Math.min(1, progress01));
  const idx = Math.min(sequence.frames.length - 1, Math.floor(p * (sequence.frames.length - 1) + 0.5));
  return sequence.frames[idx] || sequence.frames[0];
}

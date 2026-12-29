import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { ComponentDefinition, SubsystemGroup } from '@fixmate/model';

export interface Lab3DPart {
  id: string;
  name: string;
  side: string;
  text: string;
}

export type Lab3DStudioAction =
  | 'dismantle'
  | 'assemble'
  | 'reset'
  | 'explode'
  | 'labels-on'
  | 'labels-off'
  | 'rotate-on'
  | 'rotate-off'
  | 'xray-on'
  | 'xray-off'
  | 'hazards-on'
  | 'hazards-off'
  | 'screws-on'
  | 'screws-off'
  | 'sim-thermal'
  | 'sim-power'
  | 'sim-short'
  | 'sim-off'
  | 'view-front'
  | 'view-back'
  | 'view-side'
  | 'view-iso'
  | 'view-bottom';

export interface HardwareLab3DStudioHandle {
  focusPart: (
    componentIdOrPartId: string,
    profileComponents?: ComponentDefinition[],
    options?: { playDemo?: boolean }
  ) => string | null;
  loadDevice: (deviceId: string, options?: { componentId?: string | null; explode?: number }) => void;
  runAction: (action: Lab3DStudioAction) => void;
}

const CATALOG_TO_LAB_3D_ID: Record<string, string> = {
  'apple-iphone-original': 'apple-iphone-1',
  'google-pixel': 'google-pixel-1',
  'sony-ericsson-xperia-x1': 'sony-xperia-x1',
  'sony-ericsson-xperia-x10': 'sony-xperia-x10',
  'motorola-moto-g': 'motorola-moto-g-1',
  'motorola-moto-x': 'motorola-moto-x-1',
  'nokia-g22': 'nokia-g22-quickfix',
  'i-kall-k400': 'ikall-k400',
  'lava-agni-2': 'lava-agni-2-5g',
  'mobiistar-x1': 'mobiistar-x1-dual',
  'salora-arya': 'salora-arya-z4',
  'videocon-krypton-3-v50jg': 'videocon-krypton3',
  'iball-andi-5q-cobalt-solus': 'iball-andi-5q',
  'lenovo-thinkpad-x1-carbon-gen-12': 'lenovo-thinkpad-x1-carbon-g12',
  'asus-rog-ally-z1-extreme': 'asus-rog-ally-z1e',
  'sony-playstation-5-slim': 'sony-ps5-slim',
  'bose-quietcomfort-ultra': 'bose-qc-ultra-headphones',
  'gopro-hero-12-black': 'gopro-hero12-black',
  'iphone-16-pro-provisional': 'apple-iphone-16-pro',
  's24-ultra': 'samsung-galaxy-s24-ultra',
  'pixel-9-pro': 'google-pixel-9-pro',
};

const LAB_3D_TO_CATALOG_ID: Record<string, string> = {
  'apple-iphone-16-pro-max': 'apple-iphone-16-pro',
  'apple-iphone-1': 'apple-iphone-original',
  'google-pixel-1': 'google-pixel',
  'sony-xperia-x1': 'sony-ericsson-xperia-x1',
  'sony-xperia-x10': 'sony-ericsson-xperia-x10',
  'motorola-moto-g-1': 'motorola-moto-g',
  'motorola-moto-x-1': 'motorola-moto-x',
  'nokia-g22-quickfix': 'nokia-g22',
  'ikall-k400': 'i-kall-k400',
  'lava-agni-2-5g': 'lava-agni-2',
  'mobiistar-x1-dual': 'mobiistar-x1',
  'salora-arya-z4': 'salora-arya',
  'videocon-krypton3': 'videocon-krypton-3-v50jg',
  'iball-andi-5q': 'iball-andi-5q-cobalt-solus',
  'lenovo-thinkpad-x1-carbon-g12': 'lenovo-thinkpad-x1-carbon-gen-12',
  'asus-rog-ally-z1e': 'asus-rog-ally-z1-extreme',
  'sony-ps5-slim': 'sony-playstation-5-slim',
  'bose-qc-ultra-headphones': 'bose-quietcomfort-ultra',
  'gopro-hero12-black': 'gopro-hero-12-black',
};

export function resolveLab3DDeviceId(catalogOrProfileId: string): string {
  return CATALOG_TO_LAB_3D_ID[catalogOrProfileId] || catalogOrProfileId || 'apple-iphone-16-pro';
}

export function resolveCatalogIdFromLab3D(lab3dId: string): string {
  return LAB_3D_TO_CATALOG_ID[lab3dId] || lab3dId;
}

const SUBSYSTEM_TO_LAB3D_CANDIDATES: Record<SubsystemGroup, string[]> = {
  display: ['display', 'front_lens', 'optics', 'build_plate'],
  battery: ['battery', 'motor_core'],
  motherboard: ['logic_board', 'vapor_chamber', 'cooling', 'ssd'],
  camera: ['camera_modules', 'camera_island', 'sensor_ibis', 'gimbal', 'front_lens'],
  charging: ['usbc', 'magsafe', 'psu'],
  speaker: ['speaker', 'earpiece', 'taptic', 'earbuds', 'earpads', 'headband'],
  sensors: ['truedepth', 'lidar_flex', 'sensors', 'evf_shutter'],
  frame: ['back_glass', 'frame', 'top_shell', 'hinge', 'kickstand', 'strap', 'stand'],
};

const KEYWORD_TO_LAB3D_CANDIDATES: Array<[RegExp, string[]]> = [
  [/pentalobe|screw/i, ['pentalobe_screws']],
  [/magsafe|qi|wireless|coil/i, ['magsafe']],
  [/taptic|haptic|vibrat/i, ['taptic']],
  [/vapor|thermal|heatsink|heatpipe/i, ['vapor_chamber', 'cooling']],
  [/cooling|fan/i, ['cooling', 'vapor_chamber']],
  [/ssd|nvme|storage/i, ['ssd', 'logic_board']],
  [/keyboard/i, ['keyboard']],
  [/trackpad|touchpad/i, ['trackpad']],
  [/truedepth|face.?id/i, ['truedepth']],
  [/lidar/i, ['lidar_flex', 'camera_modules']],
  [/earpiece/i, ['earpiece', 'speaker']],
  [/speaker|audio|loudspeaker/i, ['speaker', 'earbuds', 'earpads']],
  [/usb|port|charging|lightning/i, ['usbc', 'psu']],
  [/sim|esim/i, ['sim_esim', 'card_slots']],
  [/antenna|5g|mmwave/i, ['antenna_5g', 'lower_antenna']],
  [/back.?glass|rear.?glass|rear.?cover/i, ['back_glass', 'top_shell']],
  [/camera.?island|plateau|bump/i, ['camera_island', 'camera_modules']],
  [/camera|lens|telephoto|sensor/i, ['camera_modules', 'camera_island', 'sensor_ibis', 'gimbal', 'front_lens']],
  [/logic|motherboard|mainboard|pcb|soc|cpu|chip/i, ['logic_board']],
  [/battery|cell|mah/i, ['battery']],
  [/display|oled|screen|lcd|glass|ceramic/i, ['display', 'optics']],
  [/frame|chassis|midframe|housing|bezel/i, ['frame', 'back_glass']],
  [/gimbal/i, ['gimbal']],
  [/propeller|blade/i, ['propellers']],
  [/motor/i, ['motors', 'motor_core']],
  [/hepa|filter/i, ['hepa_filter']],
  [/cyclone/i, ['cyclones']],
  [/dust.?bin/i, ['dust_bin']],
  [/toolhead|extruder|nozzle/i, ['toolhead']],
  [/gantry/i, ['gantry']],
  [/build.?plate|bed/i, ['build_plate']],
];

export function resolveLab3DPartId(
  componentIdOrQuery: string,
  labParts: Lab3DPart[],
  profileComponents?: ComponentDefinition[]
): string | null {
  if (!componentIdOrQuery || !labParts.length) return null;
  const available = new Set(labParts.map((p) => p.id));
  const raw = componentIdOrQuery.trim();
  const normalized = raw.toLowerCase().replace(/-/g, '_');

  if (available.has(raw)) return raw;
  if (available.has(normalized)) return normalized;

  const compDef = profileComponents?.find((c) => c.id === raw);
  const searchText = `${raw} ${compDef?.name || ''} ${compDef?.label || ''}`.toLowerCase();

  for (const [pattern, candidates] of KEYWORD_TO_LAB3D_CANDIDATES) {
    if (pattern.test(searchText)) {
      const hit = candidates.find((id) => available.has(id));
      if (hit) return hit;
    }
  }

  const tokens = searchText.split(/[^a-z0-9]+/).filter((t) => t.length > 2);
  let bestId: string | null = null;
  let bestScore = 0;
  for (const part of labParts) {
    const hay = `${part.id.replace(/_/g, ' ')} ${part.name}`.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      if (hay.includes(token)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = part.id;
    }
  }
  if (bestId && bestScore > 0) return bestId;

  const layerMatch = raw.match(/^layer-(display|battery|motherboard|camera|charging|speaker|sensors|frame)$/);
  const subsystem = (layerMatch?.[1] as SubsystemGroup | undefined) || compDef?.subsystem;
  if (subsystem) {
    const candidates = SUBSYSTEM_TO_LAB3D_CANDIDATES[subsystem] || [];
    const hit = candidates.find((id) => available.has(id));
    if (hit) return hit;
  }

  return null;
}

interface Props {
  deviceId: string;
  componentId?: string | null;
  onDeviceChange?: (catalogDeviceId: string, deviceName: string, lab3dDeviceId: string) => void;
  onPartSelect?: (partId: string | null, part?: Lab3DPart | null) => void;
  onAskAI?: (query: string) => void;
  onPartsListChange?: (parts: Lab3DPart[]) => void;
}

export const HardwareLab3DStudio = forwardRef<HardwareLab3DStudioHandle, Props>(({
  deviceId,
  componentId,
  onDeviceChange,
  onPartSelect,
  onAskAI,
  onPartsListChange,
}, ref) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isReady, setIsReady] = useState(false);
  const labPartsRef = useRef<Lab3DPart[]>([]);
  const currentLabDeviceIdRef = useRef<string>(resolveLab3DDeviceId(deviceId));
  const pendingMessagesRef = useRef<Array<{ type: string; payload?: Record<string, unknown> }>>([]);
  const initialLabDeviceId = useMemo(() => resolveLab3DDeviceId(deviceId), []);

  const iframeSrc = useMemo(
    () => `/hardware-lab-3d/index.html?device=${encodeURIComponent(initialLabDeviceId)}`,
    [initialLabDeviceId]
  );

  const postToLab = useCallback((type: string, payload?: Record<string, unknown>) => {
    const win = iframeRef.current?.contentWindow;
    if (!win || !isReady) {
      pendingMessagesRef.current.push({ type, payload });
      return;
    }
    win.postMessage({ source: 'fixmate-studio', type, payload }, window.location.origin);
  }, [isReady]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const msg = event.data;
      if (!msg || msg.source !== 'hardware-lab-3d') return;

      const { type, payload } = msg;
      if (type === 'hwlab:ready') {
        setIsReady(true);
        currentLabDeviceIdRef.current = payload.deviceId;
        labPartsRef.current = payload.parts || [];
        onPartsListChange?.(labPartsRef.current);
        onDeviceChange?.(resolveCatalogIdFromLab3D(payload.deviceId), payload.deviceName, payload.deviceId);
      } else if (type === 'hwlab:device-changed') {
        currentLabDeviceIdRef.current = payload.deviceId;
        labPartsRef.current = payload.parts || [];
        onPartsListChange?.(labPartsRef.current);
        onDeviceChange?.(resolveCatalogIdFromLab3D(payload.deviceId), payload.deviceName, payload.deviceId);
      } else if (type === 'hwlab:part-selected') {
        onPartSelect?.(payload.partId || null, payload.part || null);
      } else if (type === 'hwlab:ask-ai') {
        if (payload?.query) {
          onAskAI?.(payload.query);
        }
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onAskAI, onDeviceChange, onPartSelect, onPartsListChange]);

  // Flush queued messages once ready
  useEffect(() => {
    if (!isReady) return;
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    while (pendingMessagesRef.current.length) {
      const next = pendingMessagesRef.current.shift()!;
      win.postMessage({ source: 'fixmate-studio', type: next.type, payload: next.payload }, window.location.origin);
    }
  }, [isReady]);

  // Sync device changes coming from external FixMate views (Explorer, Repair Hub, AI, etc.)
  useEffect(() => {
    const targetLabId = resolveLab3DDeviceId(deviceId);
    if (targetLabId === currentLabDeviceIdRef.current) return;
    currentLabDeviceIdRef.current = targetLabId;
    const resolvedComp = componentId
      ? resolveLab3DPartId(componentId, labPartsRef.current)
      : null;
    postToLab('hwlab:load-device', {
      deviceId: targetLabId,
      componentId: resolvedComp || componentId || undefined,
      silent: true,
    });
  }, [deviceId, componentId, postToLab]);

  // Sync initial or external component selection once ready
  const lastExternalCompRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isReady) return;
    if (!componentId) {
      lastExternalCompRef.current = null;
      return;
    }
    if (lastExternalCompRef.current === componentId) return;
    const resolved = resolveLab3DPartId(componentId, labPartsRef.current);
    if (resolved) {
      lastExternalCompRef.current = componentId;
      postToLab('hwlab:focus-part', { partId: resolved, silent: true });
    }
  }, [componentId, isReady, postToLab]);

  useImperativeHandle(ref, () => ({
    focusPart(componentIdOrPartId, profileComponents, options) {
      const resolved = resolveLab3DPartId(componentIdOrPartId, labPartsRef.current, profileComponents);
      if (!resolved) return null;
      lastExternalCompRef.current = resolved;
      postToLab('hwlab:focus-part', {
        partId: resolved,
        playDemo: options?.playDemo ?? false,
      });
      return resolved;
    },
    loadDevice(nextDeviceId, options) {
      const targetLabId = resolveLab3DDeviceId(nextDeviceId);
      currentLabDeviceIdRef.current = targetLabId;
      postToLab('hwlab:load-device', {
        deviceId: targetLabId,
        componentId: options?.componentId || undefined,
        explode: options?.explode,
      });
    },
    runAction(action) {
      switch (action) {
        case 'dismantle':
          postToLab('hwlab:dismantle');
          break;
        case 'assemble':
          postToLab('hwlab:assemble');
          break;
        case 'reset':
          postToLab('hwlab:reset');
          break;
        case 'explode':
          postToLab('hwlab:set-explode', { value: 0.9 });
          break;
        case 'labels-on':
          postToLab('hwlab:set-labels', { enabled: true });
          break;
        case 'labels-off':
          postToLab('hwlab:set-labels', { enabled: false });
          break;
        case 'rotate-on':
          postToLab('hwlab:set-rotate', { enabled: true });
          break;
        case 'rotate-off':
          postToLab('hwlab:set-rotate', { enabled: false });
          break;
        case 'xray-on':
          postToLab('hwlab:set-xray', { enabled: true });
          break;
        case 'xray-off':
          postToLab('hwlab:set-xray', { enabled: false });
          break;
        case 'hazards-on':
          postToLab('hwlab:set-hazards', { enabled: true });
          break;
        case 'hazards-off':
          postToLab('hwlab:set-hazards', { enabled: false });
          break;
        case 'screws-on':
          postToLab('hwlab:set-screws', { enabled: true });
          break;
        case 'screws-off':
          postToLab('hwlab:set-screws', { enabled: false });
          break;
        case 'sim-thermal':
          postToLab('hwlab:set-fault-sim', { mode: 'thermal' });
          break;
        case 'sim-power':
          postToLab('hwlab:set-fault-sim', { mode: 'power-rail' });
          break;
        case 'sim-short':
          postToLab('hwlab:set-fault-sim', { mode: 'short-fault' });
          break;
        case 'sim-off':
          postToLab('hwlab:set-fault-sim', { mode: 'off' });
          break;
        case 'view-front':
          postToLab('hwlab:set-view', { view: 'front' });
          break;
        case 'view-back':
          postToLab('hwlab:set-view', { view: 'back' });
          break;
        case 'view-side':
          postToLab('hwlab:set-view', { view: 'sideRight' });
          break;
        case 'view-bottom':
          postToLab('hwlab:set-view', { view: 'bottom' });
          break;
        case 'view-iso':
          postToLab('hwlab:set-view', { view: 'iso' });
          break;
      }
    },
  }), [postToLab]);

  return (
    <div className="relative w-full h-full bg-[#090b10]">
      {!isReady && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#090b10] text-white/75 text-xs font-mono">
          <div className="w-6 h-6 rounded-full border-2 border-white/20 border-t-[#ff6a2b] animate-spin" />
          <span>Loading 3D Hardware Lab…</span>
        </div>
      )}
      <iframe
        ref={iframeRef}
        src={iframeSrc}
        title="Hardware Lab 3D Studio"
        className="w-full h-full border-0 block"
        allow="accelerometer; gyroscope"
      />
    </div>
  );
});

HardwareLab3DStudio.displayName = 'HardwareLab3DStudio';

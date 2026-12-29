import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bot,
  Send,
  Sparkles,
  X,
  ChevronRight,
  Wrench,
  Cpu,
  Layers,
  AlertTriangle,
  Loader2,
  Mic,
  MicOff
} from 'lucide-react';
import { useVoiceRepairControl } from '../../hooks/useVoiceRepairControl';
import type { ComponentDefinition, DeviceProfile, SubsystemGroup } from '@fixmate/model';
import { apiService } from '../../services/api';
import { getComponentRepairInfo, getDeviceRepairSummary } from '../../data/componentRepairInfo';
import { createProceduralComponent, inferSubsystemFromMeshId } from '../../data/proceduralComponents';
import type { Lab3DPart, Lab3DStudioAction } from '../studio3d/HardwareLab3DStudio';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  componentIds?: string[];
  guideId?: string;
  pending?: boolean;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: DeviceProfile;
  deviceName?: string;
  catalogDeviceId: string;
  labParts?: Lab3DPart[];
  onFocusComponents: (ids: string[]) => void;
  onOpenGuide: (guideId: string) => void;
  onStudioAction?: (action: Lab3DStudioAction) => void;
  seedQuery?: { text: string; nonce: number } | null;
}

const QUICK_PROMPTS = [
  'Show me the battery',
  'Enable X-ray view',
  'Show pry hazard zones',
  'Show screw map',
  'Simulate thermal load'
];

const SUBSYSTEM_WORDS: Record<string, string> = {
  screen: 'display',
  display: 'display',
  oled: 'display',
  glass: 'display',
  battery: 'battery',
  power: 'battery',
  cell: 'battery',
  board: 'motherboard',
  motherboard: 'motherboard',
  logic: 'motherboard',
  cpu: 'motherboard',
  soc: 'motherboard',
  processor: 'motherboard',
  camera: 'camera',
  lens: 'camera',
  speaker: 'speaker',
  audio: 'speaker',
  haptic: 'speaker',
  port: 'charging',
  usb: 'charging',
  charging: 'charging',
  sim: 'charging',
  frame: 'frame',
  chassis: 'frame',
  back: 'frame',
  cover: 'frame',
  sensor: 'sensors',
  fingerprint: 'sensors'
};

const QUERY_STOP_WORDS = new Set([
  'the', 'and', 'for', 'how', 'what', 'why', 'does', 'can', 'you', 'show', 'tell', 'about',
  'with', 'part', 'parts', 'replace', 'replacement', 'repair', 'remove', 'removal', 'fix',
  'help', 'need', 'where', 'which', 'this', 'that', 'have', 'from', 'steps', 'step', 'guide',
  'explain', 'work', 'works', 'into', 'out', 'get', 'there', 'their', 'will', 'should', 'when'
]);

function localMatch(query: string, components: ComponentDefinition[]): ComponentDefinition[] {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .map((word) => (word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word))
    .filter((word) => word.length > 2 && !QUERY_STOP_WORDS.has(word));

  if (!words.length) return [];

  const wantedSubsystems = new Set(
    words.map((word) => SUBSYSTEM_WORDS[word]).filter(Boolean) as string[]
  );

  const scored = components.map((comp) => {
    // Whole-token matching avoids accidental matches such as "the" inside
    // "mo-the-rboard" when a question mentions a display.
    const nameTokens = comp.name.toLowerCase().split(/[^a-z0-9+]+/);
    const labelTokens = comp.label.toLowerCase().split(/[^a-z0-9+]+/);
    const idTokens = comp.id.toLowerCase().split(/[^a-z0-9+]+/);
    let score = 0;

    for (const word of words) {
      if (nameTokens.includes(word)) score += 3;
      if (labelTokens.includes(word)) score += 3;
      if (idTokens.includes(word)) score += 2;
    }
    if (wantedSubsystems.has(comp.subsystem)) score += 2;

    return { comp, score };
  });

  return scored
    .filter((item) => item.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((item) => item.comp);
}

function localAnswer(query: string, profile: DeviceProfile, matches: ComponentDefinition[]) {
  if (matches.length) {
    const primary = matches[0];
    const info = getComponentRepairInfo(profile.id, primary);
    const lines = [
      `**${primary.name}**  ·  Category ${info.categoryNumber}: ${info.categoryName}`,
      '',
      info.componentRole,
      '',
      '**Required tools**',
      ...info.tools.slice(0, 6).map((tool) => `• ${tool}`),
      '',
      '**Repair procedure**',
      ...info.steps.slice(0, 5).map((step, index) => `${index + 1}. **${step.title}** — ${step.detail}`),
      '',
      `**Safety:** ${info.safety[0]}`,
      '',
      `I have selected ${matches.length > 1 ? `${matches.length} matching parts` : 'this part'} and exploded the model to it in the 3D Studio.`
    ];
    return lines.join('\n');
  }

  const summary = getDeviceRepairSummary(profile.id);
  return [
    `**${profile.name}**  ·  ${summary.modelCode}`,
    '',
    `Repairability **${summary.repairabilityScore}/10** · ${summary.teardownDifficulty.replace(/_/g, ' ')} · ${summary.thermalProfile.targetTempC}°C thermal target.`,
    '',
    'Ask me about a specific part and I will show it in the 3D Studio. Available subsystems in this model:',
    ...Array.from(new Set(profile.components.map((comp) => comp.subsystem))).map((subsystem) => `• ${subsystem}`)
  ].join('\n');
}

function renderInline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-semibold text-studio-text">{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

const MessageBody: React.FC<{ text: string }> = ({ text }) => (
  <div className="space-y-1">
    {text.split('\n').map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={index} className="h-1.5" />;
      if (trimmed.startsWith('### ')) {
        return <h4 key={index} className="text-[11px] font-bold text-studio-text pt-1">{renderInline(trimmed.slice(4))}</h4>;
      }
      if (/^\d+\.\s/.test(trimmed)) {
        const match = trimmed.match(/^(\d+)\.\s+(.*)$/);
        return (
          <div key={index} className="flex gap-1.5">
            <span className="font-mono font-bold text-studio-accent shrink-0">{match?.[1]}.</span>
            <span>{renderInline(match?.[2] || '')}</span>
          </div>
        );
      }
      if (trimmed.startsWith('• ') || trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        return (
          <div key={index} className="flex gap-1.5">
            <span className="text-studio-accent">•</span>
            <span>{renderInline(trimmed.slice(2))}</span>
          </div>
        );
      }
      return <p key={index}>{renderInline(trimmed)}</p>;
    })}
  </div>
);

const LAB_PART_SUBSYSTEM_OVERRIDE: Record<string, SubsystemGroup> = {
  taptic: 'speaker',
  earpiece: 'speaker',
  earbuds: 'speaker',
  earpads: 'speaker',
  headband: 'speaker',
  motors: 'speaker',
  motor_core: 'speaker',
  magsafe: 'charging',
  usbc: 'charging',
  psu: 'charging',
  pentalobe_screws: 'frame',
  back_glass: 'frame',
  top_shell: 'frame',
  hinge: 'frame',
  kickstand: 'frame',
  keyboard: 'frame',
  trackpad: 'frame',
  hepa_filter: 'frame',
  cyclones: 'frame',
  dust_bin: 'frame',
  ssd: 'motherboard',
  cooling: 'motherboard',
  vapor_chamber: 'motherboard',
  logic_board: 'motherboard',
  gimbal: 'camera',
  sensor_ibis: 'camera',
  camera_island: 'camera',
  camera_modules: 'camera',
  lidar_flex: 'sensors',
  truedepth: 'sensors',
  sensors: 'sensors',
};

function buildLabPartComponent(profile: DeviceProfile, part: Lab3DPart): ComponentDefinition {
  const base = createProceduralComponent(profile, part.id);
  const subsystem = LAB_PART_SUBSYSTEM_OVERRIDE[part.id] || inferSubsystemFromMeshId(`${part.id} ${part.name}`);
  return {
    ...base,
    id: part.id,
    name: part.name,
    label: part.name.length > 26 ? `${part.name.slice(0, 25)}…` : part.name,
    subsystem,
    provenance: {
      ...base.provenance,
      source: part.text || base.provenance.source,
    },
  };
}

function matchStudioCommand(text: string): { action: Lab3DStudioAction; reply: string } | null {
  const q = text.trim();
  if (/^(?:start\s+)?dismantle(?:\s+(?:it|mode|workbench|device))?$/i.test(q)) {
    return {
      action: 'dismantle',
      reply: 'Starting the interactive **Dismantle Workbench** in the 3D Studio. Follow the guided tool steps or pick parts directly off the chassis onto the ESD mat.',
    };
  }
  if (/^(?:start\s+)?assemble(?:\s+(?:it|mode|workbench|device))?$/i.test(q)) {
    return {
      action: 'assemble',
      reply: 'Starting the interactive **Assembly Workbench** in the 3D Studio. Pick and place each module and fasten the screws with the torque driver.',
    };
  }
  if (/^(?:explode|explode\s+(?:view|model|device|it))$/i.test(q)) {
    return {
      action: 'explode',
      reply: 'Exploded the 3D hardware layers in the studio so you can inspect the internal modules.',
    };
  }
  if (/^(?:reset|reset\s+(?:view|model|camera)|reassemble|close\s+(?:device|it))$/i.test(q)) {
    return {
      action: 'reset',
      reply: 'Reset the 3D Studio view and reassembled the device.',
    };
  }
  if (/^(?:show|enable)\s+labels$/i.test(q)) {
    return {
      action: 'labels-on',
      reply: 'Enabled 3D component labels and opened the parts list in the studio.',
    };
  }
  if (/^(?:hide|disable)\s+labels$/i.test(q)) {
    return {
      action: 'labels-off',
      reply: 'Hidden the 3D component labels in the studio.',
    };
  }
  if (/(?:enable|show|turn\s+on)\s+x-?ray|^x-?ray(?:\s+view|\s+mode)?$/i.test(q)) {
    return {
      action: 'xray-on',
      reply: 'Enabled **X-Ray Ghost Mode** in the 3D Studio so outer shells turn translucent and internal ribbons/coils are visible before opening.',
    };
  }
  if (/(?:disable|hide|turn\s+off|exit)\s+x-?ray/i.test(q)) {
    return {
      action: 'xray-off',
      reply: 'Disabled **X-Ray Ghost Mode** and restored opaque outer materials.',
    };
  }
  if (/(?:show|enable|highlight)\s+(?:pry|flex|hazard)|^pry\s+zones?$/i.test(q)) {
    return {
      action: 'hazards-on',
      reply: 'Highlighted **No-Pry & Fragile Flex Hazard Zones** on the 3D model so you know where not to insert metal tools.',
    };
  }
  if (/(?:hide|disable)\s+(?:pry|flex|hazard)/i.test(q)) {
    return {
      action: 'hazards-off',
      reply: 'Hidden the 3D pry-hazard zone overlays.',
    };
  }
  if (/(?:show|enable)\s+(?:screws?|screw\s+map)|^screw\s+map$/i.test(q)) {
    return {
      action: 'screws-on',
      reply: 'Projected the **3D Spatial Screw-Length Map** directly onto chassis anchors (watch `⚠` slots for long-screw risk).',
    };
  }
  if (/(?:hide|disable)\s+(?:screws?|screw\s+map)/i.test(q)) {
    return {
      action: 'screws-off',
      reply: 'Hidden the 3D spatial screw-length pins.',
    };
  }
  if (/(?:simulate|show)\s+(?:thermal|heat|overheat)/i.test(q)) {
    return {
      action: 'sim-thermal',
      reply: 'Activated **Thermal Load Simulation** highlighting SoC/PMIC heat generation, vapor chamber dissipation, and battery thermal exposure.',
    };
  }
  if (/(?:simulate|show)\s+(?:power|power\s+rail|charging\s+path)/i.test(q)) {
    return {
      action: 'sim-power',
      reply: 'Activated **Power-Rail Path Simulation** tracing delivery from USB-C / inductive coil through the battery BMS and logic board.',
    };
  }
  if (/(?:simulate|show)\s+(?:short|vbus|overcurrent)/i.test(q)) {
    return {
      action: 'sim-short',
      reply: 'Activated **VBUS / PMIC Short-Fault Simulation** pulsing fault locations on the main power rail.',
    };
  }
  if (/(?:stop|disable|turn\s+off|clear)\s+(?:sim|simulation|thermal|power\s+rail|short)/i.test(q)) {
    return {
      action: 'sim-off',
      reply: 'Cleared the 3D fault/thermal simulation overlay.',
    };
  }
  return null;
}

export const StudioChatPanel: React.FC<Props> = ({
  open,
  onOpenChange,
  profile,
  deviceName,
  catalogDeviceId,
  labParts = [],
  onFocusComponents,
  onOpenGuide,
  onStudioAction,
  seedQuery
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const handledSeed = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const sendRef = useRef<(q?: string) => Promise<void>>(async () => {});
  const voice = useVoiceRepairControl((spoken) => {
    void sendRef.current(spoken);
  });

  const displayDeviceName = deviceName || profile.name;

  const searchableComponents = useMemo<ComponentDefinition[]>(() => {
    if (!labParts.length) return profile.components;
    const labComps = labParts.map((part) => buildLabPartComponent(profile, part));
    const labIds = new Set(labComps.map((c) => c.id));
    // Prefer real 3D hardware-lab-3d parts so focus/selection matches the 3D scene 1:1,
    // while keeping any extra profile components that have unique IDs.
    const extras = profile.components.filter(
      (c) => !labIds.has(c.id) && !c.id.startsWith('layer-')
    );
    return [...labComps, ...extras];
  }, [labParts, profile]);

  const welcome = useMemo<ChatMessage>(() => ({
    id: 'welcome',
    sender: 'ai',
    text: `I am your **Repair Copilot** for the **${displayDeviceName}**.\n\nAsk about any part — battery, display, logic board, cameras, ports — and I will pull its real repair procedure and explode the model to that component in the 3D Studio.`
  }), [displayDeviceName]);

  useEffect(() => {
    setMessages([welcome]);
  }, [welcome]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  const resolveApiComponentIds = useCallback((rawIds: string[]) => {
    const resolved: string[] = [];
    for (const raw of rawIds) {
      const value = raw.toLowerCase();
      const found = searchableComponents.find((comp) => {
        const id = comp.id.toLowerCase();
        if (id === value) return true;
        if (id.includes(value) || value.includes(id)) return true;
        const name = comp.name.toLowerCase();
        return value.length > 3 && (name.includes(value) || value.includes(name));
      });
      if (found && !resolved.includes(found.id)) resolved.push(found.id);
    }
    return resolved;
  }, [searchableComponents]);

  const send = useCallback(async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || busy) return;

    setInput('');
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text
    };
    const aiId = `a-${Date.now() + 1}`;

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: aiId, sender: 'ai', text: '', pending: true }
    ]);
    setBusy(true);

    const studioCmd = matchStudioCommand(text);
    if (studioCmd && onStudioAction) {
      onStudioAction(studioCmd.action);
      setMessages((prev) => prev.map((message) => (
        message.id === aiId
          ? { ...message, text: studioCmd.reply, pending: false }
          : message
      )));
      setBusy(false);
      return;
    }

    // Show the part immediately; the answer can refine the selection later.
    const immediate = localMatch(text, searchableComponents);
    if (!immediate.length) {
      // The profile can be sparse even though the 3D assembly contains the
      // subsystem. Fall back to that assembly layer so the question still
      // opens the matching part and its procedure.
      const words = text.toLowerCase().split(/[^a-z0-9+]+/);
      const subsystem = words.map((word) => SUBSYSTEM_WORDS[word]).find(Boolean);
      if (subsystem) immediate.push(createProceduralComponent(profile, `layer-${subsystem}`));
    }
    if (immediate.length) {
      onFocusComponents(immediate.map((comp) => comp.id));

      // Component questions are answered from the device's documented repair
      // record so the text, tools and 3D selection can never disagree.
      const info = getComponentRepairInfo(profile.id, immediate[0]);
      setMessages((prev) => prev.map((message) => (
        message.id === aiId
          ? {
              ...message,
              text: localAnswer(text, { ...profile, name: displayDeviceName }, immediate),
              pending: false,
              componentIds: immediate.map((comp) => comp.id),
              guideId: info.authoredGuide?.id
            }
          : message
      )));
      setBusy(false);
      return;
    }

    const history = messages
      .filter((message) => !message.pending)
      .slice(-6)
      .map((message) => ({
        role: message.sender === 'user' ? ('user' as const) : ('assistant' as const),
        content: message.text
      }));

    let answer = '';
    let focusedIds = immediate.map((comp) => comp.id);
    let guideId: string | undefined;

    try {
      const controller = new AbortController();
      abortRef.current = controller;
      const timer = window.setTimeout(() => controller.abort(), 14000);

      const metadata = await apiService.streamAIChat(
        {
          device_id: catalogDeviceId,
          query: text,
          history: history.length ? history : undefined
        },
        {
          onDelta: (delta) => {
            answer += delta;
            setMessages((prev) => prev.map((message) => (
              message.id === aiId ? { ...message, text: answer } : message
            )));
          },
          signal: controller.signal
        }
      );

      window.clearTimeout(timer);

      const apiMatches = resolveApiComponentIds(metadata?.component_ids || []);
      if (apiMatches.length) {
        // Only accept a model-selected part when it is compatible with the
        // question; otherwise a battery question could highlight a heat spreader.
        const queryWords = text.toLowerCase().split(/[^a-z0-9+]+/).filter((word) => word.length > 2);
        const subsystems = new Set(queryWords.map((word) => SUBSYSTEM_WORDS[word]).filter(Boolean) as string[]);
        const compatible = apiMatches.filter((id) => {
          const comp = searchableComponents.find((item) => item.id === id);
          if (!comp) return false;
          if (!subsystems.size) return true;
          const haystack = `${comp.name} ${comp.label} ${comp.subsystem}`.toLowerCase();
          return subsystems.has(comp.subsystem) || queryWords.some((word) => haystack.includes(word));
        });
        if (compatible.length) {
          focusedIds = compatible;
          onFocusComponents(compatible);
        } else if (!immediate.length) {
          // The answer is still useful, but nothing in this 3D profile matches
          // the part being discussed, so do not highlight an unrelated layer.
          focusedIds = [];
        }
      }
      guideId = metadata?.guide_ids?.[0];
    } catch (error) {
      console.warn('[Studio Copilot] Falling back to the local repair database:', error);
    } finally {
      abortRef.current = null;
    }

    if (!answer.trim()) {
      answer = localAnswer(text, { ...profile, name: displayDeviceName }, immediate);
      if (!focusedIds.length) {
        const fallback = localMatch(text, searchableComponents);
        if (fallback.length) {
          focusedIds = fallback.map((comp) => comp.id);
          onFocusComponents(focusedIds);
        }
      }
    }

    const focusComp = focusedIds.length
      ? (searchableComponents.find((comp) => comp.id === focusedIds[0]) || createProceduralComponent(profile, focusedIds[0]))
      : undefined;
    const info = focusComp ? getComponentRepairInfo(profile.id, focusComp) : undefined;
    if (!guideId && info?.authoredGuide) guideId = info.authoredGuide.id;

    setMessages((prev) => prev.map((message) => (
      message.id === aiId
        ? { ...message, text: answer.trim(), pending: false, componentIds: focusedIds, guideId }
        : message
    )));
    setBusy(false);
  }, [busy, catalogDeviceId, displayDeviceName, input, messages, onFocusComponents, onStudioAction, profile, resolveApiComponentIds, searchableComponents]);

  sendRef.current = send;

  useEffect(() => {
    if (!seedQuery || seedQuery.nonce === handledSeed.current) return;
    handledSeed.current = seedQuery.nonce;
    onOpenChange(true);
    void send(seedQuery.text);
  }, [seedQuery, onOpenChange, send]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const selectedChips = (ids: string[]) => ids
    .map((id) => searchableComponents.find((comp) => comp.id === id) || createProceduralComponent(profile, id))
    .filter(Boolean) as ComponentDefinition[];

  return (
    <motion.aside
      initial={false}
      animate={{ width: open ? 372 : 60 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className="relative shrink-0 h-full rounded-2xl border border-studio-border bg-white shadow-sm overflow-hidden flex flex-col"
    >
      <AnimatePresence mode="wait" initial={false}>
        {!open ? (
          <motion.button
            key="rail"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(true)}
            className="flex flex-col items-center gap-3 py-4 h-full w-full text-studio-muted hover:text-studio-accent transition-colors"
            title="Open Repair Copilot"
          >
            <span className="w-9 h-9 rounded-xl bg-studio-accent text-white flex items-center justify-center shadow-sm">
              <Bot className="w-4 h-4" />
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] [writing-mode:vertical-rl]">
              Repair Copilot
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col h-full min-w-[340px]"
          >
            <header className="px-3.5 py-3 border-b border-studio-border flex items-start justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-studio-accent text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Bot className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-studio-text flex items-center gap-1.5">
                    Repair Copilot
                    <span className="w-1.5 h-1.5 rounded-full bg-studio-success" />
                  </h3>
                  <p className="text-[10px] text-studio-muted truncate">{displayDeviceName}</p>
                </div>
              </div>
              <button
                onClick={() => onOpenChange(false)}
                className="p-1 rounded-lg text-studio-muted hover:text-studio-text hover:bg-studio-surface transition-colors fm-variant-icon"
                title="Collapse copilot"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </header>

            <div ref={scrollRef} className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 text-[11px] leading-relaxed">
              {messages.map((message) => (
                <div key={message.id} className={message.sender === 'user' ? 'flex justify-end' : ''}>
                  {message.sender === 'ai' ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-[0.14em] text-studio-muted">
                        <Sparkles className="w-3 h-3 text-studio-accent" />
                        Copilot
                      </div>
                      <div className="rounded-xl rounded-tl-sm border border-studio-border bg-studio-surface/70 px-3 py-2.5 text-studio-muted">
                        {message.pending && !message.text ? (
                          <span className="flex items-center gap-2 text-studio-muted">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-studio-accent" />
                            Reading the repair record…
                          </span>
                        ) : (
                          <MessageBody text={message.text} />
                        )}
                      </div>
                      {!!message.componentIds?.length && (
                        <div className="flex flex-wrap gap-1.5">
                          <span className="text-[9px] font-mono uppercase tracking-wider text-studio-muted flex items-center gap-1 self-center">
                            <Layers className="w-3 h-3" /> In 3D
                          </span>
                          {selectedChips(message.componentIds).map((comp) => (
                            <button
                              key={comp.id}
                              onClick={() => onFocusComponents([comp.id])}
                              className="px-2 py-0.5 rounded-full bg-studio-accent/10 border border-studio-accent/30 text-studio-accent text-[10px] font-medium hover:bg-studio-accent hover:text-white transition-colors fm-variant-ghost"
                            >
                              {comp.label}
                            </button>
                          ))}
                        </div>
                      )}
                      {message.guideId && (
                        <button
                          onClick={() => onOpenGuide(message.guideId!)}
                          className="text-[10px] font-semibold text-studio-accent hover:underline flex items-center gap-1 fm-variant-ghost"
                        >
                          Open the full step-by-step guide <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="max-w-[88%] rounded-xl rounded-tr-sm bg-studio-accent text-white px-3 py-2 shadow-sm">
                      {message.text}
                    </div>
                  )}
                </div>
              ))}

              {messages.length <= 1 && (
                <div className="space-y-1.5 pt-1">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => void send(prompt)}
                      className="w-full text-left px-2.5 py-2 rounded-lg border border-studio-border bg-white hover:border-studio-accent/50 hover:bg-studio-accent/5 text-studio-muted hover:text-studio-text transition-colors flex items-center justify-between gap-2 fm-variant-secondary"
                    >
                      <span>{prompt}</span>
                      <ChevronRight className="w-3 h-3 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3 border-t border-studio-border shrink-0 space-y-2">
              <div className="flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      void send();
                    }
                  }}
                  rows={2}
                  placeholder={voice.listening ? 'Listening for voice command…' : 'Ask about any component…'}
                  className="flex-1 resize-none rounded-xl border border-studio-border bg-studio-surface px-3 py-2 text-[11px] text-studio-text placeholder:text-studio-subtle focus:outline-none focus:ring-2 focus:ring-studio-accent/30"
                />
                {voice.isSupported && (
                  <button
                    type="button"
                    onClick={voice.toggle}
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
                      voice.listening
                        ? 'bg-rose-600 border-rose-600 text-white animate-pulse'
                        : 'bg-studio-surface border-studio-border text-studio-muted hover:text-studio-accent'
                    }`}
                    title={voice.listening ? 'Stop hands-free voice listener' : 'Speak hands-free command ("enable X-ray", "show battery")'}
                  >
                    {voice.listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                )}
                <button
                  onClick={() => void send()}
                  disabled={busy || !input.trim()}
                  className="w-9 h-9 rounded-xl bg-studio-accent text-white flex items-center justify-center disabled:opacity-40 hover:bg-studio-accentHover transition-colors shrink-0 fm-variant-primary"
                  title="Send"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[9px] text-studio-subtle flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                Answers use this model's documented repair record.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
};

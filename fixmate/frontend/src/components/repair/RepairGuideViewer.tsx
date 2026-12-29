import React, { useState, useEffect } from 'react';
import { studioColors } from '../../design-system';
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Maximize2,
  Volume2,
  VolumeX,
  Disc,
  Flame,
  Cpu,
  ShieldCheck,
  FileText,
  Sparkles,
  ShoppingCart,
  Camera,
  Box,
  ExternalLink,
  BadgeCheck,
  Search,
  Mic,
  MicOff
} from 'lucide-react';
import { useVoiceRepairControl } from '../../hooks/useVoiceRepairControl';
import {
  apiService,
  RepairGuideDetail,
  RepairStepData,
  RepairGuideSummary,
  DeviceDetail
} from '../../services/api';
import { getMasterRepairProfile, REPAIR_MASTER_DATABASE } from '../../data/repairMasterDatabase';
import {
  DOCUMENTATION_STATUS_LABELS,
  documentationStatusClass,
  getDeviceRepairDocumentation
} from '../../data/repairDocumentation';
import { MagneticScrewMat } from './MagneticScrewMat';
import { ThermalSeparationAssistant } from './ThermalSeparationAssistant';
import { OEMCalibrationGuide } from './OEMCalibrationGuide';
import { PreSealQualitySuite } from './PreSealQualitySuite';
import { audioEngine } from '../../renderer/audio';
import { ComponentReferenceImage } from './ComponentReferenceImage';
import { RepairAIChatPanel } from './RepairAIChatPanel';
import { PartSourcingPanel } from './PartSourcingPanel';
import { ComponentSearchPanel } from './ComponentSearchPanel';
import { ArticleManualView } from './ArticleManualView';
import { StepProcedureDiagram, stepDiagramVariant } from './StepProcedureDiagram';
import { buildComponentsFromMaster, componentTextMatches, devicePhotoGallery, stepComponentTarget, ComponentImageTarget } from '../../utils/componentMedia';

interface Props {
  guideId: string;
  deviceId?: string;
  onClose: () => void;
  onOpenGuide?: (guideId: string) => void;
  onSyncStepWith3D?: (step: RepairStepData) => void;
  onOpenIn3DLab?: (deviceId: string, progress: number, componentKey?: string) => void;
}

interface ReplacementPartCard {
  id: string;
  name: string;
  cost: number | null;
  partNumber?: string;
  subsystem?: string;
  image: ComponentImageTarget;
}

const uniqueStrings = (values: Array<string | undefined | null>): string[] =>
  Array.from(new Set(values.filter((value): value is string => Boolean(value && value.trim()))));

const splitInstructions = (text: string): string[] => {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const sentences = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
  const parts = (sentences || [cleaned]).map((sentence) => sentence.trim()).filter((sentence) => sentence.length > 3);
  return parts.length > 0 ? parts : [cleaned];
};

export const RepairGuideViewer: React.FC<Props> = ({
  guideId,
  deviceId,
  onClose,
  onOpenGuide,
  onSyncStepWith3D,
  onOpenIn3DLab
}) => {
  const [guide, setGuide] = useState<RepairGuideDetail | null>(null);
  const [deviceDetail, setDeviceDetail] = useState<DeviceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [activeToolTab, setActiveToolTab] = useState<'steps' | 'components' | 'screws' | 'thermal' | 'calibration' | 'qa' | 'sourcing'>('steps');
  const [guideLayout, setGuideLayout] = useState<'manual' | 'bench'>('manual');
  const [componentQuery, setComponentQuery] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isComponentSearchOpen, setIsComponentSearchOpen] = useState(false);
  const [searchAIComponent, setSearchAIComponent] = useState<{ name: string; key: string } | null>(null);

  // Derive target device ID from the guide id, master guide ids included.
  const targetDeviceId = guide?.device || deviceId ||
    Object.keys(REPAIR_MASTER_DATABASE).find((key) => guideId.startsWith(key)) ||
    (guideId.includes('iphone-16') ? 'apple-iphone-16-pro' :
     guideId.includes('s24') ? 'samsung-galaxy-s24-ultra' :
     guideId.includes('framework') ? 'framework-laptop-16' :
     guideId.includes('steam-deck') ? 'valve-steam-deck-oled' :
     guideId.includes('ps5') ? 'sony-playstation-5-slim' :
     guideId.includes('ipad') ? 'apple-ipad-pro-13-m4' :
     guideId.includes('macbook') ? 'apple-macbook-air-13-m3' :
     guideId.includes('pixel') ? 'google-pixel-9-pro' :
     guideId.includes('oneplus') ? 'oneplus-12' :
     guideId.includes('watch') ? 'apple-watch-ultra-2' :
     guideId.includes('dyson') ? 'dyson-v15-detect' :
     'apple-iphone-16-pro');

  const masterProfile = React.useMemo(() => getMasterRepairProfile(targetDeviceId), [targetDeviceId]);
  const documentation = React.useMemo(() => {
    try {
      return getDeviceRepairDocumentation(targetDeviceId);
    } catch {
      return null;
    }
  }, [targetDeviceId]);
  const documentationGuide = React.useMemo(() => {
    if (!documentation) return null;
    const byId = documentation.guides.find((entry) => entry.id === guideId);
    if (byId) return byId;
    const byTitle = guide ? documentation.guides.find((entry) => entry.title === guide.title) : null;
    return byTitle ?? (documentation.guides.length === 1 ? documentation.guides[0] : null);
  }, [documentation, guideId, guide]);

  const searchComponents = React.useMemo(
    () => (deviceDetail && deviceDetail.components.length > 0 ? deviceDetail.components : buildComponentsFromMaster(masterProfile)),
    [deviceDetail, masterProfile]
  );

  const searchableGuides = React.useMemo<RepairGuideSummary[]>(() => {
    const apiGuides = deviceDetail?.repair_guides || [];
    const referenceGuides = masterProfile.guides
      .filter((entry) => !apiGuides.some((guide) => guide.id === entry.id))
      .map((entry) => ({
        id: entry.id,
        title: entry.title,
        summary: /documentation unavailable/i.test(entry.title)
          ? 'No verified teardown procedure is published for this catalog record.'
          : `Model-specific procedure built from the ${masterProfile.deviceName} catalog teardown record.`,
        difficulty: entry.difficulty.charAt(0) + entry.difficulty.slice(1).toLowerCase(),
        estimated_time_minutes: entry.estimatedMinutes,
        target_component_key: entry.targetComponent,
        step_count: entry.steps.length,
        author: /documentation unavailable/i.test(entry.title) ? 'FixMate Catalog Record' : 'FixMate Catalog / Teardown Notes',
        last_verified_date: '2026-11-20'
      }));
    return [...apiGuides, ...referenceGuides];
  }, [deviceDetail, masterProfile]);

  useEffect(() => {
    setActiveStepIndex(0);
    setCompletedSteps(new Set());
    setIsZoomed(false);
    setIsComponentSearchOpen(false);
    setSearchAIComponent(null);
  }, [guideId]);

  useEffect(() => {
    setSearchAIComponent(null);
    setPhotoIndex(0);
  }, [activeStepIndex]);

  useEffect(() => {
    async function loadGuide() {
      setLoading(true);
      try {
        const masterFallback = masterProfile.guides.find((entry) => entry.id === guideId);
        const data = masterFallback ? null : await apiService.getRepairGuide(guideId);
        if (data) {
          setGuide(data);
        } else {
          const matchedGuide = masterFallback || masterProfile.guides[0];
          setGuide({
            id: matchedGuide.id,
            device: masterProfile.deviceId,
            device_name: masterProfile.deviceName,
            manufacturer_name: masterProfile.brand,
            title: matchedGuide.title,
            summary: /documentation unavailable/i.test(matchedGuide.title)
              ? 'No verified teardown procedure is published for this catalog record.'
              : `${masterProfile.deviceName} procedure built from the catalog teardown record.`,
            difficulty: matchedGuide.difficulty,
            estimated_time_minutes: matchedGuide.estimatedMinutes,
            target_component_key: matchedGuide.targetComponent,
            author: /documentation unavailable/i.test(matchedGuide.title) ? 'FixMate Catalog Record' : 'FixMate Catalog / Teardown Notes',
            last_verified_date: '2026-11-20',
            step_count: matchedGuide.steps.length,
            tools_required: matchedGuide.toolsRequired.map((tool, index) => ({
              id: String(index + 1),
              name: tool,
              category: 'Precision',
              description: 'OEM standard tool'
            })),
            parts_required: [],
            safety_instructions: matchedGuide.safetyAdvisories.map((safety, index) => ({
              id: String(index + 1),
              title: 'Safety Caution',
              content: safety,
              severity: 'warning',
              required_ppe: ['ESD Strap', 'Eye Protection']
            })),
            steps: matchedGuide.steps.map((step) => ({
              id: step.stepNumber,
              step_number: step.stepNumber,
              title: step.title,
              instructions: step.instructions,
              target_component_key: matchedGuide.targetComponent,
              teardown_progress_sync: step.syncProgressPercent / 100,
              camera_focus_anchor: { x: 0, y: 0, z: 0 },
              tool_hint: step.toolUsed,
              warning_text: step.warningAlert || step.thermalNotice || '',
              image_url: ''
            }))
          });
        }
      } catch (error) {
        console.error('Failed to load guide:', error);
      } finally {
        setLoading(false);
      }
    }
    loadGuide();
  }, [guideId, masterProfile]);

  useEffect(() => {
    let cancelled = false;
    apiService
      .getDeviceDetail(guide?.device || targetDeviceId)
      .then((detail) => {
        if (!cancelled) setDeviceDetail(detail);
      })
      .catch(() => {
        if (!cancelled) setDeviceDetail(null);
      });
    return () => {
      cancelled = true;
    };
  }, [guide?.device, targetDeviceId]);

  useEffect(() => {
    if (guide && guide.steps && guide.steps[activeStepIndex] && onSyncStepWith3D) {
      onSyncStepWith3D(guide.steps[activeStepIndex]);
    }
  }, [guide, activeStepIndex, onSyncStepWith3D]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (activeToolTab !== 'steps' || !guide?.steps?.length) return;
      const tag = (ev.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (ev.key === 'ArrowRight') {
        setActiveStepIndex((prev) => Math.min(guide.steps.length - 1, prev + 1));
        setIsZoomed(false);
      } else if (ev.key === 'ArrowLeft') {
        setActiveStepIndex((prev) => Math.max(0, prev - 1));
        setIsZoomed(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeToolTab, guide]);

  const currentStep = guide?.steps[activeStepIndex];

  const masterGuide = React.useMemo(() => {
    const exactById = masterProfile.guides.find((candidate) => candidate.id === guideId);
    if (exactById) return exactById;
    if (!currentStep) return masterProfile.guides[0];
    const key = (currentStep.target_component_key || '').toLowerCase();
    const tokens = ['battery', 'display', 'screen', 'camera', 'usb', 'charging', 'port', 'speaker', 'fan', 'board', 'ssd', 'trackpad', 'thumbstick'];
    return (
      masterProfile.guides.find((candidate) => candidate.targetComponent.toLowerCase() === key) ||
      masterProfile.guides.find((candidate) => {
        const text = `${candidate.id} ${candidate.targetComponent}`.toLowerCase();
        return tokens.some((token) => key.includes(token) && text.includes(token));
      }) ||
      masterProfile.guides[0]
    );
  }, [masterProfile, currentStep, guideId]);

  const stepFasteners = React.useMemo(() => {
    if (!masterGuide || !currentStep) return [];
    const byStep = masterGuide.fasteners.filter((fastener) => fastener.stepNumber === currentStep.step_number);
    if (byStep.length > 0) return byStep;
    const title = currentStep.title.toLowerCase();
    if (/screw|fastener|midframe|bracket|cowling|standoff/.test(title)) {
      return masterGuide.fasteners.length > 0 ? masterGuide.fasteners : masterProfile.fasteners;
    }
    return [];
  }, [masterGuide, currentStep, masterProfile.fasteners]);

  const stepComponent: ComponentImageTarget = React.useMemo(() => ({
    component_key: currentStep?.target_component_key || 'device',
    name: masterGuide?.targetComponent || currentStep?.target_component_key?.replace(/-/g, ' ') || 'Device hardware',
    subsystem: masterGuide?.targetComponent || ''
  }), [currentStep, masterGuide]);

  const mediaComponent: ComponentImageTarget = React.useMemo(() => {
    const target = currentStep?.target_component_key || '';
    const match = deviceDetail?.components.find(
      (component) => component.component_key === target
    );
    if (match) {
      return { component_key: match.component_key, name: match.name, subsystem: match.subsystem };
    }
    return stepComponent;
  }, [deviceDetail, currentStep, stepComponent]);

  const photoGallery = React.useMemo(
    () => devicePhotoGallery(guide?.device || targetDeviceId, mediaComponent),
    [guide?.device, targetDeviceId, mediaComponent]
  );

  const stepVariant = React.useMemo(
    () => stepDiagramVariant(currentStep?.title || '', currentStep?.instructions || ''),
    [currentStep]
  );

  // Real component photography leads. The generated procedure schematic stays
  // available as the final tab for callout/fastener orientation.
  const mediaItems = React.useMemo(
    () => [
      ...(currentStep?.image_url
        ? [{
            kind: 'photo' as const,
            label: `Step ${activeStepIndex + 1} reference`,
            src: currentStep.image_url
          }]
        : []),
      ...photoGallery.map((photo) => ({ kind: 'photo' as const, label: photo.label, src: photo.src })),
      { kind: 'diagram' as const, label: `Step ${activeStepIndex + 1} diagram`, src: '' }
    ],
    [activeStepIndex, currentStep, photoGallery]
  );

  const activeMediaIndex = mediaItems.length > 0 ? Math.min(photoIndex, mediaItems.length - 1) : 0;
  const activeMedia = mediaItems[activeMediaIndex];
  const activePhoto = currentStep?.image_url
    ? { src: currentStep.image_url, label: `Step ${activeStepIndex + 1} reference` }
    : photoGallery[0];

  const componentForStep = React.useCallback((step: RepairStepData): ComponentImageTarget => {
    const match = deviceDetail?.components.find(
      (component) => component.component_key === step.target_component_key
    );
    const fallback: ComponentImageTarget = match
      ? { component_key: match.component_key, name: match.name, subsystem: match.subsystem }
      : {
          component_key: step.target_component_key || 'device',
          name: masterGuide?.targetComponent || step.title,
          subsystem: ''
        };
    return stepComponentTarget(targetDeviceId, step.title, step.instructions, fallback);
  }, [deviceDetail, masterGuide, targetDeviceId]);

  const instructionParts = React.useMemo(
    () => (currentStep ? splitInstructions(currentStep.instructions) : []),
    [currentStep]
  );

  const proTip = currentStep?.warning_text ||
    masterGuide?.thermalProfile.warningNotice ||
    guide?.safety_instructions?.[0]?.content ||
    'Keep the device powered down and the battery disconnected while working.';

  const safetyText = guide?.safety_instructions?.[0]?.content ||
    currentStep?.warning_text ||
    masterGuide?.thermalProfile.warningNotice ||
    'Never touch the lithium-ion battery pouch with metal tools.';

  const stepTools = React.useMemo(
    () =>
      uniqueStrings([
        currentStep?.tool_hint,
        ...(guide?.tools_required || []).map((tool) => tool.name),
        ...(masterGuide?.toolsRequired || [])
      ]).slice(0, 6),
    [currentStep, guide, masterGuide]
  );

  const allTools = React.useMemo(
    () =>
      uniqueStrings([
        ...(guide?.tools_required || []).map((tool) => tool.name),
        ...(masterGuide?.toolsRequired || [])
      ]),
    [guide, masterGuide]
  );

  const overviewTools = React.useMemo(() => {
    const seen = new Set<string>();
    return allTools.filter((tool) => {
      // "Torx T6 driver" and "T6 Torx Driver" are the same tool: compare word sets.
      const key = (tool.toLowerCase().match(/[a-z0-9]+/g) || []).sort().join('');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [allTools]);

  const involvedComponents = React.useMemo(() => {
    const list: ComponentImageTarget[] = [];
    const push = (component: ComponentImageTarget) => {
      if (!component.name) return;
      if (list.some((entry) => entry.component_key === component.component_key || entry.name === component.name)) return;
      list.push(component);
    };

    const target = currentStep?.target_component_key || '';
    const targetMatch = deviceDetail?.components.find(
      (component) =>
        component.component_key === target ||
        componentTextMatches(`${component.name} ${component.subsystem}`, target)
    );
    if (targetMatch) {
      push({ component_key: targetMatch.component_key, name: targetMatch.name, subsystem: targetMatch.subsystem });
    } else if (target) {
      push(stepComponent);
    }

    (deviceDetail?.components || [])
      .filter((component) =>
        componentTextMatches(
          `${component.name} ${component.subsystem} ${component.component_key}`,
          `${guide?.title || ''} ${guide?.target_component_key || ''}`
        )
      )
      .slice(0, 2)
      .forEach((component) =>
        push({ component_key: component.component_key, name: component.name, subsystem: component.subsystem })
      );

    if (list.length === 0 && masterGuide) {
      push({ component_key: masterGuide.targetComponent, name: masterGuide.targetComponent, subsystem: '' });
    }

    return list.slice(0, 4);
  }, [currentStep, deviceDetail, guide, masterGuide, stepComponent]);

  const replacementParts = React.useMemo<ReplacementPartCard[]>(() => {
    const fromDevice = (deviceDetail?.components || [])
      .filter((component) => component.is_serviceable)
      .map((component) => ({
        id: component.component_key,
        name: component.name,
        cost: component.estimated_cost_usd,
        partNumber: component.oem_part_number || undefined,
        subsystem: component.subsystem,
        image: { component_key: component.component_key, name: component.name, subsystem: component.subsystem }
      }));
    if (fromDevice.length > 0) return fromDevice.slice(0, 3);

    const fromGuide = (guide?.parts_required || []).map((part) => ({
      id: part.id,
      name: part.name,
      cost: typeof part.estimated_cost_usd === 'number' ? part.estimated_cost_usd : null,
      partNumber: undefined,
      subsystem: '',
      image: { component_key: part.id, name: part.name, subsystem: '' }
    }));
    if (fromGuide.length > 0) return fromGuide.slice(0, 3);

    const seen = new Set<string>();
    const fromMaster: ReplacementPartCard[] = [];
    for (const entry of masterProfile.guides) {
      const key = entry.targetComponent.toLowerCase().replace(/\s+/g, '-');
      if (seen.has(key)) continue;
      seen.add(key);
      fromMaster.push({
        id: key,
        name: entry.targetComponent,
        cost: null,
        subsystem: '',
        image: { component_key: key, name: entry.targetComponent, subsystem: '' }
      });
      if (fromMaster.length === 3) break;
    }
    return fromMaster;
  }, [deviceDetail, guide, masterProfile]);

  const allComponentGuides = React.useMemo(() => {
    const compNameByKey = new Map(
      (deviceDetail?.components || []).map((c) => [c.component_key.toLowerCase(), c.name])
    );
    const map = new Map<string, { id: string; title: string; target: string; minutes: number; difficulty: string; stepsCount: number }>();
    (deviceDetail?.repair_guides || []).forEach((entry) => {
      const rawKey = (entry.target_component_key || '').toLowerCase();
      const friendlyTarget = compNameByKey.get(rawKey) || entry.title;
      map.set(entry.id, {
        id: entry.id,
        title: entry.title,
        target: friendlyTarget,
        minutes: entry.estimated_time_minutes,
        difficulty: entry.difficulty,
        stepsCount: entry.step_count || 5
      });
    });
    masterProfile.guides.forEach((entry) => {
      if (!map.has(entry.id)) {
        map.set(entry.id, {
          id: entry.id,
          title: entry.title,
          target: entry.targetComponent,
          minutes: entry.estimatedMinutes,
          difficulty: entry.difficulty,
          stepsCount: entry.steps.length
        });
      }
    });
    return Array.from(map.values());
  }, [deviceDetail, masterProfile]);

  const relatedGuides = React.useMemo(() => {
    const q = componentQuery.trim().toLowerCase();
    return allComponentGuides.filter(
      (entry) => !q || entry.title.toLowerCase().includes(q) || entry.target.toLowerCase().includes(q)
    );
  }, [allComponentGuides, componentQuery]);

  const relatedGuideImage = React.useCallback((title: string): ComponentImageTarget => {
    const match = deviceDetail?.components.find((component) =>
      componentTextMatches(`${component.name} ${component.subsystem} ${component.component_key}`, title)
    );
    if (match) {
      return { component_key: match.component_key, name: match.name, subsystem: match.subsystem };
    }
    return { component_key: 'guide', name: title, subsystem: '' };
  }, [deviceDetail]);

  const progressPercent = guide && guide.steps.length > 0
    ? Math.round((completedSteps.size / guide.steps.length) * 100)
    : 0;

  const toggleStepCompleted = (stepNum: number) => {
    audioEngine.playPrecisionClick();
    setCompletedSteps((previous) => {
      const next = new Set(previous);
      if (next.has(stepNum)) {
        next.delete(stepNum);
      } else {
        next.add(stepNum);
      }
      return next;
    });
  };

  const completeGuide = () => {
    if (!guide) return;
    setCompletedSteps(new Set(guide.steps.map((step) => step.step_number)));
  };

  const speakStep = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const voiceCmd = useVoiceRepairControl((spoken) => {
    const cmd = spoken.toLowerCase();
    if (!guide) return;
    if (cmd.includes('next')) {
      setActiveStepIndex((idx) => Math.min(guide.steps.length - 1, idx + 1));
    } else if (cmd.includes('back') || cmd.includes('prev')) {
      setActiveStepIndex((idx) => Math.max(0, idx - 1));
    } else if (cmd.includes('done') || cmd.includes('complete')) {
      const s = guide.steps[activeStepIndex];
      if (s) toggleStepCompleted(s.step_number);
    } else if (cmd.includes('read') || cmd.includes('repeat')) {
      const s = guide.steps[activeStepIndex];
      if (s) speakStep(`${s.title}. ${s.instructions}`);
    } else if (cmd.includes('screw') || cmd.includes('mat')) {
      setActiveToolTab('screws');
    } else if (cmd.includes('heat') || cmd.includes('thermal')) {
      setActiveToolTab('thermal');
    } else if (cmd.includes('part') || cmd.includes('tool')) {
      setActiveToolTab('sourcing');
    }
  });

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-studio-bg text-studio-muted">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-studio-accent border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-mono">Loading synchronized repair guide & OEM toolkit...</span>
        </div>
      </div>
    );
  }

  if (!guide) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-studio-bg text-studio-muted p-6">
        <AlertTriangle className="w-12 h-12 text-studio-warning mb-3" />
        <h3 className="text-lg font-bold text-studio-text">Repair Guide Not Available</h3>
        <p className="text-sm mt-1">This guide is pending technical verification by FixMate Engineering.</p>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-studio-surface border border-studio-border text-studio-text text-xs font-semibold rounded-lg hover:bg-studio-surfaceSecondary shadow-xs"
        >
          Return to Device Hub
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-studio-bg font-ui text-studio-text overflow-hidden">
      {/* Top Guide Navigation Bar */}
      <header className="h-16 bg-studio-panel border-b border-studio-border px-4 sm:px-6 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
              }
              onClose();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-studio-surface border border-studio-border hover:bg-studio-surfaceSecondary text-xs font-medium text-studio-text transition-colors shadow-xs shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Device Hub</span>
          </button>

          <div className="h-6 w-px bg-studio-border hidden sm:block" />

          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-studio-text tracking-tight truncate">{guide.title}</h2>
              <span className="hidden sm:inline text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-medium shrink-0">
                {/documentation unavailable/i.test(guide.title) ? 'NOT DOCUMENTED' : guide.difficulty}
              </span>
            </div>
            <span className="text-[11px] text-studio-muted block truncate">
              {guide.manufacturer_name} {guide.device_name} • Step {activeStepIndex + 1} of {guide.steps.length}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsComponentSearchOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-studio-border bg-studio-surface text-xs font-semibold text-studio-text hover:bg-studio-surfaceSecondary transition-colors shadow-xs"
            title="Search every component on this device"
            aria-label="Search all device components"
          >
            <Search className="w-3.5 h-3.5 text-studio-accent" />
            <span className="hidden lg:inline">Find component</span>
          </button>

          <button
            onClick={() => setIsAIOpen(true)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-studio-accent/40 bg-studio-accent/10 text-xs font-semibold text-studio-accent hover:bg-studio-accent/15 transition-colors shadow-xs fm-variant-outline"
            title="Ask FixMate AI about the current step"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ask AI</span>
          </button>

          {currentStep && (
            <button
              onClick={() => speakStep(`${currentStep.title}. ${currentStep.instructions}`)}
              className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all shadow-xs ${
                isSpeaking
                  ? 'bg-studio-warning text-studio-text border-studio-warning/50 shadow-md animate-pulse'
                  : 'bg-studio-surface border-studio-border text-studio-text hover:bg-studio-surfaceSecondary'
              }`}
              title="Hands-free voice assistant reads repair instructions"
            >
              {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-studio-accent" />}
              <span>{isSpeaking ? 'Stop' : 'Voice'}</span>
            </button>
          )}

          {voiceCmd.isSupported && (
            <button
              type="button"
              onClick={voiceCmd.toggle}
              className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all shadow-xs ${
                voiceCmd.listening
                  ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                  : 'bg-studio-surface border-studio-border text-studio-text hover:bg-studio-surfaceSecondary'
              }`}
              title='Say "Next step", "Previous step", "Mark done", or "Repeat"'
            >
              {voiceCmd.listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-studio-accent" />}
              <span>{voiceCmd.listening ? 'Listening' : 'Voice Cmd'}</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-studio-muted font-mono bg-studio-surface px-3 py-1.5 rounded-lg border border-studio-border shadow-xs">
            <Clock className="w-3.5 h-3.5 text-studio-accent" />
            <span>{guide.estimated_time_minutes > 0 ? `${guide.estimated_time_minutes} min` : 'Duration not documented'}</span>
          </div>

          {currentStep && onOpenIn3DLab && (
            <button
              onClick={() => onOpenIn3DLab(guide.device, currentStep.teardown_progress_sync, currentStep.target_component_key)}
              data-fm-magnetic="true"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-studio-accent hover:opacity-90 text-xs font-semibold text-white transition-all shadow-xs fm-variant-primary"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Inspect in 3D</span>
            </button>
          )}
        </div>
      </header>

      {/* Progress strip */}
      <div className="w-full h-1 bg-studio-border shrink-0">
        <div className="h-full bg-studio-accent transition-all duration-300" style={{ width: `${progressPercent}%` }} />
      </div>

      {/* Tool mode switcher */}
      <div className="bg-studio-surface border-b border-studio-border px-3 sm:px-6 py-2 flex items-center justify-between gap-3 select-none shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[
            { id: 'steps', label: 'Repair Steps', icon: FileText },
            { id: 'components', label: 'Components & Guides', icon: Box, count: allComponentGuides.length },
            { id: 'screws', label: 'Fastener Mat', icon: Disc, count: masterProfile.fasteners.length },
            { id: 'thermal', label: 'Thermal Soak', icon: Flame, badge: `${masterProfile.thermalProfile.targetTempC}°C` },
            { id: 'calibration', label: 'OEM Calibration', icon: Cpu, badge: 'Pairing' },
            { id: 'qa', label: 'Pre-Seal QA', icon: ShieldCheck, badge: 'Certify' },
            { id: 'sourcing', label: 'Parts & Tools', icon: ShoppingCart }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeToolTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  audioEngine.playPrecisionClick();
                  setActiveToolTab(tab.id as typeof activeToolTab);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-studio-accent text-white shadow-xs'
                    : 'text-studio-muted hover:text-studio-text hover:bg-studio-surfaceSecondary'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded ${isActive ? 'bg-white/20 text-white' : 'bg-studio-card text-studio-muted border border-studio-border'}`}>
                    {tab.count}
                  </span>
                )}
                {tab.badge && (
                  <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded ${isActive ? 'bg-white/20 text-white' : 'bg-studio-card text-studio-muted border border-studio-border'}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeToolTab === 'steps' ? (
          <div className="flex items-center gap-1 bg-white border border-studio-border rounded-lg p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                audioEngine.playPrecisionClick();
                setGuideLayout('manual');
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                guideLayout === 'manual'
                  ? 'bg-studio-accent text-white shadow-xs'
                  : 'text-studio-muted hover:text-studio-text'
              }`}
            >
              Full Manual
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playPrecisionClick();
                setGuideLayout('bench');
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                guideLayout === 'bench'
                  ? 'bg-studio-accent text-white shadow-xs'
                  : 'text-studio-muted hover:text-studio-text'
              }`}
            >
              Step-by-Step
            </button>
          </div>
        ) : (
          <span className="text-[10px] font-mono text-studio-success hidden 2xl:inline font-medium shrink-0">
            ✓ Verified OEM Disassembly Standards
          </span>
        )}
      </div>

      {/* Specialized tools */}
      {activeToolTab === 'components' && (
        <div className="flex-1 overflow-y-auto p-6 bg-studio-bg">
          <div className="max-w-6xl mx-auto space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-studio-border rounded-2xl p-4 shadow-xs">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-studio-accent">
                  Complete Component &amp; Guide Index
                </span>
                <h3 className="text-sm font-bold text-studio-text">
                  {guide.device_name} — All {allComponentGuides.length} Components &amp; Dedicated Repair Guides
                </h3>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-studio-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={componentQuery}
                  onChange={(e) => setComponentQuery(e.target.value)}
                  placeholder="Filter components (battery, TrueDepth, USB-C)..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-studio-border bg-studio-surface text-xs text-studio-text focus:outline-none focus:border-studio-accent"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedGuides.map((entry) => {
                const isCurrent = entry.id === guideId;
                return (
                  <div
                    key={entry.id}
                    className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all shadow-xs ${
                      isCurrent
                        ? 'bg-studio-accent/10 border-studio-accent'
                        : 'bg-white border-studio-border hover:border-studio-accent/45'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-12 h-12 rounded-xl overflow-hidden border border-studio-border bg-studio-bg shrink-0">
                        <ComponentReferenceImage
                          deviceId={targetDeviceId}
                          component={relatedGuideImage(`${entry.target} ${entry.title}`)}
                          className="w-full h-full"
                          imageClassName="w-full h-full object-cover"
                          compact
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-studio-surface border border-studio-border text-studio-muted font-semibold">
                            {entry.difficulty}
                          </span>
                          <span className="text-[9px] font-mono text-studio-muted">
                            {entry.minutes} min · {entry.stepsCount} steps
                          </span>
                          {isCurrent && (
                            <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-studio-accent text-white font-bold">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <h4 className="text-xs font-bold text-studio-text leading-snug">{entry.target}</h4>
                        <p className="text-[11px] text-studio-muted mt-0.5 line-clamp-2">{entry.title}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenGuide?.(entry.id);
                          setActiveToolTab('steps');
                        }}
                        className="flex-1 py-2 px-3 rounded-lg bg-studio-accent hover:opacity-90 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>{isCurrent ? 'View Steps' : 'Open Repair Guide'}</span>
                      </button>
                      {onOpenIn3DLab && (
                        <button
                          type="button"
                          onClick={() => onOpenIn3DLab(guide.device, 0.75, entry.target)}
                          className="p-2 rounded-lg border border-studio-border bg-studio-surface hover:border-studio-accent text-studio-accent cursor-pointer"
                          title="Inspect component in 3D"
                        >
                          <Layers className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeToolTab === 'screws' && (
        <div className="flex-1 overflow-y-auto p-6 bg-studio-bg">
          <div className="max-w-5xl mx-auto">
            <MagneticScrewMat fasteners={masterProfile.fasteners} activeStep={activeStepIndex + 1} />
          </div>
        </div>
      )}

      {activeToolTab === 'thermal' && (
        <div className="flex-1 overflow-y-auto p-6 bg-studio-bg">
          <div className="max-w-5xl mx-auto">
            <ThermalSeparationAssistant profile={masterProfile.thermalProfile} />
          </div>
        </div>
      )}

      {activeToolTab === 'calibration' && (
        <div className="flex-1 overflow-y-auto p-6 bg-studio-bg">
          <div className="max-w-5xl mx-auto">
            <OEMCalibrationGuide traps={masterProfile.calibrationTraps} />
          </div>
        </div>
      )}

      {activeToolTab === 'qa' && (
        <div className="flex-1 overflow-y-auto p-6 bg-studio-bg">
          <div className="max-w-5xl mx-auto">
            <PreSealQualitySuite
              deviceId={masterProfile.deviceId}
              deviceName={masterProfile.deviceName}
              modelCode={masterProfile.modelCode}
            />
          </div>
        </div>
      )}

      {activeToolTab === 'sourcing' && (
        <div className="flex-1 overflow-y-auto p-6 bg-studio-bg">
          <div className="max-w-5xl mx-auto">
            <PartSourcingPanel
              deviceName={guide.device_name}
              brand={guide.manufacturer_name}
              modelCode={masterProfile.modelCode}
              componentName={masterGuide?.targetComponent || currentStep?.target_component_key}
              tools={allTools}
              fastenerBits={(masterGuide?.fasteners || []).map((fastener) => fastener.bitSize)}
            />
          </div>
        </div>
      )}

      {/* Main repair workspace */}
      {activeToolTab === 'steps' && guideLayout === 'manual' && (
        <ArticleManualView
          guide={guide}
          targetDeviceId={targetDeviceId}
          deviceDetail={deviceDetail}
          masterProfile={masterProfile}
          masterGuide={masterGuide}
          documentationGuide={documentationGuide}
          overviewTools={overviewTools}
          replacementParts={replacementParts}
          allComponentGuides={allComponentGuides}
          completedSteps={completedSteps}
          onToggleStepCompleted={toggleStepCompleted}
          onCompleteGuide={completeGuide}
          onSelectStepForBench={(stepIndex) => {
            setActiveStepIndex(stepIndex);
            setGuideLayout('bench');
          }}
          onOpenGuide={onOpenGuide}
          onBackToHub={onClose}
          onOpenSourcing={() => setActiveToolTab('sourcing')}
          onOpenComponentsGrid={() => setActiveToolTab('components')}
          onOpenIn3DLab={onOpenIn3DLab}
          onOpenAIForStep={(step) => {
            const idx = guide.steps.findIndex((s) => s.step_number === step.step_number);
            if (idx >= 0) setActiveStepIndex(idx);
            setIsAIOpen(true);
          }}
          componentForStep={componentForStep}
          relatedGuideImage={relatedGuideImage}
        />
      )}

      {activeToolTab === 'steps' && guideLayout === 'bench' && currentStep && (
        <div className="flex-1 flex overflow-hidden">
          {/* LEFT: ordered steps rail */}
          <aside className="hidden md:flex w-72 lg:w-80 shrink-0 flex-col border-r border-studio-border bg-studio-panel">
            <div className="px-4 pt-4 pb-3 border-b border-studio-border">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-studio-text">Repair Steps</span>
                <span className="text-xs font-mono font-bold text-studio-accent">
                  {completedSteps.size} / {guide.steps.length}
                </span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-studio-surface border border-studio-border overflow-hidden">
                <div className="h-full rounded-full bg-studio-success transition-all duration-300" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
              {guide.steps.map((step, index) => {
                const isCurrent = index === activeStepIndex;
                const isDone = completedSteps.has(step.step_number);
                return (
                  <div
                    key={step.id || step.step_number}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      audioEngine.playPrecisionClick();
                      setActiveStepIndex(index);
                      setIsZoomed(false);
                      if (isSpeaking) speakStep(`${step.title}. ${step.instructions}`);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setActiveStepIndex(index);
                        setIsZoomed(false);
                      }
                    }}
                    className={`w-full text-left rounded-xl border p-2.5 flex items-center gap-2.5 transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-studio-accent/10 border-studio-accent/50 shadow-xs'
                        : 'bg-transparent border-transparent hover:bg-studio-surface'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 border ${
                        isDone
                          ? 'bg-studio-success text-white border-studio-success'
                          : isCurrent
                            ? 'bg-studio-accent text-white border-studio-accent'
                            : 'bg-studio-surface text-studio-muted border-studio-border'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : index + 1}
                    </span>

                    {isCurrent && (
                      <span className="w-10 h-10 rounded-lg overflow-hidden border border-studio-border bg-studio-bg shrink-0">
                        <ComponentReferenceImage
                          deviceId={targetDeviceId}
                          component={componentForStep(step)}
                          className="w-full h-full"
                          imageClassName="w-full h-full object-cover"
                          compact
                        />
                      </span>
                    )}

                    <span className="flex-1 min-w-0">
                      <span className={`block text-[11px] font-semibold leading-snug line-clamp-2 ${isCurrent ? 'text-studio-text' : 'text-studio-muted'}`}>
                        {step.title}
                      </span>
                      {isCurrent && (
                        <span className="block text-[9px] font-mono text-studio-muted mt-0.5 truncate">
                          {step.tool_hint || `${(step.teardown_progress_sync * 100).toFixed(0)}% disassembly`}
                        </span>
                      )}
                    </span>

                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleStepCompleted(step.step_number);
                      }}
                      aria-label={`Toggle step ${step.step_number} complete`}
                      className={`p-1 rounded shrink-0 transition-colors ${
                        isDone ? 'text-studio-success' : 'text-studio-muted hover:text-studio-text'
                      }`}
                    >
                      <span className={`block w-4 h-4 rounded-full border ${isDone ? 'bg-studio-success border-studio-success' : 'border-studio-border'}`} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="p-3 border-t border-studio-border shrink-0">
              <div className="rounded-xl bg-studio-warning/10 border border-studio-warning/30 p-3">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-studio-warning shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[10px] font-mono uppercase tracking-wide text-studio-warning font-bold">
                      Safety first
                    </h4>
                    <p className="text-[10px] text-studio-warning leading-snug mt-1 line-clamp-3">{safetyText}</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsAIOpen(true)}
                  className="mt-2 text-[10px] font-semibold text-studio-accent hover:underline"
                >
                  Ask AI about safety →
                </button>
              </div>
            </div>
          </aside>

          {/* CENTER: step detail */}
          <div className="flex-1 flex flex-col overflow-hidden min-w-0">
            <div className="flex-1 overflow-y-auto">
              <div className="p-4 sm:p-5 space-y-4">
                {/* Mobile step selector */}
                <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {guide.steps.map((step, index) => {
                    const isCurrent = index === activeStepIndex;
                    const isDone = completedSteps.has(step.step_number);
                    return (
                      <button
                        key={step.id || step.step_number}
                        onClick={() => {
                          setActiveStepIndex(index);
                          setIsZoomed(false);
                        }}
                        className={`h-8 min-w-8 px-2 rounded-lg border text-[11px] font-bold shrink-0 ${
                          isCurrent
                            ? 'bg-studio-accent text-white border-studio-accent'
                            : isDone
                              ? 'bg-studio-success/10 text-studio-success border-studio-success/40'
                              : 'bg-studio-card text-studio-muted border-studio-border'
                        }`}
                      >
                        {isDone ? '✓' : index + 1}
                      </button>
                    );
                  })}
                </div>

                {/* Step title + navigation */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-1 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-semibold">
                      Step {activeStepIndex + 1} of {guide.steps.length}
                    </span>
                    <h1 className="text-xl sm:text-2xl font-bold text-studio-text tracking-tight mt-1.5 leading-snug">
                      {currentStep.title}
                    </h1>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      disabled={activeStepIndex === 0}
                      onClick={() => {
                        audioEngine.playPrecisionClick();
                        setActiveStepIndex((previous) => Math.max(0, previous - 1));
                        setIsZoomed(false);
                      }}
                      className="h-9 px-3 rounded-lg bg-studio-surface border border-studio-border hover:bg-studio-surfaceSecondary disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold text-studio-text transition-colors flex items-center gap-1.5 shadow-xs fm-variant-secondary"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span className="hidden sm:inline">Previous</span>
                    </button>
                    <button
                      disabled={activeStepIndex === guide.steps.length - 1}
                      onClick={() => {
                        audioEngine.playPrecisionClick();
                        setActiveStepIndex((previous) => Math.min(guide.steps.length - 1, previous + 1));
                        setIsZoomed(false);
                      }}
                      className="h-9 px-4 rounded-lg bg-studio-success hover:opacity-90 disabled:opacity-40 disabled:pointer-events-none text-xs font-bold text-white transition-opacity flex items-center gap-1.5 shadow-xs fm-variant-primary"
                    >
                      <span>Next Step</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Guide overview · device photo, specs, tooling and safety before step 1 */}
                {activeStepIndex === 0 && (
                  <div className="overflow-hidden rounded-2xl border border-studio-border bg-studio-card">
                    <div className="flex flex-col sm:flex-row">
                      <div className="relative h-40 shrink-0 bg-studio-surface sm:h-auto sm:w-56">
                        <ComponentReferenceImage
                          deviceId={targetDeviceId}
                          component={mediaComponent}
                          srcOverride={activePhoto?.src}
                          alt={`${guide.device_name} reference photo`}
                          className="absolute inset-0 h-full w-full"
                          imageClassName="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 p-4">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-studio-accent">
                          Before you begin
                        </span>
                        <h2 className="mt-0.5 text-sm font-bold text-studio-text">{guide.title}</h2>
                        <p className="mt-1 text-[11px] leading-relaxed text-studio-muted">{guide.summary}</p>

                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {[
                            { label: 'Difficulty', value: guide.difficulty },
                            { label: 'Time', value: guide.estimated_time_minutes > 0 ? `${guide.estimated_time_minutes} min` : 'Not documented' },
                            { label: 'Steps', value: String(guide.steps.length) },
                            { label: 'Tools', value: String(overviewTools.length) }
                          ].map((stat) => (
                            <div key={stat.label} className="rounded-xl border border-studio-border bg-studio-surface px-2.5 py-2">
                              <span className="block font-mono text-[9px] uppercase tracking-wide text-studio-muted">{stat.label}</span>
                              <span className="block truncate text-[11px] font-bold text-studio-text">{stat.value}</span>
                            </div>
                          ))}
                        </div>

                        {overviewTools.length > 0 && (
                          <div className="mt-3">
                            <h3 className="font-mono text-[9px] uppercase tracking-wide text-studio-muted">You will need</h3>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {overviewTools.slice(0, 8).map((tool) => (
                                <span key={tool} className="rounded border border-studio-border bg-studio-surface px-2 py-0.5 text-[10px] font-medium text-studio-text">
                                  {tool}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {guide.safety_instructions.length > 0 && (
                          <div className="mt-3 space-y-1.5">
                            {guide.safety_instructions.slice(0, 2).map((safety) => (
                              <div key={safety.id} className="flex items-start gap-2 rounded-lg border border-studio-warning/30 bg-studio-warning/10 p-2">
                                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-studio-warning" />
                                <p className="text-[10px] leading-snug text-studio-text">
                                  <span className="font-bold">{safety.title}:</span> {safety.content}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {documentationGuide && (
                          <div className="mt-3 space-y-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className={`rounded-md border px-2 py-0.5 text-[9px] font-mono font-bold ${documentationStatusClass(documentationGuide.status)}`}>
                                {DOCUMENTATION_STATUS_LABELS[documentationGuide.status].toUpperCase()}
                              </span>
                              <span className="text-[9px] font-mono text-studio-muted">
                                {documentationGuide.photos.length} catalogue reference photos
                              </span>
                            </div>

                            <details className="rounded-lg border border-studio-border bg-white p-2" open={activeStepIndex === 0}>
                              <summary className="cursor-pointer text-[10px] font-bold text-studio-text">Reassembly</summary>
                              <p className="mt-1 text-[10px] leading-snug text-studio-muted">{documentationGuide.reassembly.summary}</p>
                              {documentationGuide.reassembly.notes.length > 0 && (
                                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10px] leading-snug text-studio-muted">
                                  {documentationGuide.reassembly.notes.map((note) => (
                                    <li key={note}>{note}</li>
                                  ))}
                                </ul>
                              )}
                            </details>

                            <details className="rounded-lg border border-studio-border bg-white p-2">
                              <summary className="cursor-pointer text-[10px] font-bold text-studio-text">Testing and verification</summary>
                              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10px] leading-snug text-studio-muted">
                                {documentationGuide.testing.map((check) => (
                                  <li key={check}>{check}</li>
                                ))}
                              </ul>
                            </details>

                            <p className="text-[9px] leading-snug text-studio-muted" title="Licence metadata is not stored in the frontend media manifest.">
                              Reference imagery: FixMate catalogue media library. Licence and attribution are recorded with the device image record, not in this manifest.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Media + instructions */}
                <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_1fr] gap-4">
                  <div className="flex flex-col rounded-2xl overflow-hidden border border-studio-border bg-studio-dark">
                    <div className="relative flex-1 min-h-[240px] sm:min-h-[320px]">
                      {activeMedia?.kind === 'diagram' ? (
                        <div className={`absolute inset-0 transition-transform duration-300 ${isZoomed ? 'scale-125' : 'scale-100'}`}>
                          <StepProcedureDiagram
                            stepNumber={activeStepIndex + 1}
                            totalSteps={guide.steps.length}
                            title={currentStep.title}
                            deviceName={`${guide.manufacturer_name} ${guide.device_name}`}
                            componentName={mediaComponent.name}
                            variant={stepVariant}
                            fastenerCount={stepFasteners.length || masterProfile.fasteners.length}
                            fastenerBit={stepFasteners[0]?.bitSize}
                            thermalTempC={masterGuide?.thermalProfile.targetTempC}
                            toolHint={currentStep.tool_hint}
                          />
                        </div>
                      ) : (
                        <ComponentReferenceImage
                          deviceId={targetDeviceId}
                          component={mediaComponent}
                          srcOverride={activeMedia?.src}
                          alt={activeMedia ? `${activeMedia.label} — ${guide.device_name}` : undefined}
                          className={`absolute inset-0 w-full h-full transition-transform duration-300 ${isZoomed ? 'scale-125' : 'scale-100'}`}
                          imageClassName="w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-studio-dark/80 via-studio-dark/5 to-studio-dark/25 pointer-events-none" />

                      <div className="absolute top-2 left-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[9px] font-mono uppercase tracking-wider px-2 py-1 rounded bg-studio-dark/70 backdrop-blur text-white/85 border border-white/15">
                          Step {activeStepIndex + 1} of {guide.steps.length}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider px-2 py-1 rounded bg-studio-dark/70 backdrop-blur text-white/70 border border-white/15">
                          {activeMedia?.kind === 'diagram' ? <Wrench className="w-3 h-3" /> : <Camera className="w-3 h-3" />}
                          {activeMedia?.kind === 'diagram' ? 'Procedure diagram' : 'Reference photo'}
                        </span>
                      </div>

                      <div className="absolute top-2 right-2 flex items-center gap-1.5">
                        {currentStep.target_component_key && onOpenIn3DLab && (
                          <button
                            onClick={() => onOpenIn3DLab(guide.device, currentStep.teardown_progress_sync, currentStep.target_component_key)}
                            className="h-8 px-2.5 rounded-lg bg-studio-accent text-white text-[10px] font-bold flex items-center gap-1 shadow-md fm-variant-primary"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            View in 3D
                          </button>
                        )}
                        <button
                          onClick={() => setIsZoomed((value) => !value)}
                          aria-label={isZoomed ? 'Reset zoom' : 'Zoom photo'}
                          title={isZoomed ? 'Reset zoom' : 'Zoom photo'}
                          className="h-8 w-8 rounded-lg bg-studio-dark/70 backdrop-blur border border-white/15 text-white flex items-center justify-center shadow-md"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="absolute bottom-0 inset-x-0 px-3 py-2.5 flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <span className="flex items-center gap-1.5 text-[11px] font-bold text-white">
                            {activeMedia?.kind === 'diagram' ? (
                              <Wrench className="w-3.5 h-3.5 shrink-0 text-white/70" />
                            ) : (
                              <Camera className="w-3.5 h-3.5 shrink-0 text-white/70" />
                            )}
                            <span className="truncate">{activeMedia?.label || mediaComponent.name}</span>
                          </span>
                          <span className="block truncate text-[9px] font-mono text-white/60">
                            {mediaComponent.name} · {guide.device_name}
                          </span>
                        </div>
                        <span className="shrink-0 text-[10px] font-mono px-2 py-1 rounded bg-studio-dark/70 backdrop-blur text-white/85 border border-white/15">
                          {activeMediaIndex + 1} / {Math.max(1, mediaItems.length)}
                        </span>
                      </div>
                    </div>

                    {mediaItems.length > 1 && (
                      <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 bg-studio-dark p-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0">
                        {mediaItems.map((item, index) => (
                          <button
                            key={`${item.kind}-${index}`}
                            onClick={() => {
                              setPhotoIndex(index);
                              setIsZoomed(false);
                            }}
                            title={`Show ${item.label}`}
                            aria-label={`Show ${item.label}`}
                            className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition-all ${
                              index === activeMediaIndex
                                ? 'border-studio-accent ring-1 ring-studio-accent/50'
                                : 'border-white/15 opacity-70 hover:opacity-100'
                            }`}
                          >
                            {item.kind === 'diagram' ? (
                              <span className="flex h-full w-full flex-col items-center justify-center gap-0.5 bg-[#1a2029] pb-3 text-white/70">
                                <Wrench className="h-4 w-4" />
                                <span className="text-[8px] font-mono uppercase tracking-wide">Diagram</span>
                              </span>
                            ) : (
                              <img
                                src={item.src}
                                alt={`${item.label} — ${guide.device_name}`}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            )}
                            <span className="absolute inset-x-0 bottom-0 truncate bg-studio-dark/80 px-1 py-0.5 text-[8px] font-mono uppercase tracking-wide text-white/85">
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3.5">
                    {currentStep.warning_text && (
                      <div className="rounded-xl border-l-4 border-l-rose-600 border border-rose-200 bg-rose-50/90 p-3.5 shadow-xs">
                        <div className="flex items-start gap-2.5">
                          <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                          <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-rose-800 block">
                              Critical Step Caution
                            </span>
                            <p className="text-xs text-rose-950 leading-relaxed mt-0.5 font-medium">
                              {currentStep.warning_text}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="rounded-2xl bg-white border border-studio-border p-5 shadow-xs space-y-4">
                      <div className="flex flex-col gap-1.5 pb-3 border-b border-studio-border/80">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-studio-text">
                            Step Instructions
                          </h3>
                          <span className="text-[10px] font-mono text-studio-muted">
                            ← / → keys
                          </span>
                        </div>
                        {currentStep.tool_hint && (
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-studio-accent font-semibold">
                            <Wrench className="w-3.5 h-3.5 shrink-0" />
                            <span>Tool: {currentStep.tool_hint}</span>
                          </div>
                        )}
                      </div>

                      <ol className="space-y-3">
                        {instructionParts.map((instruction, index) => (
                          <li key={index} className="flex items-start gap-3">
                            <span className="w-6 h-6 rounded-full bg-studio-accent/10 border border-studio-accent/35 text-studio-accent text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {index + 1}
                            </span>
                            <span className="text-[13.5px] sm:text-sm text-studio-text leading-relaxed">
                              {instruction}
                            </span>
                          </li>
                        ))}
                      </ol>

                      <div className="pt-3 border-t border-studio-border/70 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleStepCompleted(currentStep.step_number)}
                          className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent ${
                            completedSteps.has(currentStep.step_number)
                              ? 'bg-studio-success/10 border-studio-success/40 text-studio-success'
                              : 'bg-studio-surface border-studio-border text-studio-text hover:border-studio-accent'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{completedSteps.has(currentStep.step_number) ? 'Completed' : 'Mark Done'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.playPrecisionClick();
                            setCompletedSteps((prev) => new Set(prev).add(currentStep.step_number));
                            if (activeStepIndex < guide.steps.length - 1) {
                              setActiveStepIndex((prev) => prev + 1);
                              setIsZoomed(false);
                            }
                          }}
                          className="px-4 py-2 rounded-xl bg-studio-success hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent"
                        >
                          <span>{activeStepIndex < guide.steps.length - 1 ? 'Complete & Next Step' : 'Finish Final Step'}</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl bg-studio-accent/5 border border-studio-accent/25 p-3.5">
                      <div className="flex items-center gap-1.5 text-studio-accent">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-mono uppercase tracking-wide font-bold">Bench Tip &amp; Thermal Boundary</span>
                      </div>
                      <p className="text-xs text-studio-text leading-relaxed mt-1">{proTip}</p>
                      <button
                        onClick={() => setIsAIOpen(true)}
                        className="mt-1.5 text-[10px] font-semibold text-studio-accent hover:underline"
                      >
                        Ask AI for a detailed walkthrough →
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tools + components */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-studio-card border border-studio-border p-4">
                    <div className="flex items-center gap-1.5">
                      <Wrench className="w-4 h-4 text-studio-accent" />
                      <h3 className="text-xs font-bold text-studio-text">Required Tools</h3>
                      <span className="text-[10px] font-mono text-studio-muted">({stepTools.length})</span>
                    </div>
                    <ul className="mt-2.5 space-y-1.5">
                      {stepTools.length === 0 ? (
                        <li className="text-[11px] text-studio-muted">No tools recorded for this step.</li>
                      ) : (
                        stepTools.map((tool) => (
                          <li key={tool} className="flex items-center gap-2 text-[11px] text-studio-text">
                            <span className="w-1.5 h-1.5 rounded-full bg-studio-accent shrink-0" />
                            <span className="truncate">{tool}</span>
                          </li>
                        ))
                      )}
                    </ul>
                    <button
                      onClick={() => setActiveToolTab('sourcing')}
                      className="mt-3 text-[10px] font-semibold text-studio-accent hover:underline"
                    >
                      Buy tools & parts →
                    </button>
                  </div>

                  <div className="rounded-2xl bg-studio-card border border-studio-border p-4">
                    <div className="flex items-center gap-1.5">
                      <Box className="w-4 h-4 text-studio-accent" />
                      <h3 className="text-xs font-bold text-studio-text">Components Involved</h3>
                    </div>
                    <div className="mt-2.5 space-y-2">
                      {involvedComponents.length === 0 ? (
                        <p className="text-[11px] text-studio-muted">No component mapping available for this step.</p>
                      ) : (
                        involvedComponents.map((component) => (
                          <div key={component.component_key} className="flex items-center gap-2.5">
                            <span className="w-9 h-9 rounded-lg overflow-hidden border border-studio-border bg-studio-bg shrink-0">
                              <ComponentReferenceImage
                                deviceId={targetDeviceId}
                                component={component}
                                className="w-full h-full"
                                imageClassName="w-full h-full object-cover"
                                compact
                              />
                            </span>
                            <span className="min-w-0">
                              <span className="text-[11px] font-semibold text-studio-text block truncate">{component.name}</span>
                              <span className="text-[9px] font-mono text-studio-muted block truncate">
                                {component.component_key}
                              </span>
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Hardware detail chips */}
                <div className="rounded-2xl bg-studio-card border border-studio-border p-4">
                  <div className="flex items-center gap-1.5">
                    <BadgeCheck className="w-4 h-4 text-studio-success" />
                    <h3 className="text-xs font-bold text-studio-text">Step Hardware Detail</h3>
                    <span className="ml-auto text-[10px] font-mono px-2 py-0.5 rounded bg-studio-surface border border-studio-border text-studio-muted flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      ~{Math.max(1, Math.round(guide.estimated_time_minutes / guide.steps.length))} min
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {stepFasteners.map((fastener) => (
                      <span
                        key={fastener.id}
                        className="text-[10px] font-mono px-2 py-1 rounded bg-studio-surface border border-studio-border text-studio-text"
                        title={fastener.label}
                      >
                        {fastener.bitSize} · {fastener.torqueCnm > 0 ? `${fastener.torqueCnm} cN·m` : 'torque not published'}
                      </span>
                    ))}
                    {masterGuide && masterGuide.thermalProfile.durationSec > 0 && (
                      <span className="text-[10px] font-mono px-2 py-1 rounded bg-studio-warning/10 border border-studio-warning/30 text-studio-warning">
                        {masterGuide.thermalProfile.targetTempC}°C soak · {Math.round(masterGuide.thermalProfile.durationSec / 60)} min
                      </span>
                    )}
                    {masterGuide && (
                      <span className="text-[10px] font-mono px-2 py-1 rounded bg-studio-surface border border-studio-border text-studio-muted">
                        Calibration: {masterGuide.calibrationTrap.factoryCodeOrTool}
                      </span>
                    )}
                    {currentStep.target_component_key && (
                      <span className="text-[10px] font-mono px-2 py-1 rounded bg-studio-accent/10 border border-studio-accent/30 text-studio-accent">
                        {(currentStep.teardown_progress_sync * 100).toFixed(0)}% disassembly
                      </span>
                    )}
                  </div>

                  {currentStep.warning_text && (
                    <div className="mt-2.5 flex items-start gap-2 p-2.5 rounded-lg bg-studio-warning/10 border border-studio-warning/30">
                      <ShieldAlert className="w-3.5 h-3.5 text-studio-warning shrink-0 mt-0.5" />
                      <p className="text-[10px] text-studio-warning leading-snug">{currentStep.warning_text}</p>
                    </div>
                  )}
                </div>

                {/* Compact parts/related for screens without a right rail */}
                <div className="xl:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-studio-card border border-studio-border p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-studio-text">Replacement Parts</h3>
                      <button onClick={() => setActiveToolTab('sourcing')} className="text-[10px] text-studio-accent font-semibold">
                        View all
                      </button>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {replacementParts.slice(0, 2).map((part) => (
                        <div key={part.id} className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-lg overflow-hidden border border-studio-border shrink-0">
                            <ComponentReferenceImage
                              deviceId={targetDeviceId}
                              component={part.image}
                              className="w-full h-full"
                              imageClassName="w-full h-full object-cover"
                              compact
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="text-[11px] font-semibold text-studio-text block truncate">{part.name}</span>
                            <span className="text-[10px] font-mono text-studio-muted">
                              {part.cost ? `$${part.cost.toFixed(0)}` : 'Estimate pending'}
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-studio-card border border-studio-border p-4">
                    <h3 className="text-xs font-bold text-studio-text">Related Guides</h3>
                    <div className="mt-2 space-y-1.5">
                      {relatedGuides.slice(0, 2).map((entry) => (
                        <button
                          key={entry.id}
                          onClick={() => onOpenGuide?.(entry.id)}
                          className="w-full text-left text-[11px] text-studio-text hover:text-studio-accent flex items-center justify-between gap-2"
                        >
                          <span className="truncate">{entry.title}</span>
                          <span className="text-[9px] font-mono text-studio-muted shrink-0">{entry.minutes} min</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 border-t border-studio-border bg-studio-panel px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-md bg-studio-accent text-white flex items-center justify-center shrink-0">
                  <Wrench className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-bold text-studio-text">FixMate</span>
                <span className="text-[10px] text-studio-muted hidden sm:inline">Universal Repair Platform · Verified OEM data</span>
              </div>

              <div className="hidden lg:flex items-center gap-4 text-[10px] font-mono text-studio-muted">
                <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> Real guides</span>
                <span className="flex items-center gap-1"><BadgeCheck className="w-3 h-3" /> Verified parts</span>
                <span className="flex items-center gap-1"><Layers className="w-3 h-3" /> 3D sync</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-studio-muted hidden sm:inline">{progressPercent}% complete</span>
                <button
                  onClick={completeGuide}
                  disabled={progressPercent === 100}
                  className="h-8 px-3 rounded-lg bg-studio-success hover:opacity-90 disabled:opacity-50 disabled:pointer-events-none text-white text-[11px] font-bold flex items-center gap-1.5 shadow-xs fm-variant-primary"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Complete Guide
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: parts, guides, progress */}
          <aside className="hidden xl:flex w-80 shrink-0 flex-col border-l border-studio-border bg-studio-panel overflow-y-auto">
            <div className="p-4 space-y-5">
              <section>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold text-studio-text">Replacement Parts</h3>
                  <button
                    onClick={() => setActiveToolTab('sourcing')}
                    className="text-[10px] font-semibold text-studio-accent hover:underline"
                  >
                    View all
                  </button>
                </div>
                <div className="space-y-2">
                  {replacementParts.length === 0 ? (
                    <p className="text-[11px] text-studio-muted">No verified replacement parts on record for this device yet.</p>
                  ) : (
                    replacementParts.map((part) => (
                      <div key={part.id} className="rounded-xl bg-studio-card border border-studio-border p-2.5 flex gap-2.5">
                        <span className="w-14 h-14 rounded-lg overflow-hidden border border-studio-border bg-studio-bg shrink-0">
                          <ComponentReferenceImage
                            deviceId={targetDeviceId}
                            component={part.image}
                            className="w-full h-full"
                            imageClassName="w-full h-full object-cover"
                            compact
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-semibold text-studio-text leading-snug line-clamp-2">{part.name}</p>
                          <div className="flex items-center justify-between gap-2 mt-1.5">
                            <span className="text-[11px] font-mono font-bold text-studio-text">
                              {part.cost ? `$${part.cost.toFixed(0)}` : 'Estimate pending'}
                            </span>
                            <a
                              href={`https://www.amazon.com/s?k=${encodeURIComponent(`${guide.manufacturer_name} ${guide.device_name} ${part.name} replacement`)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-1.5 py-0.5 rounded bg-studio-success text-white text-[9px] font-bold flex items-center gap-1 hover:opacity-90"
                            >
                              Buy now
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                          {part.partNumber && (
                            <span className="text-[9px] font-mono text-studio-muted block truncate">{part.partNumber}</span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>

              {allComponentGuides.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold text-studio-text">
                      All Components &amp; Guides ({allComponentGuides.length})
                    </h3>
                    <button
                      onClick={() => setActiveToolTab('components')}
                      className="text-[10px] font-semibold text-studio-accent hover:underline"
                    >
                      Grid view
                    </button>
                  </div>
                  <input
                    type="search"
                    value={componentQuery}
                    onChange={(e) => setComponentQuery(e.target.value)}
                    placeholder="Filter components…"
                    className="w-full mb-2 px-2.5 py-1.5 rounded-lg border border-studio-border bg-studio-surface text-[11px] text-studio-text focus:outline-none focus:border-studio-accent"
                  />
                  <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                    {relatedGuides.map((entry) => {
                      const isCurrent = entry.id === guideId;
                      return (
                        <button
                          key={entry.id}
                          onClick={() => onOpenGuide?.(entry.id)}
                          className={`w-full text-left rounded-xl border p-2 flex items-center gap-2 transition-colors ${
                            isCurrent
                              ? 'bg-studio-accent/10 border-studio-accent'
                              : 'bg-studio-card border-studio-border hover:border-studio-accent/40'
                          }`}
                        >
                          <span className="w-9 h-9 rounded-lg overflow-hidden border border-studio-border bg-studio-bg shrink-0">
                            <ComponentReferenceImage
                              deviceId={targetDeviceId}
                              component={relatedGuideImage(`${entry.target} ${entry.title}`)}
                              className="w-full h-full"
                              imageClassName="w-full h-full object-cover"
                              compact
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="text-[11px] font-semibold text-studio-text leading-snug line-clamp-1 block">{entry.target}</span>
                            <span className="text-[9px] font-mono text-studio-muted block mt-0.5">
                              {entry.difficulty} · {entry.minutes} min · {entry.stepsCount} steps
                            </span>
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-studio-muted shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              <section className="rounded-2xl bg-studio-card border border-studio-border p-4">
                <h3 className="text-xs font-bold text-studio-text">Repair Progress</h3>
                <div className="flex items-center gap-3 mt-3">
                  <svg width="68" height="68" viewBox="0 0 68 68" className="shrink-0">
                    <circle cx="34" cy="34" r="27" fill="none" strokeWidth="6" className="stroke-studio-border" />
                    <circle
                      cx="34"
                      cy="34"
                      r="27"
                      fill="none"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 27}
                      strokeDashoffset={2 * Math.PI * 27 * (1 - progressPercent / 100)}
                      transform="rotate(-90 34 34)"
                      className="stroke-studio-accent transition-all duration-300"
                    />
                    <text x="34" y="38" textAnchor="middle" className="fill-studio-text text-[13px] font-bold font-mono">
                      {progressPercent}%
                    </text>
                  </svg>
                  <div>
                    <p className="text-[11px] font-semibold text-studio-text">
                      {progressPercent === 100 ? 'Guide complete' : progressPercent > 0 ? 'Keep going!' : 'Ready to start'}
                    </p>
                    <p className="text-[10px] text-studio-muted mt-0.5 leading-snug">
                      {completedSteps.size} of {guide.steps.length} steps finished on this procedure.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </aside>
        </div>
      )}

      <ComponentSearchPanel
        open={isComponentSearchOpen}
        onClose={() => setIsComponentSearchOpen(false)}
        deviceId={guide.device || targetDeviceId}
        deviceName={`${guide.manufacturer_name} ${guide.device_name}`}
        components={searchComponents}
        guides={searchableGuides}
        onOpenGuide={(id) => {
          setIsComponentSearchOpen(false);
          onOpenGuide?.(id);
        }}
        onInspect3D={onOpenIn3DLab ? (componentKey) => {
          setIsComponentSearchOpen(false);
          onOpenIn3DLab(guide.device || targetDeviceId, currentStep?.teardown_progress_sync ?? 0.5, componentKey);
        } : undefined}
        onAskAI={(component) => {
          setSearchAIComponent({ name: component.name, key: component.key });
          setIsComponentSearchOpen(false);
          setIsAIOpen(true);
        }}
      />

      <RepairAIChatPanel
        open={isAIOpen}
        onClose={() => {
          setIsAIOpen(false);
          setSearchAIComponent(null);
        }}
        deviceId={guide.device || targetDeviceId}
        context={{
          deviceName: `${guide.manufacturer_name} ${guide.device_name}`,
          guideTitle: guide.title,
          stepTitle: currentStep?.title,
          stepInstructions: currentStep?.instructions,
          componentName: searchAIComponent?.name || masterGuide?.targetComponent,
          componentKey: searchAIComponent?.key || currentStep?.target_component_key
        }}
      />
    </div>
  );
};

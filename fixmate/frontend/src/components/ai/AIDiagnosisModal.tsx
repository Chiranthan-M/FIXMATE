import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Camera,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Wrench,
  X,
  Search,
  ArrowRight,
  Layers,
  Box,
  Eye,
  RefreshCw,
  Check,
  ThumbsUp,
  ThumbsDown,
  HelpCircle,
  Info
} from 'lucide-react';
import {
  apiService,
  AIDiagnosisResult,
  VisualHardwareDiagnosis
} from '../../services/api';
import { CATALOG_DEVICE_DATA } from '../../data/catalogRepairProfiles';
import { SwishScanUploader } from '../diagnostics/SwishScanUploader';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
  initialSymptom?: string;
  initialComponentKey?: string;
  initialMode?: 'photo' | 'text';
  onSelectGuide?: (guideId: string) => void;
  onInspectIn3D?: (
    deviceId: string,
    componentKey: string,
    diagnosticStatus?: 'CONFIRMED_FAILED' | 'SUSPECTED'
  ) => void;
}

const DEVICE_OPTIONS = Object.values(CATALOG_DEVICE_DATA)
  .map((d) => ({
    id: d.id,
    name: `${d.brand ? `${d.brand} ` : ''}${d.name}${d.modelNumber ? ` (${d.modelNumber})` : ''}`,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const AIDiagnosisModal: React.FC<Props> = ({
  isOpen,
  onClose,
  deviceId: initialDeviceId,
  initialSymptom = '',
  initialComponentKey = '',
  initialMode = 'photo',
  onSelectGuide,
  onInspectIn3D
}) => {
  const [activeTab, setActiveTab] = useState<'photo' | 'text'>(initialMode);
  const [selectedDevice, setSelectedDevice] = useState<string>(initialDeviceId || 'samsung-galaxy-m31s');

  // Photo / Multimodal State
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string>('');
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState<boolean>(false);
  const [visualResult, setVisualResult] = useState<VisualHardwareDiagnosis | null>(null);
  const [activeDefectHint, setActiveDefectHint] = useState<string>('');
  const [userNotes, setUserNotes] = useState<string>('');
  const textFileInputRef = useRef<HTMLInputElement>(null);
  const analysisInFlightRef = useRef(false);

  // Text / Structured Diagnosis State
  const [query, setQuery] = useState(initialSymptom);
  const [loadingText, setLoadingText] = useState(false);
  const [textResult, setTextResult] = useState<AIDiagnosisResult | null>(null);

  // Follow-up refinement input & user feedback state
  const [followUpInput, setFollowUpInput] = useState<string>('');
  const [feedbackState, setFeedbackState] = useState<'helpful' | 'not_helpful' | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialMode);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (initialDeviceId) {
      setSelectedDevice(initialDeviceId);
    }
  }, [initialDeviceId]);

  useEffect(() => {
    if (isOpen && initialSymptom) {
      setQuery(initialSymptom);
      if (activeTab === 'text') {
        runTextDiagnosis(initialSymptom);
      }
    }
  }, [isOpen, initialSymptom, selectedDevice]);

  if (!isOpen) return null;

  // Handle file selection (drag-and-drop or file browser)
  const handleFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPEG, PNG, WebP).');
      return;
    }
    setImageFileName(file.name);
    setVisualResult(null);
    setTextResult(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Run AI Photo Hardware Diagnostic (parallel visual inspect + structured multimodal triage)
  async function runPhotoDiagnosis(imageDataUrl: string, hint?: string) {
    if (analysisInFlightRef.current) return;
    analysisInFlightRef.current = true;
    setIsAnalyzingPhoto(true);
    setFeedbackState(null);
    const activeHint = hint !== undefined ? hint : activeDefectHint;
    try {
      const [result, geminiResult] = await Promise.all([
        apiService.runVisualHardwareInspection({
          device_id: selectedDevice,
          image: imageDataUrl,
          defect_hint: activeHint,
          notes: userNotes
        }),
        apiService.runAIDiagnosis({
          device_id: selectedDevice,
          query: [activeHint, userNotes].filter(Boolean).join(' — ') || 'Visual hardware damage inspection',
          images: [imageDataUrl],
          component_key: initialComponentKey
        })
      ]);
      setVisualResult(result);
      if (geminiResult) {
        setTextResult(geminiResult);
      }
    } catch (err) {
      console.error('Visual diagnosis failed:', err);
    } finally {
      analysisInFlightRef.current = false;
      setIsAnalyzingPhoto(false);
    }
  }

  // Run Text / Multimodal Symptom Diagnostic
  async function runTextDiagnosis(queryString: string, followUp?: string) {
    const combinedQuery = followUp ? `${queryString} [Follow-up detail: ${followUp}]` : queryString;
    if (!combinedQuery.trim()) return;
    setLoadingText(true);
    setFeedbackState(null);
    try {
      const data = await apiService.runAIDiagnosis({
        device_id: selectedDevice,
        query: combinedQuery,
        problem: combinedQuery,
        symptom: combinedQuery,
        images: uploadedImage ? [uploadedImage] : undefined,
        component_key: initialComponentKey
      });
      setTextResult(data);
      if (followUp) {
        setFollowUpInput('');
      }
    } catch (e) {
      console.error('AI text diagnosis error:', e);
    } finally {
      setLoadingText(false);
    }
  }

  const commonSymptomChips = [
    'Phone overheating and rapid battery discharge',
    'Screen shattered and touch digitizer unresponsive',
    'USB-C port loose and intermittent charging',
    'Device shut down suddenly at 25% battery',
    'Liquid contact with sticky volume button'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-studio-dark/40 backdrop-blur-sm font-ui select-none overflow-hidden">
      <div className="w-full max-w-4xl bg-white border border-studio-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-studio-border flex flex-wrap items-center justify-between gap-3 bg-studio-surface">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-studio-accent flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-studio-text tracking-tight">
                  FixMate AI Hardware Diagnosis
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-semibold">
                  Google Gemini Multimodal
                </span>
              </div>
              <p className="text-xs text-studio-muted font-mono flex items-center gap-1.5 mt-0.5">
                <span>Active Target:</span>
                <select
                  value={selectedDevice}
                  onChange={(e) => {
                    const newId = e.target.value;
                    setSelectedDevice(newId);
                    if (uploadedImage) {
                      runPhotoDiagnosis(uploadedImage, activeDefectHint);
                    } else if (query) {
                      runTextDiagnosis(query);
                    }
                  }}
                  className="bg-white border border-studio-border rounded px-2 py-0.5 text-studio-text font-semibold text-xs focus:outline-none cursor-pointer"
                >
                  {DEVICE_OPTIONS.map((dev) => (
                    <option key={dev.id} value={dev.id} className="bg-white text-studio-text">
                      {dev.name}
                    </option>
                  ))}
                </select>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tab Mode Switcher */}
            <div className="flex items-center gap-1 p-1 bg-white border border-studio-border rounded-xl text-xs font-semibold">
              <button
                onClick={() => setActiveTab('photo')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                  activeTab === 'photo'
                    ? 'bg-studio-accent text-white shadow-xs'
                    : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Photo Defect Detector</span>
              </button>
              <button
                onClick={() => setActiveTab('text')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                  activeTab === 'text'
                    ? 'bg-studio-accent text-white shadow-xs'
                    : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Symptom Search</span>
              </button>
            </div>

            <button
              onClick={onClose}
              aria-label="Close AI diagnosis"
              title="Close AI diagnosis"
              className="p-2 rounded-xl bg-white border border-studio-border hover:bg-studio-surfaceSecondary text-studio-muted hover:text-studio-text transition-colors shadow-xs"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* TAB 1: AI PHOTO HARDWARE DIAGNOSTIC */}
        {activeTab === 'photo' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-studio-bg">
            
            {/* Upload Zone & Quick Sample Failure Photos */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Left Column: Drag & Drop Upload Zone */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <SwishScanUploader
                  image={uploadedImage}
                  fileName={imageFileName}
                  isAnalyzing={isAnalyzingPhoto}
                  scanComplete={Boolean(visualResult || textResult)}
                  onFile={handleFileChange}
                  onScan={() => uploadedImage && runPhotoDiagnosis(uploadedImage, activeDefectHint)}
                  onRemove={() => {
                    setUploadedImage(null);
                    setImageFileName('');
                    setVisualResult(null);
                    setTextResult(null);
                  }}
                />

                {/* Optional Failure Notes Input */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Optional notes (e.g. overheating while charging, dropped on tile)..."
                    value={userNotes}
                    onChange={(e) => setUserNotes(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && uploadedImage) {
                        runPhotoDiagnosis(uploadedImage, activeDefectHint);
                      }
                    }}
                    className="flex-1 bg-white border border-studio-border rounded-xl px-3 py-2 text-xs text-studio-text placeholder-studio-muted focus:outline-none focus:border-studio-accent shadow-xs"
                  />
                  {uploadedImage && (
                    <button
                      onClick={() => runPhotoDiagnosis(uploadedImage, activeDefectHint)}
                      disabled={isAnalyzingPhoto}
                      className="px-3 py-2 rounded-xl bg-studio-accent hover:bg-studio-accentHover disabled:opacity-50 text-xs font-bold text-white transition-all flex items-center gap-1 shadow-xs fm-variant-primary"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzingPhoto ? 'animate-spin' : ''}`} />
                      <span>Re-Analyze</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Visual Inspection Focus Selector & Photo Tips */}
              <div className="lg:col-span-7 flex flex-col gap-2.5">
                <span className="text-xs font-mono uppercase text-studio-muted font-bold tracking-wide flex items-center justify-between">
                  <span>Visual Inspection Focus</span>
                  <span className="text-[11px] text-studio-accent font-semibold">Gemini Vision Multimodal</span>
                </span>

                <div className="flex-1 rounded-xl border border-studio-border bg-white p-4 flex flex-col justify-between gap-3 shadow-xs">
                  <div className="space-y-2">
                    <p className="text-xs text-studio-muted leading-relaxed">
                      Leave on <strong className="text-studio-text">Auto-Detect</strong> for Gemini Vision to identify visible damage directly from the photo, or lock onto a subsystem focus:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: 'Auto-Detect (Photo AI)', value: '' },
                        { label: 'Cracked Display', value: 'cracked screen display glass' },
                        { label: 'Swollen Battery', value: 'swollen battery bulge' },
                        { label: 'Charging Port', value: 'usb charging port damaged' },
                        { label: 'Liquid / Corrosion', value: 'liquid water corrosion oxidation' },
                        { label: 'Camera / Lens', value: 'camera lens glass cracked' },
                        { label: 'Thermal / Overheat', value: 'overheating burn thermal paste' },
                        { label: 'Bent Frame', value: 'bent frame chassis dent' }
                      ].map((chip) => {
                        const selected = activeDefectHint === chip.value;
                        return (
                          <button
                            key={chip.label}
                            type="button"
                            onClick={() => {
                              setActiveDefectHint(chip.value);
                              if (uploadedImage) {
                                runPhotoDiagnosis(uploadedImage, chip.value);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold border transition-all ${
                              selected
                                ? 'bg-studio-accent text-white border-studio-accent shadow-xs'
                                : 'bg-studio-surfaceSecondary/70 text-studio-text border-studio-border hover:border-studio-accent/50'
                            }`}
                          >
                            {chip.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-studio-border/60 grid grid-cols-3 gap-2 text-[10px] font-mono text-studio-muted">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-studio-success shrink-0" />
                      <span>Use bright, even lighting</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-studio-success shrink-0" />
                      <span>Focus on damage seam</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-studio-success shrink-0" />
                      <span>Keep lens 15–25 cm away</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Diagnostic Output Results Section */}
            {isAnalyzingPhoto ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-3 bg-white border border-studio-border rounded-2xl shadow-xs">
                <div className="w-10 h-10 border-3 border-studio-accent border-t-transparent rounded-full animate-spin" />
                <h4 className="text-sm font-bold text-studio-text">Executing Google Gemini Multimodal Hardware Diagnostic...</h4>
                <p className="text-xs text-studio-muted font-mono max-w-md">
                  Analyzing physical defect indicators, cross-referencing OEM component boundaries, and checking thermal tolerances.
                </p>
              </div>
            ) : visualResult ? (
              <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
                
                {/* 1. Defect Header Card & 3D Model Direct Action */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-studio-border shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full ${
                          visualResult.severity === 'CRITICAL'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : visualResult.severity === 'HIGH'
                            ? 'bg-studio-warning/10 text-studio-warning border border-studio-warning/30'
                            : 'bg-studio-accent/10 text-studio-accent border border-studio-accent/30'
                        }`}>
                          SEVERITY: {visualResult.severity}
                        </span>

                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-studio-success/10 text-studio-success border border-studio-success/30">
                          CONFIDENCE: {visualResult.confidence_percentage}
                        </span>

                        <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/30">
                          {visualResult.repairability_verdict.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-studio-text tracking-tight">
                        {visualResult.defect_detected}
                      </h3>

                      <p className="text-xs text-studio-muted font-normal max-w-2xl leading-relaxed">
                        {visualResult.summary}
                      </p>
                    </div>

                    {/* Primary Action: View & Isolate in 3D Model */}
                    {onInspectIn3D && (
                      <button
                        onClick={() => {
                          onInspectIn3D(
                            visualResult.device_id,
                            visualResult.component_key,
                            visualResult.recommended_action.suggested_status
                          );
                          onClose();
                        }}
                        className="px-5 py-3 rounded-xl bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs tracking-wide shadow-xs flex items-center gap-2 transition-all transform hover:scale-[1.02] fm-variant-primary"
                      >
                        <Box className="w-4 h-4 fill-current" />
                        <span>Inspect in 3D Model</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </button>
                    )}
                  </div>

                  {/* Component Details Pill */}
                  <div className="mt-4 pt-3.5 border-t border-studio-border grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                    <div className="bg-studio-surface p-2.5 rounded-xl border border-studio-border">
                      <span className="text-studio-muted block text-[10px] uppercase">Service Part Target</span>
                      <span className="text-studio-text font-bold">{visualResult.component_name}</span>
                    </div>

                    <div className="bg-studio-surface p-2.5 rounded-xl border border-studio-border">
                      <span className="text-studio-muted block text-[10px] uppercase">Component ID (3D Key)</span>
                      <span className="text-studio-accent font-bold">{visualResult.component_key}</span>
                    </div>

                    <div className="bg-studio-surface p-2.5 rounded-xl border border-studio-border">
                      <span className="text-studio-muted block text-[10px] uppercase">Estimated Part Spec</span>
                      <span className="text-studio-text font-bold">{visualResult.replacement_part?.estimated_cost || '$29 - $149 USD'}</span>
                    </div>
                  </div>
                </div>

                {/* 1B. Visual Indicators, Gemini Multimodal Observations & Risks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white border border-studio-border shadow-xs space-y-2.5">
                    <span className="text-xs font-mono uppercase text-studio-muted font-bold tracking-wide flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-studio-accent" />
                      <span>Observed Visual Indicators</span>
                    </span>
                    <ul className="space-y-1.5 text-xs text-studio-text font-mono">
                      {Array.from(new Set([
                        ...(textResult?.image_observations || []),
                        ...(visualResult.analysis_details?.visual_indicators || [])
                      ])).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-studio-accent shrink-0 mt-1.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 shadow-xs space-y-2.5">
                    <span className="text-xs font-mono uppercase text-rose-800 font-bold tracking-wide flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                      <span>Safety Hazards & Required PPE</span>
                    </span>
                    <ul className="space-y-2 text-xs text-rose-900 font-mono">
                      {(visualResult.safety_guidelines || []).slice(0, 3).map((sg, idx) => (
                        <li key={idx} className="space-y-0.5">
                          <strong className="block font-sans text-rose-800">{sg.title}</strong>
                          <span>{sg.warning}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 1C. Required Service Tools */}
                {visualResult.required_tools && visualResult.required_tools.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-studio-border shadow-xs space-y-2">
                    <span className="text-xs font-mono uppercase text-studio-muted font-bold tracking-wide flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-studio-accent" />
                      <span>Required Service Tools</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {visualResult.required_tools.map((tool, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-studio-surfaceSecondary border border-studio-border text-xs font-mono text-studio-text"
                        >
                          {tool.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Step-by-Step Solution & Engineering Guidelines */}
                <div className="space-y-3">
                  <span className="text-xs font-mono uppercase text-studio-muted font-bold tracking-wide flex items-center gap-2">
                    <Wrench className="w-3.5 h-3.5 text-studio-accent" />
                    <span>Step-by-Step Engineering Repair Solution</span>
                  </span>

                  <div className="grid grid-cols-1 gap-2.5">
                    {visualResult.step_by_step_solution.map((step) => (
                      <div
                        key={step.step_number}
                        className="p-3.5 rounded-xl bg-white border border-studio-border flex items-start gap-3.5 shadow-xs"
                      >
                        <div className="w-7 h-7 rounded-lg bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {step.step_number}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-studio-text tracking-tight">
                              {step.title}
                            </h4>
                            {step.time_estimate && (
                              <span className="text-[10px] font-mono text-studio-muted">
                                ~{step.time_estimate}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-studio-muted leading-relaxed font-normal">
                            {step.instruction}
                          </p>
                          {step.warning && (
                            <p className="text-[11px] font-mono text-rose-700 bg-rose-50 border border-rose-200/80 rounded-lg px-2.5 py-1 mt-1">
                              Warning: {step.warning}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Direct Verified Repair Guide Link (if available from multimodal diagnosis) */}
                {textResult?.recommended_guide && onSelectGuide && (
                  <div className="p-4 rounded-2xl bg-white border border-studio-border flex items-center justify-between gap-3 shadow-xs">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-studio-accent font-bold block">
                        Verified OEM Repair Procedure
                      </span>
                      <h4 className="text-sm font-bold text-studio-text mt-0.5">
                        {textResult.recommended_guide.title}
                      </h4>
                      <span className="text-xs text-studio-muted font-mono">
                        {textResult.recommended_guide.difficulty} &bull; {textResult.recommended_guide.estimated_time}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        onSelectGuide(textResult.recommended_guide!.id);
                      }}
                      className="px-4 py-2 rounded-xl bg-studio-accent hover:bg-studio-accentHover text-xs font-bold text-white transition-colors flex items-center gap-1.5 shadow-xs fm-variant-primary"
                    >
                      <span>Open Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center text-studio-muted bg-white border border-studio-border rounded-2xl p-6">
                <Camera className="w-10 h-10 text-studio-accent opacity-40 mb-3" />
                <h4 className="text-sm font-semibold text-studio-text">Upload a photo to detect hardware damage</h4>
                <p className="text-xs text-studio-muted mt-1 max-w-sm">
                  Upload a photo of your damaged device. The AI will isolate the likely part and cite the matching repair guide; physical checks still decide the replacement.
                </p>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: TEXT & MULTIMODAL SYMPTOM SEARCH */}
        {activeTab === 'text' && (
          <div className="flex-1 overflow-y-auto flex flex-col bg-studio-bg">
            <div className="p-5 border-b border-studio-border space-y-3 bg-white">
              
              {/* Problem Input & Photo Attachment Bar */}
              <div className="space-y-2">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    placeholder="Describe problem (e.g. Phone overheating, cracked screen, USB-C loose)..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && runTextDiagnosis(query)}
                    className="w-full bg-studio-surface border border-studio-border rounded-xl pl-4 pr-32 py-3 text-sm text-studio-text placeholder-studio-muted focus:outline-none focus:border-studio-accent transition-colors font-normal shadow-xs"
                  />
                  
                  <div className="absolute right-2 flex items-center gap-1.5">
                    {/* Optional Photo Attachment Button */}
                    <input
                      type="file"
                      ref={textFileInputRef}
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileChange(e.target.files[0]);
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => textFileInputRef.current?.click()}
                      title={uploadedImage ? 'Photo attached' : 'Attach photo for multimodal analysis'}
                      className={`p-2 rounded-lg border transition-all ${
                        uploadedImage
                          ? 'bg-studio-accent/10 border-studio-accent/40 text-studio-accent'
                          : 'bg-white border-studio-border hover:bg-studio-surface text-studio-muted hover:text-studio-text'
                      }`}
                    >
                      <Camera className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => runTextDiagnosis(query)}
                      disabled={loadingText || (!query.trim() && !uploadedImage)}
                      className="px-4 py-2 rounded-lg bg-studio-accent hover:bg-studio-accentHover disabled:opacity-40 text-xs font-semibold text-white transition-colors shadow-xs flex items-center gap-1.5 fm-variant-primary"
                    >
                      {loadingText && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                      <span>{loadingText ? 'Diagnosing...' : 'Diagnose'}</span>
                    </button>
                  </div>
                </div>

                {/* Attached Photo Badge Preview */}
                {uploadedImage && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-studio-accent/10 border border-studio-accent/30 text-xs font-mono text-studio-text">
                    <Check className="w-3.5 h-3.5 text-studio-accent" />
                    <span>Photo attached: {imageFileName || 'Device photograph'}</span>
                    <button
                      onClick={() => {
                        setUploadedImage(null);
                        setImageFileName('');
                      }}
                      className="ml-auto text-studio-muted hover:text-rose-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Quick Symptom Chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {commonSymptomChips.map((chip) => (
                  <button
                    key={chip}
                    onClick={() => {
                      setQuery(chip);
                      runTextDiagnosis(chip);
                    }}
                    className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-studio-surface hover:bg-studio-surfaceSecondary border border-studio-border text-studio-text transition-colors shadow-xs"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {loadingText ? (
                <div className="py-16 flex flex-col items-center justify-center text-studio-muted gap-3">
                  <div className="w-8 h-8 border-2 border-studio-accent border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-mono">Querying Gemini multimodal intelligence & verified OEM database...</span>
                </div>
              ) : textResult ? (
                <div className="space-y-6">
                  
                  {/* Diagnosis Overview & Status Header */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-studio-border shadow-xs flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full bg-studio-surface text-studio-muted border border-studio-border">
                          {textResult.device || textResult.device_name}
                        </span>

                        <span className={`text-[10px] font-mono uppercase font-bold px-2.5 py-0.5 rounded-full ${
                          textResult.diagnosis_status === 'confirmed'
                            ? 'bg-studio-success/10 text-studio-success border border-studio-success/30'
                            : textResult.diagnosis_status === 'needs_more_information'
                            ? 'bg-studio-warning/10 text-studio-warning border border-studio-warning/30'
                            : 'bg-studio-accent/10 text-studio-accent border border-studio-accent/30'
                        }`}>
                          STATUS: {(textResult.diagnosis_status || 'possible_cause_found').replace(/_/g, ' ').toUpperCase()}
                        </span>

                        {textResult.confidence_level && (
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-studio-surfaceSecondary text-studio-text border border-studio-border">
                            CONFIDENCE: {textResult.confidence_level}
                          </span>
                        )}
                      </div>

                      <h4 className="text-base font-bold text-studio-text mt-1.5">
                        {textResult.problem || textResult.query_analyzed || 'Hardware Failure Diagnosis'}
                      </h4>
                    </div>

                    {/* Quick 3D Inspect CTA if relevant component identified */}
                    {textResult.relevant_component_ids && textResult.relevant_component_ids.length > 0 && onInspectIn3D && (
                      <button
                        onClick={() => {
                          onInspectIn3D(selectedDevice, textResult.relevant_component_ids![0], 'CONFIRMED_FAILED');
                          onClose();
                        }}
                        className="px-4 py-2.5 rounded-xl bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs tracking-wide shadow-xs flex items-center gap-2 transition-all transform hover:scale-[1.02] fm-variant-primary"
                      >
                        <Box className="w-4 h-4 fill-current" />
                        <span>Inspect {textResult.relevant_component_ids[0]} in 3D</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Multimodal Image Observations (if present) */}
                  {textResult.image_observations && textResult.image_observations.length > 0 && (
                    <div className="p-4 rounded-xl bg-white border border-studio-border shadow-xs">
                      <span className="text-[10px] font-mono uppercase text-studio-accent block mb-2 font-bold tracking-wide flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Multimodal Hardware Visual Observations</span>
                      </span>
                      <ul className="text-xs font-mono text-studio-muted space-y-1.5">
                        {textResult.image_observations.map((obs, i) => (
                          <li key={i} className="flex items-start gap-2 text-studio-text">
                            <span className="w-1.5 h-1.5 rounded-full bg-studio-accent shrink-0 mt-1.5" />
                            <span>{obs}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Possible Causes with Confidence & Evidence */}
                  <div>
                    <h4 className="text-xs font-mono uppercase text-studio-muted font-bold mb-3 tracking-wide flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-studio-warning" />
                      <span>Possible Causes & Technical Evidence</span>
                    </h4>

                    <div className="space-y-3">
                      {textResult.possible_causes && textResult.possible_causes.length > 0 ? (
                        textResult.possible_causes.map((c, i) => {
                          const confPct = Math.round((c.confidence || 0.5) * 100);
                          return (
                            <div key={i} className="p-4 rounded-xl bg-white border border-studio-border space-y-2.5 shadow-xs">
                              <div className="flex items-center justify-between gap-3">
                                <h5 className="text-xs font-bold text-studio-text leading-snug">
                                  {c.cause}
                                </h5>
                                <div className="flex items-center gap-2 shrink-0">
                                  <div className="w-20 bg-studio-surfaceSecondary rounded-full h-2 overflow-hidden border border-studio-border">
                                    <div
                                      className={`h-full rounded-full ${
                                        confPct >= 80 ? 'bg-studio-success' : confPct >= 60 ? 'bg-studio-accent' : 'bg-studio-warning'
                                      }`}
                                      style={{ width: `${confPct}%` }}
                                    />
                                  </div>
                                  <span className="text-[11px] font-mono font-bold text-studio-text">
                                    {confPct}%
                                  </span>
                                </div>
                              </div>

                              {c.evidence && c.evidence.length > 0 && (
                                <div className="space-y-1">
                                  <span className="text-[10px] font-mono uppercase text-studio-muted font-semibold block">
                                    Hardware Evidence:
                                  </span>
                                  <ul className="text-xs font-mono text-studio-muted space-y-0.5">
                                    {c.evidence.map((ev, eIdx) => (
                                      <li key={eIdx} className="flex items-start gap-1.5">
                                        <span className="text-studio-accent font-bold">&bull;</span>
                                        <span className="text-studio-text">{ev}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        textResult.probable_causes && textResult.probable_causes.map((cause, i) => (
                          <div key={i} className="p-3.5 rounded-xl bg-white border border-studio-border flex items-start gap-3 shadow-xs">
                            <AlertTriangle className="w-4 h-4 text-studio-warning shrink-0 mt-0.5" />
                            <p className="text-xs text-studio-text leading-relaxed">{cause}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Grounded 3D Components */}
                  {textResult.relevant_component_ids && textResult.relevant_component_ids.length > 0 && (
                    <div className="p-4 rounded-xl bg-white border border-studio-border shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono uppercase text-studio-muted font-bold tracking-wide flex items-center gap-1.5">
                          <Box className="w-3.5 h-3.5 text-studio-accent" />
                          <span>Identified Hardware Components (Verified 3D Grounded)</span>
                        </span>
                        <span className="text-[11px] font-mono text-studio-muted">
                          {textResult.relevant_component_ids.length} component(s)
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {textResult.relevant_component_ids.map((compKey) => (
                          <div
                            key={compKey}
                            className="p-3 rounded-lg bg-studio-surface border border-studio-border flex items-center justify-between gap-2"
                          >
                            <span className="text-xs font-mono font-bold text-studio-accent truncate">
                              {compKey}
                            </span>
                            {onInspectIn3D && (
                              <button
                                onClick={() => {
                                  onInspectIn3D(selectedDevice, compKey, 'CONFIRMED_FAILED');
                                  onClose();
                                }}
                                className="px-3 py-1.5 rounded-lg bg-white border border-studio-border hover:border-studio-accent hover:text-studio-accent text-xs font-semibold text-studio-text shadow-xs flex items-center gap-1 transition-all"
                              >
                                <Box className="w-3.5 h-3.5" />
                                <span>Inspect in 3D</span>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Safety Warnings & Hazards */}
                  {((textResult.safety_warnings && textResult.safety_warnings.length > 0) ||
                    (textResult.safety_precautions && textResult.safety_precautions.length > 0)) && (
                    <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-2 shadow-xs">
                      <div className="flex items-center gap-2 text-rose-700">
                        <ShieldAlert className="w-4 h-4" />
                        <h5 className="text-xs font-mono font-bold uppercase tracking-wide">
                          Safety Hazard & Disassembly Warnings
                        </h5>
                      </div>
                      <div className="space-y-1 text-xs text-rose-900 leading-relaxed font-mono">
                        {(textResult.safety_warnings || textResult.safety_precautions?.map(s => s.content) || []).map((w, idx) => (
                          <div key={idx} className="flex items-start gap-1.5">
                            <span className="font-bold">&bull;</span>
                            <span>{typeof w === 'string' ? w : (w as any).content}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommended Checks Checklist */}
                  {((textResult.recommended_checks && textResult.recommended_checks.length > 0) ||
                    (textResult.diagnostic_checklist && textResult.diagnostic_checklist.length > 0)) && (
                    <div className="p-4 rounded-xl bg-white border border-studio-border shadow-xs">
                      <h4 className="text-xs font-mono uppercase text-studio-muted font-bold mb-2 tracking-wide flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-studio-accent" />
                        <span>Recommended Diagnostic Checks</span>
                      </h4>
                      <div className="space-y-2">
                        {(textResult.recommended_checks || textResult.diagnostic_checklist || []).map((check, i) => (
                          <div key={i} className="flex items-start gap-2.5 text-xs text-studio-text font-mono">
                            <span className="w-1.5 h-1.5 rounded-full bg-studio-accent shrink-0 mt-1.5" />
                            <span>{check}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Required Tools */}
                  {textResult.required_tools && textResult.required_tools.length > 0 && (
                    <div className="p-4 rounded-xl bg-white border border-studio-border shadow-xs">
                      <h4 className="text-xs font-mono uppercase text-studio-muted font-bold mb-2 tracking-wide flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-studio-accent" />
                        <span>Required Service Tools</span>
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {textResult.required_tools.map((t, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-md bg-studio-surface border border-studio-border text-xs font-mono text-studio-text"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Missing Information / Follow-up Input */}
                  {textResult.missing_information && textResult.missing_information.length > 0 && (
                    <div className="p-4 rounded-xl bg-studio-warning/10 border border-studio-warning/30 space-y-3 shadow-xs">
                      <div className="flex items-center gap-2 text-studio-warning">
                        <HelpCircle className="w-4 h-4" />
                        <h5 className="text-xs font-mono font-bold uppercase tracking-wide">
                          Additional Information Requested to Confirm Diagnosis
                        </h5>
                      </div>
                      <ul className="text-xs font-mono text-studio-warning space-y-1">
                        {textResult.missing_information.map((q, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="font-bold">?</span>
                            <span>{q}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          placeholder="Provide additional details to refine diagnosis..."
                          value={followUpInput}
                          onChange={(e) => setFollowUpInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && runTextDiagnosis(query, followUpInput)}
                          className="flex-1 bg-white border border-studio-warning/40 rounded-lg px-3 py-1.5 text-xs text-studio-text placeholder-studio-warning/60 focus:outline-none focus:border-studio-accent"
                        />
                        <button
                          onClick={() => runTextDiagnosis(query, followUpInput)}
                          disabled={!followUpInput.trim()}
                          className="px-3 py-1.5 rounded-lg bg-studio-warning hover:bg-studio-warning disabled:opacity-50 text-xs font-bold text-white transition-colors"
                        >
                          Refine
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Recommended Repair Guide Link */}
                  {textResult.recommended_guide && (
                    <div className="p-4 rounded-xl bg-white border border-studio-border flex items-center justify-between shadow-xs">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-studio-accent font-bold block">
                          Recommended OEM Repair Procedure
                        </span>
                        <h4 className="text-sm font-bold text-studio-text mt-0.5">
                          {textResult.recommended_guide.title}
                        </h4>
                        <span className="text-xs text-studio-muted font-mono">
                          {textResult.recommended_guide.difficulty} &bull; {textResult.recommended_guide.estimated_time}
                        </span>
                      </div>

                      {onSelectGuide && (
                        <button
                          onClick={() => {
                            onClose();
                            onSelectGuide(textResult.recommended_guide!.id);
                          }}
                          className="px-4 py-2 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-xs font-bold text-white transition-colors flex items-center gap-1.5 shadow-xs fm-variant-primary"
                        >
                          <span>Open Guide</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* User Feedback Row */}
                  <div className="pt-2 flex items-center justify-between border-t border-studio-border text-xs text-studio-muted">
                    <span className="font-mono">Was this AI diagnosis helpful?</span>
                    {feedbackState ? (
                      <span className="text-studio-success font-mono font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Thank you for your feedback!</span>
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setFeedbackState('helpful')}
                          className="px-2.5 py-1 rounded-lg bg-white border border-studio-border hover:border-studio-accent hover:text-studio-accent flex items-center gap-1 font-semibold transition-colors"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>Helpful</span>
                        </button>
                        <button
                          onClick={() => setFeedbackState('not_helpful')}
                          className="px-2.5 py-1 rounded-lg bg-white border border-studio-border hover:border-rose-400 hover:text-rose-600 flex items-center gap-1 font-semibold transition-colors"
                        >
                          <ThumbsDown className="w-3 h-3" />
                          <span>Not Helpful</span>
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                <div className="py-12 flex flex-col items-center justify-center text-studio-muted text-center">
                  <Sparkles className="w-10 h-10 text-studio-accent opacity-40 mb-3" />
                  <h4 className="text-sm font-semibold text-studio-text">Describe a hardware failure to begin diagnosis</h4>
                  <p className="text-xs text-studio-muted mt-1 max-w-sm">
                    FixMate AI cross-references verified component architecture, multimeter probe sequences, and {CATALOG_DEVICE_DATA[selectedDevice]?.name || 'device-specific'} hardware diagnostics.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Sparkles,
  Upload,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Wrench,
  Search,
  ArrowRight,
  Cpu,
  Layers,
  Box,
  Flame,
  Droplets,
  Zap,
  Eye,
  RefreshCw,
  Check,
  ChevronLeft,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiService, AIDiagnosisResult } from '../../services/api';
import { CATALOG_DEVICE_DATA } from '../../data/catalogRepairProfiles';
import { SwishScanUploader } from '../diagnostics/SwishScanUploader';

interface Props {
  deviceId: string;
  onBack?: () => void;
  onInspectIn3D?: (deviceId: string, componentKey: string) => void;
  onOpenGuide?: (guideId: string) => void;
}

const DEVICE_OPTIONS = Object.values(CATALOG_DEVICE_DATA)
  .map((d) => ({
    id: d.id,
    name: `${d.brand ? `${d.brand} ` : ''}${d.name}${d.modelNumber ? ` (${d.modelNumber})` : ''}`,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const AIDiagnosisView: React.FC<Props> = ({
  deviceId,
  onBack,
  onInspectIn3D,
  onOpenGuide
}) => {
  const [selectedDevice, setSelectedDevice] = useState(deviceId || 'samsung-galaxy-m31s');
  const [activeTab, setActiveTab] = useState<'text' | 'photo'>('text');
  const [problemDescription, setProblemDescription] = useState('');
  const [photoFocusHint, setPhotoFocusHint] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<AIDiagnosisResult | null>(null);

  const handleFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (JPEG, PNG, WebP).');
      return;
    }
    setImageFileName(file.name);
    setDiagnosisResult(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleStartDiagnosis = async () => {
    if (!problemDescription.trim() && !uploadedImage) return;
    setIsLoading(true);
    const queryStr = [photoFocusHint, problemDescription].filter(Boolean).join(' — ') || 'Hardware failure visual inspection';
    try {
      const res = await apiService.runAIDiagnosis({
        device_id: selectedDevice,
        query: queryStr,
        problem: queryStr,
        images: uploadedImage ? [uploadedImage] : undefined
      });
      setDiagnosisResult(res);
    } catch (err) {
      console.error('Diagnosis failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const commonSymptomChips = [
    'Phone is overheating and draining battery fast',
    'Screen shattered and touch digitizer unresponsive',
    'USB-C port loose with intermittent fast charging',
    'Device shut down suddenly at 15% state-of-charge',
    'Liquid contact with sticky volume rocker'
  ];

  return (
    <div className="w-full h-full bg-studio-bg font-ui select-none overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Navigation Breadcrumb */}
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-mono text-studio-muted hover:text-studio-accent transition-colors group mb-2"
          >
            <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Diagnosis</span>
          </button>
        )}

        {/* Header Block matching Reference Moodboard */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-studio-text tracking-tight">
              Diagnose Your Device
            </h1>
            <p className="text-xs sm:text-sm text-studio-muted mt-1">
              Describe the issue or upload a photo for multimodal hardware failure localization.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-studio-muted">Device:</span>
            <select
              value={selectedDevice}
              onChange={(e) => setSelectedDevice(e.target.value)}
              className="bg-white border border-studio-border rounded-xl px-3 py-1.5 text-xs text-studio-text font-semibold focus:outline-none focus:border-studio-accent shadow-xs cursor-pointer"
            >
              {DEVICE_OPTIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Input & Graphic Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left / Center Column: Diagnostic Input Form */}
          <div className="lg:col-span-7 bg-white border border-studio-border rounded-3xl p-6 sm:p-7 shadow-card space-y-5">
            
            {/* Mode Switcher Tabs */}
            <div className="flex items-center gap-2 p-1 bg-studio-surfaceSecondary rounded-2xl w-fit border border-studio-border">
              <button
                onClick={() => setActiveTab('text')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'text'
                    ? 'bg-white text-studio-text shadow-sm border border-studio-border/50'
                    : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                Text Input
              </button>
              <button
                onClick={() => setActiveTab('photo')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'photo'
                    ? 'bg-white text-studio-text shadow-sm border border-studio-border/50'
                    : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                Upload Photo
              </button>
            </div>

            {/* Tab 1: Text Description Input */}
            {activeTab === 'text' && (
              <div className="space-y-3">
                <div className="relative">
                  <textarea
                    rows={4}
                    maxLength={500}
                    placeholder="E.g. My phone is not charging, back cover feels hot to touch..."
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                    className="w-full bg-studio-surfaceSecondary/60 border border-studio-border rounded-2xl p-4 text-xs sm:text-sm text-studio-text placeholder-studio-muted focus:outline-none focus:border-studio-accent focus:bg-white transition-all shadow-subtle resize-none"
                  />
                  <span className="absolute bottom-3 right-4 text-[10px] font-mono text-studio-muted">
                    {problemDescription.length}/500
                  </span>
                </div>

                {/* Quick Symptom Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {commonSymptomChips.map((chip, i) => (
                    <button
                      key={i}
                      onClick={() => setProblemDescription(chip)}
                      className="text-[11px] font-mono px-3 py-1.5 rounded-lg bg-studio-surfaceSecondary hover:bg-studio-accent/10 hover:text-studio-accent border border-studio-border text-studio-muted transition-all shadow-xs fm-variant-secondary"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 2 / Additional: Swish Scan uploader + Focus selector */}
            {(activeTab === 'photo' || uploadedImage) && (
              <div className="space-y-3">
                <SwishScanUploader
                  image={uploadedImage}
                  fileName={imageFileName}
                  isAnalyzing={isLoading}
                  scanComplete={Boolean(diagnosisResult)}
                  onFile={handleFileChange}
                  onScan={handleStartDiagnosis}
                  onRemove={() => {
                    setUploadedImage(null);
                    setImageFileName('');
                    setDiagnosisResult(null);
                  }}
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono uppercase text-studio-muted font-bold mr-1">Focus:</span>
                  {[
                    { label: 'Auto-Detect', value: '' },
                    { label: 'Cracked Screen', value: 'cracked display glass' },
                    { label: 'Swollen Battery', value: 'swollen battery bulge' },
                    { label: 'Charging Port', value: 'usb charging port damaged' },
                    { label: 'Liquid Damage', value: 'liquid corrosion oxidation' },
                    { label: 'Camera Lens', value: 'camera lens damage' }
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setPhotoFocusHint(item.value)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-all ${
                        photoFocusHint === item.value
                          ? 'bg-studio-accent text-white border-studio-accent'
                          : 'bg-studio-surfaceSecondary text-studio-muted border-studio-border hover:text-studio-text'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Submit Action Button */}
            <button
              onClick={handleStartDiagnosis}
              disabled={isLoading || (!problemDescription.trim() && !uploadedImage)}
              className="w-full py-3.5 rounded-2xl bg-studio-accent hover:bg-studio-accentHover disabled:opacity-40 text-white font-bold text-xs sm:text-sm tracking-wide shadow-glow-blue flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] fm-variant-primary"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Analyzing Hardware with Gemini AI...</span>
                </>
              ) : (
                <>
                  <span>Start Diagnosis</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Right Column: Visual Shield Graphic matching Reference Moodboard */}
          <div className="lg:col-span-5 bg-gradient-to-b from-studio-surface to-studio-surfaceSecondary border border-studio-border rounded-3xl p-8 shadow-card flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[360px]">
            {/* Ambient Background Aura */}
            <div className="absolute w-64 h-64 rounded-full bg-studio-accent/15 blur-3xl pointer-events-none" />

            {/* Graphic Illustration */}
            <div className="relative w-44 h-64 flex items-center justify-center mb-4">
              <div className="w-36 h-56 rounded-3xl bg-studio-dark border-4 border-studio-darkBorder shadow-2xl flex flex-col items-center justify-center p-3 relative transform rotate-6 hover:rotate-0 transition-transform duration-500">
                {/* Screen content */}
                <div className="w-full h-full rounded-2xl bg-gradient-to-b from-studio-accent/20 to-studio-dark flex flex-col items-center justify-center p-3 border border-studio-accent/30">
                  <div className="w-12 h-12 rounded-2xl bg-studio-accent/20 border border-studio-accent/40 text-studio-accent-bright flex items-center justify-center mb-2 animate-pulse">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono text-studio-accent-bright font-bold uppercase tracking-wider">
                    SCAN ENGINE
                  </span>
                </div>

                {/* Earpiece slit */}
                <div className="absolute top-2 w-10 h-1 bg-studio-darkBorder rounded-full" />
              </div>

              {/* Floating Shield Badge */}
              <div className="absolute -bottom-2 -left-2 p-3 rounded-2xl bg-white/95 backdrop-blur-sm border border-studio-border shadow-card flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-studio-success" />
                <div className="text-left">
                  <span className="text-[10px] font-mono uppercase text-studio-muted block font-bold">Verification</span>
                  <span className="text-xs font-bold text-studio-text">OEM Grounded</span>
                </div>
              </div>
            </div>

            <h3 className="text-sm font-bold text-studio-text mt-2">
              Hardware-Level Diagnostics
            </h3>
            <p className="text-xs text-studio-muted font-mono max-w-xs mt-1">
              Cross-references thermal limits, battery impedance, and 3D exploded components for {selectedDevice}.
            </p>
          </div>
        </div>

        {/* Diagnosis Results Section */}
        {diagnosisResult && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5 pt-4"
          >
            {/* 1. Header Card */}
            <div className="p-6 rounded-3xl bg-white border border-studio-border shadow-card flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className="text-[10px] font-mono uppercase font-bold px-2.5 py-0.5 rounded-full bg-studio-surfaceSecondary text-studio-muted border border-studio-border">
                    {diagnosisResult.device || diagnosisResult.device_name}
                  </span>
                  <span className="text-[10px] font-mono uppercase font-bold px-2.5 py-0.5 rounded-full bg-studio-success/10 text-studio-success border border-studio-success/30">
                    STATUS: {(diagnosisResult.diagnosis_status || 'possible_cause_found').replace(/_/g, ' ').toUpperCase()}
                  </span>
                  {diagnosisResult.confidence_level && (
                    <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/30">
                      CONFIDENCE: {diagnosisResult.confidence_level}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-studio-text">
                  {diagnosisResult.problem || diagnosisResult.query_analyzed || 'Hardware Failure Assessment'}
                </h3>
              </div>

              {diagnosisResult.relevant_component_ids && diagnosisResult.relevant_component_ids.length > 0 && onInspectIn3D && (
                <button
                  onClick={() => onInspectIn3D(diagnosisResult.device_id || selectedDevice, diagnosisResult.relevant_component_ids![0])}
                  className="px-5 py-3 rounded-2xl bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs tracking-wide shadow-glow-blue flex items-center gap-2 transition-all transform hover:scale-[1.02] fm-variant-primary"
                >
                  <Box className="w-4 h-4 fill-current" />
                  <span>Inspect {diagnosisResult.relevant_component_ids[0]} in 3D &rarr;</span>
                </button>
              )}
            </div>

            {/* 1B. Multimodal Visual Observations & Required Tools */}
            {((diagnosisResult.image_observations && diagnosisResult.image_observations.length > 0) ||
              (diagnosisResult.required_tools && diagnosisResult.required_tools.length > 0)) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {diagnosisResult.image_observations && diagnosisResult.image_observations.length > 0 && (
                  <div className="p-5 rounded-3xl bg-white border border-studio-border shadow-card space-y-2.5">
                    <span className="text-xs font-mono uppercase text-studio-muted font-bold tracking-wide flex items-center gap-2">
                      <Eye className="w-4 h-4 text-studio-accent" />
                      <span>Multimodal Photo Observations</span>
                    </span>
                    <ul className="space-y-1.5 text-xs font-mono text-studio-text">
                      {diagnosisResult.image_observations.map((obs, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-studio-accent shrink-0 mt-1.5" />
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {diagnosisResult.required_tools && diagnosisResult.required_tools.length > 0 && (
                  <div className="p-5 rounded-3xl bg-white border border-studio-border shadow-card space-y-2.5">
                    <span className="text-xs font-mono uppercase text-studio-muted font-bold tracking-wide flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-studio-accent" />
                      <span>Required Service Tools</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {diagnosisResult.required_tools.map((tool, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-studio-surfaceSecondary border border-studio-border text-xs font-mono text-studio-text"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. Possible Causes with Confidence Bars */}
            <div className="bg-white border border-studio-border rounded-3xl p-6 shadow-card space-y-4">
              <span className="text-xs font-mono uppercase text-studio-muted font-bold tracking-wide flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-studio-warning" />
                <span>Identified Failure Mechanisms</span>
              </span>

              <div className="space-y-3">
                {diagnosisResult.possible_causes && diagnosisResult.possible_causes.length > 0 ? (
                  diagnosisResult.possible_causes.map((c, idx) => {
                    const confPct = Math.round((c.confidence || 0.6) * 100);
                    return (
                      <div key={idx} className="p-4 rounded-2xl bg-studio-surfaceSecondary/60 border border-studio-border space-y-2">
                        <div className="flex items-center justify-between gap-3">
                          <h4 className="text-xs sm:text-sm font-bold text-studio-text">
                            {c.cause}
                          </h4>
                          <span className="text-xs font-mono font-bold text-studio-accent">
                            {confPct}%
                          </span>
                        </div>

                        {c.evidence && c.evidence.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono uppercase text-studio-muted font-bold block">
                              Evidence:
                            </span>
                            <ul className="text-xs font-mono text-studio-muted space-y-0.5">
                              {c.evidence.map((ev, eIdx) => (
                                <li key={eIdx} className="flex items-start gap-1.5 text-studio-text">
                                  <span className="text-studio-accent font-bold">&bull;</span>
                                  <span>{ev}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  diagnosisResult.probable_causes && diagnosisResult.probable_causes.map((cause, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-studio-surfaceSecondary border border-studio-border text-xs text-studio-text">
                      {cause}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 3. Recommended Checks & Safety Warnings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Checks */}
              <div className="p-5 rounded-3xl bg-white border border-studio-border shadow-card space-y-3">
                <span className="text-xs font-mono uppercase text-studio-muted font-bold tracking-wide flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-studio-accent" />
                  <span>Recommended Diagnostic Checks</span>
                </span>
                <ul className="space-y-2 text-xs font-mono text-studio-text">
                  {(diagnosisResult.recommended_checks || diagnosisResult.diagnostic_checklist || []).map((chk, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-studio-accent shrink-0 mt-1.5" />
                      <span>{chk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Safety */}
              <div className="p-5 rounded-3xl bg-rose-50 border border-rose-200 shadow-card space-y-3">
                <span className="text-xs font-mono uppercase text-rose-800 font-bold tracking-wide flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>Safety Hazards & Warnings</span>
                </span>
                <ul className="space-y-2 text-xs font-mono text-rose-900">
                  {(diagnosisResult.safety_warnings || diagnosisResult.safety_precautions?.map(s => s.content) || []).map((w, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-bold">&bull;</span>
                      <span>{typeof w === 'string' ? w : (w as any).content}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 4. Repair Guide CTA */}
            {diagnosisResult.recommended_guide && onOpenGuide && (
              <div className="p-5 rounded-3xl bg-white border border-studio-border shadow-card flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase text-studio-accent font-bold block">
                    Verified Repair Procedure
                  </span>
                  <h4 className="text-sm font-bold text-studio-text mt-0.5">
                    {diagnosisResult.recommended_guide.title}
                  </h4>
                  <span className="text-xs text-studio-muted font-mono">
                    {diagnosisResult.recommended_guide.difficulty} &bull; {diagnosisResult.recommended_guide.estimated_time}
                  </span>
                </div>
                <button
                  onClick={() => onOpenGuide(diagnosisResult.recommended_guide!.id)}
                  className="px-4 py-2 rounded-xl bg-studio-accent hover:bg-studio-accentHover text-xs font-bold text-white transition-colors flex items-center gap-1.5 shadow-xs fm-variant-primary"
                >
                  <span>Open Guide</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

          </motion.div>
        )}

      </div>
    </div>
  );
};

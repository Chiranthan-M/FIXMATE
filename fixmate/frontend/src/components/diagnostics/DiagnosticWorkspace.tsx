import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ShieldAlert,
  Wrench,
  Zap,
  Battery,
  Cpu,
  Camera,
  Layers,
  Volume2,
  Eye,
  EyeOff,
  RotateCcw,
  Box,
  ChevronRight,
  Sparkles,
  Info,
  ArrowRight,
  Check
} from 'lucide-react';
import {
  DiagnosticHardwareStage3D,
  type DiagnosticCameraPreset
} from './DiagnosticHardwareStage3D';
import { BoardviewWorkspace } from '../repair/BoardviewWorkspace';
import { WebSerialTelemetryCard } from '../repair/WebSerialTelemetryCard';
import { CommunityQuirksPanel } from '../repair/CommunityQuirksPanel';
import {
  LiveHardwareTestSuite,
  HARDWARE_CHECKS,
  type HardwareCheckId,
  type HardwareCheckRecord
} from './LiveHardwareTestSuite';
import { UsedPhoneInspectionChecklist } from './UsedPhoneInspectionChecklist';
import { CATALOG_DEVICE_DATA } from '../../data/catalogRepairProfiles';
import {
  apiService,
  DiagnosticTestItem,
  DiagnosisCaseData,
  DeviceSummary,
  DeviceComponentData
} from '../../services/api';

const CATALOG_DEVICE_OPTIONS = Object.values(CATALOG_DEVICE_DATA)
  .map((d) => ({
    id: d.id,
    label: `${d.brand ? `${d.brand} ` : ''}${d.name}${d.modelNumber ? ` (${d.modelNumber})` : ''}`,
  }))
  .sort((a, b) => a.label.localeCompare(b.label));

interface Props {
  initialDeviceId?: string;
  onOpenRepairGuide?: (guideId: string) => void;
  onBackTo3DStudio?: () => void;
}

export const DiagnosticWorkspace: React.FC<Props> = ({
  initialDeviceId = 'apple-iphone-16-pro',
  onOpenRepairGuide,
  onBackTo3DStudio
}) => {
  // Device Selection
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(initialDeviceId);
  const [devicesList, setDevicesList] = useState<DeviceSummary[]>([]);
  const [deviceComponents, setDeviceComponents] = useState<DeviceComponentData[]>([]);
  const [variantCode, setVariantCode] = useState<string>('A3297 (Global SIM)');

  // Active Workspace Mode
  const [diagMode, setDiagMode] = useState<'self-test' | 'checklist' | 'bench' | 'boardview' | 'quirks'>('self-test');
  const [progress01, setProgress01] = useState<number>(0.35); // 35% exploded for clear component viewing
  const [selectedComponentKey, setSelectedComponentKey] = useState<string>('battery');
  const [isolatedComponentKey, setIsolatedComponentKey] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<DiagnosticCameraPreset>('hero');
  const [focusNonce, setFocusNonce] = useState<number>(0);
  const [resetNonce, setResetNonce] = useState<number>(0);

  // Diagnostics State
  const [problemCategory, setProblemCategory] = useState<string>('battery_power');
  const [symptomText, setSymptomText] = useState<string>('Device shuts down abruptly below 20% charge under load');
  const [diagnosticTests, setDiagnosticTests] = useState<DiagnosticTestItem[]>([]);
  const [testResults, setTestResults] = useState<Record<string, { status: 'PASS' | 'FAIL' | 'INCONCLUSIVE'; value: string; observation: string }>>({
    'batt-capacity-cycle': {
      status: 'FAIL',
      value: '71.4% Capacity (Voltage sag to 3.12V)',
      observation: 'Severe internal impedance rise detected. Capacity is 71.4%, well below the 80% OEM threshold.'
    }
  });
  const [isTechnicianMode, setIsTechnicianMode] = useState<boolean>(true);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisCaseData | null>(null);

  // Active diagnostic statuses for 3D overlay
  const [statusOverlayMap, setStatusOverlayMap] = useState<Record<string, string>>({
    'battery': 'CONFIRMED_FAILED',
    'charging-port': 'HEALTHY_PASSED',
    'motherboard': 'SUSPECTED'
  });

  const syncLiveTestsToEngine = (records: Record<HardwareCheckId, HardwareCheckRecord>) => {
    const nextOverlay: Record<string, string> = {};
    const nextTestResults = { ...testResults };

    HARDWARE_CHECKS.forEach((meta) => {
      const rec = records[meta.id];
      if (!rec) return;
      if (rec.status === 'failed') {
        nextOverlay[meta.componentKey] = 'CONFIRMED_FAILED';
        nextTestResults[meta.backendTestId] = {
          status: 'FAIL',
          value: rec.measuredValue,
          observation: rec.observation
        };
      } else if (rec.status === 'passed') {
        if (nextOverlay[meta.componentKey] !== 'CONFIRMED_FAILED') {
          nextOverlay[meta.componentKey] = 'HEALTHY_PASSED';
        }
        nextTestResults[meta.backendTestId] = {
          status: 'PASS',
          value: rec.measuredValue,
          observation: rec.observation
        };
      }
    });

    if (Object.keys(nextOverlay).length > 0) {
      setStatusOverlayMap((prev) => ({ ...prev, ...nextOverlay }));
    }
    setTestResults(nextTestResults);
  };

  // Load device catalog on mount
  useEffect(() => {
    apiService.getDevices().then((devs) => {
      setDevicesList(devs);
    });
  }, []);

  // Load device components & diagnostic tests when device changes
  useEffect(() => {
    apiService.getDeviceDetail(selectedDeviceId).then((detail) => {
      if (detail && detail.components) {
        setDeviceComponents(detail.components);
      }
    });

    apiService.getDeviceDiagnosticTests(selectedDeviceId).then((tests) => {
      if (tests.length > 0) {
        setDiagnosticTests(tests);
      } else {
        apiService.getAllDiagnosticTests().then(setDiagnosticTests);
      }
    });
  }, [selectedDeviceId]);

  const focusComponentIn3D = (componentKey: string) => {
    setSelectedComponentKey(componentKey);
    setProgress01((prev) => (prev < 0.25 ? 0.42 : prev));
    setFocusNonce((n) => n + 1);
  };

  // Execute Evidence-Based Diagnostic Engine
  const handleRunEvaluation = async (autoFocusCamera = true) => {
    setIsEvaluating(true);
    const testsArray = Object.entries(testResults).map(([test_id, data]) => ({
      test_id,
      status: data.status,
      value: data.value,
      observation: data.observation
    }));

    const result = await apiService.evaluateDiagnosis({
      device_id: selectedDeviceId,
      device_variant: variantCode,
      symptom: symptomText,
      tests_conducted: testsArray,
      user_id: isTechnicianMode ? 'lead-bench-tech' : 'verified-user'
    });

    if (result) {
      setDiagnosisResult(result);
      // Map candidate statuses to 3D mesh overlay dictionary
      const newStatusMap: Record<string, string> = {};
      result.candidate_components.forEach((c) => {
        newStatusMap[c.component_key] = c.status;
      });
      setStatusOverlayMap(newStatusMap);

      // Focus on top confirmed or suspected component
      const topCand = result.candidate_components[0];
      if (topCand) {
        if (autoFocusCamera) {
          focusComponentIn3D(topCand.component_key);
        } else {
          setSelectedComponentKey(topCand.component_key);
        }
      }
    }
    setIsEvaluating(false);
  };

  const candidateKeys = useMemo(
    () =>
      Array.from(
        new Set([
          ...deviceComponents.map((c) => c.component_key),
          ...(diagnosisResult?.candidate_components.map((c) => c.component_key) || [])
        ])
      ),
    [deviceComponents, diagnosisResult]
  );

  // Run evaluation on initial load without overriding the default hero camera
  useEffect(() => {
    handleRunEvaluation(false);
  }, [selectedDeviceId]);

  // Helper for status badge styling
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRMED_FAILED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-studio-danger/15 text-studio-danger-ink border border-studio-danger/30 whitespace-nowrap shrink-0">
            <XCircle className="w-3.5 h-3.5 text-studio-danger-ink shrink-0" />
            <span>CONFIRMED FAILED</span>
          </span>
        );
      case 'SUSPECTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-studio-warning/15 text-studio-warning-ink border border-studio-warning/30 whitespace-nowrap shrink-0">
            <AlertTriangle className="w-3.5 h-3.5 text-studio-warning-ink shrink-0" />
            <span>SUSPECTED</span>
          </span>
        );
      case 'HEALTHY_PASSED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-studio-success/15 text-studio-success-ink border border-studio-success/30 whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-studio-success-ink shrink-0" />
            <span>HEALTHY / PASSED</span>
          </span>
        );
      case 'INCONCLUSIVE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-studio-accent/15 text-studio-accent-ink border border-studio-accent/30 whitespace-nowrap shrink-0">
            <HelpCircle className="w-3.5 h-3.5 text-studio-accent-ink shrink-0" />
            <span>INCONCLUSIVE</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-studio-subtle/15 text-studio-muted border border-studio-borderHover/30 whitespace-nowrap shrink-0">
            <span>NOT TESTED</span>
          </span>
        );
    }
  };

  const selectedCompData = deviceComponents.find((c) => c.component_key === selectedComponentKey);
  const selectedCandidate = diagnosisResult?.candidate_components.find(
    (c) => c.component_key === selectedComponentKey
  );

  return (
    <div className="w-full h-full flex flex-col bg-studio-bg text-studio-text overflow-y-auto font-ui">
      {/* Top Breadcrumb & Status Bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-studio-border shrink-0 text-xs select-none shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-13 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-bold text-studio-text flex items-center gap-1.5 whitespace-nowrap">
              <Activity className="w-4 h-4 text-studio-accent shrink-0" />
              <span>Diagnostics</span>
            </span>
            <span className="text-studio-muted">/</span>
            <select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              aria-label="Select device for diagnostics"
              className="bg-studio-surface border border-studio-border rounded-lg px-2.5 py-1 text-[11px] font-semibold text-studio-text focus:outline-none focus:border-studio-accent max-w-[210px] truncate cursor-pointer"
            >
              {CATALOG_DEVICE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {/* Clean 5-Mode Diagnostics Switcher */}
            <div className="inline-flex rounded-full border border-studio-border bg-studio-surface p-0.5 text-[11px] font-semibold overflow-x-auto max-w-full">
              {[
                { id: 'self-test' as const, label: 'Self-Test Suite' },
                { id: 'checklist' as const, label: 'Used-Phone Checklist' },
                { id: 'bench' as const, label: '3D Fault Bench' },
                { id: 'boardview' as const, label: 'PCB Boardview' },
                { id: 'quirks' as const, label: 'IC Quirks' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDiagMode(t.id)}
                  className={`px-3 py-1 rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                    diagMode === t.id ? 'bg-studio-accent text-white shadow-xs' : 'text-studio-muted hover:text-studio-text'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {diagMode === 'bench' && (
              <button
                onClick={() => setIsTechnicianMode(!isTechnicianMode)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all duration-200 shadow-xs cursor-pointer whitespace-nowrap fm-variant-secondary ${
                  isTechnicianMode
                    ? 'bg-studio-accent/10 text-studio-accent-ink border border-studio-accent/30 hover:bg-studio-accent/15'
                    : 'bg-white text-studio-muted border border-studio-border hover:text-studio-text hover:border-studio-muted'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xl:inline">{isTechnicianMode ? 'Technician Mode' : 'User Mode'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mode 1: Interactive Hardware Self-Test Suite */}
      {diagMode === 'self-test' && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
          <LiveHardwareTestSuite
            deviceId={selectedDeviceId}
            deviceName={
              CATALOG_DEVICE_OPTIONS.find((opt) => opt.id === selectedDeviceId)?.label || selectedDeviceId
            }
            onSyncTo3DAndEngine={syncLiveTestsToEngine}
            onOpen3DBench={() => setDiagMode('bench')}
          />
        </div>
      )}

      {/* Mode 2: Used-Phone Physical & Ownership Checklist */}
      {diagMode === 'checklist' && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
          <UsedPhoneInspectionChecklist
            deviceName={
              CATALOG_DEVICE_OPTIONS.find((opt) => opt.id === selectedDeviceId)?.label || selectedDeviceId
            }
            onJumpTo3DBench={() => setDiagMode('bench')}
          />
        </div>
      )}

      {/* Mode 4: PCB Boardview */}
      {diagMode === 'boardview' && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
          <BoardviewWorkspace deviceId={selectedDeviceId} />
        </div>
      )}

      {/* Mode 5: Known IC Quirks */}
      {diagMode === 'quirks' && (
        <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
          <CommunityQuirksPanel
            deviceId={selectedDeviceId}
            onJumpToBoardview={() => setDiagMode('boardview')}
          />
        </div>
      )}

      {/* Mode 3: Focused 3D Fault Bench */}
      {diagMode === 'bench' && (
      <>
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        <WebSerialTelemetryCard
          onApplyEvidence={(sample) => {
            setTestResults((prev) => ({
              ...prev,
              [sample.testId]: {
                status: sample.status,
                value: sample.value,
                observation: sample.observation,
              },
            }));
          }}
        />
        <div className="grid grid-cols-1 lg:grid-cols-[330px_minmax(0,1fr)_350px] gap-5 items-start">
          {/* LEFT COLUMN: Problem Checklist & Diagnostic Test Runner */}
          <div className="flex flex-col gap-4">
          {/* Device & Variant Picker */}
          <div className="bg-white border border-studio-border rounded-xl p-4 shadow-xs">
            <h3 className="text-xs font-bold text-studio-text uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Box className="w-3.5 h-3.5 text-studio-accent" />
              Device Hardware Profile
            </h3>
            <div className="space-y-2">
              <div>
                <label className="text-[11px] text-studio-muted font-medium mb-1 block">Device Model</label>
                <select
                  value={selectedDeviceId}
                  onChange={(e) => setSelectedDeviceId(e.target.value)}
                  className="w-full bg-studio-surface border border-studio-border rounded-lg px-2.5 py-1.5 text-xs text-studio-text focus:outline-none focus:border-studio-accent"
                >
                  {CATALOG_DEVICE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] text-studio-muted font-medium mb-1 block">Regional Variant</label>
                <select
                  value={variantCode}
                  onChange={(e) => setVariantCode(e.target.value)}
                  className="w-full bg-studio-surface border border-studio-border rounded-lg px-2.5 py-1.5 text-xs text-studio-text focus:outline-none focus:border-studio-accent"
                >
                  <option value="A3297 (Global SIM)">A3297 — Global (Physical Nano-SIM + eSIM)</option>
                  <option value="A3081 (US eSIM)">A3081 — United States (Dual eSIM Only, No SIM Slot)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Problem Category & Symptom Input */}
          <div className="bg-white border border-studio-border rounded-xl p-4 shadow-xs">
            <h3 className="text-xs font-bold text-studio-text uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-studio-warning" />
              Symptom Survey
            </h3>

            <div className="space-y-2.5">
              <div>
                <label className="text-[11px] text-studio-muted font-medium mb-1 block">Symptom Category</label>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    { id: 'battery_power', label: 'Battery / Power', icon: Battery },
                    { id: 'charging', label: 'USB Charging', icon: Zap },
                    { id: 'display_touch', label: 'Display & Touch', icon: Layers },
                    { id: 'camera', label: 'Camera System', icon: Camera },
                    { id: 'audio', label: 'Speaker / Mic', icon: Volume2 },
                    { id: 'motherboard', label: 'Logic Board', icon: Cpu }
                  ].map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setProblemCategory(cat.id)}
                        className={`p-2 rounded-lg text-left flex items-center gap-1.5 transition-all duration-200 text-xs shadow-xs cursor-pointer whitespace-nowrap ${
                          problemCategory === cat.id
                            ? 'bg-studio-accent text-white font-semibold'
                            : 'bg-studio-surface text-studio-muted hover:text-studio-text hover:border-studio-muted border border-studio-border'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[11px] text-studio-muted font-medium mb-1 block">Reported Symptom</label>
                <textarea
                  value={symptomText}
                  onChange={(e) => setSymptomText(e.target.value)}
                  rows={2}
                  className="w-full bg-studio-surface border border-studio-border rounded-lg p-2 text-xs text-studio-text placeholder-studio-muted focus:outline-none focus:border-studio-accent resize-none font-sans"
                  placeholder="Describe failure behavior..."
                />
              </div>
            </div>
          </div>

          {/* Diagnostic Test Checklist & Runner */}
          <div className="bg-white border border-studio-border rounded-xl p-4 shadow-xs flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-studio-text uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-studio-success" />
                Diagnostic Test Execution
              </h3>
              <span className="text-[10.5px] text-studio-muted font-mono">
                {Object.keys(testResults).length} Tested
              </span>
            </div>

            <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1">
              {diagnosticTests
                .filter((t) => isTechnicianMode || !t.is_technician_only)
                .map((test) => {
                  const currentResult = testResults[test.id];
                  return (
                    <div
                      key={test.id}
                      className={`p-3 rounded-lg border text-xs transition-all shadow-xs ${
                        currentResult?.status === 'FAIL'
                          ? 'bg-studio-danger/10 border-studio-danger/30'
                          : currentResult?.status === 'PASS'
                          ? 'bg-studio-success/10 border-studio-success/30'
                          : 'bg-studio-surface border-studio-border'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="font-semibold text-studio-text tracking-tight leading-snug">
                          {test.name}
                        </div>
                        {test.is_technician_only && (
                          <span className="text-[10.5px] uppercase font-mono px-1 py-0.5 rounded bg-studio-accent/10 text-studio-accent-ink border border-studio-accent/30 shrink-0 font-medium">
                            PRO TECH
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-studio-muted mb-2 line-clamp-2">
                        {test.procedure}
                      </p>

                      {/* Test Outcome Selector */}
                      <div className="flex items-center gap-1.5 mb-2">
                        <button
                          onClick={() => {
                            setTestResults((prev) => ({
                              ...prev,
                              [test.id]: {
                                status: 'PASS',
                                value: currentResult?.value || 'Nominal readings',
                                observation: 'Verified within normal operating tolerances.'
                              }
                            }));
                          }}
                          className={`flex-1 py-1 rounded text-[11px] font-semibold flex items-center justify-center gap-1 transition-all shadow-xs ${
                            currentResult?.status === 'PASS'
                              ? 'bg-studio-success-solid text-white'
                              : 'bg-white border border-studio-border text-studio-text hover:bg-studio-surfaceSecondary'
                          }`}
                        >
                          <Check className="w-3 h-3" /> Pass
                        </button>

                        <button
                          onClick={() => {
                            setTestResults((prev) => ({
                              ...prev,
                              [test.id]: {
                                status: 'FAIL',
                                value: currentResult?.value || 'Exceeded failure threshold',
                                observation: test.failure_indication
                              }
                            }));
                          }}
                          className={`flex-1 py-1 rounded text-[11px] font-semibold flex items-center justify-center gap-1 transition-all shadow-xs ${
                            currentResult?.status === 'FAIL'
                              ? 'bg-rose-600 text-white'
                              : 'bg-white border border-studio-border text-studio-text hover:bg-studio-surfaceSecondary'
                          }`}
                        >
                          <XCircle className="w-3 h-3" /> Fail
                        </button>

                        <button
                          onClick={() => {
                            setTestResults((prev) => {
                              const updated = { ...prev };
                              delete updated[test.id];
                              return updated;
                            });
                          }}
                          className="px-2 py-1 rounded text-[11px] bg-white border border-studio-border text-studio-muted hover:text-studio-text shadow-xs"
                          title="Reset test"
                        >
                          Reset
                        </button>
                      </div>

                      {/* Measurement Input */}
                      {currentResult && (
                        <input
                          type="text"
                          value={currentResult.value}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTestResults((prev) => ({
                              ...prev,
                              [test.id]: { ...prev[test.id], value: val }
                            }));
                          }}
                          placeholder="Measured Value (e.g. 0.02A, 3.12V)"
                          className="w-full bg-white border border-studio-border rounded px-2 py-1 text-[11px] text-studio-accent-ink font-mono focus:outline-none focus:border-studio-accent shadow-xs"
                        />
                      )}
                    </div>
                  );
                })}
            </div>

            {/* Run Engine Button */}
            <button
              onClick={() => handleRunEvaluation(true)}
              disabled={isEvaluating}
              className="mt-3 w-full h-11 px-5 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs flex items-center justify-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_22px_-12px_rgb(var(--studio-accent)/0.7)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer disabled:opacity-50 fm-variant-primary"
            >
              <Sparkles className="w-4 h-4 text-white shrink-0" />
              <span>{isEvaluating ? 'Evaluating Evidence...' : 'Run Evidence-Based Engine'}</span>
            </button>
          </div>
        </div>

        {/* CENTER COLUMN: 3D Hardware Viewport with Diagnostic Overlays */}
        <div className="h-[520px] lg:h-[560px] lg:sticky lg:top-16 flex flex-col relative rounded-2xl bg-gradient-to-b from-studio-surface via-white to-studio-surfaceSecondary border border-studio-border overflow-hidden shadow-xs">
          {/* Top 3D Control Bar Overlay */}
          <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
            {/* Camera Presets & Focus Indicator */}
            <div className="flex items-center gap-1.5 pointer-events-auto min-w-0">
              <div className="flex items-center gap-0.5 p-1 bg-white/95 backdrop-blur-md border border-studio-border rounded-full shadow-xs text-[11px] font-semibold shrink-0">
                {(['hero', 'front', 'side', 'top'] as const).map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setCameraPreset(preset)}
                    className={`px-2.5 py-1 rounded-full capitalize transition-all duration-200 cursor-pointer ${
                      cameraPreset === preset
                        ? 'bg-studio-accent text-white shadow-xs'
                        : 'text-studio-muted hover:text-studio-text hover:bg-studio-surface'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {/* Isolation Button */}
              <button
                onClick={() => {
                  setIsolatedComponentKey(
                    isolatedComponentKey === selectedComponentKey ? null : selectedComponentKey
                  );
                }}
                title={
                  isolatedComponentKey === selectedComponentKey
                    ? `Show all components (currently isolating ${selectedComponentKey})`
                    : `Isolate ${selectedComponentKey}`
                }
                className={`px-2.5 py-1.5 rounded-full border text-[11px] font-semibold flex items-center gap-1 shadow-xs backdrop-blur-md transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  isolatedComponentKey === selectedComponentKey
                    ? 'bg-studio-warning/15 border-studio-warning/40 text-studio-warning-ink'
                    : 'bg-white/95 border-studio-border text-studio-muted hover:text-studio-text hover:border-studio-muted'
                }`}
              >
                {isolatedComponentKey === selectedComponentKey ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5 shrink-0" />
                    <span>Isolated</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>Isolate</span>
                  </>
                )}
              </button>
            </div>

            {/* Overall Diagnosis Status Pill */}
            {diagnosisResult && (
              <div className="pointer-events-auto shadow-xs shrink-0">
                {getStatusBadge(diagnosisResult.overall_status)}
              </div>
            )}
          </div>

          {/* 3D WebGL Canvas Container */}
          <div className="w-full flex-1 relative">
            <DiagnosticHardwareStage3D
              deviceId={selectedDeviceId}
              explode={progress01}
              cameraPreset={cameraPreset}
              selectedComponentKey={selectedComponentKey}
              isolatedComponentKey={isolatedComponentKey}
              statusOverlayMap={statusOverlayMap}
              candidateKeys={candidateKeys}
              focusNonce={focusNonce}
              resetNonce={resetNonce}
              onSelectComponent={setSelectedComponentKey}
            />
          </div>

          {/* Bottom Teardown Progress Slider Overlay */}
          <div className="absolute bottom-4 left-4 right-4 z-20 pointer-events-auto bg-white/95 backdrop-blur-md border border-studio-border px-4 py-3 rounded-2xl shadow-sm flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-mono text-studio-muted shrink-0">
              <Layers className="w-4 h-4 text-studio-accent shrink-0" />
              <span className="hidden sm:inline">TEARDOWN EXPLOSION</span>
              <span className="font-bold text-studio-accent-ink tabular-nums">{(progress01 * 100).toFixed(0)}%</span>
            </div>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={progress01}
              aria-label="Teardown explosion slider"
              onChange={(e) => setProgress01(parseFloat(e.target.value))}
              className="flex-1 accent-studio-accent h-1.5 bg-studio-surface rounded-lg cursor-pointer"
            />

            <button
              onClick={() => {
                setProgress01(0);
                setCameraPreset('hero');
                setResetNonce((n) => n + 1);
                setIsolatedComponentKey(null);
              }}
              className="p-2 rounded-full bg-studio-surface border border-studio-border text-studio-muted hover:text-studio-text hover:border-studio-muted transition-colors shadow-xs cursor-pointer"
              title="Reset to 0% Assembled"
              aria-label="Reset camera and explosion"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Component Inspector & AI Safety Rationale */}
        <div className="flex flex-col gap-4">
          {/* Selected Component Hardware Details */}
          <div className="bg-white border border-studio-border rounded-xl p-4 shadow-xs">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="text-[10.5px] uppercase font-mono px-1.5 py-0.5 rounded bg-studio-accent/10 text-studio-accent-ink border border-studio-accent/30 font-semibold">
                  {selectedCompData?.subsystem || 'subsystem'}
                </span>
                <h3 className="text-sm font-bold text-studio-text mt-1">
                  {selectedCompData?.name || selectedComponentKey}
                </h3>
              </div>
              {selectedCandidate && getStatusBadge(selectedCandidate.status)}
            </div>

            {/* Hardware Confidence & Provenance */}
            <div className="grid grid-cols-2 gap-2 mt-3 p-2 rounded-lg bg-studio-surface border border-studio-border text-[11px]">
              <div>
                <span className="text-studio-muted block">Confidence</span>
                <span className="font-mono font-bold text-studio-accent-ink uppercase">
                  {selectedCompData?.confidence_status || 'exact'}
                </span>
              </div>
              <div>
                <span className="text-studio-muted block">3D Accuracy</span>
                <span className="font-mono font-semibold text-studio-text">
                  {selectedCompData?.accuracy_level || 'VERIFIED_EXACT'}
                </span>
              </div>
              <div>
                <span className="text-studio-muted block">OEM Part Number</span>
                <span className="font-mono text-studio-text">
                  {selectedCompData?.oem_part_number || 'OEM Genuine'}
                </span>
              </div>
              <div>
                <span className="text-studio-muted block">Estimated Cost</span>
                <span className="font-mono font-bold text-studio-success-ink">
                  ${selectedCompData?.estimated_cost_usd || 99}.00
                </span>
              </div>
            </div>

            {/* Sourced Citation */}
            <div className="mt-2.5 text-[11px] text-studio-muted">
              <span className="font-semibold text-studio-text">Source: </span>
              {selectedCompData?.source_title || 'Apple Official Teardown Documentation A3297'}
            </div>
          </div>

          {/* Diagnostic Evidence & AI Grounded Rationale */}
          <div className="bg-white border border-studio-border rounded-xl p-4 shadow-xs flex-1">
            <h4 className="text-xs font-bold text-studio-text uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-studio-accent" />
              Diagnostic Evaluation
            </h4>

            {selectedCandidate ? (
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[11px] text-studio-muted font-medium block mb-1">
                    Inference Rationale:
                  </span>
                  <p className="text-studio-text bg-studio-surface p-2.5 rounded-lg border border-studio-border leading-relaxed text-[11px]">
                    {selectedCandidate.rationale}
                  </p>
                </div>

                {/* Supporting Evidence Items */}
                {selectedCandidate.supporting_evidence.length > 0 && (
                  <div>
                    <span className="text-[11px] text-studio-muted font-medium block mb-1">
                      Recorded Evidence:
                    </span>
                    <ul className="space-y-1">
                      {selectedCandidate.supporting_evidence.map((ev, i) => (
                        <li
                          key={i}
                          className="text-[11px] p-2 rounded bg-studio-surface border border-studio-border text-studio-accent-ink font-mono flex items-start gap-1.5"
                        >
                          <ChevronRight className="w-3 h-3 shrink-0 text-studio-accent mt-0.5" />
                          <span>{ev}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Next Recommended Action */}
                <div>
                  <span className="text-[11px] text-studio-muted font-medium block mb-1">
                    Next Recommended Step:
                  </span>
                  <div className="text-[11px] p-2 rounded bg-studio-accent/10 border border-studio-accent/30 text-studio-accent-ink font-medium">
                    {selectedCandidate.next_action}
                  </div>
                </div>

                {/* Safety Warning */}
                {selectedCandidate.safety_warnings.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-studio-warning/10 border border-studio-warning/30 text-studio-warning-ink text-[11px] flex items-start gap-2 shadow-xs">
                    <ShieldAlert className="w-4 h-4 shrink-0 text-studio-warning-ink mt-0.5" />
                    <div>
                      <span className="font-bold block">Safety Hazard Protocol:</span>
                      <span>{selectedCandidate.safety_warnings[0]}</span>
                    </div>
                  </div>
                )}

                {/* Direct Launch Repair Guide */}
                <button
                  onClick={() => {
                    if (onOpenRepairGuide) {
                      onOpenRepairGuide('iphone-16-pro-battery-replacement');
                    }
                  }}
                  className="w-full mt-2 h-11 px-5 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs flex items-center justify-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_22px_-12px_rgb(var(--studio-accent)/0.7)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <Wrench className="w-4 h-4 shrink-0" />
                  <span>Launch Synchronized Repair Guide</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            ) : (
              <div className="text-xs text-studio-muted text-center py-8">
                Select a component to inspect evidence and failure modes.
              </div>
            )}
          </div>
        </div>
        </div>

        {/* BOTTOM RESULTS: Ranked Candidate Component Table */}
        {diagnosisResult && (
          <div className="bg-white border border-studio-border rounded-2xl p-5 flex flex-col shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-studio-border">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-studio-text uppercase tracking-wider">
                  Ranked Diagnostic Candidates
                </span>
                <span className="text-[11px] font-mono text-studio-muted tabular-nums">
                  ({diagnosisResult.candidate_components.length} components evaluated)
                </span>
              </div>
              <span className="text-[11px] text-studio-muted font-mono">
                Click candidate to isolate & inspect in 3D
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-studio-border/80 text-studio-muted text-[11px] uppercase font-mono">
                    <th className="py-2.5 pr-4 font-semibold">Component</th>
                    <th className="py-2.5 pr-4 font-semibold">Subsystem</th>
                    <th className="py-2.5 pr-4 font-semibold">Status</th>
                    <th className="py-2.5 pr-4 font-semibold">Diagnosis Evidence & Rationale</th>
                    <th className="py-2.5 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-studio-border/40">
                  {diagnosisResult.candidate_components.slice(0, 5).map((cand) => (
                    <tr
                      key={cand.component_key}
                      onClick={() => focusComponentIn3D(cand.component_key)}
                      className={`cursor-pointer transition-colors ${
                        selectedComponentKey === cand.component_key
                          ? 'bg-studio-accent/10'
                          : 'hover:bg-studio-surface/70'
                      }`}
                    >
                      <td className="py-3 pr-4 font-semibold text-studio-text whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-studio-accent shrink-0" />
                          <span>{cand.name}</span>
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-studio-muted font-mono capitalize whitespace-nowrap">
                        {cand.subsystem}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">{getStatusBadge(cand.status)}</td>
                      <td className="py-3 pr-4 text-studio-muted max-w-md truncate">
                        {cand.rationale}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            focusComponentIn3D(cand.component_key);
                          }}
                          className="px-3 py-1 rounded-full text-[11px] font-semibold bg-studio-accent/15 text-studio-accent-ink hover:bg-studio-accent hover:text-white transition-all duration-200 cursor-pointer fm-variant-primary"
                        >
                          Inspect 3D
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      </>
      )}
    </div>
  );
};

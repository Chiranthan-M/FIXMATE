import React, { useState, useEffect } from 'react';
import { Activity, Gauge, TrendingUp, Info, Cpu, Zap, Thermometer, Wind } from 'lucide-react';
import type { FixMateFrame, SubsystemGroup } from '@fixmate/model';
import { calculateDeviceTelemetry, DeviceCategoryType, DeviceTelemetryState } from '../../services/simulationEngine';
import { studioColors, chartSeries } from '../../design-system';

interface Props {
  currentFrame: FixMateFrame;
  focusedSubsystem: SubsystemGroup | null;
  deviceId?: string;
  category?: string;
}

export const MetricsCharts: React.FC<Props> = ({
  currentFrame,
  focusedSubsystem,
  deviceId = 'apple-iphone-16-pro',
  category = 'smartphones'
}) => {
  const [activeTab, setActiveTab] = useState<'kinematics' | 'telemetry'>('kinematics');
  const [timeSec, setTimeSec] = useState(0);

  // Derive normalized category
  const resolvedCategory: DeviceCategoryType = (
    category.includes('laptop') ? 'laptops' :
    category.includes('gaming') ? 'gaming' :
    category.includes('camera') ? 'cameras' :
    category.includes('appliance') ? 'appliances' :
    category.includes('tablet') ? 'tablets' :
    category.includes('desktop') ? 'desktops' :
    category.includes('audio') ? 'audio' :
    category.includes('wearable') ? 'wearables' :
    'smartphones'
  );

  // Time ticker for dynamic live chart waveforms
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSec(prev => prev + 0.5);
    }, 500);
    return () => clearInterval(timer);
  }, []);

  const telemetry: DeviceTelemetryState = calculateDeviceTelemetry(
    deviceId,
    resolvedCategory,
    currentFrame.progress01,
    {
      workloadPercent: (currentFrame.tour && currentFrame.tour.timeSec > 0) ? 75 : 45,
      ambientTempC: 22.0,
      batteryLevelPercent: 82,
      chargingActive: currentFrame.progress01 < 0.1,
    },
    timeSec
  );

  const subsystemsList = Object.values(currentFrame.subsystems);
  const activeSubsystem = focusedSubsystem
    ? currentFrame.subsystems[focusedSubsystem]
    : null;

  return (
    <div className="flex flex-col gap-3 select-none font-ui">
      {/* Top Metric Mode Selector */}
      <div className="flex items-center justify-between p-1 bg-studio-surface border border-studio-border rounded-xl">
        <button
          onClick={() => setActiveTab('kinematics')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'kinematics'
              ? 'bg-white text-studio-text shadow-sm font-semibold'
              : 'text-studio-muted hover:text-studio-text'
          }`}
        >
          <Gauge className="w-3.5 h-3.5 text-studio-accent" />
          <span>Kinematic Stackup</span>
        </button>
        <button
          onClick={() => setActiveTab('telemetry')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'telemetry'
              ? 'bg-white text-studio-text shadow-sm font-semibold'
              : 'text-studio-muted hover:text-studio-text'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-studio-accent" />
          <span>Digital Twin</span>
        </button>
      </div>

      {/* MODE 1: KINEMATICS & DISPLACEMENT */}
      {activeTab === 'kinematics' && (
        <>
          {/* Chart 1: Subsystem Component Separation / Displacement in Millimeters (mm) */}
          <div className="bg-white border border-studio-border rounded-xl p-3.5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-studio-text">
                <Gauge className="w-3.5 h-3.5 text-studio-accent" />
                <span>Subsystem Separation Distance</span>
              </div>
              <div className="group relative flex items-center">
                <Info className="w-3 h-3 text-studio-muted cursor-help" />
                <div className="absolute right-0 bottom-full mb-1 hidden group-hover:block w-52 p-2 bg-white border border-studio-border text-[11px] text-studio-muted rounded shadow-md z-50">
                  <span className="font-semibold text-studio-text">Metric Definition:</span> Maximum Euclidean distance in millimeters (mm) from seated position:
                  <br /><code className="text-[10px] text-studio-accent">Δ = sqrt(dx² + dy² + dz²)</code>
                </div>
              </div>
            </div>

            {/* Headline metric */}
            <div className="flex items-baseline justify-between mb-3 px-1">
              <span className="text-xs text-studio-muted">
                {activeSubsystem ? activeSubsystem.name : 'Max Active Subsystem'}
              </span>
              <span className="text-lg font-mono font-bold text-studio-accent">
                {activeSubsystem
                  ? `${activeSubsystem.maxDisplacementMm.toFixed(1)} mm`
                  : `${currentFrame.metrics.maxComponentDisplacementMm.toFixed(1)} mm`}
              </span>
            </div>

            {/* Live Bar Chart */}
            <div className="space-y-1.5">
              {subsystemsList.filter(s => s.totalParts > 0).map(sub => {
                const isHighlight = focusedSubsystem === sub.id;
                const pct = Math.min(100, (sub.maxDisplacementMm / 50.0) * 100);
                return (
                  <div key={sub.id} className="flex items-center gap-2 text-[11px]">
                    <span className={`w-24 truncate font-medium ${isHighlight ? 'text-studio-accent font-bold' : 'text-studio-muted'}`}>
                      {sub.name.replace(' Assembly', '').replace(' System', '')}
                    </span>
                    <div className="flex-1 h-2 bg-studio-surface rounded-full overflow-hidden border border-studio-border">
                      <div
                        className={`h-full transition-all duration-300 rounded-full ${
                          isHighlight
                            ? 'bg-studio-accent'
                            : sub.maxDisplacementMm > 0
                            ? 'bg-studio-accent/70'
                            : 'bg-transparent'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-12 text-right font-mono text-[10px] text-studio-muted">
                      {sub.maxDisplacementMm.toFixed(1)}mm
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart 2: Kinematic Teardown Progress & Telemetry */}
          <div className="bg-white border border-studio-border rounded-xl p-3.5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-studio-text">
                <TrendingUp className="w-3.5 h-3.5 text-studio-accent" />
                <span>Kinematic Teardown Trajectory</span>
              </div>
              <span className="text-xs font-mono font-bold text-studio-accent">
                {currentFrame.metrics.partsDisplacedCount} / {currentFrame.metrics.partsTotalCount} Parts Extracted
              </span>
            </div>

            {/* Live SVG Waveform / Smoothstep Progress Curve */}
            <div className="h-16 w-full bg-studio-surface border border-studio-border rounded-lg relative overflow-hidden mb-2.5">
              <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                <line x1="0" y1="10" x2="100" y2="10" stroke={studioColors.border} strokeDasharray="2" />
                <line x1="0" y1="20" x2="100" y2="20" stroke={studioColors.border} strokeDasharray="2" />
                <line x1="0" y1="30" x2="100" y2="30" stroke={studioColors.border} strokeDasharray="2" />
                <path
                  d="M 0,38 C 30,38 20,4 50,4 C 80,4 70,38 100,38"
                  fill="none"
                  stroke="rgba(52, 120, 246, 0.40)"
                  strokeWidth="1.5"
                />
                <circle
                  cx={Math.max(4, Math.min(96, currentFrame.progress01 * 100))}
                  cy={38 - currentFrame.progress01 * 34}
                  r="3.5"
                  className="fill-studio-accent"
                />
              </svg>
            </div>

            <div className="flex items-center justify-between text-[11px] text-studio-muted">
              <span>0% Assembled</span>
              <span className="font-mono text-studio-accent font-bold">{(currentFrame.progress01 * 100).toFixed(0)}% Disassembly</span>
              <span>100% Exploded</span>
            </div>
          </div>
        </>
      )}

      {/* MODE 2: LIVE DEVICE DIGITAL TWIN TELEMETRY */}
      {activeTab === 'telemetry' && (
        <>
          {/* Primary Live Gauge */}
          <div className="bg-white border border-studio-border rounded-xl p-3.5 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-studio-text">
                <Thermometer className="w-3.5 h-3.5 text-studio-warning" />
                <span>{telemetry.primaryMetric.label}</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-studio-surface text-studio-text border border-studio-border">
                SIMULATED
              </span>
            </div>

            <div className="flex items-baseline justify-between mt-2 mb-1 px-1">
              <div>
                <span className="text-2xl font-mono font-bold text-studio-text tracking-tight">
                  {telemetry.primaryMetric.value}
                </span>
                <span className="text-xs font-bold text-studio-muted ml-1">{telemetry.primaryMetric.unit}</span>
              </div>
              <span className="text-[11px] text-studio-muted font-medium">
                {telemetry.primaryMetric.subtext}
              </span>
            </div>

            {/* Quick Indicators Grid */}
            <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-studio-border">
              {Object.entries(telemetry.readings).slice(0, 4).map(([key, r]) => (
                <div key={key} className="bg-studio-surface p-2 rounded-lg border border-studio-border">
                  <div className="text-[10px] text-studio-muted truncate">{r.label}</div>
                  <div className="flex items-baseline justify-between mt-0.5">
                    <span className="text-xs font-mono font-bold text-studio-text">{r.value} {r.unit}</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${r.status === 'critical' ? 'bg-rose-500' : r.status === 'warning' ? 'bg-studio-warning' : 'bg-studio-success'}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart 1: Dynamic Trend Waveform */}
          <div className="bg-white border border-studio-border rounded-xl p-3.5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-studio-text flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-studio-accent" />
                {telemetry.chart1.title}
              </span>
              <span className="text-xs font-mono text-studio-accent font-bold">
                {telemetry.chart1.currentValue} {telemetry.chart1.unit}
              </span>
            </div>

            {/* Mini SVG Trend Line */}
            <div className="h-16 w-full bg-studio-surface border border-studio-border rounded-lg relative overflow-hidden mb-2">
              <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                <polyline
                  fill="none"
                  stroke={chartSeries[0]}
                  strokeWidth="2"
                  strokeLinecap="round"
                  points={telemetry.chart1.history.map((val, idx) => {
                    const x = (idx / (telemetry.chart1.history.length - 1)) * 100;
                    const min = Math.min(...telemetry.chart1.history) - 2;
                    const max = Math.max(...telemetry.chart1.history) + 2;
                    const range = Math.max(1, max - min);
                    const y = 36 - ((val - min) / range) * 32;
                    return `${x},${y}`;
                  }).join(' ')}
                />
              </svg>
            </div>
            <div className="text-[10px] text-studio-muted flex justify-between">
              <span>-60s History</span>
              <span>Live Sensor Sync</span>
            </div>
          </div>

          {/* Chart 2: Secondary Metric */}
          <div className="bg-white border border-studio-border rounded-xl p-3.5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-studio-text flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-studio-warning" />
                {telemetry.chart2.title}
              </span>
              <span className="text-xs font-mono text-studio-warning font-bold">
                {telemetry.chart2.currentValue} {telemetry.chart2.unit}
              </span>
            </div>

            <div className="h-14 w-full bg-studio-surface border border-studio-border rounded-lg relative overflow-hidden mb-1.5">
              <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                <polyline
                  fill="none"
                  stroke={chartSeries[1]}
                  strokeWidth="2"
                  strokeLinecap="round"
                  points={telemetry.chart2.history.map((val, idx) => {
                    const x = (idx / (telemetry.chart2.history.length - 1)) * 100;
                    const min = Math.min(...telemetry.chart2.history) - 2;
                    const max = Math.max(...telemetry.chart2.history) + 2;
                    const range = Math.max(1, max - min);
                    const y = 36 - ((val - min) / range) * 32;
                    return `${x},${y}`;
                  }).join(' ')}
                />
              </svg>
            </div>
            <div className="text-[10px] text-studio-muted text-right">
              Verified hardware specifications
            </div>
          </div>
        </>
      )}
    </div>
  );
};

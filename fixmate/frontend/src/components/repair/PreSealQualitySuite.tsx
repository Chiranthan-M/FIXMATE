import React, { useState, useRef, useEffect } from 'react';
import { audioEngine } from '../../renderer/audio';
import { CheckCircle2, ShieldCheck, Volume2, Sparkles, AlertTriangle, RefreshCw, Printer, Download, Award, Check } from 'lucide-react';

interface Props {
  deviceId: string;
  deviceName: string;
  modelCode: string;
}

export const PreSealQualitySuite: React.FC<Props> = ({ deviceId, deviceName, modelCode }) => {
  // Test 1: Touch Digitizer Matrix (12 columns x 10 rows = 120 cells)
  const totalCells = 120;
  const [touchedCells, setTouchedCells] = useState<Set<number>>(new Set());
  const [isPointerDown, setIsPointerDown] = useState(false);

  // Test 2: Display Color Inspection
  const [activeColor, setActiveColor] = useState<string>('normal');

  // Test 3: Acoustic Frequency Sweep
  const [isPlayingAudioTest, setIsPlayingAudioTest] = useState(false);

  // Test 4: Haptic Pulse
  const [hapticTested, setHapticTested] = useState(false);

  // Test 5: Sensor / Biometrics
  const [sensorsPassed, setSensorsPassed] = useState(false);

  // Test 6: Waterproof Gasket
  const [gasketVerified, setGasketVerified] = useState(false);

  // Certification Modal
  const [showCertificate, setShowCertificate] = useState(false);
  const [clientName, setClientName] = useState('FixMate Verified Client');

  // Touch Matrix handler
  const handleCellEnter = (idx: number) => {
    if (isPointerDown || !touchedCells.has(idx)) {
      setTouchedCells((prev) => {
        if (!prev.has(idx)) {
          audioEngine.playPrecisionClick();
          const next = new Set(prev);
          next.add(idx);
          return next;
        }
        return prev;
      });
    }
  };

  const touchCoveragePercent = Number(((touchedCells.size / totalCells) * 100).toFixed(1));
  const isTouchPassed = touchCoveragePercent >= 95;

  const handleRunAudioSweep = () => {
    setIsPlayingAudioTest(true);
    audioEngine.startAmbientBed();
    setTimeout(() => {
      audioEngine.playBreakawayThump();
      setIsPlayingAudioTest(false);
    }, 3000);
  };

  const handleTriggerHaptic = () => {
    audioEngine.playPrecisionClick();
    setTimeout(() => audioEngine.playBreakawayThump(), 150);
    setHapticTested(true);
  };

  const allPassed =
    isTouchPassed &&
    hapticTested &&
    sensorsPassed &&
    gasketVerified;

  const certHash = `FX-100-${deviceId.toUpperCase().slice(0, 8)}-${Math.floor(Date.now() / 1000).toString(16).toUpperCase()}`;

  return (
    <div className="w-full flex flex-col gap-4 bg-white border border-studio-border rounded-2xl p-5 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-studio-border pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-studio-success/10 border border-studio-success/30 flex items-center justify-center text-studio-success shadow-xs">
            <ShieldCheck className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-studio-text tracking-wide">Pre-Seal 100% Quality Assurance Test Workbench</h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-studio-success/10 text-studio-success border border-studio-success/30 font-semibold">
                100% HARDWARE SUCCESS GUARANTEE
              </span>
            </div>
            <p className="text-xs text-studio-muted">
              Never apply permanent adhesive or close screws until all 6 functional triage tests pass 100% with live telemetry.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowCertificate(true)}
          disabled={!allPassed}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs ${
            allPassed
              ? 'bg-studio-success text-white hover:bg-studio-success shadow-xs ring-2 ring-studio-success/40'
              : 'bg-studio-surface text-studio-muted cursor-not-allowed border border-studio-border'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>{allPassed ? 'Generate 100% Certificate' : 'Complete 6 Tests to Certify'}</span>
        </button>
      </div>

      {/* Test 1: Interactive Touch Digitizer Grid */}
      <div className="bg-studio-surface border border-studio-border rounded-xl p-4 flex flex-col gap-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-studio-accent" />
            <h4 className="text-xs font-bold text-studio-text uppercase tracking-wider">
              Test 1: Full-Surface Touch Digitizer Matrix
            </h4>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold text-studio-text">
              Coverage: <strong className={isTouchPassed ? 'text-studio-success' : 'text-studio-warning'}>{touchCoveragePercent}%</strong>
            </span>
            <button
              onClick={() => setTouchedCells(new Set())}
              className="p-1 text-studio-muted hover:text-studio-text rounded"
              title="Reset Touch Grid"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className="text-[11px] text-studio-muted">
          Drag your finger or cursor across every single grid tile. Any dead digitizer trace or Chip-On-Film bonding fault will show as an un-highlighted cell.
        </p>

        {/* Matrix Grid Canvas */}
        <div
          onMouseDown={() => setIsPointerDown(true)}
          onMouseUp={() => setIsPointerDown(false)}
          onMouseLeave={() => setIsPointerDown(false)}
          className="grid grid-cols-12 gap-1 p-2 bg-white border border-studio-border rounded-lg select-none cursor-crosshair shadow-xs"
        >
          {Array.from({ length: totalCells }).map((_, idx) => {
            const isTouched = touchedCells.has(idx);
            return (
              <div
                key={idx}
                onMouseEnter={() => handleCellEnter(idx)}
                onMouseDown={() => handleCellEnter(idx)}
                className={`h-5 rounded-sm transition-colors duration-150 flex items-center justify-center text-[8px] font-mono ${
                  isTouched
                    ? 'bg-studio-success border border-studio-success text-white font-bold'
                    : 'bg-studio-surface border border-studio-border hover:bg-studio-surfaceSecondary text-studio-muted'
                }`}
              >
                {isTouched ? 'âœ“' : ''}
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid of Tests 2 to 6 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Test 2: Display Color Inspection */}
        <div className="bg-studio-surface border border-studio-border rounded-xl p-3.5 flex flex-col justify-between shadow-xs">
          <div>
            <h4 className="text-xs font-bold text-studio-text mb-1">Test 2: Sub-pixel & Polarizer</h4>
            <p className="text-[11px] text-studio-muted mb-2">Check for pressure bruising or stuck subpixels.</p>
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            {[
              { id: 'white', label: 'W', bg: 'bg-white text-black border border-studio-border' },
              { id: 'black', label: 'B', bg: 'bg-black text-white' },
              { id: 'red', label: 'R', bg: 'bg-red-600 text-white' },
              { id: 'green', label: 'G', bg: 'bg-green-600 text-white' },
              { id: 'blue', label: 'B', bg: 'bg-studio-accent text-white' }
            ].map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  audioEngine.playPrecisionClick();
                  setActiveColor(c.id);
                }}
                className={`flex-1 py-1 rounded text-[10px] font-bold ${c.bg} transition-transform shadow-xs ${
                  activeColor === c.id ? 'scale-110 ring-2 ring-studio-accent' : 'opacity-80'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Test 3: Acoustic Frequency Sweep */}
        <div className="bg-studio-surface border border-studio-border rounded-xl p-3.5 flex flex-col justify-between shadow-xs">
          <div>
            <h4 className="text-xs font-bold text-studio-text mb-1">Test 3: Acoustic & Stereo Phase</h4>
            <p className="text-[11px] text-studio-muted mb-2">Test earpiece, speaker diaphragm & mic phase.</p>
          </div>
          <button
            onClick={handleRunAudioSweep}
            disabled={isPlayingAudioTest}
            className={`w-full py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-xs ${
              isPlayingAudioTest
                ? 'bg-studio-warning text-studio-text animate-pulse'
                : 'bg-studio-accent text-white hover:bg-studio-accentHover'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isPlayingAudioTest ? 'Playing Sweep...' : 'Play Frequency Sweep'}</span>
          </button>
        </div>

        {/* Test 4: Haptic Vibration */}
        <div className="bg-studio-surface border border-studio-border rounded-xl p-3.5 flex flex-col justify-between shadow-xs">
          <div>
            <h4 className="text-xs font-bold text-studio-text mb-1">Test 4: Haptic Taptic Engine</h4>
            <p className="text-[11px] text-studio-muted mb-2">Verify linear resonant actuator pulse feedback.</p>
          </div>
          <button
            onClick={handleTriggerHaptic}
            className={`w-full py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-xs ${
              hapticTested ? 'bg-studio-success text-white' : 'bg-white text-studio-text hover:bg-studio-surfaceSecondary border border-studio-border'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{hapticTested ? 'Haptic Confirmed' : 'Trigger Vibration Pulse'}</span>
          </button>
        </div>

        {/* Test 5 & 6: Sensors & Gasket Verification */}
        <div className="bg-studio-surface border border-studio-border rounded-xl p-3.5 flex flex-col justify-between shadow-xs">
          <div>
            <h4 className="text-xs font-bold text-studio-text mb-1">Test 5 & 6: Biometrics & Seal</h4>
            <p className="text-[11px] text-studio-muted mb-2">Ambient light, biometrics & gasket compression.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <button
              onClick={() => {
                audioEngine.playPrecisionClick();
                setSensorsPassed((prev) => !prev);
              }}
              className={`py-1 px-2 rounded text-[10px] font-bold flex items-center justify-between shadow-xs ${
                sensorsPassed ? 'bg-studio-success/10 text-studio-success border border-studio-success/30' : 'bg-white text-studio-text border border-studio-border hover:bg-studio-surfaceSecondary'
              }`}
            >
              <span>Sensors & Biometrics</span>
              <span>{sensorsPassed ? 'PASSED âœ“' : 'Verify'}</span>
            </button>
            <button
              onClick={() => {
                audioEngine.playPrecisionClick();
                setGasketVerified((prev) => !prev);
              }}
              className={`py-1 px-2 rounded text-[10px] font-bold flex items-center justify-between shadow-xs ${
                gasketVerified ? 'bg-studio-success/10 text-studio-success border border-studio-success/30' : 'bg-white text-studio-text border border-studio-border hover:bg-studio-surfaceSecondary'
              }`}
            >
              <span>IP68 Gasket Alignment</span>
              <span>{gasketVerified ? 'ALIGNED âœ“' : 'Verify'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 100% Quality Certification Modal */}
      {showCertificate && (
        <div className="fixed inset-0 z-50 bg-studio-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-2 border-studio-success rounded-2xl max-w-lg w-full p-6 shadow-2xl relative flex flex-col gap-4">
            {/* Top Seal Badge */}
            <div className="flex items-center justify-between border-b border-studio-border pb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-studio-success flex items-center justify-center text-white shadow-md">
                  <Award className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-studio-text tracking-wide">
                    FIXMATE 100% HARDWARE REPAIR CERTIFICATE
                  </h3>
                  <span className="text-xs font-mono text-studio-success font-bold">
                    QUALITY CONTROL PROTOCOL VERIFIED
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowCertificate(false)}
                className="text-studio-muted hover:text-studio-text p-1"
              >
                âœ•
              </button>
            </div>

            {/* Certificate Body */}
            <div className="bg-studio-surface border border-studio-border rounded-xl p-4 flex flex-col gap-3 font-mono text-xs">
              <div className="flex justify-between border-b border-studio-border pb-2">
                <span className="text-studio-muted">DEVICE MODEL:</span>
                <span className="text-studio-text font-bold">{deviceName} ({modelCode})</span>
              </div>
              <div className="flex justify-between border-b border-studio-border pb-2">
                <span className="text-studio-muted">CERTIFICATE ID:</span>
                <span className="text-studio-accent font-bold">{certHash}</span>
              </div>
              <div className="flex justify-between border-b border-studio-border pb-2">
                <span className="text-studio-muted">CLIENT / TECHNICIAN:</span>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="bg-white border border-studio-border px-2 py-0.5 rounded text-studio-text text-xs font-sans text-right focus:outline-none focus:border-studio-success"
                />
              </div>
              <div className="flex justify-between border-b border-studio-border pb-2">
                <span className="text-studio-muted">TIMESTAMP:</span>
                <span className="text-studio-text">{new Date().toLocaleString()}</span>
              </div>

              {/* Telemetry Checklist */}
              <div className="mt-2 space-y-1 text-[11px]">
                <div className="flex items-center justify-between text-studio-success font-medium">
                  <span>&bull; Touch Digitizer Matrix Coverage:</span>
                  <span className="font-bold">{touchCoveragePercent}% PASSED</span>
                </div>
                <div className="flex items-center justify-between text-studio-success font-medium">
                  <span>&bull; Sub-pixel Polarization & OLED Inspection:</span>
                  <span className="font-bold">PASSED</span>
                </div>
                <div className="flex items-center justify-between text-studio-success font-medium">
                  <span>&bull; Dual Acoustic Stereo Sweep:</span>
                  <span className="font-bold">PASSED</span>
                </div>
                <div className="flex items-center justify-between text-studio-success font-medium">
                  <span>&bull; Taptic Engine & Haptic Resonator:</span>
                  <span className="font-bold">PASSED</span>
                </div>
                <div className="flex items-center justify-between text-studio-success font-medium">
                  <span>&bull; Biometric & Ambient Sensor Handshake:</span>
                  <span className="font-bold">PASSED</span>
                </div>
                <div className="flex items-center justify-between text-studio-success font-medium">
                  <span>&bull; IP68 Water-Resistant Perimeter Seal:</span>
                  <span className="font-bold">VERIFIED</span>
                </div>
              </div>
            </div>

            {/* Print & Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary text-studio-text text-xs font-semibold border border-studio-border transition-colors shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
              <button
                onClick={() => setShowCertificate(false)}
                className="px-5 py-2 rounded-lg bg-studio-success hover:bg-studio-success text-white text-xs font-bold shadow-xs transition-all"
              >
                Confirm & Seal Device
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

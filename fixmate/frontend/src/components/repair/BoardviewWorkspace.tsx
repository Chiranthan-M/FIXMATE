import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FlipHorizontal,
  Layers,
  Maximize2,
  Minimize2,
  Projector,
  Volume2,
  Zap,
} from 'lucide-react';
import {
  apiService,
  type BoardComponent,
  type BoardLayoutData,
  type BoardPad,
  type BoardRail,
} from '../../services/api';
import { audioEngine } from '../../renderer/audio';

type MeterMode = 'diode' | 'resistance' | 'continuity' | 'dc_volts';
type FaultScenario = 'healthy' | 'vbus_short' | 'vdd_main_short' | 'display_open' | 'i2c_open';

interface Props {
  deviceId: string;
}

const SCENARIOS: Array<{ id: FaultScenario; label: string; hint: string }> = [
  { id: 'healthy', label: 'Golden Healthy Board', hint: 'Reference factory diode drops & resistances' },
  { id: 'vbus_short', label: 'Fault: VBUS Input Short', hint: 'Charger IC / VBUS TVS shorted to GND (~0.003V)' },
  { id: 'vdd_main_short', label: 'Fault: Primary Rail Short', hint: 'Leaky filter cap pulling VDD_MAIN to ground' },
  { id: 'display_open', label: 'Fault: Display Rail Open', hint: 'Broken anode filter / EMI trace (OL)' },
  { id: 'i2c_open', label: 'Fault: 1.8V I2C Open Line', hint: 'Corroded pull-up resistor on 1V8 bus' },
];

export const BoardviewWorkspace: React.FC<Props> = ({ deviceId }) => {
  const [board, setBoard] = useState<BoardLayoutData | null>(null);
  const [layer, setLayer] = useState<'top' | 'bottom' | 'both'>('both');
  const [activeNet, setActiveNet] = useState<string | null>(null);
  const [selectedPad, setSelectedPad] = useState<BoardPad | null>(null);
  const [selectedComp, setSelectedComp] = useState<BoardComponent | null>(null);
  const [meterMode, setMeterMode] = useState<MeterMode>('diode');
  const [scenario, setScenario] = useState<FaultScenario>('healthy');
  const [arProjector, setArProjector] = useState(false);
  const [arMirrorX, setArMirrorX] = useState(false);
  const [arScale, setArScale] = useState(1);

  useEffect(() => {
    let active = true;
    apiService.getBoardview(deviceId).then((data) => {
      if (!active) return;
      setBoard(data);
      setActiveNet(data.rails_data[0]?.net || null);
      setSelectedPad(data.pads_data[0] || null);
      setSelectedComp(data.components_data[0] || null);
    });
    return () => {
      active = false;
    };
  }, [deviceId]);

  const railMap = useMemo(() => {
    const map = new Map<string, BoardRail>();
    for (const r of board?.rails_data || []) map.set(r.net, r);
    return map;
  }, [board]);

  const getPadReading = (pad: BoardPad | null) => {
    if (!pad) return null;
    const faultOverride = scenario !== 'healthy' ? pad.fault_modes?.[scenario] : undefined;
    const diode = faultOverride?.diode_v ?? pad.diode_v;
    const ohms = faultOverride?.resistance_ohms ?? pad.resistance_ohms;
    const volts = faultOverride?.voltage_v ?? pad.voltage_v;

    const isShort = pad.net !== 'GND' && (ohms < 15 || diode < 0.02);
    const isOpen = pad.net !== 'GND' && ohms >= 999999;

    let display = '';
    if (meterMode === 'diode') {
      display = isOpen ? 'OL V' : `${diode.toFixed(3)} V`;
    } else if (meterMode === 'resistance') {
      display = isOpen ? 'OL Ω' : ohms >= 1000 ? `${(ohms / 1000).toFixed(2)} kΩ` : `${ohms.toFixed(1)} Ω`;
    } else if (meterMode === 'continuity') {
      display = isShort || pad.net === 'GND' ? 'BEEP · SHORT' : 'NO BEEP';
    } else {
      display = `${volts.toFixed(2)} V DC`;
    }

    return {
      diode,
      ohms,
      volts,
      isShort,
      isOpen,
      isFault: isShort || isOpen,
      display,
    };
  };

  const handleProbePad = (pad: BoardPad) => {
    setSelectedPad(pad);
    setActiveNet(pad.net);
    const comp = board?.components_data.find((c) => c.ref === pad.comp_ref) || null;
    if (comp) setSelectedComp(comp);

    const reading = getPadReading(pad);
    if (reading && (reading.isShort || pad.net === 'GND') && meterMode === 'continuity') {
      audioEngine.playBreakawayThump();
    } else {
      audioEngine.playPrecisionClick();
    }
  };

  const netTraces = useMemo(() => {
    if (!board || !activeNet) return [];
    const pads = board.pads_data.filter((p) => p.net === activeNet);
    if (pads.length < 2) return [];
    const segs: Array<{ a: BoardPad; b: BoardPad }> = [];
    for (let i = 0; i < pads.length - 1; i++) {
      segs.push({ a: pads[i], b: pads[i + 1] });
    }
    return segs;
  }, [board, activeNet]);

  if (!board) {
    return (
      <div className="p-8 text-center text-xs font-mono text-studio-muted">
        Loading PCB netlist & golden measurements...
      </div>
    );
  }

  const probeReading = getPadReading(selectedPad);
  const activeRailInfo = activeNet ? railMap.get(activeNet) : null;

  return (
    <div
      className={
        arProjector
          ? 'fixed inset-0 z-50 bg-black text-white p-6 flex flex-col gap-4'
          : 'w-full space-y-4 font-ui'
      }
    >
      {/* Top Controls Bar */}
      <div
        className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
          arProjector ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-studio-border shadow-xs'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-studio-accent/15 border border-studio-accent/40 text-studio-accent flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`text-sm font-bold ${arProjector ? 'text-white' : 'text-studio-text'}`}>
                Boardview &amp; Virtual Multimeter · {board.board_code}
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-semibold">
                {board.layer_count}-Layer · {board.width_mm}×{board.height_mm} mm
              </span>
            </div>
            <p className={`text-xs ${arProjector ? 'text-zinc-400' : 'text-studio-muted'}`}>
              Click any IC or test pad to cross-probe nets and verify golden diode-mode readings.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Layer Toggle */}
          <div className={`flex items-center gap-1 p-1 rounded-xl border text-[11px] font-semibold ${arProjector ? 'bg-zinc-900 border-zinc-700' : 'bg-studio-surface border-studio-border'}`}>
            {(['top', 'bottom', 'both'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLayer(l)}
                className={`px-2.5 py-1 rounded-lg capitalize cursor-pointer ${
                  layer === l
                    ? 'bg-studio-accent text-white'
                    : arProjector
                    ? 'text-zinc-300 hover:text-white'
                    : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                {l === 'both' ? 'Both Sides' : `${l} Layer`}
              </button>
            ))}
          </div>

          {/* Fault Training Scenario */}
          <select
            value={scenario}
            onChange={(e) => setScenario(e.target.value as FaultScenario)}
            aria-label="Virtual multimeter fault scenario"
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
              arProjector
                ? 'bg-zinc-900 border-zinc-700 text-white'
                : 'bg-studio-surface border-studio-border text-studio-text'
            }`}
          >
            {SCENARIOS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          {/* AR Overhead Projector Mode */}
          <button
            type="button"
            onClick={() => setArProjector((v) => !v)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              arProjector
                ? 'bg-emerald-600 border-emerald-400 text-white'
                : 'bg-studio-surface border-studio-border text-studio-text hover:border-studio-accent'
            }`}
            title="Project high-contrast PCB nets for overhead camera or bench projector alignment"
          >
            <Projector className="w-3.5 h-3.5" />
            <span>{arProjector ? 'Exit AR Projector' : 'AR Projector'}</span>
            {arProjector ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-4 ${arProjector ? 'flex-1 min-h-0' : ''}`}>
        {/* PCB SVG Canvas */}
        <div
          className={`lg:col-span-8 rounded-2xl border p-4 flex flex-col gap-3 ${
            arProjector ? 'bg-black border-zinc-700' : 'bg-[#0b1220] border-studio-border text-white'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <div className="flex flex-wrap items-center gap-2">
              {board.rails_data.map((rail) => (
                <button
                  key={rail.net}
                  type="button"
                  onClick={() => setActiveNet(rail.net)}
                  className={`px-2 py-0.5 rounded-full border flex items-center gap-1.5 cursor-pointer transition-all ${
                    activeNet === rail.net
                      ? 'bg-white/15 border-white text-white font-bold'
                      : 'bg-white/5 border-white/15 text-zinc-300 hover:border-white/40'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: rail.color }} />
                  <span>{rail.net}</span>
                </button>
              ))}
            </div>

            {arProjector && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setArMirrorX((m) => !m)}
                  className="px-2 py-1 rounded bg-zinc-800 border border-zinc-600 text-xs flex items-center gap-1 cursor-pointer"
                >
                  <FlipHorizontal className="w-3 h-3" />
                  <span>Mirror X</span>
                </button>
                <label className="flex items-center gap-1.5 text-zinc-300">
                  <span>Scale</span>
                  <input
                    type="range"
                    min="0.7"
                    max="1.4"
                    step="0.05"
                    value={arScale}
                    onChange={(e) => setArScale(parseFloat(e.target.value))}
                    className="w-20 accent-emerald-400"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="relative flex-1 min-h-[320px] rounded-xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-center p-3">
            <svg
              viewBox={`-4 -4 ${board.width_mm + 8} ${board.height_mm + 8}`}
              className="w-full h-full max-h-[420px] select-none"
              style={{
                transform: `${arMirrorX ? 'scaleX(-1) ' : ''}scale(${arScale})`,
                transition: 'transform 150ms ease',
              }}
            >
              {/* PCB Substrate */}
              <rect
                x={0}
                y={0}
                width={board.width_mm}
                height={board.height_mm}
                rx={2.5}
                fill={arProjector ? '#020617' : '#09241b'}
                stroke={arProjector ? '#22c55e' : '#1e5f46'}
                strokeWidth={0.6}
              />

              {/* AR 4-Corner Calibration Fiducials */}
              {arProjector &&
                [
                  [1.5, 1.5],
                  [board.width_mm - 1.5, 1.5],
                  [1.5, board.height_mm - 1.5],
                  [board.width_mm - 1.5, board.height_mm - 1.5],
                ].map(([cx, cy], i) => (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r={1.6} fill="none" stroke="#22c55e" strokeWidth={0.4} />
                    <circle cx={cx} cy={cy} r={0.4} fill="#22c55e" />
                  </g>
                ))}

              {/* Active Net Cross-Probed Trace */}
              {netTraces.map((seg, i) => (
                <line
                  key={i}
                  x1={seg.a.x}
                  y1={seg.a.y}
                  x2={seg.b.x}
                  y2={seg.b.y}
                  stroke={activeRailInfo?.color || '#38bdf8'}
                  strokeWidth={0.85}
                  strokeDasharray={seg.a.side !== seg.b.side ? '1.6 1.1' : undefined}
                  opacity={0.92}
                />
              ))}

              {/* ICs & Connectors */}
              {board.components_data
                .filter((c) => layer === 'both' || c.side === layer)
                .map((comp) => {
                  const isSel = selectedComp?.ref === comp.ref;
                  const isBottom = comp.side === 'bottom';
                  return (
                    <g
                      key={comp.ref}
                      onClick={() => setSelectedComp(comp)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={comp.x}
                        y={comp.y}
                        width={comp.w}
                        height={comp.h}
                        rx={0.8}
                        fill={isBottom ? 'rgba(30, 58, 138, 0.38)' : 'rgba(24, 24, 27, 0.9)'}
                        stroke={isSel ? '#ff6a2b' : isBottom ? '#60a5fa' : '#94a3b8'}
                        strokeWidth={isSel ? 0.8 : 0.45}
                        strokeDasharray={isBottom ? '1.2 0.8' : undefined}
                      />
                      <text
                        x={comp.x + comp.w / 2}
                        y={comp.y + comp.h / 2}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#f8fafc"
                        fontSize={2.4}
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        {comp.ref}
                      </text>
                    </g>
                  );
                })}

              {/* Test Pads & Pins */}
              {board.pads_data
                .filter((p) => layer === 'both' || p.side === layer)
                .map((pad) => {
                  const railColor = railMap.get(pad.net)?.color || '#eab308';
                  const onActiveNet = pad.net === activeNet;
                  const isSel = selectedPad?.id === pad.id;
                  const rInfo = getPadReading(pad);
                  return (
                    <g key={pad.id} onClick={() => handleProbePad(pad)} className="cursor-pointer">
                      {onActiveNet && (
                        <circle
                          cx={pad.x}
                          cy={pad.y}
                          r={2.5}
                          fill="none"
                          stroke={railColor}
                          strokeWidth={0.45}
                          opacity={0.9}
                        />
                      )}
                      <circle
                        cx={pad.x}
                        cy={pad.y}
                        r={isSel ? 1.5 : 1.15}
                        fill={rInfo?.isFault ? '#ef4444' : railColor}
                        stroke={isSel ? '#ffffff' : '#0f172a'}
                        strokeWidth={0.45}
                      />
                      <text
                        x={pad.x}
                        y={pad.y - 2}
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize={1.8}
                        fontFamily="monospace"
                      >
                        {pad.id}
                      </text>
                    </g>
                  );
                })}
            </svg>
          </div>
        </div>

        {/* Right Side: Virtual Multimeter + IC Donor Card + Power Sequence */}
        <div className="lg:col-span-4 space-y-3 flex flex-col">
          {/* Digital Multimeter Simulator */}
          <div className={`rounded-2xl border p-4 space-y-3 ${arProjector ? 'bg-zinc-950 border-zinc-700' : 'bg-white border-studio-border shadow-xs'}`}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-studio-accent flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Virtual Bench Multimeter
              </span>
              {selectedPad && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-studio-surface text-studio-muted border border-studio-border">
                  BLACK PROBE → GND · RED → {selectedPad.id}
                </span>
              )}
            </div>

            {/* LCD Screen */}
            <div
              className={`rounded-xl p-3 border font-mono flex items-center justify-between ${
                probeReading?.isFault
                  ? 'bg-rose-950/90 border-rose-500 text-rose-100'
                  : 'bg-[#102016] border-emerald-700/60 text-emerald-300'
              }`}
            >
              <div>
                <div className="text-[10px] uppercase opacity-75">
                  {selectedPad ? `${selectedPad.net} (Pin ${selectedPad.pin})` : 'Select a PCB pad'}
                </div>
                <div className="text-2xl font-bold tracking-tight mt-0.5">
                  {probeReading ? probeReading.display : '---'}
                </div>
              </div>
              <div className="text-right text-[10px]">
                {probeReading?.isFault ? (
                  <span className="inline-flex items-center gap-1 text-rose-300 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5" /> FAULT
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> GOLDEN OK
                  </span>
                )}
                {selectedPad && (
                  <div className="opacity-75 mt-0.5">
                    Nom: {selectedPad.diode_v.toFixed(3)}V / {selectedPad.voltage_v.toFixed(1)}V
                  </div>
                )}
              </div>
            </div>

            {/* Meter Mode Dial */}
            <div className="grid grid-cols-4 gap-1.5 text-[11px] font-semibold">
              {[
                { id: 'diode' as const, label: 'Diode (V)' },
                { id: 'continuity' as const, label: 'Beep', icon: Volume2 },
                { id: 'resistance' as const, label: 'Ohms (Ω)' },
                { id: 'dc_volts' as const, label: 'DC Volts' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMeterMode(m.id)}
                  className={`py-1.5 px-2 rounded-lg border text-center cursor-pointer transition-all ${
                    meterMode === m.id
                      ? 'bg-studio-accent text-white border-studio-accent'
                      : arProjector
                      ? 'bg-zinc-900 border-zinc-700 text-zinc-300'
                      : 'bg-studio-surface border-studio-border text-studio-muted hover:text-studio-text'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Selected IC & Donor Cross-Compatibility */}
          {selectedComp && (
            <div className={`rounded-2xl border p-4 space-y-2 ${arProjector ? 'bg-zinc-950 border-zinc-700' : 'bg-white border-studio-border shadow-xs'}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">
                  {selectedComp.ref} · {selectedComp.name}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-studio-accent/10 text-studio-accent">
                  {selectedComp.mpn}
                </span>
              </div>
              <p className={`text-[11px] ${arProjector ? 'text-zinc-300' : 'text-studio-muted'}`}>
                {selectedComp.description}
              </p>
              <div className="text-[11px]">
                <span className="font-semibold text-studio-accent">Donor / Compatible Models: </span>
                <span className={arProjector ? 'text-zinc-300' : 'text-studio-text'}>
                  {selectedComp.donor_compatible.join(', ')}
                </span>
              </div>
            </div>
          )}

          {/* Boot Power Sequence */}
          <div className={`rounded-2xl border p-4 space-y-2 ${arProjector ? 'bg-zinc-950 border-zinc-700' : 'bg-white border-studio-border shadow-xs'}`}>
            <span className="text-[11px] font-mono uppercase font-bold text-studio-muted flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-studio-accent" />
              Boot Power Sequence
            </span>
            <ol className="space-y-1.5 text-[11px]">
              {board.power_sequence.map((stage, i) => (
                <li
                  key={i}
                  className={`p-2 rounded-lg border font-mono ${
                    arProjector ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-studio-surface border-studio-border text-studio-text'
                  }`}
                >
                  {stage}
                </li>
              ))}
            </ol>
            <div className="text-[10px] text-studio-muted flex items-center gap-1 pt-1">
              <Activity className="w-3 h-3 text-studio-accent" />
              <span>Source: {board.verified_source}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

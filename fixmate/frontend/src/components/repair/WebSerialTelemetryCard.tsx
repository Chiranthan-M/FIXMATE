import React, { useEffect, useRef, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Play, Square, Usb, Zap } from 'lucide-react';

interface TelemetrySample {
  volts: number;
  amps: number;
  watts: number;
  signature: string;
  severity: 'ok' | 'warn' | 'fault';
  raw: string;
}

interface Props {
  onApplyEvidence?: (sample: { testId: string; status: 'PASS' | 'FAIL'; value: string; observation: string }) => void;
}

function classifyPowerSample(volts: number, amps: number, raw: string): TelemetrySample {
  const watts = Number((volts * amps).toFixed(2));
  if (volts < 1.2 || amps > 2.8) {
    return {
      volts,
      amps,
      watts,
      signature: 'VBUS Overcurrent / Direct Short (<1.2V or >2.8A)',
      severity: 'fault',
      raw,
    };
  }
  if (amps < 0.02) {
    return {
      volts,
      amps,
      watts,
      signature: '0.00A Open Input Circuit (Fuse / USB-C Flex)',
      severity: 'fault',
      raw,
    };
  }
  if (amps >= 0.02 && amps <= 0.14) {
    return {
      volts,
      amps,
      watts,
      signature: 'Low Static Draw (50–120mA PMIC Boot-Loop / Missing VDD_MAIN)',
      severity: 'warn',
      raw,
    };
  }
  return {
    volts,
    amps,
    watts,
    signature: 'Healthy USB-PD Handshake & Active Charge/Boot',
    severity: 'ok',
    raw,
  };
}

function parseSerialTelemetryLine(line: string): TelemetrySample | null {
  const vMatch = line.match(/(\d+(?:\.\d+)?)\s*V\b/i);
  const aMatch = line.match(/(\d+(?:\.\d+)?)\s*(m?A)\b/i);
  if (!vMatch && !aMatch) return null;
  const volts = vMatch ? parseFloat(vMatch[1]) : 5.0;
  let amps = aMatch ? parseFloat(aMatch[1]) : 0;
  if (aMatch && aMatch[2].toLowerCase() === 'ma') amps = amps / 1000;
  return classifyPowerSample(volts, amps, line.trim());
}

export const WebSerialTelemetryCard: React.FC<Props> = ({ onApplyEvidence }) => {
  const [connectedLabel, setConnectedLabel] = useState<string>('');
  const [sample, setSample] = useState<TelemetrySample | null>(null);
  const [statusError, setStatusError] = useState<string>('');
  const [simRunning, setSimRunning] = useState(false);
  const simTimerRef = useRef<number | null>(null);
  const serialPortRef = useRef<{ close?: () => Promise<void> } | null>(null);

  const hasWebSerial = typeof navigator !== 'undefined' && 'serial' in navigator;
  const hasWebUsb = typeof navigator !== 'undefined' && 'usb' in navigator;

  useEffect(() => {
    return () => {
      if (simTimerRef.current !== null) window.clearInterval(simTimerRef.current);
      serialPortRef.current?.close?.().catch(() => {});
    };
  }, []);

  const connectWebSerial = async () => {
    setStatusError('');
    try {
      const nav = navigator as unknown as {
        serial: {
          requestPort: () => Promise<{
            open: (opts: { baudRate: number }) => Promise<void>;
            close: () => Promise<void>;
            readable: ReadableStream<Uint8Array> | null;
          }>;
        };
      };
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: 115200 });
      serialPortRef.current = port;
      setConnectedLabel('WebSerial USB-C Meter Connected');

      const reader = port.readable?.getReader();
      if (!reader) return;
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';
        for (const l of lines) {
          const parsed = parseSerialTelemetryLine(l);
          if (parsed) setSample(parsed);
        }
      }
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Serial port connection cancelled.');
    }
  };

  const probeWebUsb = async () => {
    setStatusError('');
    try {
      const nav = navigator as unknown as {
        usb: { requestDevice: (opts: { filters: unknown[] }) => Promise<{ productName?: string; manufacturerName?: string; vendorId: number }> };
      };
      const dev = await nav.usb.requestDevice({ filters: [] });
      setConnectedLabel(`WebUSB: ${dev.manufacturerName || ''} ${dev.productName || `VID 0x${dev.vendorId.toString(16)}`}`.trim());
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'WebUSB selection cancelled.');
    }
  };

  const toggleBenchSimulation = () => {
    if (simRunning) {
      if (simTimerRef.current !== null) window.clearInterval(simTimerRef.current);
      simTimerRef.current = null;
      setSimRunning(false);
      return;
    }
    setSimRunning(true);
    setConnectedLabel('Simulated USB-C PD Bench Trace');
    const trace = [
      [5.05, 0.08, '5.05V 0.08A PMIC init'],
      [9.02, 1.48, '9.02V 1.48A PD Fast-Charge'],
      [9.04, 1.92, '9.04V 1.92A Nominal Charge'],
      [5.01, 0.09, '5.01V 0.09A PMIC Boot Loop'],
    ] as const;
    let idx = 0;
    const emit = () => {
      const [v, a, raw] = trace[idx % trace.length];
      setSample(classifyPowerSample(v, a, raw));
      idx += 1;
    };
    emit();
    simTimerRef.current = window.setInterval(emit, 1800);
  };

  return (
    <div className="bg-white border border-studio-border rounded-xl p-4 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center">
            <Usb className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-studio-text uppercase tracking-wider">
              Live USB-C Telemetry &amp; WebUSB Probe
            </h4>
            <p className="text-[11px] text-studio-muted">
              {connectedLabel || 'Stream live V/A from a WebSerial PD tester or simulate boot draw signatures.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {hasWebSerial && (
            <button
              type="button"
              onClick={connectWebSerial}
              className="px-2.5 py-1.5 rounded-lg border border-studio-border bg-studio-surface hover:border-studio-accent text-[11px] font-semibold text-studio-text cursor-pointer"
            >
              Connect Serial Meter
            </button>
          )}
          {hasWebUsb && (
            <button
              type="button"
              onClick={probeWebUsb}
              className="px-2.5 py-1.5 rounded-lg border border-studio-border bg-studio-surface hover:border-studio-accent text-[11px] font-semibold text-studio-text cursor-pointer"
            >
              Probe WebUSB
            </button>
          )}
          <button
            type="button"
            onClick={toggleBenchSimulation}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
              simRunning
                ? 'bg-rose-600 text-white'
                : 'bg-studio-accent text-white hover:bg-studio-accentHover'
            }`}
          >
            {simRunning ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{simRunning ? 'Stop Trace' : 'Simulate PD Trace'}</span>
          </button>
        </div>
      </div>

      {statusError && (
        <div className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
          {statusError}
        </div>
      )}

      {sample && (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-studio-surface border border-studio-border rounded-xl p-3">
          <div className="sm:col-span-5 flex items-center gap-3 font-mono">
            <div>
              <span className="text-[10px] text-studio-muted block">VOLTAGE</span>
              <span className="text-sm font-bold text-studio-text">{sample.volts.toFixed(2)} V</span>
            </div>
            <div>
              <span className="text-[10px] text-studio-muted block">CURRENT</span>
              <span className="text-sm font-bold text-studio-accent">{sample.amps.toFixed(2)} A</span>
            </div>
            <div>
              <span className="text-[10px] text-studio-muted block">POWER</span>
              <span className="text-sm font-bold text-studio-text">{sample.watts.toFixed(1)} W</span>
            </div>
          </div>

          <div className="sm:col-span-5 flex items-center gap-1.5 text-[11px]">
            {sample.severity === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-studio-success shrink-0" />
            ) : sample.severity === 'warn' ? (
              <Activity className="w-4 h-4 text-studio-warning shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="font-medium text-studio-text">{sample.signature}</span>
          </div>

          <div className="sm:col-span-2 flex justify-end">
            {onApplyEvidence && (
              <button
                type="button"
                onClick={() =>
                  onApplyEvidence({
                    testId: 'usbc-vbus-amp-draw',
                    status: sample.severity === 'ok' ? 'PASS' : 'FAIL',
                    value: `${sample.amps.toFixed(2)}A @ ${sample.volts.toFixed(2)}V`,
                    observation: sample.signature,
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-white border border-studio-border hover:border-studio-accent text-[11px] font-semibold text-studio-accent flex items-center gap-1 cursor-pointer"
              >
                <Zap className="w-3 h-3" /> Log
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

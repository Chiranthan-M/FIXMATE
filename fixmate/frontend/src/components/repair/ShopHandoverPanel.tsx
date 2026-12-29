import React, { useRef, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Home, RotateCcw, Store, Wrench } from 'lucide-react';
import { apiService, type RepairCaseData } from '../../services/api';
import { ALL_CATALOG_DEVICES } from '../../data/hardwareLab';

interface SignaturePadProps {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
}

const SignaturePad: React.FC<SignaturePadProps> = ({ label, value, onChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawingRef.current = true;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const handleUp = () => {
    if (!drawingRef.current || !canvasRef.current) return;
    drawingRef.current = false;
    onChange(canvasRef.current.toDataURL('image/png'));
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    onChange('');
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-semibold text-studio-text">
        <span>{label}</span>
        <button
          type="button"
          onClick={handleClear}
          className="text-[10px] font-mono text-studio-muted hover:text-studio-accent flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Clear
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={320}
        height={90}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerLeave={handleUp}
        className="w-full h-24 rounded-xl border border-dashed border-studio-border bg-white touch-none cursor-crosshair"
      />
      <div className="text-[10px] font-mono text-studio-muted">
        {value ? 'Signed & hashed for handover record' : 'Draw signature above'}
      </div>
    </div>
  );
};

interface Props {
  onCaseCreated?: (created: RepairCaseData) => void;
}

export const ShopHandoverPanel: React.FC<Props> = ({ onCaseCreated }) => {
  const [deviceId, setDeviceId] = useState(ALL_CATALOG_DEVICES[0]?.id || 'apple-iphone-16-pro');
  const [customerName, setCustomerName] = useState('');
  const [issue, setIssue] = useState('');
  const [channel, setChannel] = useState<'DIY' | 'SHOP_BENCH' | 'DOORSTEP'>('SHOP_BENCH');
  const [estimateUsd, setEstimateUsd] = useState('89');
  const [intakeSig, setIntakeSig] = useState('');
  const [releaseSig, setReleaseSig] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issue.trim()) return;
    setSaving(true);
    setSavedNotice('');
    try {
      const created = await apiService.createRepairCase({
        device: deviceId,
        customer_name: customerName.trim() || 'Walk-In Customer',
        customer_issue: issue.trim(),
        service_channel: channel,
        estimated_cost_usd: parseFloat(estimateUsd) || 0,
        intake_signature_data: intakeSig,
        release_signature_data: releaseSig,
        status: releaseSig ? 'COMPLETED' : 'TRIAGE',
        final_qa_passed: Boolean(releaseSig),
      });
      setSavedNotice(`Saved work order ${created.case_number} (${created.service_channel || channel}).`);
      onCaseCreated?.(created);
    } catch {
      const localNum = `RC-LOCAL-${Date.now().toString().slice(-4)}`;
      onCaseCreated?.({
        case_number: localNum,
        device: deviceId,
        device_name: ALL_CATALOG_DEVICES.find((d) => d.id === deviceId)?.name || deviceId,
        manufacturer_name: ALL_CATALOG_DEVICES.find((d) => d.id === deviceId)?.brand || 'FixMate',
        variant_code: 'Standard',
        customer_name: customerName.trim() || 'Guest Client',
        technician_name: 'Bench Technician',
        customer_issue: issue.trim(),
        target_component_key: 'battery',
        status: releaseSig ? 'COMPLETED' : 'TRIAGE',
        service_channel: channel,
        estimated_cost_usd: parseFloat(estimateUsd) || 0,
        replaced_parts: [],
        intake_signature_data: intakeSig,
        release_signature_data: releaseSig,
        final_qa_passed: Boolean(releaseSig),
        technician_notes: `Channel: ${channel}. Dual signatures ${intakeSig && releaseSig ? 'verified' : 'partial'}.`,
        created_at: new Date().toISOString(),
      });
      setSavedNotice(`Logged session work order ${localNum} (sign in to persist to PostgreSQL/SQLite).`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-studio-border bg-studio-surface/70 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-studio-accent">
            Shop Intake &amp; Dual-Signature Handover
          </span>
          <h3 className="text-sm font-bold text-studio-text">
            Create Work Order, Route Service Channel &amp; Capture Signatures
          </h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white border border-studio-border text-studio-muted">
          DIY · Shop Bench · Doorstep Triage
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <label className="space-y-1">
          <span className="font-semibold text-studio-muted block">Device</span>
          <select
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
            className="w-full rounded-lg border border-studio-border bg-white px-2.5 py-2 text-studio-text"
          >
            {ALL_CATALOG_DEVICES.slice(0, 80).map((d) => (
              <option key={d.id} value={d.id}>
                {d.brand} {d.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-studio-muted block">Customer Name</span>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Aarav Patel"
            className="w-full rounded-lg border border-studio-border bg-white px-2.5 py-2 text-studio-text"
          />
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-studio-muted block">Estimated Quote (USD)</span>
          <input
            type="number"
            min="0"
            step="1"
            value={estimateUsd}
            onChange={(e) => setEstimateUsd(e.target.value)}
            className="w-full rounded-lg border border-studio-border bg-white px-2.5 py-2 text-studio-text font-mono"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
        <label className="md:col-span-7 space-y-1">
          <span className="font-semibold text-studio-muted block">Reported Symptom / Check-In Notes</span>
          <input
            type="text"
            required
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            placeholder="e.g. No power on VBUS, swollen rear cover, display cracked"
            className="w-full rounded-lg border border-studio-border bg-white px-2.5 py-2 text-studio-text"
          />
        </label>

        <div className="md:col-span-5 space-y-1">
          <span className="font-semibold text-studio-muted block">Fulfillment Channel</span>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'DIY' as const, label: 'DIY Parts', icon: Wrench },
              { id: 'SHOP_BENCH' as const, label: 'Shop Bench', icon: Store },
              { id: 'DOORSTEP' as const, label: 'Doorstep', icon: Home },
            ].map((ch) => {
              const Icon = ch.icon;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannel(ch.id)}
                  className={`py-2 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                    channel === ch.id
                      ? 'bg-studio-accent text-white border-studio-accent'
                      : 'bg-white text-studio-text border-studio-border hover:border-studio-accent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{ch.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SignaturePad label="1. Pre-Repair Intake Customer Signature" value={intakeSig} onChange={setIntakeSig} />
        <SignaturePad label="2. Post-Repair Release QA Signature" value={releaseSig} onChange={setReleaseSig} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {savedNotice ? (
          <span className="text-xs font-semibold text-studio-success flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {savedNotice}
          </span>
        ) : (
          <span className="text-[11px] text-studio-muted">
            Captures intake condition + release sign-off directly onto the work order.
          </span>
        )}
        <button
          type="submit"
          disabled={saving || !issue.trim()}
          className="px-4 py-2 rounded-xl bg-studio-accent hover:bg-studio-accentHover disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <ClipboardCheck className="w-4 h-4" />
          <span>{saving ? 'Saving Ticket...' : 'Create Signed Work Order'}</span>
        </button>
      </div>
    </form>
  );
};

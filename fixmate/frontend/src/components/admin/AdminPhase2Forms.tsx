import React, { useEffect, useState } from 'react';
import { Loader2, Save, X } from 'lucide-react';
import { apiService } from '../../services/api';

const inputClass =
  'w-full rounded-lg border border-studio-border bg-white px-3 py-2 text-xs text-studio-text outline-none focus:border-studio-accent';
const labelClass = 'mb-1 block text-[10px] font-semibold uppercase tracking-wide text-studio-muted';

const ModalShell: React.FC<{
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, onClose, children }) => (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-studio-dark/40 p-4 backdrop-blur-sm">
    <div className="max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-studio-border bg-white shadow-2xl">
      <div className="flex items-start justify-between border-b border-studio-border px-5 py-4">
        <div>
          <h2 className="text-sm font-bold text-studio-text">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[11px] text-studio-muted">{subtitle}</p>}
        </div>
        <button onClick={onClose} className="rounded-lg p-1.5 text-studio-muted hover:bg-studio-surface hover:text-studio-text fm-variant-icon" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="max-h-[calc(92vh-70px)] overflow-y-auto p-5">{children}</div>
    </div>
  </div>
);

const ErrorNote: React.FC<{ message: string | null }> = ({ message }) =>
  message ? <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">{message}</p> : null;

const FormFooter: React.FC<{ busy: boolean; label: string; onCancel: () => void }> = ({ busy, label, onCancel }) => (
  <div className="flex justify-end gap-2 border-t border-studio-border pt-4">
    <button type="button" onClick={onCancel} className="rounded-lg border border-studio-border px-3 py-2 text-xs font-semibold text-studio-muted hover:text-studio-text fm-variant-secondary">
      Cancel
    </button>
    <button
      type="submit"
      disabled={busy}
      className="flex items-center gap-2 rounded-lg bg-studio-accent px-4 py-2 text-xs font-bold text-white shadow-xs disabled:opacity-60 fm-variant-primary"
    >
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
      {label}
    </button>
  </div>
);

const FormGrid: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
);

const FormField: React.FC<{ label: string; children: React.ReactNode; hint?: string; wide?: boolean }> = ({ label, children, hint, wide }) => (
  <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
    <span className={labelClass}>{label}</span>
    {children}
    {hint && <span className="mt-1 block text-[10px] text-studio-muted">{hint}</span>}
  </label>
);

const CheckField: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void; hint?: string }> = ({ label, checked, onChange, hint }) => (
  <label className="flex items-start gap-2.5 rounded-lg border border-studio-border bg-studio-surface/40 px-3 py-2.5">
    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-3.5 w-3.5 rounded border-studio-border text-studio-accent focus:ring-studio-accent" />
    <span>
      <span className="block text-[11px] font-semibold text-studio-text">{label}</span>
      {hint && <span className="mt-0.5 block text-[10px] text-studio-muted">{hint}</span>}
    </span>
  </label>
);

const SUBSYSTEM_OPTIONS = [
  ['display', 'Display & Digitizer'],
  ['battery', 'Battery & Power'],
  ['camera', 'Camera System'],
  ['motherboard', 'Motherboard / Processor'],
  ['charging', 'Charging Port & Flex'],
  ['speaker', 'Speakers & Haptics'],
  ['sensors', 'Sensors & TrueDepth'],
  ['cooling', 'Cooling & Thermals'],
  ['frame', 'Frame & Structural Housing'],
  ['storage', 'Storage & Expansion'],
];

type FormProps = {
  open: boolean;
  initial: any | null;
  onClose: () => void;
  onSaved: () => void;
};

export const ComponentFormModal: React.FC<FormProps> = ({ open, initial, onClose, onSaved }) => {
  const [devices, setDevices] = useState<any[]>([]);
  const [form, setForm] = useState({
    device_id: '', component_key: '', name: '', subsystem: 'frame', classification: 'service-part',
    is_serviceable: true, replacement_difficulty: 'Moderate', oem_part_number: '',
    estimated_cost_usd: '', confidence_status: 'exact', accuracy_level: 'VERIFIED_EXACT',
    source_title: '', safety_warnings: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    apiService.getAdminResource('devices', '', 500).then((payload) => setDevices(payload.rows)).catch(() => setDevices([]));
    setForm(initial ? {
      device_id: String(initial.device_id ?? ''),
      component_key: initial.key || '',
      name: initial.name || '',
      subsystem: initial.subsystem || 'frame',
      classification: initial.classification || 'service-part',
      is_serviceable: initial.serviceable !== false,
      replacement_difficulty: initial.difficulty || 'Moderate',
      oem_part_number: initial.oem || '',
      estimated_cost_usd: initial.cost != null ? String(initial.cost) : '',
      confidence_status: initial.confidence || 'exact',
      accuracy_level: initial.accuracy || 'VERIFIED_EXACT',
      source_title: initial.source || '',
      safety_warnings: (initial.safety_warnings || []).join('\n'),
    } : {
      device_id: '', component_key: '', name: '', subsystem: 'frame', classification: 'service-part',
      is_serviceable: true, replacement_difficulty: 'Moderate', oem_part_number: '',
      estimated_cost_usd: '', confidence_status: 'exact', accuracy_level: 'VERIFIED_EXACT',
      source_title: '', safety_warnings: '',
    });
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminResourceCreate({ resource: 'component', id: initial?.id, ...form });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Component could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={initial ? `Edit ${initial.name}` : 'Add component'} subtitle="Components connect device internals, diagnostics, guides and parts." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <FormGrid>
          <FormField label="Device">
            <select required className={inputClass} value={form.device_id} onChange={(event) => setForm({ ...form, device_id: event.target.value })}>
              <option value="">Select device…</option>
              {devices.map((device) => <option key={device.id} value={device.id}>{device.brand} {device.name}</option>)}
            </select>
          </FormField>
          <FormField label="Component key" hint="Unique per device, e.g. battery or front-glass.">
            <input required className={inputClass} value={form.component_key} onChange={(event) => setForm({ ...form, component_key: event.target.value })} placeholder="battery" />
          </FormField>
          <FormField label="Name" wide>
            <input required className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Lithium-ion Battery Pack" />
          </FormField>
          <FormField label="Subsystem">
            <select className={inputClass} value={form.subsystem} onChange={(event) => setForm({ ...form, subsystem: event.target.value })}>
              {SUBSYSTEM_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </FormField>
          <FormField label="Classification">
            <select className={inputClass} value={form.classification} onChange={(event) => setForm({ ...form, classification: event.target.value })}>
              <option value="service-part">Independently serviceable</option>
              <option value="inspection-layer">Inspection layer</option>
              <option value="fastener">Fastener / screw</option>
            </select>
          </FormField>
          <FormField label="Replacement difficulty">
            <select className={inputClass} value={form.replacement_difficulty} onChange={(event) => setForm({ ...form, replacement_difficulty: event.target.value })}>
              {['Easy', 'Moderate', 'Difficult', 'Pro Only'].map((value) => <option key={value}>{value}</option>)}
            </select>
          </FormField>
          <FormField label="OEM part number">
            <input className={inputClass} value={form.oem_part_number} onChange={(event) => setForm({ ...form, oem_part_number: event.target.value })} />
          </FormField>
          <FormField label="Estimated cost (USD)">
            <input type="number" min="0" step="0.01" className={inputClass} value={form.estimated_cost_usd} onChange={(event) => setForm({ ...form, estimated_cost_usd: event.target.value })} />
          </FormField>
          <FormField label="Confidence">
            <select className={inputClass} value={form.confidence_status} onChange={(event) => setForm({ ...form, confidence_status: event.target.value })}>
              {['exact', 'measured', 'derived', 'estimated', 'unknown'].map((value) => <option key={value}>{value}</option>)}
            </select>
          </FormField>
          <FormField label="Accuracy level">
            <select className={inputClass} value={form.accuracy_level} onChange={(event) => setForm({ ...form, accuracy_level: event.target.value })}>
              {['VERIFIED_EXACT', 'VERIFIED_APPROXIMATION', 'PARTIAL_HARDWARE', '2D_ONLY', 'ASSET_PENDING', 'UNAVAILABLE'].map((value) => <option key={value}>{value}</option>)}
            </select>
          </FormField>
          <FormField label="Source title" wide>
            <input className={inputClass} value={form.source_title} onChange={(event) => setForm({ ...form, source_title: event.target.value })} placeholder="FixMate Engineering Lab" />
          </FormField>
          <FormField label="Safety warnings" hint="One warning per line." wide>
            <textarea rows={3} className={inputClass} value={form.safety_warnings} onChange={(event) => setForm({ ...form, safety_warnings: event.target.value })} />
          </FormField>
          <div className="sm:col-span-2">
            <CheckField label="Independently serviceable" checked={form.is_serviceable} onChange={(checked) => setForm({ ...form, is_serviceable: checked })} />
          </div>
        </FormGrid>
        <FormFooter busy={busy} label={initial ? 'Save component' : 'Add component'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

export const ToolFormModal: React.FC<FormProps> = ({ open, initial, onClose, onSaved }) => {
  const [form, setForm] = useState({ id: '', name: '', category: 'driver', description: '', image_url: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(initial ? {
      id: initial.id || '', name: initial.name || '', category: initial.category || 'driver',
      description: initial.description || '', image_url: initial.image_url || '',
    } : { id: '', name: '', category: 'driver', description: '', image_url: '' });
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminResourceCreate({ resource: 'tool', ...form, id: initial?.id || form.id || undefined });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Tool could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={initial ? `Edit ${initial.name}` : 'Add repair tool'} subtitle="Tools appear in guide step hints and diagnostic requirements." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <FormGrid>
          <FormField label="Tool ID" hint="Optional. Generated from the name when blank.">
            <input className={inputClass} value={form.id} onChange={(event) => setForm({ ...form, id: event.target.value })} disabled={!!initial} placeholder="precision-screwdriver" />
          </FormField>
          <FormField label="Category">
            <select className={inputClass} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              {['driver', 'prying', 'heating', 'esd', 'adhesive', 'multimeter', 'general'].map((value) => <option key={value}>{value}</option>)}
            </select>
          </FormField>
          <FormField label="Name" wide>
            <input required className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Precision Torx Screwdriver" />
          </FormField>
          <FormField label="Image URL" wide>
            <input className={inputClass} value={form.image_url} onChange={(event) => setForm({ ...form, image_url: event.target.value })} />
          </FormField>
          <FormField label="Description" wide>
            <textarea rows={4} className={inputClass} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </FormField>
        </FormGrid>
        <FormFooter busy={busy} label={initial ? 'Save tool' : 'Add tool'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

export const ProblemFormModal: React.FC<FormProps> = ({ open, initial, onClose, onSaved }) => {
  const [devices, setDevices] = useState<any[]>([]);
  const [form, setForm] = useState({
    device_id: '', title: '', symptom_category: 'battery_power', severity: 'medium',
    description: '', potential_causes: '', affected_components: '', safety_warning: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    apiService.getAdminResource('devices', '', 500).then((payload) => setDevices(payload.rows)).catch(() => setDevices([]));
    setForm(initial ? {
      device_id: String(initial.device_id ?? ''), title: initial.title || '',
      symptom_category: initial.category || 'battery_power', severity: initial.severity || 'medium',
      description: initial.description || '', potential_causes: (initial.causes || []).join('\n'),
      affected_components: (initial.affected_components || []).join(', '),
      safety_warning: initial.safety_warning || '',
    } : {
      device_id: '', title: '', symptom_category: 'battery_power', severity: 'medium',
      description: '', potential_causes: '', affected_components: '', safety_warning: '',
    });
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminResourceCreate({ resource: 'problem', id: initial?.id, ...form });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Problem could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={initial ? `Edit ${initial.title}` : 'Add device problem'} subtitle="Problem profiles drive the diagnostic checklist and repair recommendations." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <FormGrid>
          <FormField label="Device">
            <select required className={inputClass} value={form.device_id} onChange={(event) => setForm({ ...form, device_id: event.target.value })}>
              <option value="">Select device…</option>
              {devices.map((device) => <option key={device.id} value={device.id}>{device.brand} {device.name}</option>)}
            </select>
          </FormField>
          <FormField label="Symptom category">
            <select className={inputClass} value={form.symptom_category} onChange={(event) => setForm({ ...form, symptom_category: event.target.value })}>
              {['battery_power', 'display_touch', 'thermal', 'charging', 'camera', 'audio', 'connectivity', 'boot', 'water_damage', 'other'].map((value) => <option key={value}>{value}</option>)}
            </select>
          </FormField>
          <FormField label="Problem title" wide>
            <input required className={inputClass} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Battery drains rapidly and device shuts down under load" />
          </FormField>
          <FormField label="Severity">
            <select className={inputClass} value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })}>
              {['low', 'medium', 'high', 'critical'].map((value) => <option key={value}>{value}</option>)}
            </select>
          </FormField>
          <FormField label="Affected component keys" hint="Comma separated, e.g. battery, charging-flex.">
            <input className={inputClass} value={form.affected_components} onChange={(event) => setForm({ ...form, affected_components: event.target.value })} />
          </FormField>
          <FormField label="Description" wide>
            <textarea rows={4} className={inputClass} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </FormField>
          <FormField label="Potential causes" hint="One cause per line." wide>
            <textarea rows={4} className={inputClass} value={form.potential_causes} onChange={(event) => setForm({ ...form, potential_causes: event.target.value })} />
          </FormField>
          <FormField label="Safety warning" wide>
            <textarea rows={2} className={inputClass} value={form.safety_warning} onChange={(event) => setForm({ ...form, safety_warning: event.target.value })} />
          </FormField>
        </FormGrid>
        <FormFooter busy={busy} label={initial ? 'Save problem' : 'Add problem'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

export const DiagnosticFormModal: React.FC<FormProps> = ({ open, initial, onClose, onSaved }) => {
  const [form, setForm] = useState({
    id: '', name: '', subsystem: 'battery', applicable_categories: '', tools_required: '',
    procedure: '', expected_result: '', failure_indication: '', safety_requirements: '',
    is_technician_only: false, verification_source: 'FixMate Engineering Diagnostic Protocols',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(initial ? {
      id: initial.id || '', name: initial.name || '', subsystem: initial.subsystem || 'battery',
      applicable_categories: (initial.applicable || []).join(', '),
      tools_required: (initial.tools_required || []).join(', '),
      procedure: initial.procedure || '', expected_result: initial.expected_result || '',
      failure_indication: initial.failure_indication || '', safety_requirements: initial.safety_requirements || '',
      is_technician_only: !!initial.technician_only,
      verification_source: initial.verification_source || 'FixMate Engineering Diagnostic Protocols',
    } : {
      id: '', name: '', subsystem: 'battery', applicable_categories: '', tools_required: '',
      procedure: '', expected_result: '', failure_indication: '', safety_requirements: '',
      is_technician_only: false, verification_source: 'FixMate Engineering Diagnostic Protocols',
    });
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminResourceCreate({ resource: 'diagnostic', ...form, id: initial?.id || form.id || undefined });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Diagnostic test could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={initial ? `Edit ${initial.name}` : 'Add diagnostic test'} subtitle="Diagnostic protocols are reusable across devices and repair guides." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <FormGrid>
          <FormField label="Test ID" hint="Optional. Generated from the name when blank.">
            <input className={inputClass} value={form.id} onChange={(event) => setForm({ ...form, id: event.target.value })} disabled={!!initial} placeholder="battery-swelling-inspect" />
          </FormField>
          <FormField label="Subsystem">
            <select className={inputClass} value={form.subsystem} onChange={(event) => setForm({ ...form, subsystem: event.target.value })}>
              {SUBSYSTEM_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </FormField>
          <FormField label="Name" wide>
            <input required className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Battery swelling inspection" />
          </FormField>
          <FormField label="Applicable categories" hint="Comma separated category names or IDs.">
            <input className={inputClass} value={form.applicable_categories} onChange={(event) => setForm({ ...form, applicable_categories: event.target.value })} placeholder="smartphones, tablets" />
          </FormField>
          <FormField label="Tools required" hint="Comma separated.">
            <input className={inputClass} value={form.tools_required} onChange={(event) => setForm({ ...form, tools_required: event.target.value })} placeholder="Spudger, ESD wristband" />
          </FormField>
          <FormField label="Procedure" wide>
            <textarea rows={4} className={inputClass} value={form.procedure} onChange={(event) => setForm({ ...form, procedure: event.target.value })} />
          </FormField>
          <FormField label="Expected result">
            <textarea rows={3} className={inputClass} value={form.expected_result} onChange={(event) => setForm({ ...form, expected_result: event.target.value })} />
          </FormField>
          <FormField label="Failure indication">
            <textarea rows={3} className={inputClass} value={form.failure_indication} onChange={(event) => setForm({ ...form, failure_indication: event.target.value })} />
          </FormField>
          <FormField label="Safety requirements" wide>
            <textarea rows={2} className={inputClass} value={form.safety_requirements} onChange={(event) => setForm({ ...form, safety_requirements: event.target.value })} />
          </FormField>
          <FormField label="Verification source" wide>
            <input className={inputClass} value={form.verification_source} onChange={(event) => setForm({ ...form, verification_source: event.target.value })} />
          </FormField>
          <div className="sm:col-span-2">
            <CheckField label="Technician-only test" checked={form.is_technician_only} onChange={(checked) => setForm({ ...form, is_technician_only: checked })} hint="Hide this protocol from customer-facing diagnostics." />
          </div>
        </FormGrid>
        <FormFooter busy={busy} label={initial ? 'Save test' : 'Add test'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

export const StepFormModal: React.FC<FormProps> = ({ open, initial, onClose, onSaved }) => {
  const [guides, setGuides] = useState<any[]>([]);
  const [form, setForm] = useState({
    guide_id: '', step_number: '1', title: '', instructions: '', target_component_key: '',
    tool_hint: '', warning_text: '', image_url: '', teardown_progress_sync: '0',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    apiService.getAdminResource('guides', '', 500).then((payload) => setGuides(payload.rows)).catch(() => setGuides([]));
    setForm(initial ? {
      guide_id: String(initial.guide_id ?? ''), step_number: String(initial.step ?? 1),
      title: initial.title || '', instructions: initial.instructions || '',
      target_component_key: initial.component_key || '', tool_hint: initial.tool || '',
      warning_text: initial.warning || '', image_url: initial.image_url || '',
      teardown_progress_sync: String(initial.progress_sync ?? 0),
    } : {
      guide_id: '', step_number: '1', title: '', instructions: '', target_component_key: '',
      tool_hint: '', warning_text: '', image_url: '', teardown_progress_sync: '0',
    });
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminResourceCreate({ resource: 'step', id: initial?.id, ...form, step_number: Number(form.step_number), teardown_progress_sync: Number(form.teardown_progress_sync) });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Repair step could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={initial ? `Edit step ${initial.step}` : 'Add repair step'} subtitle="Steps are ordered within a guide and can drive 3D teardown progress." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <FormGrid>
          <FormField label="Repair guide" wide>
            <select required className={inputClass} value={form.guide_id} onChange={(event) => setForm({ ...form, guide_id: event.target.value })}>
              <option value="">Select guide…</option>
              {guides.map((guide) => <option key={guide.id} value={guide.id}>{guide.device} — {guide.title}</option>)}
            </select>
          </FormField>
          <FormField label="Step number">
            <input required type="number" min="1" className={inputClass} value={form.step_number} onChange={(event) => setForm({ ...form, step_number: event.target.value })} />
          </FormField>
          <FormField label="Tool hint">
            <input className={inputClass} value={form.tool_hint} onChange={(event) => setForm({ ...form, tool_hint: event.target.value })} placeholder="Precision Torx driver" />
          </FormField>
          <FormField label="Step title" wide>
            <input required className={inputClass} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Disconnect the battery connector" />
          </FormField>
          <FormField label="Instructions" wide>
            <textarea rows={5} className={inputClass} value={form.instructions} onChange={(event) => setForm({ ...form, instructions: event.target.value })} />
          </FormField>
          <FormField label="Target component key">
            <input className={inputClass} value={form.target_component_key} onChange={(event) => setForm({ ...form, target_component_key: event.target.value })} placeholder="battery" />
          </FormField>
          <FormField label="3D progress sync (0–1)">
            <input type="number" min="0" max="1" step="0.05" className={inputClass} value={form.teardown_progress_sync} onChange={(event) => setForm({ ...form, teardown_progress_sync: event.target.value })} />
          </FormField>
          <FormField label="Image URL" wide>
            <input className={inputClass} value={form.image_url} onChange={(event) => setForm({ ...form, image_url: event.target.value })} />
          </FormField>
          <FormField label="Warning" wide>
            <textarea rows={2} className={inputClass} value={form.warning_text} onChange={(event) => setForm({ ...form, warning_text: event.target.value })} />
          </FormField>
        </FormGrid>
        <FormFooter busy={busy} label={initial ? 'Save step' : 'Add step'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

export const SafetyFormModal: React.FC<FormProps> = ({ open, initial, onClose, onSaved }) => {
  const [form, setForm] = useState({
    id: '', title: '', hazard_type: 'lithium_battery', severity: 'warning',
    content: '', required_ppe: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(initial ? {
      id: initial.id || '', title: initial.title || '', hazard_type: initial.hazard || 'lithium_battery',
      severity: initial.severity || 'warning', content: initial.content || '',
      required_ppe: (initial.ppe || []).join(', '),
    } : {
      id: '', title: '', hazard_type: 'lithium_battery', severity: 'warning',
      content: '', required_ppe: '',
    });
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminResourceCreate({ resource: 'safety', ...form, id: initial?.id || form.id || undefined });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Safety instruction could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={initial ? `Edit ${initial.title}` : 'Add safety instruction'} subtitle="Safety records are reusable hazard and PPE references for repair content." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <FormGrid>
          <FormField label="Instruction ID" hint="Optional. Generated from the title when blank.">
            <input className={inputClass} value={form.id} onChange={(event) => setForm({ ...form, id: event.target.value })} disabled={!!initial} placeholder="battery-puncture-danger" />
          </FormField>
          <FormField label="Hazard type">
            <select className={inputClass} value={form.hazard_type} onChange={(event) => setForm({ ...form, hazard_type: event.target.value })}>
              {['lithium_battery', 'high_voltage', 'laser', 'glass', 'esd', 'thermal', 'chemical', 'other'].map((value) => <option key={value}>{value}</option>)}
            </select>
          </FormField>
          <FormField label="Title" wide>
            <input required className={inputClass} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Never puncture or bend a lithium-ion battery" />
          </FormField>
          <FormField label="Severity">
            <select className={inputClass} value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })}>
              <option value="caution">Caution</option>
              <option value="warning">Warning</option>
              <option value="danger">Danger</option>
            </select>
          </FormField>
          <FormField label="Required PPE" hint="Comma separated.">
            <input className={inputClass} value={form.required_ppe} onChange={(event) => setForm({ ...form, required_ppe: event.target.value })} placeholder="Safety glasses, ESD wristband" />
          </FormField>
          <FormField label="Content" wide>
            <textarea required rows={5} className={inputClass} value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} />
          </FormField>
        </FormGrid>
        <FormFooter busy={busy} label={initial ? 'Save instruction' : 'Add instruction'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

export const PartFormModal: React.FC<FormProps> = ({ open, initial, onClose, onSaved }) => {
  const [devices, setDevices] = useState<any[]>([]);
  const [form, setForm] = useState({
    id: '', name: '', device_id: '', component_key: '', oem_number: '',
    estimated_cost_usd: '', is_oem: true, description: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    apiService.getAdminResource('devices', '', 500).then((payload) => setDevices(payload.rows)).catch(() => setDevices([]));
    setForm(initial ? {
      id: initial.id || '', name: initial.name || '', device_id: String(initial.device_id ?? ''),
      component_key: initial.component || '', oem_number: initial.oem || '',
      estimated_cost_usd: initial.cost != null ? String(initial.cost) : '',
      is_oem: initial.oem_part !== false, description: initial.description || '',
    } : {
      id: '', name: '', device_id: '', component_key: '', oem_number: '',
      estimated_cost_usd: '', is_oem: true, description: '',
    });
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminResourceCreate({ resource: 'part', ...form, id: initial?.id || form.id || undefined });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Part could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={initial ? `Edit ${initial.name}` : 'Add part'} subtitle="Parts records power the storefront listings and purchase references." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <FormGrid>
          <FormField label="Part ID" hint="Optional. Generated from the name when blank.">
            <input className={inputClass} value={form.id} onChange={(event) => setForm({ ...form, id: event.target.value })} disabled={!!initial} placeholder="iphone-16-battery-oem" />
          </FormField>
          <FormField label="OEM part number">
            <input className={inputClass} value={form.oem_number} onChange={(event) => setForm({ ...form, oem_number: event.target.value })} />
          </FormField>
          <FormField label="Part name" wide>
            <input required className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="OEM Battery Pack" />
          </FormField>
          <FormField label="Device">
            <select required className={inputClass} value={form.device_id} onChange={(event) => setForm({ ...form, device_id: event.target.value })}>
              <option value="">Select device…</option>
              {devices.map((device) => <option key={device.id} value={device.id}>{device.brand} {device.name}</option>)}
            </select>
          </FormField>
          <FormField label="Component key">
            <input className={inputClass} value={form.component_key} onChange={(event) => setForm({ ...form, component_key: event.target.value })} placeholder="battery" />
          </FormField>
          <FormField label="Price (USD)">
            <input type="number" min="0" step="0.01" className={inputClass} value={form.estimated_cost_usd} onChange={(event) => setForm({ ...form, estimated_cost_usd: event.target.value })} />
          </FormField>
          <FormField label="Description" wide>
            <textarea rows={4} className={inputClass} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </FormField>
          <div className="sm:col-span-2">
            <CheckField label="Genuine OEM part" checked={form.is_oem} onChange={(checked) => setForm({ ...form, is_oem: checked })} />
          </div>
        </FormGrid>
        <FormFooter busy={busy} label={initial ? 'Save part' : 'Add part'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

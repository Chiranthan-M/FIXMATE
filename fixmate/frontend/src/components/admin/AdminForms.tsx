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

/* ------------------------------------------------------------------ */
/* Device                                                              */
/* ------------------------------------------------------------------ */

export const DeviceFormModal: React.FC<{
  open: boolean;
  initial: any | null;
  onClose: () => void;
  onSaved: () => void;
}> = ({ open, initial, onClose, onSaved }) => {
  const [manufacturers, setManufacturers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({
    id: '',
    model_name: '',
    series: '',
    model_number: '',
    manufacturer_id: '',
    category_id: '',
    release_year: '2026',
    repairability_score: '6.5',
    verification_status: 'DEVICE_VERIFIED',
    asset_status_3d: 'ASSET_PENDING',
    summary: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    Promise.all([
      apiService.getAdminResource('manufacturers', '', 500),
      apiService.getAdminResource('categories', '', 100),
    ])
      .then(([mfg, cat]) => {
        setManufacturers(mfg.rows);
        setCategories(cat.rows);
        if (initial) {
          const mfgMatch = mfg.rows.find((row) => row.name === initial.brand);
          const catMatch = cat.rows.find((row) => row.name === initial.category);
          setForm({
            id: initial.id || '',
            model_name: initial.name || '',
            series: '',
            model_number: '',
            manufacturer_id: mfgMatch?.id || '',
            category_id: catMatch?.id || '',
            release_year: String(initial.year || 2026),
            repairability_score: '6.5',
            verification_status: initial.verification || 'DEVICE_VERIFIED',
            asset_status_3d: initial.asset || 'ASSET_PENDING',
            summary: '',
          });
        } else {
          setForm({
            id: '',
            model_name: '',
            series: '',
            model_number: '',
            manufacturer_id: mfg.rows[0]?.id || '',
            category_id: cat.rows[0]?.id || '',
            release_year: '2026',
            repairability_score: '6.5',
            verification_status: 'DEVICE_VERIFIED',
            asset_status_3d: 'ASSET_PENDING',
            summary: '',
          });
        }
      })
      .catch((err) => setError(err?.message || 'Could not load device references.'));
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminCreateDevice({
        id: form.id.trim() || undefined,
        manufacturer_id: form.manufacturer_id,
        category_id: form.category_id,
        model_name: form.model_name.trim(),
        series: form.series.trim(),
        model_number: form.model_number.trim(),
        release_year: Number(form.release_year) || 2026,
        repairability_score: Number(form.repairability_score) || 6.5,
        verification_status: form.verification_status,
        asset_status_3d: form.asset_status_3d,
        summary: form.summary,
      });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Device could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      title={initial ? `Edit ${initial.name}` : 'Add device model'}
      subtitle="Saved directly to the catalogue used by the storefront, 3D studio and repair hub."
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label>
            <span className={labelClass}>Device ID</span>
            <input
              className={inputClass}
              value={form.id}
              disabled={Boolean(initial)}
              onChange={(event) => setForm({ ...form, id: event.target.value })}
              placeholder="samsung-galaxy-s26"
            />
          </label>
          <label>
            <span className={labelClass}>Model name</span>
            <input required className={inputClass} value={form.model_name} onChange={(event) => setForm({ ...form, model_name: event.target.value })} placeholder="Galaxy S26" />
          </label>
          <label>
            <span className={labelClass}>Manufacturer</span>
            <select required className={inputClass} value={form.manufacturer_id} onChange={(event) => setForm({ ...form, manufacturer_id: event.target.value })}>
              <option value="">Select manufacturer</option>
              {manufacturers.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
            </select>
          </label>
          <label>
            <span className={labelClass}>Category</span>
            <select required className={inputClass} value={form.category_id} onChange={(event) => setForm({ ...form, category_id: event.target.value })}>
              <option value="">Select category</option>
              {categories.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
            </select>
          </label>
          <label>
            <span className={labelClass}>Series</span>
            <input className={inputClass} value={form.series} onChange={(event) => setForm({ ...form, series: event.target.value })} placeholder="Galaxy S" />
          </label>
          <label>
            <span className={labelClass}>Model number</span>
            <input className={inputClass} value={form.model_number} onChange={(event) => setForm({ ...form, model_number: event.target.value })} placeholder="SM-S942B" />
          </label>
          <label>
            <span className={labelClass}>Release year</span>
            <input type="number" className={inputClass} value={form.release_year} onChange={(event) => setForm({ ...form, release_year: event.target.value })} />
          </label>
          <label>
            <span className={labelClass}>Repairability score</span>
            <input type="number" step="0.1" min="0" max="10" className={inputClass} value={form.repairability_score} onChange={(event) => setForm({ ...form, repairability_score: event.target.value })} />
          </label>
          <label>
            <span className={labelClass}>Verification</span>
            <select className={inputClass} value={form.verification_status} onChange={(event) => setForm({ ...form, verification_status: event.target.value })}>
              <option value="DEVICE_VERIFIED">Device verified</option>
              <option value="IMAGE_VERIFIED">Image verified</option>
              <option value="CONTENT_PENDING">Content pending</option>
              <option value="COMMUNITY_DRAFT">Community draft</option>
            </select>
          </label>
          <label>
            <span className={labelClass}>3D asset status</span>
            <select className={inputClass} value={form.asset_status_3d} onChange={(event) => setForm({ ...form, asset_status_3d: event.target.value })}>
              <option value="VERIFIED_EXACT">Verified exact 3D</option>
              <option value="VERIFIED_APPROXIMATION">Verified approximation</option>
              <option value="PARTIAL_HARDWARE">Partial hardware</option>
              <option value="2D_ONLY">2D only</option>
              <option value="ASSET_PENDING">Asset pending</option>
              <option value="UNAVAILABLE">Unavailable</option>
            </select>
          </label>
        </div>
        <label className="block">
          <span className={labelClass}>Summary</span>
          <textarea rows={3} className={inputClass} value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} placeholder="Short catalogue summary" />
        </label>
        <FormFooter busy={busy} label={initial ? 'Save changes' : 'Create device'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

/* ------------------------------------------------------------------ */
/* Repair guide                                                        */
/* ------------------------------------------------------------------ */

export const GuideFormModal: React.FC<{
  open: boolean;
  initial?: any | null;
  onClose: () => void;
  onSaved: () => void;
}> = ({ open, initial, onClose, onSaved }) => {
  const [devices, setDevices] = useState<any[]>([]);
  const [form, setForm] = useState({
    device_id: '',
    title: '',
    summary: '',
    difficulty: 'Moderate',
    estimated_time_minutes: '45',
    target_component_key: 'battery',
    author: 'FixMate Engineering Laboratory',
    published: true,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(initial ? {
      device_id: initial.device_id || '',
      title: initial.title || '',
      summary: initial.summary || '',
      difficulty: initial.difficulty || 'Moderate',
      estimated_time_minutes: String(initial.minutes ?? 45),
      target_component_key: initial.component_key || 'battery',
      author: initial.author || 'FixMate Engineering Laboratory',
      published: Boolean(initial.published),
    } : {
      device_id: '',
      title: '',
      summary: '',
      difficulty: 'Moderate',
      estimated_time_minutes: '45',
      target_component_key: 'battery',
      author: 'FixMate Engineering Laboratory',
      published: true,
    });
    apiService.getAdminResource('devices', '', 500)
      .then((payload) => {
        setDevices(payload.rows);
        if (!initial) setForm((current) => ({ ...current, device_id: current.device_id || payload.rows[0]?.id || '' }));
      })
      .catch((err) => setError(err?.message || 'Could not load devices.'));
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminCreateRepairGuide({
        id: initial?.id,
        device_id: form.device_id,
        title: form.title.trim(),
        summary: form.summary.trim(),
        difficulty: form.difficulty,
        estimated_time_minutes: Number(form.estimated_time_minutes) || 45,
        target_component_key: form.target_component_key.trim(),
        author: form.author,
        published: form.published,
      });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Guide could not be created.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={initial ? `Edit ${initial.title}` : 'Create repair guide'} subtitle="Published guides appear in the matching device's Repair Hub immediately." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label>
            <span className={labelClass}>Device</span>
            <select required className={inputClass} value={form.device_id} onChange={(event) => setForm({ ...form, device_id: event.target.value })}>
              <option value="">Select device</option>
              {devices.map((row) => <option key={row.id} value={row.id}>{row.brand} {row.name}</option>)}
            </select>
          </label>
          <label>
            <span className={labelClass}>Target component key</span>
            <input className={inputClass} value={form.target_component_key} onChange={(event) => setForm({ ...form, target_component_key: event.target.value })} placeholder="battery" />
          </label>
          <label className="sm:col-span-2">
            <span className={labelClass}>Title</span>
            <input required className={inputClass} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Battery Replacement" />
          </label>
          <label className="sm:col-span-2">
            <span className={labelClass}>Summary</span>
            <textarea rows={3} className={inputClass} value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} />
          </label>
          <label>
            <span className={labelClass}>Difficulty</span>
            <select className={inputClass} value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value })}>
              <option>Beginner</option>
              <option>Moderate</option>
              <option>Difficult</option>
              <option>Master Technician</option>
            </select>
          </label>
          <label>
            <span className={labelClass}>Estimated minutes</span>
            <input type="number" className={inputClass} value={form.estimated_time_minutes} onChange={(event) => setForm({ ...form, estimated_time_minutes: event.target.value })} />
          </label>
          <label className="sm:col-span-2">
            <span className={labelClass}>Author</span>
            <input className={inputClass} value={form.author} onChange={(event) => setForm({ ...form, author: event.target.value })} />
          </label>
        </div>
        <label className="flex items-center gap-2 text-xs text-studio-text">
          <input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} />
          Publish immediately
        </label>
        <FormFooter busy={busy} label={initial ? 'Save changes' : 'Create guide'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

/* ------------------------------------------------------------------ */
/* Manufacturer / category                                             */
/* ------------------------------------------------------------------ */

export const ManufacturerFormModal: React.FC<{ open: boolean; initial?: any | null; onClose: () => void; onSaved: () => void }> = ({ open, initial, onClose, onSaved }) => {
  const [form, setForm] = useState({ name: '', country: '', website: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(initial
      ? { name: initial.name || '', country: initial.country || '', website: initial.website || '' }
      : { name: '', country: '', website: '' });
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminCreateManufacturer({ id: initial?.id, ...form });
      onSaved();
      onClose();
      setForm({ name: '', country: '', website: '' });
    } catch (err: any) {
      setError(err?.message || 'Manufacturer could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={initial ? `Edit ${initial.name}` : 'Add manufacturer'} subtitle="Saved brands appear in the device form and storefront filters immediately." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <label className="block">
          <span className={labelClass}>Name</span>
          <input required className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Samsung" />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label>
            <span className={labelClass}>Country</span>
            <input className={inputClass} value={form.country} onChange={(event) => setForm({ ...form, country: event.target.value })} placeholder="South Korea" />
          </label>
          <label>
            <span className={labelClass}>Website</span>
            <input className={inputClass} value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} placeholder="https://" />
          </label>
        </div>
        <FormFooter busy={busy} label={initial ? 'Save changes' : 'Add manufacturer'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

export const CategoryFormModal: React.FC<{ open: boolean; initial?: any | null; onClose: () => void; onSaved: () => void }> = ({ open, initial, onClose, onSaved }) => {
  const [form, setForm] = useState({ name: '', description: '', order: '99' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(initial
      ? { name: initial.name || '', description: initial.description || '', order: String(initial.order ?? 99) }
      : { name: '', description: '', order: '99' });
  }, [open, initial]);

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiService.adminCreateCategory({ id: initial?.id, name: form.name, description: form.description, order: Number(form.order) || 99 });
      onSaved();
      onClose();
      setForm({ name: '', description: '', order: '99' });
    } catch (err: any) {
      setError(err?.message || 'Category could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={initial ? `Edit ${initial.name}` : 'Add device category'} subtitle="Categories drive catalogue grouping and filters." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <label className="block">
          <span className={labelClass}>Name</span>
          <input required className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Smart Home & IoT" />
        </label>
        <label className="block">
          <span className={labelClass}>Description</span>
          <textarea rows={3} className={inputClass} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </label>
        <label className="block">
          <span className={labelClass}>Sort order</span>
          <input type="number" className={inputClass} value={form.order} onChange={(event) => setForm({ ...form, order: event.target.value })} />
        </label>
        <FormFooter busy={busy} label={initial ? 'Save changes' : 'Add category'} onCancel={onClose} />
      </form>
    </ModalShell>
  );
};

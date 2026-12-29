import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Upload,
  Plus,
  Database,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Layers,
  X,
  RefreshCw,
  Cpu,
  Activity,
  Box,
  Image as ImageIcon,
  Wrench,
  Search,
  ExternalLink,
  ShieldCheck,
  Lock,
  LogOut
} from 'lucide-react';
import { apiService, AuthUser, DeviceSummary, DiagnosticTestItem, PhotoAuditLog, PhotoReviewItem, PhotoReviewQueue } from '../../services/api';
import { AssetStatusBadge } from '../catalog/AssetStatusBadge';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onRefreshDevices?: () => void;
}

export const AdminControlCenter: React.FC<Props> = ({ isOpen, onClose, onRefreshDevices }) => {
  const [activeTab, setActiveTab] = useState<'devices' | 'assets_3d' | 'photo_review' | 'decision_log' | 'components' | 'import' | 'diagnostics' | 'audit'>('devices');
  const [authState, setAuthState] = useState<'checking' | 'signed_out' | 'signed_in'>('checking');
  const [sessionUser, setSessionUser] = useState<AuthUser | null>(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);
  const [devices, setDevices] = useState<DeviceSummary[]>([]);
  const [diagnosticTests, setDiagnosticTests] = useState<DiagnosticTestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // New Device Form State
  const [isAddingDevice, setIsAddingDevice] = useState(false);
  const [newDevice, setNewDevice] = useState({
    manufacturer: 'apple',
    model_name: '',
    category: 'smartphones',
    series: '',
    model_number: '',
    release_year: 2024,
    repairability_score: 7.0,
    asset_status_3d: 'VERIFIED_EXACT',
    summary: '',
    processor: '',
    battery: '',
    display: ''
  });

  // 3D Asset Registration Form State
  const [assetForm, setAssetForm] = useState({
    device_id: '',
    asset_type: 'exploded_3d',
    format: 'glb',
    file_url: '',
    accuracy_level: 'VERIFIED_EXACT',
    source: 'Official Manufacturer CAD Lab / Authorized Partner',
    license: 'FixMate Open Repair Metrology License',
    attribution: ''
  });
  const [assetStatusMsg, setAssetStatusMsg] = useState<string | null>(null);

  // Component Registration Form State
  const [componentForm, setComponentForm] = useState({
    device_id: '',
    component_key: '',
    name: '',
    subsystem: 'battery',
    classification: 'service-part',
    replacement_difficulty: 'Moderate',
    oem_part_number: '',
    estimated_cost_usd: 49.0
  });
  const [componentStatusMsg, setComponentStatusMsg] = useState<string | null>(null);

  // Photo provenance review state
  const [photoQueue, setPhotoQueue] = useState<PhotoReviewQueue | null>(null);
  const [photoFilter, setPhotoFilter] = useState<'unreviewed' | 'verified' | 'rejected' | 'all'>('unreviewed');
  const [reviewerName, setReviewerName] = useState('');
  const [photoDrafts, setPhotoDrafts] = useState<Record<number, {
    source: string;
    license: string;
    attribution: string;
    original_source_url: string;
    notes: string;
    confirmed: boolean;
  }>>({});
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);
  const [photoBusyId, setPhotoBusyId] = useState<number | null>(null);
  const [photoAudit, setPhotoAudit] = useState<PhotoAuditLog | null>(null);
  const [auditFilter, setAuditFilter] = useState<'all' | 'verify' | 'reject'>('all');
  const [auditMessage, setAuditMessage] = useState<string | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      checkAdminSession();
    } else {
      setAuthState('checking');
      setSessionUser(null);
      setLoginError(null);
      setLoginForm({ username: '', password: '' });
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && authState === 'signed_in') {
      loadDevices();
      loadDiagnosticTests();
    }
  }, [isOpen, authState]);

  useEffect(() => {
    if (isOpen && authState === 'signed_in' && activeTab === 'photo_review') {
      loadPhotoQueue(photoFilter);
    }
  }, [isOpen, authState, activeTab, photoFilter]);

  useEffect(() => {
    if (isOpen && authState === 'signed_in' && activeTab === 'decision_log') {
      loadPhotoAudit(auditFilter);
    }
  }, [isOpen, authState, activeTab, auditFilter]);

  async function checkAdminSession() {
    setAuthState('checking');
    setLoginError(null);
    const session = await apiService.getAuthSession();
    if (session.authenticated && session.user?.is_staff) {
      setSessionUser(session.user);
      setAuthState('signed_in');
    } else {
      setSessionUser(null);
      setAuthState('signed_out');
    }
  }

  async function handleStaffLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!loginForm.username.trim() || !loginForm.password) return;
    setLoginBusy(true);
    setLoginError(null);
    try {
      const session = await apiService.staffLogin(loginForm.username.trim(), loginForm.password);
      if (!session.user?.is_staff) throw new Error('This account does not have staff access.');
      setSessionUser(session.user);
      setLoginForm({ username: '', password: '' });
      setAuthState('signed_in');
    } catch (err: any) {
      setLoginError(err.message || 'Sign-in failed.');
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleStaffLogout() {
    try {
      await apiService.staffLogout();
    } finally {
      setSessionUser(null);
      setAuthState('signed_out');
      setDevices([]);
      setPhotoQueue(null);
    }
  }

  async function loadDiagnosticTests() {
    try {
      const tests = await apiService.getAllDiagnosticTests();
      setDiagnosticTests(tests);
    } catch (e) {
      console.warn('Could not load diagnostic tests:', e);
    }
  }

  async function loadDevices() {
    setLoading(true);
    try {
      const data = await apiService.getDevices();
      setDevices(data);
      if (data.length > 0 && !assetForm.device_id) {
        setAssetForm(prev => ({ ...prev, device_id: data[0].id }));
        setComponentForm(prev => ({ ...prev, device_id: data[0].id }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateDevice(e: React.FormEvent) {
    e.preventDefault();
    if (!newDevice.model_name.trim()) return;
    try {
      await apiService.adminCreateDevice({
        manufacturer: newDevice.manufacturer,
        model_name: newDevice.model_name,
        category: newDevice.category,
        series: newDevice.series,
        model_number: newDevice.model_number,
        release_year: Number(newDevice.release_year),
        repairability_score: Number(newDevice.repairability_score),
        asset_status_3d: newDevice.asset_status_3d,
        summary: newDevice.summary,
        specifications: {
          processor: newDevice.processor,
          battery: newDevice.battery,
          display: newDevice.display
        }
      });
      setIsAddingDevice(false);
      loadDevices();
      if (onRefreshDevices) onRefreshDevices();
    } catch (err: any) {
      alert(`Device registration failed: ${err.message}`);
    }
  }

  async function handleRegisterAsset(e: React.FormEvent) {
    e.preventDefault();
    if (!assetForm.device_id) return;
    try {
      setAssetStatusMsg('Registering 3D asset metadata...');
      await apiService.adminCreateAsset(assetForm);
      setAssetStatusMsg('âœ“ 3D Asset registered and linked successfully.');
      loadDevices();
    } catch (err: any) {
      setAssetStatusMsg(`Failed to register asset: ${err.message}`);
    }
  }

  async function handleRegisterComponent(e: React.FormEvent) {
    e.preventDefault();
    if (!componentForm.device_id || !componentForm.component_key) return;
    try {
      setComponentStatusMsg('Registering component hardware manifest...');
      await apiService.adminCreateComponent(componentForm);
      setComponentStatusMsg(`âœ“ Component '${componentForm.name}' registered successfully.`);
    } catch (err: any) {
      setComponentStatusMsg(`Failed: ${err.message}`);
    }
  }

  async function loadPhotoAudit(decision: string) {
    setAuditLoading(true);
    setAuditMessage(null);
    try {
      setPhotoAudit(await apiService.getPhotoAuditLog(decision));
    } catch (err: any) {
      setAuditMessage(`Could not load the decision log: ${err.message}`);
    } finally {
      setAuditLoading(false);
    }
  }

  async function loadPhotoQueue(status: string) {
    try {
      const data = await apiService.getPhotoReviewQueue(status);
      setPhotoQueue(data);
      const drafts: typeof photoDrafts = {};
      data.images.forEach((image) => {
        drafts[image.id] = {
          source: image.source,
          license: image.license,
          attribution: image.attribution,
          original_source_url: image.original_source_url,
          notes: '',
          confirmed: false
        };
      });
      setPhotoDrafts(drafts);
    } catch (err: any) {
      setPhotoMessage(`Could not load photo review queue: ${err.message}`);
    }
  }

  function updatePhotoDraft(id: number, field: 'source' | 'license' | 'attribution' | 'original_source_url' | 'notes', value: string) {
    setPhotoDrafts((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  }

  function togglePhotoConfirmation(id: number, confirmed: boolean) {
    setPhotoDrafts((prev) => ({ ...prev, [id]: { ...prev[id], confirmed } }));
  }

  async function handlePhotoDecision(image: PhotoReviewItem, action: 'verify' | 'reject') {
    const draft = photoDrafts[image.id];
    if (!reviewerName.trim()) {
      setPhotoMessage('Enter the reviewer name before recording a decision.');
      return;
    }
    if (action === 'reject' && !draft?.notes.trim()) {
      setPhotoMessage('Rejection needs a note explaining why the photo was not accepted.');
      return;
    }
    if (action === 'verify' && !draft?.confirmed) {
      setPhotoMessage('Confirm you inspected the file and that it shows this device before verifying.');
      return;
    }
    setPhotoBusyId(image.id);
    setPhotoMessage(null);
    try {
      await apiService.reviewDevicePhoto(image.id, {
        action,
        reviewed_by: reviewerName.trim(),
        source: draft?.source,
        license: draft?.license,
        attribution: draft?.attribution,
        original_source_url: draft?.original_source_url,
        review_notes: draft?.notes
      });
      setPhotoMessage(
        action === 'verify'
          ? `Verified ${image.device_name} â€” ${image.image_type}. The catalogue and repair hub can now show this photo.`
          : `Rejected ${image.device_name} â€” ${image.image_type}. It stays hidden.`
      );
      await loadPhotoQueue(photoFilter);
      if (onRefreshDevices) onRefreshDevices();
    } catch (err: any) {
      setPhotoMessage(err.message);
    } finally {
      setPhotoBusyId(null);
    }
  }

  async function handleBulkImport() {
    try {
      const parsed = JSON.parse(jsonInput);
      const devicesArray = Array.isArray(parsed) ? parsed : parsed.devices || [parsed];
      setImportStatus('Validating and committing records...');
      const res = await apiService.bulkImportDevices(devicesArray);
      setImportStatus(`âœ“ Successfully imported ${res.imported_count} device records (${res.errors_count} errors)`);
      loadDevices();
      if (onRefreshDevices) onRefreshDevices();
    } catch (e: any) {
      setImportStatus(`Import failed: ${e.message}`);
    }
  }

  if (!isOpen) return null;

  if (authState !== 'signed_in') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-studio-dark/40 backdrop-blur-sm font-ui select-none">
        <div className="w-full max-w-sm bg-white border border-studio-border rounded-2xl shadow-2xl overflow-hidden">
          <div className="p-5 border-b border-studio-border bg-studio-surface flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-studio-accent flex items-center justify-center text-white shadow-sm">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-studio-text tracking-tight">Staff sign-in required</h3>
                <p className="text-[11px] text-studio-muted font-mono mt-0.5">FixMate Administration Control Center</p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="p-2 rounded-lg bg-white border border-studio-border hover:bg-studio-surfaceSecondary text-studio-muted hover:text-studio-text transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5">
            {authState === 'checking' ? (
              <div className="py-8 text-center">
                <RefreshCw className="w-5 h-5 mx-auto text-studio-muted animate-spin" />
                <p className="mt-2 text-xs font-mono text-studio-muted">Checking staff sessionâ€¦</p>
              </div>
            ) : (
              <form onSubmit={handleStaffLogin} className="space-y-3">
                <p className="text-xs text-studio-muted leading-relaxed">
                  Admin tools are limited to authenticated staff accounts. Public catalogue, diagnosis and 3D features do not require sign-in.
                </p>
                <div>
                  <label htmlFor="staff-username" className="text-[10px] font-mono uppercase tracking-wide text-studio-muted block mb-1">Username</label>
                  <input
                    id="staff-username"
                    autoComplete="username"
                    value={loginForm.username}
                    onChange={(e) => setLoginForm((prev) => ({ ...prev, username: e.target.value }))}
                    className="w-full bg-white border border-studio-border rounded-lg px-3 py-2 text-sm text-studio-text"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="staff-password" className="text-[10px] font-mono uppercase tracking-wide text-studio-muted block mb-1">Password</label>
                  <input
                    id="staff-password"
                    type="password"
                    autoComplete="current-password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                    className="w-full bg-white border border-studio-border rounded-lg px-3 py-2 text-sm text-studio-text"
                    required
                  />
                </div>
                {loginError && (
                  <div className="p-2.5 rounded-lg bg-studio-danger/10 border border-studio-danger/30 text-[11px] font-mono text-studio-danger">
                    {loginError}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loginBusy}
                  className="w-full py-2 rounded-lg bg-studio-accent hover:bg-studio-accentHover disabled:opacity-40 text-xs font-bold text-white transition-colors"
                >
                  {loginBusy ? 'Signing inâ€¦' : 'Sign in as staff'}
                </button>
                <p className="text-[10px] text-studio-muted font-mono leading-relaxed">
                  Staff accounts are managed in Django. No default password is accepted. Five failed attempts in 15 minutes lock sign-in for 15 minutes.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const filteredDevices = devices.filter(d =>
    d.model_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.manufacturer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.category_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sampleJson = `[
  {
    "manufacturer": "Samsung",
    "model": "Galaxy S25 Ultra",
    "category": "smartphones",
    "releaseYear": 2025,
    "repairabilityScore": 8.0,
    "verificationStatus": "DEVICE_VERIFIED",
    "assetStatus3D": "VERIFIED_EXACT",
    "specifications": {
      "display": "6.8-inch Dynamic AMOLED 2X 120Hz",
      "processor": "Snapdragon 8 Elite",
      "battery": "5,000 mAh Li-ion with pull pouch"
    }
  }
]`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-studio-dark/40 backdrop-blur-sm font-ui select-none">
      <div className="w-full max-w-5xl bg-white border border-studio-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-studio-border flex items-center justify-between bg-studio-surface">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-studio-accent flex items-center justify-center text-white shadow-sm">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-studio-text tracking-tight">
                  FixMate Administration Control Center
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-semibold">
                  SYSTEM OPERATOR
                </span>
              </div>
              <p className="text-xs text-studio-muted font-mono">
                Asset Registry â€¢ 3D Models â€¢ Bulk Ingestion â€¢ Hardware Manifests
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {sessionUser && (
              <span className="hidden sm:inline text-[10px] font-mono text-studio-muted">
                Staff: {sessionUser.username}
              </span>
            )}
            <button
              onClick={handleStaffLogout}
              title="Sign out of staff session"
              className="p-2 rounded-lg bg-white border border-studio-border hover:bg-studio-surfaceSecondary text-studio-muted hover:text-studio-text transition-colors shadow-xs"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white border border-studio-border hover:bg-studio-surfaceSecondary text-studio-muted hover:text-studio-text transition-colors shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Strip */}
        <div className="flex items-center gap-1 sm:gap-2 px-4 sm:px-6 border-b border-studio-border bg-white overflow-x-auto">
          {[
            { id: 'devices', label: 'Device Registry', count: devices.length, icon: Database },
            { id: 'assets_3d', label: '3D Assets & GLB', count: null, icon: Box },
            { id: 'photo_review', label: 'Photo Provenance', count: photoQueue?.counts.unreviewed ?? null, icon: ImageIcon },
            { id: 'decision_log', label: 'Decision Log', count: photoAudit ? photoAudit.counts.verified + photoAudit.counts.rejected : null, icon: FileText },
            { id: 'components', label: 'Hardware Parts', count: null, icon: Cpu },
            { id: 'diagnostics', label: 'Diagnostic Protocols', count: diagnosticTests.length, icon: Activity },
            { id: 'import', label: 'Bulk JSON / CSV', count: null, icon: Upload },
            { id: 'audit', label: 'Compliance & Licenses', count: null, icon: ShieldCheck }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-studio-accent text-studio-accent bg-studio-accent/5'
                    : 'border-transparent text-studio-muted hover:text-studio-text'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-studio-surface text-studio-muted border border-studio-border">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-studio-bg">
          {/* TAB 1: Device Registry & Add New Device */}
          {activeTab === 'devices' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[240px]">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-studio-muted" />
                  <input
                    type="text"
                    placeholder="Filter registered devices by model or manufacturer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-studio-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-studio-text placeholder-studio-muted focus:outline-none focus:border-studio-accent shadow-xs"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsAddingDevice(!isAddingDevice)}
                    className="px-3 py-1.5 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-xs font-bold text-white flex items-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Register New Device</span>
                  </button>
                  <button
                    onClick={loadDevices}
                    className="px-3 py-1.5 rounded-lg bg-white border border-studio-border text-xs font-medium text-studio-text flex items-center gap-1.5 hover:bg-studio-surfaceSecondary transition-colors shadow-xs"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {/* Collapsible Register New Device Form */}
              {isAddingDevice && (
                <form onSubmit={handleCreateDevice} className="p-4 rounded-xl bg-white border border-studio-border space-y-3 shadow-xs">
                  <h4 className="text-xs font-bold text-studio-text uppercase tracking-wider flex items-center gap-2">
                    <Plus className="w-3.5 h-3.5 text-studio-accent" />
                    <span>Register Device into Global Catalogue</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="text-[10px] text-studio-muted block mb-1">Manufacturer ID</label>
                      <input
                        type="text"
                        required
                        placeholder="apple, samsung, etc."
                        value={newDevice.manufacturer}
                        onChange={(e) => setNewDevice({ ...newDevice, manufacturer: e.target.value.toLowerCase() })}
                        className="w-full bg-studio-surface border border-studio-border rounded-lg px-2.5 py-1.5 text-studio-text"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-studio-muted block mb-1">Model Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Galaxy S25 Ultra"
                        value={newDevice.model_name}
                        onChange={(e) => setNewDevice({ ...newDevice, model_name: e.target.value })}
                        className="w-full bg-studio-surface border border-studio-border rounded-lg px-2.5 py-1.5 text-studio-text"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-studio-muted block mb-1">Category</label>
                      <select
                        value={newDevice.category}
                        onChange={(e) => setNewDevice({ ...newDevice, category: e.target.value })}
                        className="w-full bg-studio-surface border border-studio-border rounded-lg px-2.5 py-1.5 text-studio-text"
                      >
                        <option value="smartphones">Smartphones</option>
                        <option value="tablets">Tablets</option>
                        <option value="laptops">Laptops</option>
                        <option value="desktops">Desktops</option>
                        <option value="gaming">Gaming</option>
                        <option value="wearables">Wearables</option>
                        <option value="audio">Audio</option>
                        <option value="cameras">Cameras</option>
                        <option value="appliances">Appliances</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="text-[10px] text-studio-muted block mb-1">Release Year</label>
                      <input
                        type="number"
                        value={newDevice.release_year}
                        onChange={(e) => setNewDevice({ ...newDevice, release_year: Number(e.target.value) })}
                        className="w-full bg-studio-surface border border-studio-border rounded-lg px-2.5 py-1.5 text-studio-text"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-studio-muted block mb-1">Repairability Score (out of 10)</label>
                      <input
                        type="number"
                        step="0.1"
                        max="10"
                        min="1"
                        value={newDevice.repairability_score}
                        onChange={(e) => setNewDevice({ ...newDevice, repairability_score: Number(e.target.value) })}
                        className="w-full bg-studio-surface border border-studio-border rounded-lg px-2.5 py-1.5 text-studio-text"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-studio-muted block mb-1">3D Asset Accuracy Level</label>
                      <select
                        value={newDevice.asset_status_3d}
                        onChange={(e) => setNewDevice({ ...newDevice, asset_status_3d: e.target.value })}
                        className="w-full bg-studio-surface border border-studio-border rounded-lg px-2.5 py-1.5 text-studio-text"
                      >
                        <option value="VERIFIED_EXACT">VERIFIED EXACT MODEL</option>
                        <option value="VERIFIED_APPROXIMATION">VERIFIED APPROXIMATION</option>
                        <option value="PARTIAL_HARDWARE">PARTIAL HARDWARE MODEL</option>
                        <option value="2D_ONLY">2D HARDWARE ONLY</option>
                        <option value="ASSET_PENDING">ASSET PENDING</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingDevice(false)}
                      className="px-3 py-1.5 rounded-lg bg-studio-surface border border-studio-border text-xs text-studio-muted hover:bg-studio-surfaceSecondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-xs font-bold text-white shadow-xs"
                    >
                      Save Device
                    </button>
                  </div>
                </form>
              )}

              {/* Devices Table */}
              <div className="border border-studio-border rounded-xl overflow-hidden shadow-xs bg-white">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-studio-surface text-studio-muted border-b border-studio-border">
                    <tr>
                      <th className="p-3">Device Model</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Year</th>
                      <th className="p-3">Repairability</th>
                      <th className="p-3">3D Asset Status</th>
                      <th className="p-3">Images</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-studio-border">
                    {filteredDevices.map((d) => (
                      <tr key={d.id} className="hover:bg-studio-surface/50 transition-colors">
                        <td className="p-3 font-semibold text-studio-text">
                          <div>{d.manufacturer_name} {d.model_name}</div>
                          <div className="text-[10px] text-studio-muted font-normal">{d.id}</div>
                        </td>
                        <td className="p-3 text-studio-muted">{d.category_name}</td>
                        <td className="p-3 text-studio-muted">{d.release_year}</td>
                        <td className="p-3 text-studio-success font-bold">{d.repairability_score}/10</td>
                        <td className="p-3">
                          <AssetStatusBadge status={d.asset_status_3d} />
                        </td>
                        <td className="p-3">
                          <span className={d.has_real_images ? 'text-studio-success font-bold' : 'text-zinc-500'}>
                            {d.has_real_images ? 'âœ“ Verified' : 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: 3D Asset Registry & Upload */}
          {activeTab === 'assets_3d' && (
            <div className="space-y-4 max-w-2xl">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Box className="w-4 h-4 text-studio-accent-bright" />
                  <span>Register 3D Hardware Model (GLB / GLTF / Procedural)</span>
                </h4>
                <p className="text-xs text-studio-muted mt-1 leading-relaxed">
                  Assign verified 3D assets to devices. FixMate automatically supports Draco-compressed GLB, standard GLTF, and procedural physical models with strict legal license tracking.
                </p>
              </div>

              <form onSubmit={handleRegisterAsset} className="p-4 rounded-xl bg-studio-card border border-studio-border space-y-3 text-xs">
                <div>
                  <label className="text-[10px] text-studio-muted block mb-1">Target Device</label>
                  <select
                    value={assetForm.device_id}
                    onChange={(e) => setAssetForm({ ...assetForm, device_id: e.target.value })}
                    className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white font-mono"
                  >
                    {devices.map(d => (
                      <option key={d.id} value={d.id}>{d.manufacturer_name} {d.model_name} ({d.id})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-studio-muted block mb-1">Asset Format</label>
                    <select
                      value={assetForm.format}
                      onChange={(e) => setAssetForm({ ...assetForm, format: e.target.value })}
                      className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white"
                    >
                      <option value="glb">GLB (Binary glTF)</option>
                      <option value="gltf">glTF (JSON + Buffers)</option>
                      <option value="draco_glb">Draco-Compressed GLB</option>
                      <option value="procedural_threejs">Procedural Three.js Model</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-studio-muted block mb-1">Accuracy Classification</label>
                    <select
                      value={assetForm.accuracy_level}
                      onChange={(e) => setAssetForm({ ...assetForm, accuracy_level: e.target.value })}
                      className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white"
                    >
                      <option value="VERIFIED_EXACT">VERIFIED EXACT MODEL</option>
                      <option value="VERIFIED_APPROXIMATION">VERIFIED APPROXIMATION</option>
                      <option value="PARTIAL_HARDWARE">PARTIAL HARDWARE MODEL</option>
                      <option value="2D_ONLY">2D HARDWARE ONLY</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-studio-muted block mb-1">Asset URL / Storage Path</label>
                  <input
                    type="text"
                    placeholder="/assets/models/apple-iphone-16-pro/exterior.glb"
                    value={assetForm.file_url}
                    onChange={(e) => setAssetForm({ ...assetForm, file_url: e.target.value })}
                    className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-studio-muted block mb-1">License & Source Attribution</label>
                  <input
                    type="text"
                    value={assetForm.source}
                    onChange={(e) => setAssetForm({ ...assetForm, source: e.target.value })}
                    className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white"
                  />
                </div>

                {assetStatusMsg && (
                  <div className="p-2.5 rounded-lg bg-studio-accent/10 border border-studio-accent/30 text-xs font-mono text-studio-accent-bright">
                    {assetStatusMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2 bg-studio-accent hover:bg-studio-accentHover font-bold text-white rounded-lg shadow-md transition-colors"
                >
                  Register 3D Model Asset
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: Component Hardware Parts */}
          {activeTab === 'components' && (
            <div className="space-y-4 max-w-2xl">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-studio-accent-bright" />
                  <span>Register Serviceable Component</span>
                </h4>
                <p className="text-xs text-studio-muted mt-1 leading-relaxed">
                  Add physical internal components (batteries, logic boards, camera arrays) with OEM part numbers, replacement difficulties, and estimated repair costs.
                </p>
              </div>

              <form onSubmit={handleRegisterComponent} className="p-4 rounded-xl bg-studio-card border border-studio-border space-y-3 text-xs">
                <div>
                  <label className="text-[10px] text-studio-muted block mb-1">Device</label>
                  <select
                    value={componentForm.device_id}
                    onChange={(e) => setComponentForm({ ...componentForm, device_id: e.target.value })}
                    className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white font-mono"
                  >
                    {devices.map(d => (
                      <option key={d.id} value={d.id}>{d.manufacturer_name} {d.model_name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-studio-muted block mb-1">Component Key (slug)</label>
                    <input
                      type="text"
                      required
                      placeholder="battery, oled-display, usbc-flex"
                      value={componentForm.component_key}
                      onChange={(e) => setComponentForm({ ...componentForm, component_key: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                      className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-studio-muted block mb-1">Display Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Li-ion Battery Cell Pack"
                      value={componentForm.name}
                      onChange={(e) => setComponentForm({ ...componentForm, name: e.target.value })}
                      className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] text-studio-muted block mb-1">Subsystem</label>
                    <select
                      value={componentForm.subsystem}
                      onChange={(e) => setComponentForm({ ...componentForm, subsystem: e.target.value })}
                      className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white"
                    >
                      <option value="display">Display & Digitizer</option>
                      <option value="battery">Battery & Power</option>
                      <option value="motherboard">Motherboard / Logic</option>
                      <option value="camera">Camera Optics</option>
                      <option value="charging">Charging Flex</option>
                      <option value="speaker">Speaker & Haptics</option>
                      <option value="cooling">Cooling & Thermals</option>
                      <option value="frame">Frame & Chassis</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-studio-muted block mb-1">Replacement Difficulty</label>
                    <select
                      value={componentForm.replacement_difficulty}
                      onChange={(e) => setComponentForm({ ...componentForm, replacement_difficulty: e.target.value })}
                      className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white"
                    >
                      <option value="Easy">Easy (Tool-free / Basic)</option>
                      <option value="Moderate">Moderate (Adhesive / Screws)</option>
                      <option value="Difficult">Difficult (Heat / Delicate flex)</option>
                      <option value="Pro Only">Pro Only (Micro-soldering)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-studio-muted block mb-1">Estimated Cost ($ USD)</label>
                    <input
                      type="number"
                      value={componentForm.estimated_cost_usd}
                      onChange={(e) => setComponentForm({ ...componentForm, estimated_cost_usd: Number(e.target.value) })}
                      className="w-full bg-studio-bg border border-studio-border rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>

                {componentStatusMsg && (
                  <div className="p-2.5 rounded-lg bg-studio-accent/10 border border-studio-accent/30 text-xs font-mono text-studio-accent-bright">
                    {componentStatusMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2 bg-studio-accent hover:bg-studio-accentHover font-bold text-white rounded-lg shadow-md transition-colors"
                >
                  Save Hardware Component
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: Diagnostic Protocols */}
          {activeTab === 'diagnostics' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-studio-muted">
                  Active Protocols: {diagnosticTests.length}
                </span>
                <button
                  onClick={loadDiagnosticTests}
                  className="px-3 py-1.5 rounded-lg bg-studio-card border border-studio-border text-xs font-medium text-white flex items-center gap-1.5 hover:border-studio-muted transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh Tests</span>
                </button>
              </div>

              <div className="space-y-3">
                {diagnosticTests.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-xl bg-studio-card/70 border border-studio-border space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{t.name}</span>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-studio-accent/15 text-studio-accent-bright border border-studio-accent/30">
                          {t.subsystem}
                        </span>
                      </div>
                      <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded font-bold ${
                        t.is_technician_only
                          ? 'bg-studio-warning/20 text-studio-warning border border-studio-warning/30'
                          : 'bg-studio-success/20 text-studio-success-bright border border-studio-success/30'
                      }`}>
                        {t.is_technician_only ? 'Technician Only' : 'Beginner Safe'}
                      </span>
                    </div>

                    <p className="text-studio-muted text-[11px] leading-relaxed">
                      <span className="font-semibold text-studio-surfaceSecondary">Procedure: </span>
                      {t.procedure}
                    </p>

                    <div className="p-2 rounded bg-studio-bg border border-studio-border text-[11px] text-red-300">
                      <span className="font-bold text-red-400">Failure Indication: </span>
                      {t.failure_indication}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: Bulk Ingestion */}
          {activeTab === 'import' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-white">Bulk Ingestion Pipeline</h4>
                <p className="text-xs text-studio-muted mt-1 leading-relaxed">
                  Import structured device specifications, hardware manifests, and 3D asset links in standard JSON format. The system performs duplicate detection, manufacturer mapping, and atomic commit.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setJsonInput(sampleJson)}
                  className="px-3 py-1.5 rounded-lg bg-studio-card border border-studio-border text-xs text-studio-muted hover:text-white transition-colors"
                >
                  Load Sample Template
                </button>
              </div>

              <textarea
                rows={10}
                placeholder="Paste JSON device array here..."
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                className="w-full bg-studio-card border border-studio-border rounded-xl p-4 text-xs font-mono text-white placeholder-studio-muted focus:outline-none focus:border-studio-accent transition-colors shadow-inner"
              />

              {importStatus && (
                <div className="p-3 rounded-xl bg-studio-accent/10 border border-studio-accent/30 text-xs font-mono text-studio-accent-bright">
                  {importStatus}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  onClick={handleBulkImport}
                  disabled={!jsonInput.trim()}
                  className="px-5 py-2.5 rounded-xl bg-studio-accent hover:bg-studio-accentHover disabled:opacity-40 text-xs font-bold text-white transition-all shadow-md flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>Execute Bulk Import</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB: Photo Provenance Review */}
          {activeTab === 'photo_review' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-studio-accent-bright" />
                    <span>Photo Provenance Review</span>
                  </h4>
                  <p className="text-xs text-studio-muted mt-1 leading-relaxed max-w-2xl">
                    D-8 gate: a photo becomes VERIFIED only when it is a locally hosted file with its source, license and attribution recorded here. Rejected and unreviewed photos never reach the catalogue or studio.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="photo-reviewer" className="text-[10px] font-mono uppercase tracking-wide text-studio-muted">Reviewer</label>
                  <input
                    id="photo-reviewer"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Your name"
                    className="w-48 bg-white border border-studio-border rounded-lg px-2.5 py-1.5 text-xs text-studio-text"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {(['unreviewed', 'verified', 'rejected', 'all'] as const).map((status) => {
                  const count = status === 'all' ? photoQueue?.counts.total : photoQueue?.counts[status];
                  return (
                    <button
                      key={status}
                      onClick={() => setPhotoFilter(status)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide border transition-colors ${
                        photoFilter === status
                          ? 'bg-studio-accent text-white border-studio-accent'
                          : 'bg-white text-studio-muted border-studio-border hover:text-studio-text'
                      }`}
                    >
                      {status} {count !== undefined && count !== null ? `(${count})` : ''}
                    </button>
                  );
                })}
              </div>

              {photoMessage && (
                <div className="p-2.5 rounded-lg bg-studio-surface border border-studio-border text-xs font-mono text-studio-text">
                  {photoMessage}
                </div>
              )}

              <div className="space-y-3">
                {photoQueue?.images.length === 0 && (
                  <div className="p-8 rounded-xl border border-dashed border-studio-border bg-white text-center">
                    <CheckCircle2 className="w-6 h-6 mx-auto text-studio-success-bright" />
                    <p className="mt-2 text-sm font-semibold text-studio-text">No photos in this state</p>
                    <p className="text-xs text-studio-muted mt-1">Switch filters or upload local files to begin a review.</p>
                  </div>
                )}

                {photoQueue?.images.map((image) => {
                  const draft = photoDrafts[image.id] || { source: '', license: '', attribution: '', original_source_url: '', notes: '', confirmed: false };
                  const busy = photoBusyId === image.id;
                  return (
                    <div key={image.id} className="rounded-xl border border-studio-border bg-white p-4 grid gap-4 md:grid-cols-[150px_1fr]">
                      <div className="space-y-2">
                        <div className="aspect-[4/3] rounded-lg border border-studio-border overflow-hidden bg-studio-surface flex items-center justify-center">
                          {image.is_local ? (
                            <img src={image.url} alt={image.caption || `${image.device_name} ${image.image_type}`} className="w-full h-full object-cover" />
                          ) : (
                            <div className="text-center px-2">
                              <AlertTriangle className="w-4 h-4 mx-auto text-studio-warning" />
                              <span className="mt-1 block text-[9px] font-mono uppercase tracking-wide text-studio-muted">External URL â€” not rendered</span>
                            </div>
                          )}
                        </div>
                        <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wide border ${
                          image.review_status === 'verified'
                            ? 'bg-studio-success/10 text-studio-success-bright border-studio-success/30'
                            : image.review_status === 'rejected'
                              ? 'bg-studio-danger/10 text-studio-danger border-studio-danger/30'
                              : 'bg-studio-surface text-studio-muted border-studio-border'
                        }`}>
                          {image.review_status}
                        </span>
                        <p className="text-[9px] font-mono text-studio-muted break-all">{image.url || 'No URL recorded'}</p>
                      </div>

                      <div className="space-y-3 min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h5 className="text-xs font-bold text-studio-text">{image.device_name}</h5>
                            <p className="text-[10px] font-mono text-studio-muted mt-0.5">
                              {image.manufacturer} Â· {image.image_type}{image.component_key ? ` Â· ${image.component_key}` : ''}
                            </p>
                          </div>
                          {image.reviewed_at && (
                            <span className="text-[9px] font-mono text-studio-muted">
                              {new Date(image.reviewed_at).toLocaleDateString()} Â· {image.reviewed_by}
                            </span>
                          )}
                        </div>

                        {!image.is_local && (
                          <div className="p-2 rounded-lg bg-studio-warning/10 border border-studio-warning/30 text-[10px] font-mono text-studio-warning">
                            Not a local file. Replace this record with a locally hosted photo before it can be verified.
                          </div>
                        )}

                        <div className="grid sm:grid-cols-2 gap-2">
                          <div>
                            <label className="text-[9px] font-mono uppercase tracking-wide text-studio-muted block mb-1">Source</label>
                            <input
                              value={draft.source}
                              onChange={(e) => updatePhotoDraft(image.id, 'source', e.target.value)}
                              placeholder="e.g. FixMate studio capture"
                              className="w-full bg-white border border-studio-border rounded-lg px-2 py-1.5 text-xs text-studio-text"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-mono uppercase tracking-wide text-studio-muted block mb-1">License</label>
                            <input
                              value={draft.license}
                              onChange={(e) => updatePhotoDraft(image.id, 'license', e.target.value)}
                              placeholder="e.g. FixMate owned"
                              className="w-full bg-white border border-studio-border rounded-lg px-2 py-1.5 text-xs text-studio-text"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-mono uppercase tracking-wide text-studio-muted block mb-1">Attribution</label>
                            <input
                              value={draft.attribution}
                              onChange={(e) => updatePhotoDraft(image.id, 'attribution', e.target.value)}
                              placeholder="Credit line"
                              className="w-full bg-white border border-studio-border rounded-lg px-2 py-1.5 text-xs text-studio-text"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-mono uppercase tracking-wide text-studio-muted block mb-1">Original source URL</label>
                            <input
                              value={draft.original_source_url}
                              onChange={(e) => updatePhotoDraft(image.id, 'original_source_url', e.target.value)}
                              placeholder="https://â€¦ (optional)"
                              className="w-full bg-white border border-studio-border rounded-lg px-2 py-1.5 text-xs text-studio-text"
                            />
                          </div>
                        </div>

                        <input
                          value={draft.notes}
                          onChange={(e) => updatePhotoDraft(image.id, 'notes', e.target.value)}
                          placeholder="Review note (required to reject)"
                          className="w-full bg-white border border-studio-border rounded-lg px-2 py-1.5 text-xs text-studio-text"
                        />

                        <label className="flex items-start gap-2 text-[10px] font-mono text-studio-muted cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(draft.confirmed)}
                            onChange={(e) => togglePhotoConfirmation(image.id, e.target.checked)}
                            className="mt-0.5 accent-studio-accent"
                          />
                          <span>I inspected this file and it shows {image.device_name} {image.image_type.replace(/_/g, ' ')} â€” not a generic or different device.</span>
                        </label>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handlePhotoDecision(image, 'verify')}
                            disabled={busy || !image.is_local || !draft.confirmed}
                            className="px-3 py-1.5 rounded-lg bg-studio-accent hover:bg-studio-accentHover disabled:opacity-40 text-[10px] font-bold text-white transition-colors"
                          >
                            Verify photo
                          </button>
                          <button
                            onClick={() => handlePhotoDecision(image, 'reject')}
                            disabled={busy}
                            className="px-3 py-1.5 rounded-lg bg-white border border-studio-danger/40 text-studio-danger hover:bg-studio-danger/5 disabled:opacity-40 text-[10px] font-bold transition-colors"
                          >
                            Reject
                          </button>
                          {image.review_notes && (
                            <span className="text-[9px] font-mono text-studio-muted truncate">{image.review_notes}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: Photo Decision Log */}
          {activeTab === 'decision_log' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-studio-accent-bright" />
                    <span>Photo Decision Log</span>
                  </h4>
                  <p className="text-xs text-studio-muted mt-1 leading-relaxed max-w-2xl">
                    Every photo verification and rejection, newest first, with the reviewer and timestamp recorded by the server. Entries remain after a photo record is deleted.
                  </p>
                </div>
                <button
                  onClick={() => loadPhotoAudit(auditFilter)}
                  disabled={auditLoading}
                  className="px-3 py-1.5 rounded-lg bg-white border border-studio-border hover:bg-studio-surfaceSecondary text-[10px] font-bold text-studio-text transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${auditLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {([
                  { id: 'all', label: 'All', count: photoAudit ? photoAudit.counts.verified + photoAudit.counts.rejected : 0 },
                  { id: 'verify', label: 'Verified', count: photoAudit?.counts.verified ?? 0 },
                  { id: 'reject', label: 'Rejected', count: photoAudit?.counts.rejected ?? 0 }
                ] as const).map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setAuditFilter(filter.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide border transition-colors ${
                      auditFilter === filter.id
                        ? 'bg-studio-accent text-white border-studio-accent'
                        : 'bg-white text-studio-muted border-studio-border hover:text-studio-text'
                    }`}
                  >
                    {filter.label} ({filter.count})
                  </button>
                ))}
              </div>

              {auditMessage && (
                <div className="p-2.5 rounded-lg bg-studio-surface border border-studio-border text-xs font-mono text-studio-danger">
                  {auditMessage}
                </div>
              )}

              {photoAudit?.entries.length === 0 && !auditLoading && (
                <div className="p-8 rounded-xl border border-dashed border-studio-border bg-white text-center">
                  <FileText className="w-6 h-6 mx-auto text-studio-muted" />
                  <p className="mt-2 text-sm font-semibold text-studio-text">No decisions recorded</p>
                  <p className="text-xs text-studio-muted mt-1">Verify or reject a photo in Photo Provenance to create the first audit entry.</p>
                </div>
              )}

              {photoAudit && photoAudit.entries.length > 0 && (
                <div className="rounded-xl border border-studio-border bg-white overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left text-xs">
                      <thead className="bg-studio-surface border-b border-studio-border text-[9px] font-mono uppercase tracking-wide text-studio-muted">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Decision</th>
                          <th className="px-3 py-2 font-semibold">Device / Photo</th>
                          <th className="px-3 py-2 font-semibold">Reviewer</th>
                          <th className="px-3 py-2 font-semibold">Timestamp</th>
                          <th className="px-3 py-2 font-semibold">Note</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-studio-border">
                        {photoAudit.entries.map((entry) => (
                          <tr key={entry.id} className="align-top hover:bg-studio-surface/60">
                            <td className="px-3 py-3 whitespace-nowrap">
                              <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wide border ${
                                entry.decision === 'verified'
                                  ? 'bg-studio-success/10 text-studio-success-bright border-studio-success/30'
                                  : 'bg-studio-danger/10 text-studio-danger border-studio-danger/30'
                              }`}>
                                {entry.decision}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              <div className="font-bold text-studio-text">{entry.device_name}</div>
                              <div className="mt-0.5 text-[10px] font-mono text-studio-muted">
                                {entry.image_type.replace(/_/g, ' ')} Â· image #{entry.image_id}
                              </div>
                              {(entry.source || entry.license) && (
                                <div className="mt-1 text-[9px] font-mono text-studio-muted/80">
                                  {entry.source}{entry.source && entry.license ? ' Â· ' : ''}{entry.license}
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap font-mono text-[11px] text-studio-text">
                              {entry.reviewer || 'Unknown'}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap font-mono text-[10px] text-studio-muted">
                              {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : 'â€”'}
                            </td>
                            <td className="px-3 py-3 text-[11px] text-studio-muted max-w-[240px]">
                              <span className="line-clamp-2" title={entry.review_notes}>{entry.review_notes || 'â€”'}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: Asset Licensing Policy & Compliance */}
          {activeTab === 'audit' && (
            <div className="space-y-4 text-xs text-studio-muted leading-relaxed font-mono">
              <div className="p-4 rounded-xl bg-studio-card border border-studio-border space-y-2">
                <div className="flex items-center gap-2 text-white font-bold">
                  <ShieldAlert className="w-4 h-4 text-studio-success-bright" />
                  <span>Asset Licensing & Verification Enforcement (Sections 05 & 06)</span>
                </div>
                <p>
                  1. Zero unverified assets: Every 3D CAD mesh and photograph must have documented origin, device SKU match, and legal licensing terms recorded before publishing.
                </p>
                <p>
                  2. Accuracy Classifications: Assets are strictly tagged as VERIFIED_EXACT, VERIFIED_APPROXIMATION, or 2D_HARDWARE_ONLY. Generic models are never disguised as exact devices.
                </p>
                <p>
                  3. Attribution Records: All product media retains original source attribution to manufacturer press archives, FCC compliance filings, or open-source documentation.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  Wrench,
  CheckCircle2,
  Clock,
  X,
  ChevronRight,
  ShieldAlert,
  Plus,
  FileText,
  Tag,
  Save,
  Check,
  User,
  Smartphone,
  Bookmark,
  Settings,
  LogOut,
  ArrowLeft
} from 'lucide-react';
import { apiService, AuthUser, RepairCaseData, RepairCaseWriteError } from '../../services/api';
import { DevicePhotoAvailability } from '../catalog/DevicePhotoAvailability';
import { avatarInitials, avatarTone, displayEmail, displayName } from '../../utils/userIdentity';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenDeviceHub: (deviceId: string) => void;
  onOpenGuide: (guideId: string) => void;
  user?: AuthUser | null;
  isGuest?: boolean;
}

const describeSaveFailure = (err: unknown): string => {
  const status = err instanceof RepairCaseWriteError ? err.status : undefined;
  if (status === 401 || status === 403) {
    return 'Your session expired, so this repair case was not saved. Sign in again, then retry.';
  }
  if (status === 400) {
    return 'The server rejected this repair case, so nothing was saved. Check the details and retry.';
  }
  return 'This repair case could not be saved. Check your connection and retry.';
};

export const UserRepairHistoryModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onOpenDeviceHub,
  onOpenGuide,
  user,
  isGuest = false
}) => {
  const accountName = isGuest ? 'Guest' : displayName(user);
  const accountEmail = isGuest ? 'Guest session â€” not saved' : displayEmail(user);
  const [activeTab, setActiveTab] = useState<'cases' | 'guides'>('cases');
  const [repairCases, setRepairCases] = useState<RepairCaseData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCreatingCase, setIsCreatingCase] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // New Case Form
  const [newDeviceId, setNewDeviceId] = useState<string>('apple-iphone-16-pro');
  const [newTechName, setNewTechName] = useState<string>('Lead Diagnostic Technician');
  const [newCustomerIssue, setNewCustomerIssue] = useState<string>('Battery degradation and unexpected shutdowns below 20%');
  const [newTargetComp, setNewTargetComp] = useState<string>('battery');

  useEffect(() => {
    if (isOpen) {
      if (isGuest) setIsCreatingCase(false);
      loadCases();
    }
  }, [isOpen, isGuest]);

  const loadCases = async () => {
    setIsLoading(true);
    const data = await apiService.getRepairCases();
    if (data.length > 0) {
      setRepairCases(data);
    } else {
      // Seed default workbench mock cases
      setRepairCases([
        {
          case_number: 'RC-202611-A89F',
          device: 'apple-iphone-16-pro',
          device_name: 'iPhone 16 Pro',
          manufacturer_name: 'Apple',
          variant_code: 'A3297',
          technician_name: 'Senior Diagnostic Tech',
          customer_issue: 'Battery swelling detected; sudden shutdown at 18% state of charge.',
          target_component_key: 'battery',
          status: 'IN_REPAIR',
          replaced_parts: [
            { component_key: 'battery', oem_number: 'APL-616-00941', serial: 'SN-DESAY-20261102-441', cost_usd: 99 }
          ],
          final_qa_passed: false,
          technician_notes: 'Electrochemical debonding applied cleanly at 9V DC for 90 seconds. Awaiting adhesive cure.',
          created_at: '2026-11-06T10:15:00Z'
        },
        {
          case_number: 'RC-202611-C342',
          device: 'valve-steam-deck-oled',
          device_name: 'Steam Deck OLED',
          manufacturer_name: 'Valve',
          variant_code: '1030',
          technician_name: 'Lead Tech',
          customer_issue: 'Analog stick drift on right thumbstick module.',
          target_component_key: 'deck-thumbsticks',
          status: 'COMPLETED',
          replaced_parts: [
            { component_key: 'deck-thumbsticks', oem_number: 'VLV-STICK-R-02', serial: 'GULIKIT-HALL-992', cost_usd: 29 }
          ],
          final_qa_passed: true,
          technician_notes: 'Replaced with Hall-effect magnetic module. Calibrated in SteamOS settings.',
          created_at: '2026-11-05T14:30:00Z',
          completed_at: '2026-11-05T15:15:00Z'
        }
      ]);
    }
    setIsLoading(false);
  };

  const handleCreateCase = async () => {
    if (isGuest) return;
    setSaveError(null);
    try {
      const created = await apiService.createRepairCase({
        device: newDeviceId,
        technician_name: newTechName,
        customer_issue: newCustomerIssue,
        target_component_key: newTargetComp,
        status: 'TRIAGE'
      });
      setRepairCases([created, ...repairCases]);
      setIsCreatingCase(false);
    } catch (err) {
      console.error('[RepairCases] Create repair case failed:', err);
      setSaveError(describeSaveFailure(err));
    }
  };

  const handleUpdateStatus = async (caseNum: string, newStatus: RepairCaseData['status']) => {
    if (isGuest) return;
    setSaveError(null);
    try {
      await apiService.updateRepairCase(caseNum, {
        status: newStatus,
        final_qa_passed: newStatus === 'COMPLETED'
      });
      setRepairCases((prev) =>
        prev.map((c) =>
          c.case_number === caseNum
            ? { ...c, status: newStatus, final_qa_passed: newStatus === 'COMPLETED' }
            : c
        )
      );
    } catch (err) {
      console.error(`[RepairCases] Update repair case failed for ${caseNum}:`, err);
      setSaveError(describeSaveFailure(err));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-studio-dark/40 backdrop-blur-sm font-ui select-none">
      <div className="w-full max-w-5xl bg-white border border-studio-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header matching moodboard ("â† My FixMate") */}
        <div className="p-4 sm:p-5 border-b border-studio-border flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex items-center gap-2 text-sm font-bold text-studio-text hover:text-studio-accent transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>My FixMate</span>
            </button>
            <span className="text-studio-border">|</span>
            <span className="text-xs text-studio-muted">Hardware Profile & Case History</span>
          </div>

          <div className="flex items-center gap-2">
            {!isGuest && (
              <button
                onClick={() => setIsCreatingCase(!isCreatingCase)}
                className="px-3 py-1.5 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs fm-variant-primary"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isCreatingCase ? 'Cancel' : 'New Repair Case'}</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-studio-surface text-studio-muted hover:text-studio-text transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isGuest && (
          <div className="px-4 sm:px-5 py-2 bg-studio-warning/10 border-b border-studio-warning/30 text-[11px] text-studio-text">
            <span className="font-bold">Guest mode</span>
            <span className="text-studio-muted"> â€” repair cases are read-only and nothing here is saved.</span>
          </div>
        )}

        {/* 2-Column Body matching moodboard screen 9 */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left Profile Sidebar (260px) */}
          <div className="w-full md:w-64 border-r border-studio-border p-5 bg-studio-surface/50 space-y-5 shrink-0 flex flex-col justify-between">
            <div className="space-y-4">
              {/* User Avatar & Name */}
              <div className="flex items-center gap-3 p-2 rounded-xl bg-white border border-studio-border shadow-xs">
                <div className="relative">
                  <div
                    aria-label={accountName}
                    title={accountName}
                    className="w-10 h-10 rounded-full border border-studio-border text-white flex items-center justify-center font-bold text-sm"
                    style={{ backgroundColor: avatarTone(user) }}
                  >
                    {avatarInitials(user)}
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-studio-success border-2 border-white absolute bottom-0 right-0" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-xs text-studio-text truncate">{accountName}</h4>
                  <span className="text-[10px] text-studio-muted truncate block">{accountEmail}</span>
                </div>
              </div>

              {/* Menu Items */}
              <div className="space-y-1 text-xs font-medium">
                <button
                  onClick={() => setActiveTab('cases')}
                  className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2.5 text-studio-muted hover:text-studio-text hover:bg-white transition-colors"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>My Devices</span>
                </button>
                <button
                  onClick={() => setActiveTab('cases')}
                  className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2.5 bg-studio-accent/10 text-studio-accent font-bold border border-studio-accent/30 shadow-xs transition-colors"
                >
                  <Clock className="w-4 h-4" />
                  <span>Repair History</span>
                </button>
                <button
                  onClick={() => setActiveTab('guides')}
                  className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2.5 text-studio-muted hover:text-studio-text hover:bg-white transition-colors"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>Saved Guides</span>
                </button>
                <button
                  className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2.5 text-studio-muted hover:text-studio-text hover:bg-white transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </button>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2.5 text-rose-600 hover:bg-rose-50 transition-colors text-xs font-medium"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>

          {/* Right Content Area: Repair History */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-studio-bg">
            {saveError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="flex-1">
                  <span className="font-bold">Not saved. </span>
                  {saveError}
                </p>
                <button
                  onClick={() => setSaveError(null)}
                  aria-label="Dismiss save error"
                  className="p-0.5 rounded hover:bg-rose-100 text-rose-500 hover:text-rose-700 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {/* Moodboard Repair History Card */}
            <div className="p-5 rounded-2xl bg-white border border-studio-border shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs uppercase font-mono text-studio-text tracking-wider">
                  Repair History
                </h3>
                <span className="text-xs text-studio-accent font-semibold cursor-pointer hover:underline flex items-center gap-0.5">
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="space-y-2.5">
                {/* Item 1: Battery Replacement */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-studio-surface border border-studio-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white border border-studio-border overflow-hidden">
                      <DevicePhotoAvailability
                        deviceName="Battery"
                        src="/devices/samsung-galaxy-m31s/battery.jpg"
                        alt="Samsung Galaxy M31s battery reference photograph"
                        className="h-full w-full"
                        compact
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-studio-text">Battery Replacement</h4>
                      <span className="text-[11px] text-studio-muted">Samsung Galaxy M31s</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-studio-success font-semibold bg-studio-success/10 px-2 py-0.5 rounded border border-studio-success/30">
                    Completed â€¢ 2 days ago
                  </span>
                </div>

                {/* Item 2: Display Check */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-studio-surface border border-studio-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white border border-studio-border overflow-hidden">
                      <DevicePhotoAvailability
                        deviceName="Display"
                        src="/devices/samsung-galaxy-m31s/display.jpg"
                        alt="Samsung Galaxy M31s display reference photograph"
                        className="h-full w-full"
                        compact
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-studio-text">Display Check</h4>
                      <span className="text-[11px] text-studio-muted">Samsung Galaxy M31s</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-studio-success font-semibold bg-studio-success/10 px-2 py-0.5 rounded border border-studio-success/30">
                    Completed â€¢ 5 days ago
                  </span>
                </div>
              </div>
            </div>

        {/* Create Case Drawer */}
        {isCreatingCase && (
          <div className="p-4 bg-studio-surface border-b border-studio-border space-y-3">
            <h4 className="text-xs font-bold text-studio-text uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-studio-accent" />
              Initiate New Diagnostic Service Ticket
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-[11px] text-studio-muted block mb-1">Target Device</label>
                <select
                  value={newDeviceId}
                  onChange={(e) => setNewDeviceId(e.target.value)}
                  className="w-full bg-white border border-studio-border rounded-lg p-2 text-studio-text"
                >
                  <option value="apple-iphone-16-pro">Apple iPhone 16 Pro (A3297)</option>
                  <option value="samsung-galaxy-s24-ultra">Samsung Galaxy S24 Ultra</option>
                  <option value="samsung-galaxy-m31s">Samsung Galaxy M31s (6000mAh)</option>
                  <option value="google-pixel-9-pro">Google Pixel 9 Pro</option>
                  <option value="framework-laptop-16">Framework Laptop 16</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-studio-muted block mb-1">Target Component Key</label>
                <input
                  type="text"
                  value={newTargetComp}
                  onChange={(e) => setNewTargetComp(e.target.value)}
                  className="w-full bg-white border border-studio-border rounded-lg p-2 text-studio-text font-mono"
                  placeholder="e.g. battery, oled-panel"
                />
              </div>

              <div>
                <label className="text-[11px] text-studio-muted block mb-1">Lead Technician</label>
                <input
                  type="text"
                  value={newTechName}
                  onChange={(e) => setNewTechName(e.target.value)}
                  className="w-full bg-white border border-studio-border rounded-lg p-2 text-studio-text"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] text-studio-muted block mb-1">Customer Reported Problem & Evidence</label>
              <textarea
                value={newCustomerIssue}
                onChange={(e) => setNewCustomerIssue(e.target.value)}
                rows={2}
                className="w-full bg-white border border-studio-border rounded-lg p-2 text-xs text-studio-text resize-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsCreatingCase(false)}
                className="px-3 py-1.5 rounded-lg border border-studio-border text-xs text-studio-muted hover:text-studio-text bg-white"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCase}
                className="px-4 py-1.5 rounded-lg bg-studio-success hover:bg-studio-success text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Work Order</span>
              </button>
            </div>
          </div>
        )}

        {/* Cases List */}
        <div className="space-y-4">
          {repairCases.map((rc) => (
            <div
              key={rc.case_number}
              className="p-4 rounded-xl bg-white border border-studio-border hover:border-studio-accent/40 transition-all space-y-3 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-studio-border pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-studio-text text-sm">
                    {rc.case_number}
                  </span>
                  <span className="text-xs text-studio-muted">/</span>
                  <span className="text-xs font-semibold text-studio-accent">
                    {rc.device_name}
                  </span>
                  <span className="text-[10px] text-studio-muted font-mono">
                    ({rc.variant_code || 'Global'})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded font-bold ${
                      rc.status === 'COMPLETED'
                        ? 'bg-studio-success/10 text-studio-success border border-studio-success/30'
                        : rc.status === 'IN_REPAIR'
                        ? 'bg-studio-accent/10 text-studio-accent border border-studio-accent/30'
                        : 'bg-studio-warning/10 text-studio-warning border border-studio-warning/30'
                    }`}
                  >
                    {rc.status}
                  </span>

                  {rc.final_qa_passed && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-studio-success/10 text-studio-success border border-studio-success/30">
                      <Check className="w-3 h-3 text-studio-success" />
                      QA PASSED
                    </span>
                  )}
                </div>
              </div>

              <div className="text-xs text-studio-text space-y-1">
                <p><span className="text-studio-muted font-semibold">Reported Issue: </span>{rc.customer_issue}</p>
                {rc.technician_notes && (
                  <p><span className="text-studio-muted font-semibold">Tech Notes: </span>{rc.technician_notes}</p>
                )}
              </div>

              {/* Replaced Parts Log */}
              {rc.replaced_parts.length > 0 && (
                <div className="p-2.5 rounded-lg bg-studio-surface border border-studio-border text-xs">
                  <span className="text-[11px] text-studio-muted font-semibold block mb-1.5 flex items-center gap-1">
                    <Tag className="w-3 h-3 text-studio-accent" />
                    Verified Parts Installed:
                  </span>
                  <div className="space-y-1">
                    {rc.replaced_parts.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between font-mono text-[11px] text-studio-text">
                        <span>{p.component_key} ({p.oem_number || 'OEM Standard'})</span>
                        <span className="text-studio-accent font-semibold">{p.serial || 'Verified Serial'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Bar */}
              <div className="flex items-center justify-between pt-1">
                <div className="text-[11px] text-studio-muted font-mono flex items-center gap-2">
                  <Clock className="w-3 h-3" />
                  <span>Logged: {rc.created_at.replace('T', ' ').substring(0, 16)}</span>
                  <span>â€¢ Tech: {rc.technician_name}</span>
                </div>

                <div className="flex items-center gap-2">
                  {!isGuest && (rc.status !== 'COMPLETED' ? (
                    <button
                      onClick={() => handleUpdateStatus(rc.case_number, 'COMPLETED')}
                      className="px-3 py-1 rounded-lg bg-studio-success hover:bg-studio-success text-white text-[11px] font-bold transition-all flex items-center gap-1 shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Complete & Sign Off QA</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpdateStatus(rc.case_number, 'IN_REPAIR')}
                      className="px-2.5 py-1 rounded-lg border border-studio-border text-[11px] text-studio-muted hover:text-studio-text bg-white"
                    >
                      Re-open Ticket
                    </button>
                  ))}

                  <button
                    onClick={() => {
                      onClose();
                      onOpenGuide('iphone-16-pro-battery-replacement');
                    }}
                    className="px-3 py-1 rounded-lg bg-studio-accent hover:bg-studio-accent/90 text-white text-[11px] font-semibold transition-all flex items-center gap-1 shadow-xs fm-variant-primary"
                  >
                    <span>Launch 3D Guide</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Lock,
  Radio,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  XCircle
} from 'lucide-react';

export type ChecklistVerdict = 'pending' | 'verified' | 'flagged' | 'na';

interface ChecklistItem {
  id: string;
  title: string;
  hint: string;
  critical?: boolean;
}

interface ChecklistGroup {
  id: string;
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  items: ChecklistItem[];
}

const CHECKLIST_GROUPS: ChecklistGroup[] = [
  {
    id: 'physical',
    title: 'Physical Chassis, Display Seal & Safety',
    subtitle: 'Checks browsers cannot run: frame geometry, glass lift, LCI flags, and hardware keys.',
    icon: Smartphone,
    items: [
      {
        id: 'swelling-heat',
        title: 'No Battery Swelling, Lifted Screen Edge, or Thermal Hotspots',
        hint: 'Stop testing immediately if screen corners lift, adhesive separates, or chassis feels abnormally hot.',
        critical: true
      },
      {
        id: 'frame-glass',
        title: 'Frame Rails, Rear Glass & Camera Lenses Intact',
        hint: 'Inspect perimeter rails for bends near SIM/buttons and check camera glass for hairline cracks or dust.'
      },
      {
        id: 'buttons-port',
        title: 'Power, Volume, Mute/Action Switch & Charging Port Snugness',
        hint: 'Verify crisp tactile clicks on every switch and test a known-good USB-C/Lightning cable without wobble.'
      },
      {
        id: 'liquid-lci',
        title: 'No Liquid Contact Indicator (LCI) Red Flag or Lens Fogging',
        hint: 'Check SIM tray slot with a flashlight for white/silver vs. red liquid indicator strip.'
      }
    ]
  },
  {
    id: 'radio-biometrics',
    title: 'Biometrics, Calling & Cellular Radios',
    subtitle: 'Verify baseband modem, SIM registration, voice earpiece, and secure biometric unlock.',
    icon: Radio,
    items: [
      {
        id: 'face-touch-id',
        title: 'Face ID / Fingerprint Enrollment & Unlock',
        hint: 'Confirm biometric sensor registers and unlocks cleanly with no hardware unavailable error.'
      },
      {
        id: 'sim-call',
        title: 'Physical SIM / eSIM Signal + Live Call & Earpiece Clarity',
        hint: 'Insert personal SIM, place a real test call, and check both top earpiece audio and proximity screen dimming.',
        critical: true
      },
      {
        id: 'wifi-bt',
        title: 'Wi-Fi 5GHz/6GHz & Bluetooth Pairing Stability',
        hint: 'Toggle both radios, verify strong RSSI signal near router, and confirm Bluetooth toggles stay unlocked.'
      }
    ]
  },
  {
    id: 'ownership',
    title: 'Ownership, Activation Lock & Carrier Status',
    subtitle: 'Prevent bricked devices caused by iCloud/Google locks, MDM supervision, or carrier blacklists.',
    icon: Lock,
    items: [
      {
        id: 'imei-clean',
        title: 'IMEI Verified Clean (Not Blacklisted, Financed, or Reported Lost)',
        hint: 'Match Settings IMEI against SIM tray / box and run carrier or GSMA blacklist lookup.',
        critical: true
      },
      {
        id: 'account-signout',
        title: 'Find My iPhone / Google FRP Fully Signed Out',
        hint: 'Confirm Apple ID / Google account is completely removed prior to handing over payment.',
        critical: true
      },
      {
        id: 'mdm-reset',
        title: 'No MDM / Corporate Supervision + Clean Post-Erase Boot',
        hint: 'Verify Settings shows no Device Management profile and complete a full Erase All Content & Settings test.'
      }
    ]
  },
  {
    id: 'oem-parts',
    title: 'OS Battery Health & Genuine Parts Verification',
    subtitle: 'Separate unverified third-party repairs from genuine factory assemblies.',
    icon: Cpu,
    items: [
      {
        id: 'os-battery',
        title: 'OS Battery Maximum Capacity >= 80% (No "Service" Alert)',
        hint: 'Open Settings -> Battery -> Battery Health (iOS) or OEM diagnostics (Samsung Members / Android).'
      },
      {
        id: 'parts-history',
        title: 'Settings Parts & Service History Clean (No Unknown Part Alerts)',
        hint: 'Check iOS About -> Parts & Service History for Unknown Part warnings on display, battery, or camera.'
      },
      {
        id: 'truetone-ambient',
        title: 'True Tone, Auto-Brightness & Proximity Response Active',
        hint: 'Cover top bezel sensor under bright light to verify smooth adaptive dimming and True Tone toggle availability.'
      }
    ]
  }
];

interface Props {
  deviceName: string;
  onJumpTo3DBench?: () => void;
}

export const UsedPhoneInspectionChecklist: React.FC<Props> = ({
  deviceName,
  onJumpTo3DBench
}) => {
  const [verdicts, setVerdicts] = useState<Record<string, ChecklistVerdict>>({});

  const allItems = useMemo(() => CHECKLIST_GROUPS.flatMap((g) => g.items), []);
  const verifiedCount = allItems.filter((i) => verdicts[i.id] === 'verified').length;
  const flaggedItems = allItems.filter((i) => verdicts[i.id] === 'flagged');
  const checkedCount = allItems.filter((i) => verdicts[i.id] && verdicts[i.id] !== 'pending').length;
  const criticalFlagged = flaggedItems.some((i) => i.critical);

  const setItemVerdict = (id: string, v: ChecklistVerdict) => {
    setVerdicts((prev) => ({
      ...prev,
      [id]: prev[id] === v ? 'pending' : v
    }));
  };

  return (
    <div className="space-y-6">
      {/* Executive Header Summary Card */}
      <div className="rounded-2xl bg-[#10141d] text-white border border-white/10 p-6 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-2">
          <div className="flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.16em] text-emerald-400 font-bold">
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Physical, Radio &amp; Ownership Audit</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Pre-Purchase &amp; Intake Inspection Checklist — {deviceName}
          </h2>
          <p className="text-xs sm:text-sm text-white/65 max-w-2xl leading-relaxed">
            Covers critical hardware &amp; legal checks a web browser cannot detect automatically: frame gaps, liquid indicators, cellular calling, Activation Lock / MDM status, and genuine OEM parts warnings.
          </p>
        </div>

        <div className="lg:col-span-4 rounded-xl bg-white/[0.04] border border-white/10 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">
                Checklist Progress
              </span>
              <span className="text-lg font-extrabold font-mono tabular-nums">
                {verifiedCount}/{allItems.length} Verified
              </span>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold uppercase ${
                criticalFlagged
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-400/35'
                  : flaggedItems.length > 0
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/35'
                  : checkedCount >= allItems.length && checkedCount > 0
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                  : 'bg-white/10 text-white/70 border border-white/15'
              }`}
            >
              {criticalFlagged
                ? 'Hold / Critical Risk'
                : flaggedItems.length > 0
                ? `${flaggedItems.length} Flagged`
                : checkedCount >= allItems.length
                ? 'Cleared'
                : 'In Progress'}
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                criticalFlagged ? 'bg-rose-500' : 'bg-emerald-400'
              }`}
              style={{ width: `${Math.round((checkedCount / allItems.length) * 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => setVerdicts({})}
              className="text-[11px] font-semibold text-white/60 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset Checklist
            </button>
            {onJumpTo3DBench && (
              <button
                type="button"
                onClick={onJumpTo3DBench}
                className="text-[11px] font-semibold text-sky-300 hover:underline cursor-pointer"
              >
                Open 3D Fault Bench →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Safety Alert if Critical Flagged */}
      {criticalFlagged && (
        <div className="rounded-xl border-l-4 border-l-rose-600 border border-rose-200 bg-rose-50 p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
          <div className="text-xs text-rose-950 leading-relaxed">
            <strong className="font-bold block">Critical Stop Condition Triggered</strong>
            One or more critical safety, cellular, IMEI, or account-lock checks were flagged. Do not buy or seal this device until resolved.
          </div>
        </div>
      )}

      {/* Checklist Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {CHECKLIST_GROUPS.map((group) => {
          const Icon = group.icon;
          const groupDone = group.items.filter((i) => verdicts[i.id] === 'verified').length;
          return (
            <section
              key={group.id}
              className="rounded-2xl bg-white border border-studio-border p-5 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-studio-border/80">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-studio-accent/10 border border-studio-accent/25 text-studio-accent flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-studio-text">{group.title}</h3>
                    <p className="text-[11px] text-studio-muted mt-0.5 leading-snug">{group.subtitle}</p>
                  </div>
                </div>
                <span className="text-[10.5px] font-mono font-bold text-studio-muted shrink-0">
                  {groupDone}/{group.items.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {group.items.map((item) => {
                  const status = verdicts[item.id] || 'pending';
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border transition-colors ${
                        status === 'verified'
                          ? 'bg-emerald-50/70 border-emerald-300'
                          : status === 'flagged'
                          ? 'bg-rose-50/70 border-rose-300'
                          : status === 'na'
                          ? 'bg-studio-surface/60 border-studio-border opacity-75'
                          : 'bg-studio-surface/40 border-studio-border hover:border-studio-accent/35'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-semibold text-studio-text">{item.title}</span>
                            {item.critical && (
                              <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 border border-amber-400/35 font-bold">
                                Critical
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-studio-muted mt-1 leading-snug">{item.hint}</p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0 pt-0.5">
                          <button
                            type="button"
                            onClick={() => setItemVerdict(item.id, 'verified')}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 border transition-colors cursor-pointer ${
                              status === 'verified'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white text-studio-text border-studio-border hover:border-emerald-400'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Pass</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setItemVerdict(item.id, 'flagged')}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 border transition-colors cursor-pointer ${
                              status === 'flagged'
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white text-studio-text border-studio-border hover:border-rose-400'
                            }`}
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Issue</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setItemVerdict(item.id, 'na')}
                            className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                              status === 'na'
                                ? 'bg-slate-700 text-white border-slate-700'
                                : 'bg-white text-studio-muted border-studio-border hover:text-studio-text'
                            }`}
                          >
                            N/A
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Scope Footnote */}
      <div className="rounded-xl bg-white border border-studio-border p-3.5 flex items-start gap-2.5 text-[11px] text-studio-muted">
        <AlertTriangle className="w-4 h-4 text-studio-warning shrink-0 mt-0.5" />
        <span>
          Combine these physical &amp; ownership verifications with the browser-based <strong className="text-studio-text">Self-Test Suite</strong> and <strong className="text-studio-text">3D Fault Bench</strong> for a complete hardware condition audit.
        </span>
      </div>
    </div>
  );
};

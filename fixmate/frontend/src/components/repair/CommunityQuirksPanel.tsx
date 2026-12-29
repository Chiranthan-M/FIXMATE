import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Cpu, Plus, ThumbsUp, Wrench } from 'lucide-react';
import { apiService, type CommunityQuirkPost } from '../../services/api';

interface Props {
  deviceId: string;
  onJumpToBoardview?: (icRef?: string) => void;
}

const DEFAULT_QUIRKS: Record<string, CommunityQuirkPost[]> = {
  'apple-iphone-16-pro': [
    {
      id: 9001,
      device: 'apple-iphone-16-pro',
      author_name: 'Board-Level Lab',
      author_role: 'Micro-Soldering Lead',
      title: 'Interposer cold solder ball after corner drop (No Wi-Fi / No Baseband)',
      content: 'Dual-layer sandwich interposer pads crack around PMIC U2700 edge after concrete impacts.',
      fault_symptom: 'No Service / Missing Wi-Fi toggle after drop',
      board_revision: '820-03185-A',
      failing_ic: 'U2700 / Interposer',
      verified_fix_rate: 88,
      recommended_fix: 'Split sandwich at 185°C preheater, inspect RF pads, reball interposer with 138°C low-melt paste.',
      upvotes: 42,
      resolved: true,
      created_at: '2026-11-12T10:00:00Z',
    },
    {
      id: 9002,
      device: 'apple-iphone-16-pro',
      author_name: 'USBC-Bench',
      author_role: 'Master Technician',
      title: 'PP5V0_USB_VBUS diode drop <0.015V after non-PD car charger spike',
      content: 'Input surge shorts SN2611B0 VBUS ESD cap before U2700.',
      fault_symptom: '0.00A USB-C draw / no charge',
      board_revision: '820-03185-A',
      failing_ic: 'U6300 (SN2611B0)',
      verified_fix_rate: 93,
      recommended_fix: 'Inject 1.5V 1A on PP5V0_USB_VBUS; replace shorted filter cap or U6300.',
      upvotes: 29,
      resolved: true,
      created_at: '2026-11-18T14:20:00Z',
    },
  ],
  'samsung-galaxy-m31s': [
    {
      id: 9010,
      device: 'samsung-galaxy-m31s',
      author_name: 'Delhi Board Bench',
      author_role: 'Master Technician',
      title: 'Exynos 9611 / UFS reball fixes sudden freeze & boot loop',
      content: 'Flexure in M31s polycarbonate midframe causes cold solder under PoP RAM + Exynos 9611.',
      fault_symptom: 'Stuck on Samsung logo / restarts below 20%',
      board_revision: 'SM-M317F-REV04',
      failing_ic: 'UCP100 (S5E9611)',
      verified_fix_rate: 91,
      recommended_fix: 'Test BTC100 battery VBAT_SYS first; if diode drop nominal (~0.385V), clean flux and reball UCP100.',
      upvotes: 64,
      resolved: true,
      created_at: '2026-11-05T09:30:00Z',
    },
  ],
};

export const CommunityQuirksPanel: React.FC<Props> = ({ deviceId, onJumpToBoardview }) => {
  const [quirks, setQuirks] = useState<CommunityQuirkPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [symptom, setSymptom] = useState('');
  const [failingIc, setFailingIc] = useState('');
  const [boardRev, setBoardRev] = useState('');
  const [fixRate, setFixRate] = useState('85');
  const [fixSteps, setFixSteps] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiService.getCommunityQuirks(deviceId).then((rows) => {
      if (!active) return;
      if (rows.length > 0) {
        setQuirks(rows);
      } else {
        setQuirks(DEFAULT_QUIRKS[deviceId] || DEFAULT_QUIRKS['apple-iphone-16-pro']);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [deviceId]);

  const handleUpvote = async (id: number) => {
    setQuirks((prev) => prev.map((q) => (q.id === id ? { ...q, upvotes: q.upvotes + 1 } : q)));
    try {
      await apiService.upvoteCommunityQuirk(id);
    } catch {
      // Seeded offline items stay incremented locally
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !failingIc.trim()) return;
    setSubmitting(true);
    const payload: Partial<CommunityQuirkPost> = {
      device: deviceId,
      author_name: 'Verified Bench Tech',
      author_role: 'Community Engineer',
      title: title.trim(),
      content: fixSteps.trim() || title.trim(),
      fault_symptom: symptom.trim() || 'Hardware fault',
      board_revision: boardRev.trim() || 'REV-1.0',
      failing_ic: failingIc.trim(),
      verified_fix_rate: Math.min(100, Math.max(0, parseFloat(fixRate) || 80)),
      recommended_fix: fixSteps.trim(),
      resolved: true,
    };
    try {
      const created = await apiService.createCommunityQuirk(payload);
      setQuirks((prev) => [created, ...prev]);
    } catch {
      setQuirks((prev) => [
        {
          id: Date.now(),
          device: deviceId,
          author_name: payload.author_name!,
          author_role: payload.author_role!,
          title: payload.title!,
          content: payload.content!,
          fault_symptom: payload.fault_symptom!,
          board_revision: payload.board_revision!,
          failing_ic: payload.failing_ic!,
          verified_fix_rate: payload.verified_fix_rate!,
          recommended_fix: payload.recommended_fix!,
          upvotes: 1,
          resolved: true,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    } finally {
      setSubmitting(false);
      setShowForm(false);
      setTitle('');
      setSymptom('');
      setFailingIc('');
      setBoardRev('');
      setFixSteps('');
    }
  };

  return (
    <div className="bg-white border border-studio-border rounded-2xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-studio-border pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-studio-accent">
            Repair Wiki · Known Fault Knowledge Graph
          </span>
          <h3 className="text-sm font-bold text-studio-text">
            Verified Board Quirks, Failing ICs &amp; Field Fix Rates
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="px-3 py-1.5 rounded-lg bg-studio-accent text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showForm ? 'Cancel' : 'Report Board Quirk'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="rounded-xl bg-studio-surface border border-studio-border p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <input
            type="text"
            required
            placeholder="Quirk summary (e.g. No backlight after wet flex unplug)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:col-span-2 rounded-lg border border-studio-border bg-white px-3 py-2 text-studio-text"
          />
          <input
            type="text"
            required
            placeholder="Failing IC / Ref (e.g. U3400 or TPS65657)"
            value={failingIc}
            onChange={(e) => setFailingIc(e.target.value)}
            className="rounded-lg border border-studio-border bg-white px-3 py-2 text-studio-text font-mono"
          />
          <input
            type="text"
            placeholder="Symptom (e.g. No display image, torch dims)"
            value={symptom}
            onChange={(e) => setSymptom(e.target.value)}
            className="rounded-lg border border-studio-border bg-white px-3 py-2 text-studio-text"
          />
          <input
            type="text"
            placeholder="Board Revision (e.g. 820-03185-A)"
            value={boardRev}
            onChange={(e) => setBoardRev(e.target.value)}
            className="rounded-lg border border-studio-border bg-white px-3 py-2 text-studio-text font-mono"
          />
          <input
            type="number"
            min="1"
            max="100"
            placeholder="Fix success % (e.g. 92)"
            value={fixRate}
            onChange={(e) => setFixRate(e.target.value)}
            className="rounded-lg border border-studio-border bg-white px-3 py-2 text-studio-text font-mono"
          />
          <textarea
            rows={2}
            placeholder="Recommended bench fix & diode checks..."
            value={fixSteps}
            onChange={(e) => setFixSteps(e.target.value)}
            className="sm:col-span-2 rounded-lg border border-studio-border bg-white px-3 py-2 text-studio-text"
          />
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 rounded-lg bg-studio-accent text-white font-bold cursor-pointer"
            >
              {submitting ? 'Publishing...' : 'Publish Verified Quirk'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-6 text-center text-xs font-mono text-studio-muted">Loading board quirks...</div>
      ) : (
        <div className="space-y-3">
          {quirks.map((q) => (
            <div key={q.id} className="rounded-xl border border-studio-border bg-studio-surface/60 p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {q.failing_ic && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                        <Cpu className="w-3 h-3" /> {q.failing_ic}
                      </span>
                    )}
                    {q.board_revision && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-studio-border text-studio-muted">
                        {q.board_revision}
                      </span>
                    )}
                    {q.verified_fix_rate > 0 && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> {Math.round(q.verified_fix_rate)}% Fix Rate
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-studio-text">{q.title}</h4>
                </div>

                <button
                  type="button"
                  onClick={() => handleUpvote(q.id)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-studio-border hover:border-studio-accent text-[11px] font-mono font-semibold text-studio-text flex items-center gap-1 cursor-pointer"
                >
                  <ThumbsUp className="w-3 h-3 text-studio-accent" />
                  <span>{q.upvotes}</span>
                </button>
              </div>

              {q.fault_symptom && (
                <p className="text-[11px] text-studio-muted flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-studio-warning shrink-0" />
                  <span>Symptom: {q.fault_symptom}</span>
                </p>
              )}

              {(q.recommended_fix || q.content) && (
                <p className="text-[11px] bg-white border border-studio-border rounded-lg p-2.5 text-studio-text flex items-start gap-2">
                  <Wrench className="w-3.5 h-3.5 text-studio-accent shrink-0 mt-0.5" />
                  <span>{q.recommended_fix || q.content}</span>
                </p>
              )}

              {onJumpToBoardview && (
                <button
                  type="button"
                  onClick={() => onJumpToBoardview(q.failing_ic)}
                  className="text-[11px] font-semibold text-studio-accent hover:underline cursor-pointer"
                >
                  Inspect {q.failing_ic || 'component'} in Boardview &amp; Virtual Multimeter →
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

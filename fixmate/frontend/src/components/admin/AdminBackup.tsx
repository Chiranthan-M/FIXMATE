import React, { useEffect, useState } from 'react';
import {
  AlertTriangle, CheckCircle2, Database, Download, Loader2, ShieldAlert, Upload, X,
} from 'lucide-react';
import { apiService } from '../../services/api';

const formatBytes = (bytes: number) => {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} bytes`;
};

const ModalShell: React.FC<{
  title: string;
  subtitle: string;
  tone?: 'default' | 'danger';
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, tone = 'default', onClose, children }) => (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-studio-dark/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title}>
    <div className="max-h-[92vh] w-full max-w-lg overflow-hidden rounded-2xl border border-studio-border bg-white shadow-2xl">
      <div className="flex items-start justify-between border-b border-studio-border px-5 py-4">
        <div className="flex items-start gap-3">
          <span className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg ${tone === 'danger' ? 'bg-rose-50 text-rose-600' : 'bg-studio-accent/10 text-studio-accent'}`}>
            {tone === 'danger' ? <ShieldAlert className="h-4 w-4" /> : <Database className="h-4 w-4" />}
          </span>
          <div>
            <h2 className="text-sm font-bold text-studio-text">{title}</h2>
            <p className="mt-0.5 text-[11px] text-studio-muted">{subtitle}</p>
          </div>
        </div>
        <button onClick={onClose} className="rounded-lg p-1.5 text-studio-muted hover:bg-studio-surface hover:text-studio-text" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="max-h-[calc(92vh-78px)] overflow-y-auto p-5">{children}</div>
    </div>
  </div>
);

export const AdminBackupPage: React.FC<{ onRestored: () => void }> = ({ onRestored }) => {
  const [backupOpen, setBackupOpen] = useState(false);
  const [backupPhrase, setBackupPhrase] = useState('');
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [backupResult, setBackupResult] = useState<{ filename: string; size: number; url: string } | null>(null);

  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restorePhrase, setRestorePhrase] = useState('');
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restoreBusy, setRestoreBusy] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  useEffect(() => () => {
    if (backupResult?.url) URL.revokeObjectURL(backupResult.url);
  }, [backupResult]);

  const openBackup = () => {
    setBackupPhrase('');
    setBackupError(null);
    setBackupOpen(true);
  };

  const openRestore = () => {
    setRestorePhrase('');
    setRestoreFile(null);
    setRestoreError(null);
    setRestoreOpen(true);
  };

  const downloadBackup = async (event: React.FormEvent) => {
    event.preventDefault();
    setBackupBusy(true);
    setBackupError(null);
    try {
      const { blob, filename } = await apiService.adminBackupDatabase(backupPhrase);
      if (backupResult?.url) URL.revokeObjectURL(backupResult.url);
      const url = URL.createObjectURL(blob);
      setBackupResult({ filename, size: blob.size, url });
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setBackupOpen(false);
    } catch (err: any) {
      setBackupError(err?.message || 'The database backup could not be created.');
    } finally {
      setBackupBusy(false);
    }
  };

  const pickRestoreFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setRestoreError(null);
    if (file && file.size > 50 * 1024 * 1024) {
      setRestoreFile(null);
      setRestoreError('Choose a database backup no larger than 50 MB.');
      return;
    }
    setRestoreFile(file);
  };

  const restoreDatabase = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!restoreFile) return;
    setRestoreBusy(true);
    setRestoreError(null);
    try {
      await apiService.adminRestoreDatabase(restoreFile, restorePhrase);
      setRestoreOpen(false);
      window.alert('Database restored successfully. All administrator sessions were cleared; sign in again.');
      onRestored();
    } catch (err: any) {
      setRestoreError(err?.message || 'The database could not be restored.');
    } finally {
      setRestoreBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <section className="rounded-2xl border border-studio-border bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-studio-muted">Snapshot</p>
              <h3 className="mt-1 text-sm font-bold text-studio-text">Download database backup</h3>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-studio-accent/10 text-studio-accent">
              <Database className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-studio-muted">
            Create a consistent SQLite snapshot of the live catalogue, users, repair guides, audit log and platform state.
            The server streams a temporary copy and does not retain the backup file.
          </p>
          <button
            onClick={openBackup}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-studio-accent px-4 py-2 text-xs font-bold text-white shadow-xs hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" /> Create backup
          </button>
          {backupResult && (
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[10.5px] text-emerald-800">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold">Backup downloaded</p>
                  <p className="truncate font-mono text-[9.5px]">{backupResult.filename}</p>
                  <p className="mt-0.5">{formatBytes(backupResult.size)}</p>
                  <a href={backupResult.url} download={backupResult.filename} className="mt-1 inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline">
                    <Download className="h-3 w-3" /> Download again
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-rose-500">Destructive action</p>
              <h3 className="mt-1 text-sm font-bold text-studio-text">Restore from backup</h3>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Upload className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-studio-muted">
            Replace every table in the live database with an uploaded FixMate SQLite backup. The server validates the file
            and keeps a short-lived safety snapshot so a failed copy rolls back automatically.
          </p>
          <button
            onClick={openRestore}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            <Upload className="h-3.5 w-3.5" /> Restore backup
          </button>
          <p className="mt-2 text-[10px] text-rose-600">All administrator sessions are cleared after a successful restore.</p>
        </section>
      </div>

      <section className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <ShieldAlert className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-studio-text">Backup security</h3>
            <ul className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-studio-muted">
              <li>Only the Super Admin and Admin roles can call these endpoints; every attempt is server-side role checked.</li>
              <li>Both actions require an exact typed confirmation, and both are written to the admin audit log.</li>
              <li>Downloads contain every table, including password hashes and session records. Store backup files securely and delete old copies.</li>
              <li>Restore accepts only a verified SQLite backup containing the expected FixMate tables. The current database is reloaded automatically if a copy fails.</li>
            </ul>
          </div>
        </div>
      </section>

      {backupOpen && (
        <ModalShell
          title="Create database backup"
          subtitle="A full copy of the live SQLite database will be downloaded."
          onClose={() => !backupBusy && setBackupOpen(false)}
        >
          <form onSubmit={downloadBackup} className="space-y-4">
            {backupError && <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">{backupError}</p>}
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-amber-900">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <p>This file includes account records, password hashes, sessions and private platform data. Download it only to a trusted device.</p>
              </div>
            </div>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-studio-muted">Type BACKUP to confirm</span>
              <input
                autoFocus
                value={backupPhrase}
                onChange={(event) => setBackupPhrase(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="BACKUP"
                className="w-full rounded-lg border border-studio-border bg-white px-3 py-2 font-mono text-xs text-studio-text outline-none focus:border-studio-accent"
              />
            </label>
            <div className="flex justify-end gap-2 border-t border-studio-border pt-4">
              <button type="button" onClick={() => setBackupOpen(false)} disabled={backupBusy} className="rounded-lg border border-studio-border px-3 py-2 text-xs font-semibold text-studio-muted hover:text-studio-text disabled:opacity-50">
                Cancel
              </button>
              <button
                type="submit"
                disabled={backupBusy || backupPhrase !== 'BACKUP'}
                className="flex items-center gap-2 rounded-lg bg-studio-accent px-4 py-2 text-xs font-bold text-white shadow-xs disabled:opacity-50"
              >
                {backupBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                Create and download
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {restoreOpen && (
        <ModalShell
          title="Restore database backup"
          subtitle="This replaces all current database content."
          tone="danger"
          onClose={() => !restoreBusy && setRestoreOpen(false)}
        >
          <form onSubmit={restoreDatabase} className="space-y-4">
            {restoreError && <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">{restoreError}</p>}
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-rose-800">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <div>
                  <p className="font-bold">This cannot be undone from the console.</p>
                  <p className="mt-0.5">The selected backup will overwrite users, devices, guides, parts and audit history. All administrators will be signed out.</p>
                </div>
              </div>
            </div>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-studio-muted">Backup file (.sqlite3, .sqlite or .db, max 50 MB)</span>
              <input
                type="file"
                accept=".sqlite3,.sqlite,.db,application/vnd.sqlite3,application/x-sqlite3"
                onChange={pickRestoreFile}
                className="block w-full cursor-pointer rounded-lg border border-studio-border bg-white px-3 py-2 text-[11px] text-studio-muted file:mr-3 file:rounded-md file:border-0 file:bg-studio-surface file:px-2.5 file:py-1.5 file:text-[10px] file:font-bold file:text-studio-text"
              />
              {restoreFile && <span className="mt-1.5 block font-mono text-[10px] text-studio-muted">{restoreFile.name} · {formatBytes(restoreFile.size)}</span>}
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-studio-muted">Type RESTORE to confirm</span>
              <input
                autoFocus
                value={restorePhrase}
                onChange={(event) => setRestorePhrase(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="RESTORE"
                className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 font-mono text-xs text-studio-text outline-none focus:border-rose-500"
              />
            </label>
            <div className="flex justify-end gap-2 border-t border-studio-border pt-4">
              <button type="button" onClick={() => setRestoreOpen(false)} disabled={restoreBusy} className="rounded-lg border border-studio-border px-3 py-2 text-xs font-semibold text-studio-muted hover:text-studio-text disabled:opacity-50">
                Cancel
              </button>
              <button
                type="submit"
                disabled={restoreBusy || !restoreFile || restorePhrase !== 'RESTORE'}
                className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-xs disabled:opacity-50"
              >
                {restoreBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                Replace live database
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
};

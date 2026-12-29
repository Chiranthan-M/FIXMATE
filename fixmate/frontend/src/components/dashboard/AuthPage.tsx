import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
  User,
  Wrench
} from 'lucide-react';
import { apiService, AuthSession } from '../../services/api';
import { Button } from '../ui/Button';

interface Props {
  onBack: () => void;
  onAuthenticated: (session: AuthSession) => void;
  onContinueAsGuest: () => void;
}

type Mode = 'signin' | 'signup';

export const AuthPage: React.FC<Props> = ({ onBack, onAuthenticated, onContinueAsGuest }) => {
  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [googleReady, setGoogleReady] = useState(false);
  const googleRef = useRef<HTMLDivElement | null>(null);
  const clientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID as string | undefined;

  useEffect(() => {
    apiService.getAuthSession().then(setSession).catch(() => setSession(null));
  }, []);

  const finish = (next: AuthSession) => {
    setSession(next);
    setBusy(false);
    onAuthenticated(next);
  };

  const handleGoogleCredential = async (response: { credential?: string }) => {
    if (!response.credential) return;
    setBusy(true);
    setError(null);
    try {
      finish(await apiService.googleLogin(response.credential));
    } catch (err: any) {
      setError(err?.message || 'Google sign-in failed. Try again.');
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!clientId) return;
    const w = window as any;
    const render = () => {
      if (!w.google?.accounts?.id || !googleRef.current) return;
      w.google.accounts.id.initialize({ client_id: clientId, callback: handleGoogleCredential });
      w.google.accounts.id.renderButton(googleRef.current, {
        theme: 'outline',
        size: 'large',
        width: 320,
        text: 'continue_with'
      });
      setGoogleReady(true);
    };
    if (w.google?.accounts?.id) {
      render();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-fixmate-gis]');
    if (existing) {
      existing.addEventListener('load', render);
      return () => existing.removeEventListener('load', render);
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.fixmateGis = 'true';
    script.addEventListener('load', render);
    document.body.appendChild(script);
    return () => script.removeEventListener('load', render);
  }, [clientId]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const result =
        mode === 'signup'
          ? await apiService.registerUser(email.trim(), password, name.trim())
          : await apiService.staffLogin(email.trim(), password);
      finish(result);
    } catch (err: any) {
      setError(err?.message || 'Sign-in failed. Check your details and try again.');
      setBusy(false);
    }
  };

  const signOut = async () => {
    await apiService.staffLogout().catch(() => undefined);
    setSession(null);
    setPassword('');
    if (mode === 'signup') setMode('signin');
  };

  if (session?.authenticated && session.user) {
    return (
      <div className="flex min-h-full w-full items-center justify-center bg-studio-bg px-4 py-12 font-ui">
        <div className="w-full max-w-md rounded-2xl border border-studio-border bg-studio-card p-7 text-center shadow-sm">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-studio-success/10 text-studio-success">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <h1 className="mt-3 text-lg font-bold text-studio-text">You're signed in</h1>
          <p className="mt-1 text-sm text-studio-muted">{session.user.name || session.user.email}</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-studio-muted">{session.user.email}</p>
          {session.user.is_staff && (
            <span className="mt-3 inline-flex items-center gap-1.5 rounded border border-studio-accent/30 bg-studio-accent/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-studio-accent">
              <ShieldCheck className="h-3 w-3" /> Admin access
            </span>
          )}
          <div className="mt-6 flex flex-col gap-2">
            <Button variant="primary" size="lg" arrow onClick={() => onAuthenticated(session)}>
              Open dashboard
            </Button>
            <Button variant="secondary" onClick={signOut}>
              Sign out
            </Button>
          </div>
          <button onClick={onBack} className="mt-4 text-[11px] font-semibold text-studio-muted hover:text-studio-text">
            Back to FixMate
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full w-full items-center justify-center bg-studio-bg px-4 py-10 font-ui">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-studio-border bg-studio-card shadow-lg md:grid-cols-[1fr_1.1fr]">
        {/* Brand rail */}
        <div className="relative hidden flex-col justify-between bg-studio-dark p-8 text-white md:flex">
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 10%, rgb(var(--studio-accent) / 0.32), transparent 55%), radial-gradient(circle at 90% 85%, rgb(var(--studio-success) / 0.14), transparent 55%)'
            }}
          />
          <div className="relative">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-studio-accent text-sm font-bold">FX</span>
              <span className="text-sm font-bold tracking-wide">FixMate</span>
            </div>
            <h1 className="mt-8 text-2xl font-bold leading-tight">
              Your repairs, guides and work orders in one place.
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-white/60">
              Sign in to sync repair progress across devices, save guides, and keep a service history on your account.
            </p>
            <ul className="mt-6 space-y-2.5 text-[11px] text-white/70">
              {[
                '313-device catalogue and repair guides',
                'Saved progress on every procedure',
                'Admin tools for catalogue and photo review'
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-studio-success" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">
            Session protected · CSRF validated
          </p>
        </div>

        {/* Form */}
        <div className="p-6 sm:p-8">
          <button onClick={onBack} className="text-[11px] font-semibold text-studio-muted hover:text-studio-text">
            ← Back to FixMate
          </button>

          <div className="mt-4 flex rounded-lg border border-studio-border bg-studio-surface p-1">
            {[
              { id: 'signin' as Mode, label: 'Sign in' },
              { id: 'signup' as Mode, label: 'Create account' }
            ].map((tab) => (
              <button
                key={tab.id}
                aria-pressed={mode === tab.id}
                onClick={() => {
                  setMode(tab.id);
                  setError(null);
                }}
                className={`h-8 flex-1 rounded-md text-[11px] font-bold transition-colors ${
                  mode === tab.id ? 'bg-studio-card text-studio-text shadow-xs' : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <h2 className="mt-5 text-lg font-bold text-studio-text">
            {mode === 'signin' ? 'Welcome back' : 'Create your FixMate account'}
          </h2>
          <p className="mt-0.5 text-[11px] text-studio-muted">
            {mode === 'signin'
              ? 'Use the email and password on your account.'
              : 'Accounts are stored in the FixMate database. Use at least 8 characters.'}
          </p>

          <form onSubmit={submit} className="mt-5 space-y-3">
            {mode === 'signup' && (
              <label className="block">
                <span className="mb-1 block font-mono text-[9px] uppercase tracking-wide text-studio-muted">Full name</span>
                <span className="flex items-center gap-2 rounded-lg border border-studio-border bg-studio-surface px-3">
                  <User className="h-3.5 w-3.5 text-studio-muted" />
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    placeholder="Alex Technician"
                    className="h-10 w-full bg-transparent text-xs text-studio-text outline-none placeholder:text-studio-muted/60"
                  />
                </span>
              </label>
            )}

            <label className="block">
              <span className="mb-1 block font-mono text-[9px] uppercase tracking-wide text-studio-muted">Email</span>
              <span className="flex items-center gap-2 rounded-lg border border-studio-border bg-studio-surface px-3">
                <Mail className="h-3.5 w-3.5 text-studio-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="h-10 w-full bg-transparent text-xs text-studio-text outline-none placeholder:text-studio-muted/60"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-1 block font-mono text-[9px] uppercase tracking-wide text-studio-muted">Password</span>
              <span className="flex items-center gap-2 rounded-lg border border-studio-border bg-studio-surface px-3">
                <Lock className="h-3.5 w-3.5 text-studio-muted" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={mode === 'signup' ? 8 : undefined}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
                  className="h-10 w-full bg-transparent text-xs text-studio-text outline-none placeholder:text-studio-muted/60"
                />
              </span>
            </label>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-studio-danger/30 bg-studio-danger/10 p-2.5">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-studio-danger" />
                <p className="text-[11px] leading-snug text-studio-text">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={busy}
              leadingIcon={<Wrench className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-studio-border" />
            <span className="font-mono text-[9px] uppercase tracking-wide text-studio-muted">or</span>
            <span className="h-px flex-1 bg-studio-border" />
          </div>

          {clientId ? (
            <div ref={googleRef} className="flex min-h-10 justify-center" />
          ) : (
            <Button
              type="button"
              variant="outline"
              fullWidth
              disabled
              title="Set VITE_GOOGLE_CLIENT_ID in the frontend and GOOGLE_CLIENT_ID on the API to enable Google sign-in."
            >
              <span className="font-bold">G</span> Continue with Google
            </Button>
          )}
          {!clientId && (
            <p className="mt-2 text-center text-[9.5px] leading-snug text-studio-muted">
              Google sign-in needs <span className="font-mono">VITE_GOOGLE_CLIENT_ID</span> (frontend) and{' '}
              <span className="font-mono">GOOGLE_CLIENT_ID</span> (API). Email sign-in works now.
            </p>
          )}

          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={onContinueAsGuest}
            disabled={busy}
            className="mt-3"
            leadingIcon={<User className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Continue as guest
          </Button>
          <p className="mt-2 text-center text-[9.5px] leading-snug text-studio-muted">
            Guest mode saves nothing: no devices, repair progress or case history.
          </p>

          <p className="mt-4 flex items-center justify-center gap-1 text-[9.5px] text-studio-muted">
            <ShieldCheck className="h-3 w-3" /> Sessions are server-side and CSRF-protected.
          </p>
        </div>
      </div>
    </div>
  );
};

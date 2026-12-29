import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Activity,
  BookmarkCheck,
  Box,
  BookOpen,
  Camera,
  ChevronDown,
  Database,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  Wrench,
  X
} from 'lucide-react';
import type { AuthUser } from '../../services/api';
import { avatarInitials, displayEmail, displayName } from '../../utils/userIdentity';
import { ThemeToggle } from '../ui/ThemeToggle';

export type ActiveAppView =
  | 'landing'
  | 'login'
  | 'dashboard'
  | '3d-studio'
  | 'device-catalog'
  | 'repair-hub'
  | 'parts-tools'
  | 'diagnostics'
  | 'ai-assistant'
  | 'diagnosis'
  | 'admin';

const NAV_ITEMS: Array<{ view: ActiveAppView; label: string; icon: React.ElementType }> = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'device-catalog', label: 'Devices', icon: Search },
  { view: '3d-studio', label: '3D Studio', icon: Box },
  { view: 'repair-hub', label: 'Repair Hub', icon: Wrench },
  { view: 'ai-assistant', label: 'AI Assistant', icon: Sparkles },
  { view: 'diagnostics', label: 'Diagnostics', icon: Activity },
  { view: 'parts-tools', label: 'Parts & Tools', icon: SlidersHorizontal }
];

interface Props {
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenHelp: () => void;

  activeView: ActiveAppView;
  setActiveView: (view: ActiveAppView) => void;
  onOpenAIDiagnosis: () => void;
  onOpenAdmin: () => void;
  onOpenUserRepairs: () => void;
  onOpenTechnicianSuite?: () => void;
  showAdmin?: boolean;

  user?: AuthUser | null;
  isGuest?: boolean;
  onSignOut?: () => void;
  onSignIn?: () => void;
}

export const DashboardHeader: React.FC<Props> = ({
  isMuted,
  onToggleMute,
  onOpenHelp,
  activeView,
  setActiveView,
  onOpenAIDiagnosis,
  onOpenAdmin,
  onOpenUserRepairs,
  onOpenTechnicianSuite,
  showAdmin = true,
  user,
  isGuest = false,
  onSignOut,
  onSignIn
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [inkReady, setInkReady] = useState(false);
  const [inkRect, setInkRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const [drainRect, setDrainRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    shift: number;
    shiftEnd: number;
  } | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const inkLayerRef = useRef<HTMLSpanElement>(null);
  const inkAnimationRef = useRef<Animation | null>(null);
  const inkRef = useRef<typeof inkRect>(null);
  const lastActiveRef = useRef(activeView);
  const drainTimerRef = useRef<number | null>(null);

  const accountName = isGuest ? 'Guest session' : displayName(user);
  const accountEmail = isGuest ? 'Progress is not saved' : displayEmail(user);
  const initials = isGuest ? 'G' : avatarInitials(user);

  useEffect(() => {
    const readyTimer = window.setTimeout(() => setInkReady(true), 80);
    return () => {
      window.clearTimeout(readyTimer);
      if (drainTimerRef.current !== null) window.clearTimeout(drainTimerRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const activeTab = activeView === 'landing' || activeView === 'login' || activeView === 'admin' || activeView === 'diagnosis'
      ? null
      : tabRefs.current[activeView];

    const measure = () => {
      if (!nav || !activeTab) {
        inkAnimationRef.current?.cancel();
        inkAnimationRef.current = null;
        inkRef.current = null;
        setInkRect(null);
        setDrainRect(null);
        lastActiveRef.current = activeView;
        return;
      }

      const navBounds = nav.getBoundingClientRect();
      const tabBounds = activeTab.getBoundingClientRect();
      if (navBounds.width === 0 || tabBounds.width === 0) return;

      const next = {
        left: tabBounds.left - navBounds.left - nav.clientLeft,
        top: tabBounds.top - navBounds.top - nav.clientTop,
        width: tabBounds.width,
        height: tabBounds.height
      };
      const previous = inkRef.current;
      const activeChanged = lastActiveRef.current !== activeView;

      if (activeChanged && previous && previous.width > 0) {
        // Measure the ink where it is right now, not where the previous state
        // says it should be, so interrupted/rapid switches continue smoothly.
        const layerBounds = inkLayerRef.current?.getBoundingClientRect();
        const current = layerBounds && layerBounds.width > 0
          ? {
              left: layerBounds.left - navBounds.left - nav.clientLeft,
              top: layerBounds.top - navBounds.top - nav.clientTop,
              width: layerBounds.width,
              height: layerBounds.height
            }
          : previous;
        const currentCenter = current.left + current.width / 2;
        const nextCenter = next.left + next.width / 2;
        const distance = nextCenter - currentCenter;
        setDrainRect({
          ...current,
          shift: Math.sign(distance) * 4,
          shiftEnd: distance * 0.46
        });
        if (drainTimerRef.current !== null) window.clearTimeout(drainTimerRef.current);
        drainTimerRef.current = window.setTimeout(() => setDrainRect(null), 340);

        const layer = inkLayerRef.current;
        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (layer && !reduceMotion) {
          inkAnimationRef.current?.cancel();
          const animation = layer.animate(
            [
              {
                transform: `translate3d(${current.left}px, ${current.top}px, 0)`,
                width: `${current.width}px`,
                height: `${current.height}px`
              },
              {
                transform: `translate3d(${next.left}px, ${next.top}px, 0)`,
                width: `${next.width}px`,
                height: `${next.height}px`
              }
            ],
            {
              duration: 560,
              easing: 'cubic-bezier(0.34, 1.25, 0.64, 1)',
              fill: 'none'
            }
          );
          inkAnimationRef.current = animation;
          animation.onfinish = () => {
            if (inkAnimationRef.current === animation) inkAnimationRef.current = null;
          };
        }
      }

      lastActiveRef.current = activeView;
      inkRef.current = next;
      setInkRect(next);
    };

    measure();

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (nav) observer?.observe(nav);
    if (activeTab) observer?.observe(activeTab);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => undefined);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [activeView]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMobileOpen(false);
      setProfileOpen(false);
    };
    const onPointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
      if (mobileRef.current && !mobileRef.current.contains(target)) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, []);

  const navigate = (view: ActiveAppView) => {
    setActiveView(view);
    setMobileOpen(false);
    setProfileOpen(false);
  };

  return (
    <header className="relative z-30 h-16 shrink-0 select-none border-b border-studio-border bg-white px-4 shadow-sm sm:px-6">
      <div className="flex h-full items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="group flex min-w-0 items-center gap-2.5 text-left"
            title="Return to FixMate Home"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-studio-accent text-xs font-bold tracking-tight text-white shadow-sm transition-transform group-hover:scale-105">
              FX
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className="flex items-center gap-2">
                <span className="truncate text-sm font-bold tracking-tight text-studio-text">FixMate</span>
                <span className="rounded border border-studio-border bg-studio-surface px-1.5 py-0.5 font-mono text-[9px] uppercase text-studio-text">
                  Studio
                </span>
              </span>
              <span className="block truncate text-[10.5px] text-studio-muted">Universal Hardware &amp; Repair Studio</span>
            </span>
          </button>

          <div className="mx-1 hidden h-6 w-px bg-studio-border xl:block" />

          <nav ref={navRef} className="relative hidden items-center gap-px rounded-xl border border-studio-border bg-studio-surface p-1 min-[1280px]:flex min-[1440px]:gap-0.5" aria-label="Workspace">
            {drainRect && (
              <span
                key={`drain-${activeView}`}
                aria-hidden="true"
                className="nav-ink-drain absolute"
                style={{
                  left: drainRect.left,
                  top: drainRect.top,
                  width: drainRect.width,
                  height: drainRect.height,
                  bottom: 'auto',
                  ['--drain-shift' as string]: `${drainRect.shift}px`,
                  ['--drain-shift-end' as string]: `${drainRect.shiftEnd}px`
                }}
              />
            )}
            {inkRect && (
              <span
                ref={inkLayerRef}
                aria-hidden="true"
                className={`nav-ink-layer pointer-events-none absolute ${inkReady ? 'is-ready' : ''}`}
                style={{
                  left: 0,
                  top: 0,
                  transform: `translate3d(${inkRect.left}px, ${inkRect.top}px, 0)`,
                  width: inkRect.width,
                  height: inkRect.height
                }}
              >
                <span key={activeView} className="nav-ink-sheen" />
              </span>
            )}
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.view;
              return (
                <button
                  key={item.view}
                  ref={(node) => {
                    tabRefs.current[item.view] = node;
                  }}
                  type="button"
                  onClick={() => navigate(item.view)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative z-10 flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] transition-colors min-[1440px]:gap-1.5 min-[1440px]:px-2.5 ${
                    active
                      ? 'font-semibold text-white transition-colors duration-150'
                      : 'font-medium text-studio-muted transition-none hover:text-studio-text'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-white/90' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="relative min-[1280px]:hidden" ref={mobileRef}>
            <button
              type="button"
              onClick={() => {
                setMobileOpen((open) => !open);
                setProfileOpen(false);
              }}
              aria-expanded={mobileOpen}
              aria-label="Open navigation"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-studio-border bg-studio-surface text-studio-muted transition-colors hover:text-studio-text"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            {mobileOpen && (
              <div className="absolute left-0 top-full z-50 mt-3 w-[min(88vw,360px)] rounded-xl border border-studio-border bg-white p-2 shadow-xl">
                <div className="grid grid-cols-2 gap-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeView === item.view;
                    return (
                      <button
                        key={item.view}
                        type="button"
                        onClick={() => navigate(item.view)}
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-studio-accent/10 font-semibold text-studio-accent'
                            : 'text-studio-muted hover:bg-studio-surface hover:text-studio-text'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 flex flex-wrap gap-1 border-t border-studio-border pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenUserRepairs();
                      setMobileOpen(false);
                    }}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] text-studio-muted hover:bg-studio-surface hover:text-studio-text"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" /> Workbench
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenHelp();
                      setMobileOpen(false);
                    }}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] text-studio-muted hover:bg-studio-surface hover:text-studio-text"
                  >
                    <HelpCircle className="h-3.5 w-3.5" /> Help
                  </button>
                  {showAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAdmin();
                        setMobileOpen(false);
                      }}
                      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] text-studio-muted hover:bg-studio-surface hover:text-studio-text"
                    >
                      <Database className="h-3.5 w-3.5" /> Admin
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <ThemeToggle compact />

          <button
            type="button"
            onClick={onOpenAIDiagnosis}
            title="Detect a hardware problem from a photo"
            data-fm-magnetic="true"
            className="flex h-9 items-center gap-1.5 rounded-lg bg-studio-accent px-3 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            <Camera className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Photo Diagnose</span>
          </button>

          {onOpenTechnicianSuite && (
            <button
              type="button"
              onClick={onOpenTechnicianSuite}
              title="Precision Technician Suite"
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-3 text-xs font-semibold text-studio-text transition-colors hover:bg-studio-border/50 min-[1700px]:flex"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-studio-success" />
              <span>Technician Suite</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenUserRepairs}
            title="Technician Workbench & saved repairs"
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-studio-border bg-studio-surface text-studio-muted transition-colors hover:text-studio-text md:flex"
          >
            <BookmarkCheck className="h-4 w-4" />
          </button>

          {showAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              title="Admin Console"
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-studio-border bg-studio-surface text-studio-muted transition-colors hover:text-studio-text md:flex"
            >
              <Database className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHelp}
            title="Help & repair guidelines"
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-3 text-xs font-semibold text-studio-text transition-colors hover:bg-studio-border/50 2xl:flex"
          >
            <BookOpen className="h-3.5 w-3.5 text-studio-accent" />
            <span>Guide</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? 'Unmute audio cues' : 'Mute audio cues'}
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-studio-border bg-studio-surface text-studio-muted transition-colors hover:text-studio-text 2xl:flex"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((open) => !open);
                setMobileOpen(false);
              }}
              aria-expanded={profileOpen}
              aria-label="Account menu"
              className="flex h-9 items-center gap-2 rounded-lg border border-studio-border bg-studio-surface pl-1 pr-1.5 text-studio-text transition-colors hover:bg-studio-border/40"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-studio-accent/25 bg-studio-accent/10 font-mono text-[9px] font-bold text-studio-accent">
                {initials}
              </span>
              <span className="hidden max-w-[110px] flex-col items-start leading-tight min-[1440px]:flex">
                <strong className="max-w-full truncate text-[10.5px] font-semibold">{accountName}</strong>
                <em className="font-mono text-[8px] uppercase tracking-wide text-studio-subtle not-italic">
                  {isGuest ? 'Guest mode' : user?.is_staff ? 'Administrator' : 'Member'}
                </em>
              </span>
              <ChevronDown className={`h-3.5 w-3.5 text-studio-muted transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-studio-border bg-white shadow-xl" role="menu" aria-label="Account menu">
                <div className="border-b border-studio-border px-3 py-2.5">
                  <strong className="block text-xs font-semibold text-studio-text">{accountName}</strong>
                  <p className="mt-0.5 truncate text-[10px] text-studio-muted">{accountEmail}</p>
                </div>
                <div className="p-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigate('dashboard')}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-studio-muted transition-colors hover:bg-studio-surface hover:text-studio-text"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" /> Account dashboard
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenUserRepairs();
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-studio-muted transition-colors hover:bg-studio-surface hover:text-studio-text"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" /> Repair workbench
                  </button>
                  {onOpenTechnicianSuite && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onOpenTechnicianSuite();
                        setProfileOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-studio-muted transition-colors hover:bg-studio-surface hover:text-studio-text"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Technician Suite
                    </button>
                  )}
                  {showAdmin && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onOpenAdmin();
                        setProfileOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-studio-muted transition-colors hover:bg-studio-surface hover:text-studio-text"
                    >
                      <Database className="h-3.5 w-3.5" /> Admin console
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenHelp();
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-studio-muted transition-colors hover:bg-studio-surface hover:text-studio-text"
                  >
                    <HelpCircle className="h-3.5 w-3.5" /> Help &amp; shortcuts
                  </button>
                </div>
                <div className="border-t border-studio-border p-1">
                  {isGuest ? (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onSignIn?.();
                        setProfileOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] font-semibold text-studio-accent transition-colors hover:bg-studio-accent/10"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Sign in to save progress
                    </button>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onSignOut?.();
                        setProfileOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] font-semibold text-studio-danger transition-colors hover:bg-studio-danger/10"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign out
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

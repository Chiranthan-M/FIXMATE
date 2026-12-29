import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTeardownState } from './hooks/useTeardownState';
import { useSmoothWorkspaceScroll } from './hooks/useSmoothWorkspaceScroll';
import { DashboardHeader, ActiveAppView } from './components/dashboard/DashboardHeader';
import {
  HardwareLab3DStudio,
  type HardwareLab3DStudioHandle,
  type Lab3DPart,
  type Lab3DStudioAction
} from './components/studio3d/HardwareLab3DStudio';
import { StudioChatPanel } from './components/ai/StudioChatPanel';
import { UserGuideModal } from './components/dashboard/UserGuideModal';
import { DeviceExplorer } from './components/catalog/DeviceExplorer';
import { DeviceRepairHub } from './components/repair/DeviceRepairHub';
import { AIDiagnosisModal } from './components/ai/AIDiagnosisModal';
import { AdminConsole } from './components/admin/AdminConsole';
import { UserRepairHistoryModal } from './components/dashboard/UserRepairHistoryModal';
import { DiagnosticWorkspace } from './components/diagnostics/DiagnosticWorkspace';
import { TechnicianSuiteModal } from './components/repair/TechnicianSuiteModal';
import { LandingPage } from './components/landing/LandingPage';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { PartsAndToolsCatalogue } from './components/repair/PartsAndToolsCatalogue';
import { AIAssistantView } from './components/ai/AIAssistantView';
import { AIDiagnosisView } from './components/ai/AIDiagnosisView';
import { AuthPage } from './components/dashboard/AuthPage';
import { DashboardAccountPanel } from './components/dashboard/DashboardAccountPanel';
import { apiService, AuthSession } from './services/api';
import { DEVICE_KEY_ALIASES } from './services/deviceMedia';
import { BookOpen, X, ShieldAlert } from 'lucide-react';
import { parseRoute, buildRouteUrl } from './utils/routing';
import { endGuestSession, isGuestSession, startGuestSession } from './utils/guestSession';

const DEVICE_PROFILE_MAP: Record<string, string> = {
  'apple-iphone-16-pro': 'iphone-16-pro-provisional',
  'samsung-galaxy-s24-ultra': 's24-ultra',
  'google-pixel-9-pro': 'pixel-9-pro',
  'oneplus-12': 'oneplus-12',
  'samsung-galaxy-m31s': 'samsung-galaxy-m31s',
  'apple-ipad-pro-13-m4': 'apple-ipad-pro-13-m4',
  'framework-laptop-16': 'framework-laptop-16',
  'apple-macbook-air-13-m3': 'apple-macbook-air-13-m3',
  'valve-steam-deck-oled': 'valve-steam-deck-oled',
  'sony-playstation-5-slim': 'sony-playstation-5-slim',
  'apple-watch-ultra-2': 'apple-watch-ultra-2',
  'apple-airpods-pro-2-usbc': 'apple-airpods-pro-2-usbc',
  'sony-wh-1000xm5': 'sony-wh-1000xm5',
  'gopro-hero-12-black': 'gopro-hero-12-black',
  'dyson-v15-detect': 'dyson-v15-detect'
};

// Studio profiles are per-variant (SIM tray, eSIM, â€¦). The repair hub and the
// device asset registry are keyed by catalogue device, so resolve a profile
// back to its catalogue record before linking either of them.
const resolveCatalogDeviceId = (profileId: string): string =>
  DEVICE_KEY_ALIASES[profileId] ?? profileId;

export const App: React.FC = () => {
  const {
    profile,
    profileId,
    setProfileId,
    setProgress01,
    setFocusedSubsystem,
    setIsTourPlaying,
    selectedComponentId,
    setSelectedComponentId,
    isMuted,
    handleToggleMute
  } = useTeardownState({ idleTour: false });

  const studio3DRef = useRef<HardwareLab3DStudioHandle>(null);
  const [lab3DParts, setLab3DParts] = useState<Lab3DPart[]>([]);
  const [lab3DDeviceName, setLab3DDeviceName] = useState<string>('');

  const initialRoute = typeof window !== 'undefined' ? parseRoute() : { view: '3d-studio' as ActiveAppView, deviceId: 'apple-iphone-16-pro' };

  // Navigation Views & Device Selection
  const [activeView, setActiveView] = useState<ActiveAppView>(initialRoute.view);
  const [selectedCatalogDeviceId, setSelectedCatalogDeviceId] = useState<string>(initialRoute.deviceId || 'apple-iphone-16-pro');
  const [activeGuideId, setActiveGuideId] = useState<string | null>(initialRoute.guideId || null);
  const [selectedManufacturerId, setSelectedManufacturerId] = useState<string>(initialRoute.manufacturerId || '');
  const [searchQuery, setSearchQuery] = useState<string>(initialRoute.searchQuery || '');

  // Modals
  const [isHelpOpen, setIsHelpOpen] = useState(initialRoute.isHelpOpen || false);
  const [isAIDiagnosisOpen, setIsAIDiagnosisOpen] = useState(initialRoute.isAIDiagnosisOpen || false);
  const [aiDiagnosisSymptom, setAiDiagnosisSymptom] = useState<string>('');
  const [aiDiagnosisMode, setAiDiagnosisMode] = useState<'photo' | 'text'>('photo');
  const [, setDiagnosticStatuses] = useState<Record<string, 'CONFIRMED_FAILED' | 'SUSPECTED' | 'HEALTHY_PASSED' | 'INCONCLUSIVE'>>({});
  const [isUserRepairsOpen, setIsUserRepairsOpen] = useState(initialRoute.isUserRepairsOpen || false);
  const [isTechnicianSuiteOpen, setIsTechnicianSuiteOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [chatSeed, setChatSeed] = useState<{ text: string; nonce: number } | null>(null);
  const [authSession, setAuthSession] = useState<AuthSession>({ authenticated: false, user: null, csrfToken: '' });
  const [authChecked, setAuthChecked] = useState(false);
  const [isGuest, setIsGuest] = useState<boolean>(() => isGuestSession());
  const [showWelcomeBanner, setShowWelcomeBanner] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('fixmate_welcome_dismissed') !== 'true';
    }
    return true;
  });

  const handleDismissWelcome = () => {
    setShowWelcomeBanner(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('fixmate_welcome_dismissed', 'true');
    }
  };

  // Every view scrolls inside its own panel, so smooth wheel input at the
  // container level. This now covers the landing page and the auth page too.
  useSmoothWorkspaceScroll(true);

  useEffect(() => {
    let cancelled = false;
    apiService
      .getAuthSession()
      .then((session) => {
        if (cancelled) return;
        setAuthSession(session);
        if (session.authenticated) {
          endGuestSession();
          setIsGuest(false);
        }
      })
      .finally(() => {
        if (!cancelled) setAuthChecked(true);
      });
    return () => {
      cancelled = true;
    };
  }, [activeView]);

  // Sync browser URL via HTML5 pushState
  const updateUrl = (newState: {
    view?: ActiveAppView;
    deviceId?: string;
    componentId?: string | null;
    guideId?: string | null;
    manufacturerId?: string | null;
    searchQuery?: string;
  }) => {
    if (typeof window === 'undefined') return;
    const targetUrl = buildRouteUrl({
      view: newState.view ?? activeView,
      deviceId: newState.deviceId ?? selectedCatalogDeviceId,
      componentId: newState.componentId !== undefined ? newState.componentId : selectedComponentId,
      guideId: newState.guideId !== undefined ? newState.guideId : activeGuideId,
      manufacturerId: newState.manufacturerId !== undefined ? newState.manufacturerId : selectedManufacturerId,
      searchQuery: newState.searchQuery !== undefined ? newState.searchQuery : searchQuery
    });
    const currentUrl = window.location.pathname + window.location.search;
    if (currentUrl !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
  };

  // Initialize from initialRoute on mount
  const hasInitializedRef = useRef(false);
  useEffect(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      if (initialRoute.deviceId) {
        const resolved = DEVICE_PROFILE_MAP[initialRoute.deviceId] || initialRoute.deviceId;
        setProfileId(resolved);
      }
      if (initialRoute.componentId) {
        setSelectedComponentId(initialRoute.componentId);
      }
    }
  }, []);

  // Listen for browser forward/back button navigation
  useEffect(() => {
    const handlePopState = () => {
      const route = parseRoute();
      setActiveView(route.view);
      if (route.deviceId) {
        setSelectedCatalogDeviceId(route.deviceId);
        setProfileId(DEVICE_PROFILE_MAP[route.deviceId] || route.deviceId);
      }
      setSelectedComponentId(route.componentId || null);
      setActiveGuideId(route.guideId || null);
      setSelectedManufacturerId(route.manufacturerId || '');
      if (route.searchQuery !== undefined) {
        setSearchQuery(route.searchQuery);
      }
      if (route.isUserRepairsOpen !== undefined) setIsUserRepairsOpen(route.isUserRepairsOpen);
      if (route.isAIDiagnosisOpen !== undefined) setIsAIDiagnosisOpen(route.isAIDiagnosisOpen);
      if (route.isHelpOpen !== undefined) setIsHelpOpen(route.isHelpOpen);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setProfileId, setSelectedComponentId]);

  // Handle active view change
  const handleChangeView = (view: ActiveAppView) => {
    setActiveView(view);
    if (view === 'device-catalog') {
      setSelectedManufacturerId('');
      updateUrl({ view, manufacturerId: null });
      return;
    }
    updateUrl({ view });
  };

  // Direct selection from panels, inspector and the component tree.
  const selectComponentDirect = (compKey: string | null) => {
    setSelectedComponentId(compKey);
    if (activeView === '3d-studio') {
      updateUrl({
        view: '3d-studio',
        deviceId: selectedCatalogDeviceId,
        componentId: compKey
      });
    }
  };

  const handleSelectComponent = (compKey: string | null) => {
    selectComponentDirect(compKey);
  };

  // Keeps the 3D Studio model, the selection and the AI copilot in sync.
  const handleFocusComponents = useCallback((partIds: string[]) => {
    const validIds = partIds.filter(Boolean);
    if (!validIds.length) return;
    const firstId = validIds[0];
    const resolvedLabPart = studio3DRef.current?.focusPart(firstId, profile.components) || firstId;
    setSelectedComponentId(resolvedLabPart);
    if (activeView === '3d-studio') {
      updateUrl({
        view: '3d-studio',
        deviceId: selectedCatalogDeviceId,
        componentId: resolvedLabPart
      });
    }
  }, [activeView, profile.components, selectedCatalogDeviceId, setSelectedComponentId]);

  const handleAskAIAboutPart = useCallback((query: string) => {
    setChatSeed({ text: query, nonce: Date.now() });
    setIsChatOpen(true);
  }, []);

  const handleLab3DDeviceChange = useCallback((catalogId: string, deviceName: string) => {
    setLab3DDeviceName(deviceName);
    if (!catalogId || catalogId === selectedCatalogDeviceId) return;
    setSelectedCatalogDeviceId(catalogId);
    setProfileId(DEVICE_PROFILE_MAP[catalogId] || catalogId);
    setSelectedComponentId(null);
    setFocusedSubsystem(null);
    setActiveGuideId(null);
    if (activeView === '3d-studio') {
      updateUrl({
        view: '3d-studio',
        deviceId: catalogId,
        componentId: null,
        guideId: null
      });
    }
  }, [activeView, selectedCatalogDeviceId, setFocusedSubsystem, setProfileId, setSelectedComponentId]);

  const handleLab3DPartSelect = useCallback((partId: string | null) => {
    setSelectedComponentId(partId);
    if (activeView === '3d-studio') {
      updateUrl({
        view: '3d-studio',
        deviceId: selectedCatalogDeviceId,
        componentId: partId
      });
    }
  }, [activeView, selectedCatalogDeviceId, setSelectedComponentId]);

  const handleStudioAIAction = useCallback((action: Lab3DStudioAction) => {
    studio3DRef.current?.runAction(action);
  }, []);

  // Open device in 3D studio with synchronized state
  const handleOpenDeviceIn3DLab = (deviceId: string, progressOrProfile?: number | string, componentKey?: string) => {
    setSelectedCatalogDeviceId(deviceId);
    const resolvedProfileId = typeof progressOrProfile === 'string'
      ? (DEVICE_PROFILE_MAP[progressOrProfile] || progressOrProfile)
      : (DEVICE_PROFILE_MAP[deviceId] || deviceId);

    setProfileId(resolvedProfileId);
    if (typeof progressOrProfile === 'number') {
      setProgress01(progressOrProfile);
    }
    if (componentKey) {
      setSelectedComponentId(componentKey);
    } else {
      setSelectedComponentId(null);
      setFocusedSubsystem(null);
    }
    setActiveView('3d-studio');
    setActiveGuideId(null);
    updateUrl({
      view: '3d-studio',
      deviceId,
      componentId: componentKey || null,
      guideId: null
    });
  };

  // Open Repair Hub for specific device
  const handleOpenRepairHub = (deviceId: string, guideId?: string) => {
    setSelectedCatalogDeviceId(deviceId);
    // Keep the studio on the hub's device unless the current profile is one of
    // its own variants (e.g. a SIM/eSIM build), which should stay selected.
    if (resolveCatalogDeviceId(profileId) !== deviceId) {
      setProfileId(DEVICE_PROFILE_MAP[deviceId] || deviceId);
    }
    setActiveGuideId(guideId || null);
    setActiveView('repair-hub');
    updateUrl({
      view: 'repair-hub',
      deviceId,
      guideId: guideId || null
    });
  };

  // Open AI Diagnosis with optional symptom & photo mode
  const handleOpenAIDiagnosis = (deviceId?: string, symptom?: string, mode: 'photo' | 'text' = 'photo') => {
    if (deviceId) setSelectedCatalogDeviceId(deviceId);
    setAiDiagnosisSymptom(symptom || '');
    setAiDiagnosisMode(mode);
    setIsAIDiagnosisOpen(true);
  };

  // Landing and login are public; every app view needs an account or guest mode.
  const hasAppAccess = authSession.authenticated || isGuest;
  const isGuestAccount = isGuest && !authSession.authenticated;

  const handleContinueAsGuest = () => {
    startGuestSession();
    setIsGuest(true);
    if (activeView === 'login') {
      setActiveView('dashboard');
      updateUrl({ view: 'dashboard' });
    }
  };

  const handleGuestSignIn = () => {
    endGuestSession();
    setIsGuest(false);
    setActiveView('login');
    updateUrl({ view: 'login' });
  };

  const openAdminConsole = () => {
    if (!authSession.user?.is_staff) return;
    setActiveView('admin');
    updateUrl({ view: 'admin' });
  };

  const handleAdminSignedOut = async () => {
    await apiService.staffLogout().catch(() => undefined);
    endGuestSession();
    setIsGuest(false);
    setAuthSession({ authenticated: false, user: null, csrfToken: '' });
    setActiveView('login');
    updateUrl({ view: 'login' });
  };

  const handleUserSignedOut = () => {
    void handleAdminSignedOut();
  };

  const showAppChrome =
    activeView !== 'landing' &&
    activeView !== 'login' &&
    activeView !== 'admin';

  return (
    <div
      className="w-screen h-screen flex flex-col bg-studio-bg text-studio-text overflow-hidden studio-workbench-bg font-ui"
      data-fm-surface={activeView === 'landing' ? 'landing' : 'app'}
    >
      {showAppChrome && (
        <DashboardHeader
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onOpenHelp={() => setIsHelpOpen(true)}
          activeView={activeView}
          setActiveView={handleChangeView}
          onOpenAIDiagnosis={() => handleOpenAIDiagnosis(selectedCatalogDeviceId)}
          onOpenAdmin={openAdminConsole}
          onOpenUserRepairs={() => setIsUserRepairsOpen(true)}
          onOpenTechnicianSuite={() => setIsTechnicianSuiteOpen(true)}
          showAdmin={Boolean(authSession.user?.is_staff)}
          user={authSession.user}
          isGuest={isGuestAccount}
          onSignOut={handleUserSignedOut}
          onSignIn={handleGuestSignIn}
        />
      )}

      {showAppChrome && isGuestAccount && (
        <div className="bg-studio-warning/10 border-b border-studio-warning/30 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs z-20">
          <span className="text-studio-text">
            <span className="font-bold">Guest mode</span>
            <span className="text-studio-muted"> — devices, progress and repair history won't be saved.</span>
          </span>
          <button
            onClick={handleGuestSignIn}
            className="px-3.5 py-1 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white font-semibold transition-all shadow-xs cursor-pointer"
          >
            Sign in to save
          </button>
        </div>
      )}

      {/* Interactive In-App Visitor Guide & Onboarding Banner (Shown on 3D Studio) */}
      {showWelcomeBanner && activeView === '3d-studio' && (
        <div className="bg-white border-b border-studio-border px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs z-20 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-studio-accent shrink-0" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-studio-text">Clean Studio Workspace</span>
              <span className="text-studio-muted">
                Inspect physical hardware models, explode assemblies in 3D, and follow certified step-by-step repair guides.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsHelpOpen(true)}
              className="px-3 py-1 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-white font-medium text-xs shadow-sm transition-colors flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>How to Use & Repair Guide</span>
            </button>
            <button
              onClick={handleDismissWelcome}
              title="Dismiss Welcome Banner"
              className="p-1 rounded-md text-studio-muted hover:text-studio-text hover:bg-studio-surface transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main View Switcher */}
      <div className="flex-1 overflow-hidden relative">
        {hasAppAccess && activeView === 'admin' && (
          authSession.user?.is_staff ? (
            <AdminConsole
              user={authSession.user}
              onExit={() => {
                setActiveView('dashboard');
                updateUrl({ view: 'dashboard' });
              }}
              onSignedOut={handleAdminSignedOut}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-studio-bg p-6">
              <div className="max-w-sm rounded-2xl border border-studio-border bg-white p-6 text-center shadow-sm">
                <ShieldAlert className="mx-auto h-8 w-8 text-studio-warning" />
                <h1 className="mt-3 text-base font-bold text-studio-text">Admin access required</h1>
                <p className="mt-1 text-[11px] text-studio-muted">This console is restricted to staff accounts.</p>
                <button
                  onClick={() => { setActiveView('dashboard'); updateUrl({ view: 'dashboard' }); }}
                  className="mt-4 rounded-lg bg-studio-accent px-4 py-2 text-xs font-bold text-white"
                >
                  Back to dashboard
                </button>
              </div>
            </div>
          )
        )}
        {/* VIEW 0: Full Responsive Landing Page */}
        {activeView === 'landing' && (
          <div data-landing-scroll className="w-full h-full overflow-y-auto">
            <LandingPage
              onNavigate={(view, devId, guideId, query) => {
                if (devId) {
                  setSelectedCatalogDeviceId(devId);
                  setProfileId(DEVICE_PROFILE_MAP[devId] || devId);
                }
                if (guideId) setActiveGuideId(guideId);
                if (query !== undefined) setSearchQuery(query);
                setActiveView(view);
                updateUrl({ view, deviceId: devId, guideId, searchQuery: query });
              }}
              onOpenAIDiagnosis={(devId) => handleOpenAIDiagnosis(devId || selectedCatalogDeviceId)}
              onOpenUserRepairs={() => setIsUserRepairsOpen(true)}
            />
          </div>
        )}

        {/* VIEW 1: 3D Studio & Teardown Lab (Hardware Lab 3D + AI Repair Copilot) */}
        {hasAppAccess && activeView === '3d-studio' && (
          <div className="w-full h-full flex flex-col overflow-hidden">
            <div className="flex-1 flex overflow-hidden p-3 sm:p-4 gap-3 sm:gap-4">
              {/* Hardware Lab 3D Studio Viewport */}
              <div className="flex-1 min-w-0 flex flex-col relative rounded-2xl bg-[#090b10] border border-studio-border overflow-hidden shadow-sm">
                <HardwareLab3DStudio
                  ref={studio3DRef}
                  deviceId={selectedCatalogDeviceId}
                  componentId={selectedComponentId}
                  onDeviceChange={handleLab3DDeviceChange}
                  onPartSelect={handleLab3DPartSelect}
                  onAskAI={handleAskAIAboutPart}
                  onPartsListChange={setLab3DParts}
                />
              </div>

              {/* AI Repair Copilot: grounded in this model's repair record and
                  wired to the 3D selection so answers show the actual part. */}
              <div className="hidden md:contents">
                <StudioChatPanel
                  open={isChatOpen}
                  onOpenChange={setIsChatOpen}
                  profile={profile}
                  deviceName={lab3DDeviceName || profile.name}
                  catalogDeviceId={selectedCatalogDeviceId}
                  labParts={lab3DParts}
                  onFocusComponents={handleFocusComponents}
                  onOpenGuide={(guideId) => handleOpenRepairHub(selectedCatalogDeviceId, guideId)}
                  onStudioAction={handleStudioAIAction}
                  seedQuery={chatSeed}
                />
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: Global Device Catalogue Discovery */}
        {hasAppAccess && activeView === 'device-catalog' && (
          <DeviceExplorer
            key={selectedManufacturerId || 'all-brands'}
            initialSearchQuery={searchQuery}
            initialManufacturerId={selectedManufacturerId}
            onManufacturerChange={(manufacturerId) => {
              setSelectedManufacturerId(manufacturerId);
              setSearchQuery('');
              updateUrl({
                view: 'device-catalog',
                manufacturerId: manufacturerId || null,
                searchQuery: ''
              });
            }}
            onSearchChange={(q) => {
              setSearchQuery(q);
              updateUrl({ view: 'device-catalog', searchQuery: q });
            }}
            onSelectDeviceFor3D={handleOpenDeviceIn3DLab}
            onOpenRepairHub={handleOpenRepairHub}
            onOpenAIDiagnosis={(devId) => handleOpenAIDiagnosis(devId)}
            onOpenVideoTour={(deviceId) => {
              setSelectedCatalogDeviceId(deviceId);
              setProfileId(deviceId);
              handleSelectComponent(null);
              setFocusedSubsystem(null);
              setIsTourPlaying(true);
              setProgress01(0);
              setActiveView('3d-studio');
              updateUrl({ view: '3d-studio', deviceId });
            }}
          />
        )}

        {/* VIEW 3: Universal Device Repair Hub */}
        {hasAppAccess && activeView === 'repair-hub' && (
          <DeviceRepairHub
            deviceId={selectedCatalogDeviceId}
            initialGuideId={activeGuideId}
            onGuideSelect={(guideId) => {
              setActiveGuideId(guideId);
              updateUrl({ view: 'repair-hub', deviceId: selectedCatalogDeviceId, guideId });
            }}
            onBackToExplorer={() => {
              setActiveView('device-catalog');
              updateUrl({ view: 'device-catalog' });
            }}
            onOpenIn3DLab={handleOpenDeviceIn3DLab}
            onOpenAIDiagnosis={(devId, symptom) => handleOpenAIDiagnosis(devId, symptom)}
          />
        )}

        {/* VIEW 4: Component-Level Hardware Diagnostic Workspace */}
        {hasAppAccess && activeView === 'diagnostics' && (
          <DiagnosticWorkspace
            initialDeviceId={selectedCatalogDeviceId}
            onOpenRepairGuide={(guideId) => {
              handleOpenRepairHub(selectedCatalogDeviceId, guideId);
            }}
            onBackTo3DStudio={() => {
              setActiveView('3d-studio');
              updateUrl({ view: '3d-studio', deviceId: selectedCatalogDeviceId });
            }}
          />
        )}

        {/* VIEW: Account sign-in / sign-up (separate from the landing page) */}
        {activeView === 'login' && (
          <div className="w-full flex-1 overflow-y-auto bg-studio-bg">
            <AuthPage
              onBack={() => {
                setActiveView('landing');
                updateUrl({ view: 'landing' });
              }}
              onAuthenticated={(session) => {
                endGuestSession();
                setIsGuest(false);
                setAuthSession(session);
                const destination = session.user?.is_staff ? 'admin' : 'dashboard';
                setActiveView(destination);
                updateUrl({ view: destination });
              }}
              onContinueAsGuest={handleContinueAsGuest}
            />
          </div>
        )}

        {/* Login wall for every app view; guests pass through without an account. */}
        {!hasAppAccess && activeView !== 'landing' && activeView !== 'login' && (
          <div className="w-full flex-1 overflow-y-auto bg-studio-bg">
            {!authChecked ? (
              <div className="flex h-full items-center justify-center text-xs font-mono text-studio-muted">
                Checking your sessionâ€¦
              </div>
            ) : (
              <AuthPage
                onBack={() => {
                  setActiveView('landing');
                  updateUrl({ view: 'landing' });
                }}
                onAuthenticated={(session) => {
                  endGuestSession();
                  setIsGuest(false);
                  setAuthSession(session);
                }}
                onContinueAsGuest={handleContinueAsGuest}
              />
            )}
          </div>
        )}

        {/* VIEW 5: User Dashboard & Personal Repair History (account required) */}
        {hasAppAccess && activeView === 'dashboard' && (
          <div className="fm-dash-page w-full h-full overflow-y-auto">
            {authSession.authenticated && authSession.user ? (
              <>
                <DashboardAccountPanel
                  session={authSession}
                  onOpenAdminConsole={openAdminConsole}
                  onSignedOut={() => {
                    endGuestSession();
                    setIsGuest(false);
                    setAuthSession({ authenticated: false, user: null, csrfToken: '' });
                    setActiveView('login');
                    updateUrl({ view: 'login' });
                  }}
                />
                <UserDashboard
                  user={authSession.user}
                  onNavigate={(view, devId, guideId) => {
                    if (devId) {
                      setSelectedCatalogDeviceId(devId);
                      setProfileId(DEVICE_PROFILE_MAP[devId] || devId);
                    }
                    if (guideId) setActiveGuideId(guideId);
                    setActiveView(view);
                    updateUrl({ view, deviceId: devId, guideId });
                  }}
                  onOpenAIDiagnosis={(devId) => handleOpenAIDiagnosis(devId || selectedCatalogDeviceId)}
                />
              </>
            ) : (
              <UserDashboard
                isGuest
                onNavigate={(view, devId, guideId) => {
                  if (devId) {
                    setSelectedCatalogDeviceId(devId);
                    setProfileId(DEVICE_PROFILE_MAP[devId] || devId);
                  }
                  if (guideId) setActiveGuideId(guideId);
                  setActiveView(view);
                  updateUrl({ view, deviceId: devId, guideId });
                }}
                onOpenAIDiagnosis={(devId) => handleOpenAIDiagnosis(devId || selectedCatalogDeviceId)}
              />
            )}
          </div>
        )}

        {/* VIEW 6: Universal Parts & Precision Tools Catalogue */}
        {hasAppAccess && activeView === 'parts-tools' && (
          <div className="w-full h-full overflow-y-auto">
            <PartsAndToolsCatalogue
              onNavigate={(view, devId, guideId) => {
                if (devId) {
                  setSelectedCatalogDeviceId(devId);
                  setProfileId(DEVICE_PROFILE_MAP[devId] || devId);
                }
                if (guideId) setActiveGuideId(guideId);
                setActiveView(view);
                updateUrl({ view, deviceId: devId, guideId });
              }}
            />
          </div>
        )}

        {/* VIEW 7: Full-Page Dedicated AI Assistant (Moodboard match) */}
        {hasAppAccess && activeView === 'ai-assistant' && (
          <div className="w-full h-full overflow-hidden">
            <AIAssistantView
              onNavigateTo3D={(devId, compKey) => {
                setSelectedCatalogDeviceId(devId);
                setProfileId(DEVICE_PROFILE_MAP[devId] || devId);
                handleSelectComponent(compKey);
                setActiveView('3d-studio');
                updateUrl({ view: '3d-studio', deviceId: devId, componentId: compKey });
              }}
              onNavigateToGuide={(devId, guideId) => {
                setSelectedCatalogDeviceId(devId);
                setProfileId(DEVICE_PROFILE_MAP[devId] || devId);
                setActiveGuideId(guideId);
                setActiveView('repair-hub');
                updateUrl({ view: 'repair-hub', deviceId: devId, guideId });
              }}
            />
          </div>
        )}

        {/* VIEW 8: Full-Page Dedicated AI Diagnosis Studio (Moodboard match) */}
        {hasAppAccess && activeView === 'diagnosis' && (
          <div className="w-full h-full overflow-hidden">
            <AIDiagnosisView
              deviceId={selectedCatalogDeviceId || 'samsung-galaxy-m31s'}
              onBack={() => {
                setActiveView('dashboard');
                updateUrl({ view: 'dashboard' });
              }}
              onInspectIn3D={(devId, compKey) => {
                setSelectedCatalogDeviceId(devId);
                setProfileId(DEVICE_PROFILE_MAP[devId] || devId);
                handleSelectComponent(compKey);
                setDiagnosticStatuses({ [compKey]: 'CONFIRMED_FAILED' });
                setIsTourPlaying(false);
                setActiveView('3d-studio');
                updateUrl({ view: '3d-studio', deviceId: devId, componentId: compKey });
              }}
              onOpenGuide={(guideId) => {
                handleOpenRepairHub(selectedCatalogDeviceId, guideId);
              }}
            />
          </div>
        )}
      </div>

      {/* Global Modals */}
      <UserGuideModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        profile={profile}
        onNavigateToView={(view) => handleChangeView(view)}
        onOpenPhotoDiagnosis={() => handleOpenAIDiagnosis(profileId, undefined, 'photo')}
      />

      <AIDiagnosisModal
        isOpen={isAIDiagnosisOpen}
        onClose={() => setIsAIDiagnosisOpen(false)}
        deviceId={selectedCatalogDeviceId}
        initialSymptom={aiDiagnosisSymptom}
        initialMode={aiDiagnosisMode}
        onSelectGuide={(guideId) => {
          handleOpenRepairHub(selectedCatalogDeviceId, guideId);
        }}
        onInspectIn3D={(devId, compKey, status) => {
          setSelectedCatalogDeviceId(devId);
          setProfileId(DEVICE_PROFILE_MAP[devId] || devId);
          handleSelectComponent(compKey);
          if (status) {
            setDiagnosticStatuses({ [compKey]: status });
          }
          setIsTourPlaying(false);
          setActiveView('3d-studio');
          setIsAIDiagnosisOpen(false);
          updateUrl({ view: '3d-studio', deviceId: devId, componentId: compKey });
        }}
      />

      {hasAppAccess && (
        <UserRepairHistoryModal
          user={authSession.user}
          isGuest={isGuestAccount}
          isOpen={isUserRepairsOpen}
          onClose={() => setIsUserRepairsOpen(false)}
          onOpenDeviceHub={handleOpenRepairHub}
          onOpenGuide={(guideId) => {
            handleOpenRepairHub(selectedCatalogDeviceId, guideId);
          }}
        />
      )}

      <TechnicianSuiteModal
        isOpen={isTechnicianSuiteOpen}
        onClose={() => setIsTechnicianSuiteOpen(false)}
        deviceId={selectedCatalogDeviceId || profileId}
      />
    </div>
  );
};

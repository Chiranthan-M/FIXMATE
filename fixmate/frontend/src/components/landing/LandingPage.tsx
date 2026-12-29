import React, { useState, useEffect } from 'react';
import {
  Search,
  Wrench,
  Cpu,
  Sparkles,
  Layers,
  Box,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Gamepad2,
  Watch,
  Headphones,
  Camera,
  Speaker,
  Home,
  Wifi,
  Fan,
  RotateCw,
  Play,
  Pause,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
  Award,
  BookOpen,
  Menu,
  X,
  Compass,
  Zap,
  Activity
} from 'lucide-react';
import { ActiveAppView } from '../dashboard/DashboardHeader';
import { LandingHero } from './LandingHero';
import { LightCoveBackground } from './LightCoveBackground';
import { ScrollTeardownSection } from './ScrollTeardownSection';
import { ElasticFrame } from '../ui/ElasticFrame';
import { ThemeToggle } from '../ui/ThemeToggle';
import { studioColors } from '../../design-system';
import { apiService, type RepairGuideDetail } from '../../services/api';

interface Props {
  onNavigate: (view: ActiveAppView, deviceId?: string, guideId?: string, query?: string) => void;
  onOpenAIDiagnosis: (deviceId?: string) => void;
  onOpenUserRepairs: () => void;
}

export const LandingPage: React.FC<Props> = ({
  onNavigate,
  onOpenAIDiagnosis,
  onOpenUserRepairs
}) => {
  // Mobile navigation state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchCategory, setActiveSearchCategory] = useState('all');

  // Recent & Popular Search Suggestions
  const popularSearches = [
    'Galaxy M31s Battery',
    'iPhone 16 Pro Screen',
    'Framework 16 Modular Board',
    'PS5 Slim Fan Cleaning',
    'Pixel 9 Pro Camera',
    'Steam Deck OLED Joysticks'
  ];

  // Featured guides come from the catalogue; the section stays hidden if none load.
  const [featuredGuides, setFeaturedGuides] = useState<RepairGuideDetail[]>([]);

  useEffect(() => {
    let cancelled = false;
    apiService
      .getRepairGuides()
      .then((list) => {
        const ids = list
          .filter((guide) => guide.step_count > 0)
          .slice(0, 4)
          .map((guide) => guide.id);
        return Promise.all(ids.map((id) => apiService.getRepairGuide(id)));
      })
      .then((details) => {
        if (cancelled) return;
        setFeaturedGuides(details.filter((guide): guide is RepairGuideDetail => Boolean(guide)));
      })
      .catch(() => {
        // Never substitute invented guides when the API is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length > 0) {
      onNavigate('device-catalog', undefined, undefined, searchQuery.trim());
    } else {
      onNavigate('device-catalog');
    }
  };

  return (
    <div className="relative isolate w-full min-h-screen bg-studio-bg text-studio-text selection:bg-studio-accent/20">
      {/* Light Cove runs behind the whole page: fixed, decorative, and behind all content. */}
      <LightCoveBackground className="pointer-events-none fixed inset-0 -z-10" />

      {/* =========================================================================
          SECTION 1: RESPONSIVE NAVIGATION
      ========================================================================= */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-studio-border shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo & Wordmark */}
          <div
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-9 h-9 rounded-xl bg-studio-accent flex items-center justify-center text-white font-bold text-sm tracking-tight shadow-xs transition-transform group-hover:scale-105">
              FX
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-studio-text tracking-tight text-base font-ui">FixMate</span>
                <span className="text-[10px] uppercase font-mono font-bold px-1.5 py-0.5 rounded bg-studio-surface text-studio-accent border border-studio-border">
                  STUDIO
                </span>
              </div>
              <span className="text-[11px] text-studio-muted hidden sm:block">Universal Hardware & Digital Twin</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1 text-sm font-medium text-studio-text">
            <button
              onClick={() => onNavigate('device-catalog')}
              className="px-3.5 py-1.5 rounded-full hover:bg-studio-surface hover:text-studio-accent transition-colors duration-200 cursor-pointer"
            >
              Explore Devices
            </button>
            <button
              onClick={() => onNavigate('3d-studio')}
              className="px-3.5 py-1.5 rounded-full hover:bg-studio-surface hover:text-studio-accent transition-colors duration-200 cursor-pointer"
            >
              3D Studio
            </button>
            <button
              onClick={() => onNavigate('ai-assistant')}
              className="px-3.5 py-1.5 rounded-full hover:bg-studio-surface hover:text-studio-accent transition-colors duration-200 cursor-pointer"
            >
              AI Assistant
            </button>
            <button
              onClick={() => onNavigate('repair-hub')}
              className="px-3.5 py-1.5 rounded-full hover:bg-studio-surface hover:text-studio-accent transition-colors duration-200 cursor-pointer"
            >
              Repair Hub
            </button>
            <button
              onClick={() => onNavigate('parts-tools')}
              className="px-3.5 py-1.5 rounded-full hover:bg-studio-surface hover:text-studio-accent transition-colors duration-200 cursor-pointer"
            >
              Parts & Tools
            </button>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle showLabel />
            <button
              onClick={() => onNavigate('device-catalog')}
              className="p-2.5 rounded-full hover:bg-studio-surface text-studio-muted hover:text-studio-text transition-colors duration-200 cursor-pointer"
              title="Search hardware & parts"
              aria-label="Search hardware and parts"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className="hidden sm:inline-flex items-center justify-center h-9 px-5 rounded-full text-xs font-bold text-white bg-studio-accent hover:bg-studio-accentHover shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_22px_-12px_rgb(var(--studio-accent)/0.75)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap"
            >
              Get Started
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-studio-text hover:bg-studio-surface border border-studio-border"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-studio-border bg-white px-4 py-4 space-y-2">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onNavigate('device-catalog');
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-studio-text hover:bg-studio-surface flex items-center justify-between"
            >
              <span>Explore Devices</span>
              <ChevronRight className="w-4 h-4 text-studio-muted" />
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenAIDiagnosis();
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-studio-accent hover:bg-studio-accent/10 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>AI Diagnosis</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onNavigate('3d-studio', 'samsung-galaxy-m31s');
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-studio-text hover:bg-studio-surface flex items-center justify-between"
            >
              <span>3D Digital Twin Explorer</span>
              <ChevronRight className="w-4 h-4 text-studio-muted" />
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onNavigate('repair-hub', 'samsung-galaxy-m31s');
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-studio-text hover:bg-studio-surface flex items-center justify-between"
            >
              <span>Repair Guides</span>
              <ChevronRight className="w-4 h-4 text-studio-muted" />
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onNavigate('parts-tools');
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-studio-text hover:bg-studio-surface flex items-center justify-between"
            >
              <span>Parts & Tools</span>
              <ChevronRight className="w-4 h-4 text-studio-muted" />
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onNavigate('dashboard');
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-studio-text hover:bg-studio-surface flex items-center justify-between"
            >
              <span>Dashboard & Work Orders</span>
              <ChevronRight className="w-4 h-4 text-studio-muted" />
            </button>
          </div>
        )}
      </nav>

      <LandingHero
        onNavigate={onNavigate}
        onOpenAIDiagnosis={onOpenAIDiagnosis}
      />

      <ScrollTeardownSection onNavigate={onNavigate} />

      {/* =========================================================================
          SECTION 3: UNIVERSAL DEVICE SEARCH
      ========================================================================= */}
      <section id="landing-after-teardown" className="py-8 bg-white/70 border-b border-studio-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <form onSubmit={handleSearchSubmit} className="relative">
            <div className="relative flex items-center rounded-2xl bg-studio-bg border-2 border-studio-border hover:border-studio-accent/60 focus-within:border-studio-accent transition-all p-1.5 shadow-xs">
              <Search className="w-6 h-6 text-studio-muted ml-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your device, brand or model (e.g. Samsung M31s, iPhone 16 Pro, Framework)..."
                className="w-full bg-transparent px-3 py-2 text-sm sm:text-base text-studio-text placeholder-studio-muted focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 px-5 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs sm:text-sm shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_18px_-10px_rgb(var(--studio-accent)/0.7)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                Search Database
              </button>
            </div>
          </form>

          {/* Quick Suggestions */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-studio-muted">
            <span className="font-semibold text-studio-text">Suggested:</span>
            {popularSearches.map((term, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSearchQuery(term);
                  onNavigate('device-catalog', undefined, undefined, term);
                }}
                className="px-2.5 py-1 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary text-studio-text border border-studio-border text-[11px] transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: INTERACTIVE 3D EXPERIENCE HIGHLIGHT
      ========================================================================= */}
      <section className="py-16 bg-white/70 border-b border-studio-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Visual Teaser */}
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="p-5 rounded-2xl bg-studio-bg border border-studio-border space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-xl bg-white border border-studio-border hover:border-studio-accent/35 transition-colors">
                    <Box className="w-5 h-5 text-studio-accent mb-2" />
                    <h4 className="font-bold text-sm text-studio-text">Exterior Inspection</h4>
                    <p className="text-xs text-studio-muted mt-1 leading-relaxed">Full 360° orbital rotation with calibrated millimetric physical bounding boxes.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-studio-border hover:border-studio-success/35 transition-colors">
                    <Layers className="w-5 h-5 text-studio-success mb-2" />
                    <h4 className="font-bold text-sm text-studio-text">Internal Exploded View</h4>
                    <p className="text-xs text-studio-muted mt-1 leading-relaxed">Isolate displays, logic boards, 6000mAh batteries and camera arrays smoothly.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-studio-border hover:border-studio-warning/35 transition-colors">
                    <Zap className="w-5 h-5 text-studio-warning mb-2" />
                    <h4 className="font-bold text-sm text-studio-text">Stress & Kinematics</h4>
                    <p className="text-xs text-studio-muted mt-1 leading-relaxed">Simulate bending loads, calculate strain, and identify the first-failing component.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-studio-border hover:border-studio-accent/35 transition-colors">
                    <ShieldCheck className="w-5 h-5 text-studio-accent mb-2" />
                    <h4 className="font-bold text-sm text-studio-text">Fastener & Screw Mat</h4>
                    <p className="text-xs text-studio-muted mt-1 leading-relaxed">Track precision screw binning, thread pitches, and OEM torque specifications.</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-studio-accent/10 border border-studio-accent/30 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-studio-text">
                    <CheckCircle2 className="w-4 h-4 text-studio-accent shrink-0" />
                    <span className="font-medium">10/10 Mathematical Kinematic Hand-Checks Passing</span>
                  </div>
                  <button
                    onClick={() => onNavigate('3d-studio', 'samsung-galaxy-m31s')}
                    className="font-bold text-studio-accent hover:text-studio-accentHover hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span>Launch 3D Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Explanation Column */}
            <div className="lg:col-span-6 space-y-5 order-1 lg:order-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-studio-surfaceSecondary text-studio-text border border-studio-border text-xs font-mono">
                <Box className="w-3.5 h-3.5 text-studio-accent" />
                <span>Cinematic Engineering Presentation</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-studio-text tracking-tight">
                See Inside Every Subsystem Before You Turn a Screw
              </h2>
              <p className="text-studio-muted text-sm sm:text-base leading-relaxed">
                Traditional PDF repair manuals force you to guess layer depths and fastener orientations. FixMate renders physical digital twins with verified physical dimensions, material properties, and layer-by-layer animated disassembly.
              </p>

              <div className="space-y-2.5 text-xs text-studio-text">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-studio-success shrink-0 mt-0.5" />
                  <span><strong>Layer provenance, not guesswork:</strong> each stackup layer is labelled measured, derived or estimated.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-studio-success shrink-0 mt-0.5" />
                  <span><strong>Studio material presets:</strong> satin metal, glass and PCB surfaces tuned for inspection, without neon effects.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-studio-success shrink-0 mt-0.5" />
                  <span><strong>Synchronized 2D Schematics:</strong> Graceful fallback to orthographic vector diagrams when WebGL is unavailable.</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onNavigate('3d-studio', 'samsung-galaxy-m31s')}
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs sm:text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_24px_-12px_rgb(var(--studio-accent)/0.75)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <span>Open 3D Hardware Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: HOW FIXMATE WORKS (3 CLEAR STEPS)
      ========================================================================= */}
      <section id="how-it-works" className="py-20 bg-studio-bg/70 border-b border-studio-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-studio-accent">Simple, Rigorous Workflow</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-studio-text tracking-tight mt-1.5">
              How FixMate Works
            </h2>
            <p className="text-studio-muted text-sm mt-2.5">
              Three seamless steps from initial symptom reporting to certified repair completion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-white border border-studio-border hover:border-studio-accent/35 space-y-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 relative">
              <div className="w-10 h-10 rounded-xl bg-studio-accent/10 text-studio-accent border border-studio-accent/30 flex items-center justify-center font-mono font-bold text-base">
                01
              </div>
              <h3 className="text-lg font-bold text-studio-text">Diagnose the Problem</h3>
              <p className="text-xs text-studio-muted leading-relaxed">
                Describe the symptom, select error codes, or upload a photo of the cracked screen, blown capacitor, or liquid damaged logic board. FixMate AI parses symptoms and highlights probable faulty components.
              </p>
              <div className="pt-2 text-xs font-semibold text-studio-accent flex items-center gap-1">
                <span>Multi-Modal Vision Inspection</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-white border border-studio-border hover:border-studio-success/35 space-y-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 relative">
              <div className="w-10 h-10 rounded-xl bg-studio-success/10 text-studio-success border border-studio-success/30 flex items-center justify-center font-mono font-bold text-base">
                02
              </div>
              <h3 className="text-lg font-bold text-studio-text">Understand the Hardware</h3>
              <p className="text-xs text-studio-muted leading-relaxed">
                Interact with the device in 3D. Explode the assembly to see how the battery, motherboard, antennas, and adhesive gaskets connect. Check fastener binning, torque values, and calibration traps.
              </p>
              <div className="pt-2 text-xs font-semibold text-studio-success flex items-center gap-1">
                <span>3D Exploded Layer Inspection</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-white border border-studio-border hover:border-studio-warning/35 space-y-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 relative">
              <div className="w-10 h-10 rounded-xl bg-studio-warning/10 text-studio-warning border border-studio-warning/30 flex items-center justify-center font-mono font-bold text-base">
                03
              </div>
              <h3 className="text-lg font-bold text-studio-text">Repair & Verify QA</h3>
              <p className="text-xs text-studio-muted leading-relaxed">
                Follow certified step-by-step instructions with required precision tools. Verify post-repair functionality with FixMate's 6-Point Pre-Seal Test Suite before applying final adhesive.
              </p>
              <div className="pt-2 text-xs font-semibold text-studio-warning flex items-center gap-1">
                <span>Certified Pre-Seal Verification</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white/70 border-b border-studio-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-studio-accent">Step-by-Step Documentation</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-studio-text tracking-tight mt-1.5">
                Featured Repair Guides
              </h2>
            </div>
            <button
              onClick={() => onNavigate('device-catalog')}
              className="px-4 py-2 rounded-full border border-studio-border bg-studio-surface hover:bg-studio-surfaceSecondary hover:border-studio-muted text-xs font-bold text-studio-text flex items-center gap-1.5 self-start sm:self-auto transition-all duration-200 cursor-pointer"
            >
              <span>Browse devices and guides</span>
              <ArrowRight className="w-3.5 h-3.5 text-studio-accent" />
            </button>
          </div>

          {featuredGuides.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredGuides.map((guide) => (
                <ElasticFrame key={guide.id} className="group h-full z-0 hover:z-20">
                <div
                  onClick={() => onNavigate('repair-hub', guide.device, guide.id)}
                  className="elastic-card h-full bg-studio-card hover:bg-white border rounded-2xl overflow-hidden transition-[background-color,box-shadow] duration-300 shadow-xs hover:shadow-md cursor-pointer flex flex-col justify-between p-4"
                >
                  <div>
                    <div className="mb-2 relative flex h-24 items-center justify-center overflow-hidden rounded-xl border border-studio-border bg-studio-surface">
                      {guide.device_hero_image ? (
                        <img
                          src={guide.device_hero_image}
                          alt={`${guide.device_name} — ${guide.title}`}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex items-center gap-2 text-studio-muted">
                          <FileText className="h-5 w-5" />
                          <span className="font-mono text-[10px] uppercase tracking-[0.1em]">
                            {guide.target_component_key || 'Repair guide'}
                          </span>
                        </div>
                      )}
                      {/* Catalogue-style hover veil: the photo stays, the action appears. */}
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-studio-dark/60 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100">
                        <span className="flex items-center gap-1.5 rounded-lg border border-studio-accent/40 bg-studio-accent px-3 py-1.5 text-xs font-bold text-white shadow-lg">
                          <Wrench className="h-3.5 w-3.5" />
                          Open guide
                        </span>
                      </div>
                    </div>
                    <div className="mb-3 flex items-center justify-between text-studio-muted">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em]">
                        {guide.target_component_key || 'Repair guide'}
                      </span>
                      <span className="font-mono text-[10px]">{guide.steps.length} steps</span>
                    </div>

                    <span className="text-[11px] font-mono text-studio-accent font-semibold block mb-1">
                      {guide.device_name}
                    </span>
                    <h3 className="font-bold text-studio-text text-sm group-hover:text-studio-accent transition-colors line-clamp-2">
                      {guide.title}
                    </h3>
                  </div>

                  <div className="pt-3 mt-3 border-t border-studio-border space-y-2 text-xs">
                    <div className="flex items-center justify-between text-studio-muted text-[11px] font-mono">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {guide.estimated_time_minutes} min
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-studio-surface text-studio-text border border-studio-border font-semibold">
                        {guide.difficulty}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-studio-muted font-medium text-[11px] truncate">
                        {guide.tools_required?.length ? `${guide.tools_required.length} tools documented` : 'No tools linked'}
                      </span>
                      <span className="font-bold text-studio-accent group-hover:translate-x-0.5 transition-transform">
                        Open guide
                      </span>
                    </div>
                  </div>
                </div>
                </ElasticFrame>
              ))}
            </div>
          ) : (
            <p className="text-sm text-studio-muted">Repair guides are loading from the device catalogue.</p>
          )}
        </div>
      </section>

      {/* =========================================================================
          SECTION 8: AI ASSISTANT SHOWCASE
      ========================================================================= */}
      <section className="py-16 bg-studio-bg/70 border-b border-studio-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white border border-studio-border p-6 sm:p-10 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/30 text-xs font-mono font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>FixMate AI Vision & Diagnostic Core</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-studio-text tracking-tight">
                  Point. Diagnose. Verify With Physical Precision.
                </h2>

                <p className="text-studio-muted text-sm sm:text-base leading-relaxed">
                  Upload a photo of the damaged area and describe the symptom. FixMate suggests candidate components, lists the physical checks that confirm them, and links the matching repair guide. Replacement decisions still require verification.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-studio-surface border border-studio-border space-y-1">
                    <span className="font-bold text-studio-text block">Vision Defect Detection</span>
                    <span className="text-studio-muted">Highlights visible damage patterns for a technician to confirm.</span>
                  </div>
                  <div className="p-3 rounded-xl bg-studio-surface border border-studio-border space-y-1">
                    <span className="font-bold text-studio-text block">Evidence-first suggestions</span>
                    <span className="text-studio-muted">Ranks possible causes and lists the checks that confirm them.</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => onOpenAIDiagnosis()}
                    className="h-11 px-6 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs sm:text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_24px_-12px_rgb(var(--studio-accent)/0.75)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Start AI Diagnosis Session</span>
                  </button>
                  <button
                    onClick={() => onNavigate('diagnostics')}
                    className="h-11 px-5 rounded-full bg-studio-surface hover:bg-studio-surfaceSecondary text-studio-text font-semibold text-xs sm:text-sm border border-studio-border hover:border-studio-muted transition-all duration-200 flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <Activity className="w-4 h-4 text-studio-accent" />
                    <span>Run Hardware Diagnostics</span>
                  </button>
                </div>
              </div>

              {/* AI Interactive Card Preview */}
              <div className="lg:col-span-5">
                <div className="p-4 rounded-2xl bg-studio-bg border border-studio-border space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-studio-border">
                    <span className="text-xs font-mono font-bold text-studio-text">Diagnosis protocol</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-studio-success/10 text-studio-success border border-studio-success/30 font-bold">
                      Verify in person
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-studio-border text-xs space-y-2">
                    <span className="text-[10px] font-mono text-studio-muted uppercase block">Input</span>
                    <p className="font-semibold text-studio-text">Describe the symptom and upload a photo of the damaged area.</p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-studio-border text-xs space-y-2">
                    <span className="text-[10px] font-mono text-studio-muted uppercase block">What you get</span>
                    <p className="text-studio-text">
                      Candidate components, the physical checks that confirm them, and the matching repair guide.
                    </p>
                    <div className="pt-1 flex items-center justify-between text-[11px] font-mono">
                      <span className="text-studio-muted">Before replacing:</span>
                      <span className="font-bold text-studio-accent">Run a physical test</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 9: TRUST, ACCURACY & DATA TRANSPARENCY
      ========================================================================= */}
      <section className="py-20 bg-white/70 border-b border-studio-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-studio-accent">Engineering Ethics</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-studio-text tracking-tight mt-1.5">
              Transparent Physical Accuracy
            </h2>
            <p className="text-studio-muted text-sm mt-2.5">
              FixMate strictly distinguishes verified OEM telemetry from simulated approximations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
            <div className="p-5 rounded-2xl bg-studio-bg border border-studio-border hover:border-studio-success/35 space-y-2.5 transition-all duration-200 hover:shadow-xs">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-studio-success/10 text-studio-success border border-studio-success/30 font-mono font-bold text-[10px]">
                VERIFIED OEM
              </span>
              <h4 className="font-bold text-sm text-studio-text">Source-labelled repair records</h4>
              <p className="text-studio-muted leading-relaxed">Repair records carry their source and verification status; unverified values are not presented as OEM specifications.</p>
            </div>

            <div className="p-5 rounded-2xl bg-studio-bg border border-studio-border hover:border-studio-accent/35 space-y-2.5 transition-all duration-200 hover:shadow-xs">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-mono font-bold text-[10px]">
                CALIBRATED
              </span>
              <h4 className="font-bold text-sm text-studio-text">Provenance-labelled geometry</h4>
              <p className="text-studio-muted leading-relaxed">Each dimension is labelled measured, derived or estimated so clearances can be checked against its provenance.</p>
            </div>

            <div className="p-5 rounded-2xl bg-studio-bg border border-studio-border hover:border-studio-warning/35 space-y-2.5 transition-all duration-200 hover:shadow-xs">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-studio-warning/10 text-studio-warning border border-studio-warning/30 font-mono font-bold text-[10px]">
                SIMULATED
              </span>
              <h4 className="font-bold text-sm text-studio-text">Bending Stress Mechanics</h4>
              <p className="text-studio-muted leading-relaxed">Linear 3-point deflection and tensile yield thresholds based on published alloy and composite flexural moduli (±12% calibrated estimate).</p>
            </div>

            <div className="p-5 rounded-2xl bg-studio-bg border border-studio-border hover:border-studio-muted/50 space-y-2.5 transition-all duration-200 hover:shadow-xs">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-studio-surface text-studio-text border border-studio-border font-mono font-bold text-[10px]">
                CLEAR AUDITING
              </span>
              <h4 className="font-bold text-sm text-studio-text">Transparent Disclaimers</h4>
              <p className="text-studio-muted leading-relaxed">We never claim a device or guide is complete unless its internal components, fasteners, and procedures have been verified.</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 10: DARK OBSIDIAN CALL-TO-ACTION (Moodboard Reference Match)
      ========================================================================= */}
      <section className="py-20 bg-studio-bg/70 border-b border-studio-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-studio-dark text-white p-8 sm:p-12 lg:p-16 overflow-hidden shadow-2xl border border-studio-darkBorder">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-studio-accent/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-studio-accent/10 rounded-full blur-2xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              {/* Left Column (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                {/* Brand Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-xs font-semibold text-white">
                  <div className="w-4 h-4 rounded bg-studio-accent flex items-center justify-center text-[9px] font-bold">
                    FX
                  </div>
                  <span>FixMate</span>
                </div>

                {/* Headline */}
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
                  Your Next Repair Starts With Understanding.
                </h2>

                {/* CTA Button */}
                <div>
                  <button
                    onClick={() => onNavigate('device-catalog')}
                    className="h-12 px-8 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_14px_28px_-10px_rgb(var(--studio-accent)/0.65)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 flex items-center gap-2 group cursor-pointer"
                  >
                    <span>Explore FixMate</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>

                {/* 4 Feature Badges Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-studio-darkBorder">
                  <div className="flex items-center gap-2 text-xs font-medium text-studio-surfaceSecondary">
                    <Sparkles className="w-4 h-4 text-studio-accent shrink-0" />
                    <span>AI Powered</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-studio-surfaceSecondary">
                    <Box className="w-4 h-4 text-studio-accent shrink-0" />
                    <span>3D Explorer</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-studio-surfaceSecondary">
                    <BookOpen className="w-4 h-4 text-studio-accent shrink-0" />
                    <span>Expert Guides</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-studio-surfaceSecondary">
                    <ShieldCheck className="w-4 h-4 text-studio-accent shrink-0" />
                    <span>Trusted</span>
                  </div>
                </div>
              </div>

              {/* Right Column (5 cols): labelled schematic, no stock photography */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-2xl bg-studio-darkSurface border border-studio-darkBorder overflow-hidden flex items-center justify-center">
                  <div
                    className="pointer-events-none absolute inset-0 opacity-40"
                    style={{ backgroundImage: 'radial-gradient(circle at center, rgba(52,120,246,0.35), transparent 62%)' }}
                  />
                  <div className="relative h-44 w-44 rounded-full border border-studio-accent/30 flex items-center justify-center">
                    <div className="h-32 w-32 rounded-full border border-studio-accent/40 flex items-center justify-center">
                      <div className="h-20 w-20 rounded-full border border-studio-accent/50 bg-studio-accent/10 flex items-center justify-center">
                        <Camera className="h-6 w-6 text-studio-accent" />
                      </div>
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-[0.12em] text-studio-surfaceSecondary">
                    Optical assembly · schematic
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 11: COMPREHENSIVE STUDIO FOOTER
      ========================================================================= */}
      <footer className="bg-white/70 text-studio-text border-t border-studio-border py-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Account entry point at the end of the landing page */}
          <div className="mb-10 flex flex-col gap-4 rounded-2xl border border-studio-border bg-studio-card p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-studio-accent/10 text-studio-accent">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-studio-text">Already repairing with FixMate?</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-studio-muted">
                  Sign in with email or Google to keep repair progress, saved guides and work orders on your account.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('login')}
              className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-studio-accent hover:bg-studio-accentHover px-5 text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_18px_-10px_rgb(var(--studio-accent)/0.65)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              Login / Sign up
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            {/* Col 1: Brand Info */}
            <div className="col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-studio-accent flex items-center justify-center text-white font-bold text-xs">
                  FX
                </div>
                <span className="font-bold text-sm text-studio-text">FixMate</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-studio-surface text-studio-muted border border-studio-border">
                  v1.0.0
                </span>
              </div>
              <p className="text-studio-muted text-xs max-w-sm leading-relaxed">
                Universal AI Device Repair Intelligence, Interactive 3D Hardware Explorer & Digital Twin Platform for modern consumer and enterprise technology.
              </p>
              <div className="flex items-center gap-2 text-[11px] font-mono text-studio-muted">
                <span className="w-2 h-2 rounded-full bg-studio-success" />
                <span>Catalogue served from the local Django API</span>
              </div>
            </div>

            {/* Col 2: Exploration */}
            <div className="space-y-2.5">
              <span className="font-bold text-studio-text block uppercase tracking-wider text-[11px] font-mono">
                Explore
              </span>
              <ul className="space-y-1.5 text-studio-muted">
                <li>
                  <button onClick={() => onNavigate('device-catalog')} className="hover:text-studio-accent transition-colors">
                    Device Catalogue
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('3d-studio', 'samsung-galaxy-m31s')} className="hover:text-studio-accent transition-colors">
                    Samsung Galaxy M31s
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('3d-studio', 'apple-iphone-16-pro')} className="hover:text-studio-accent transition-colors">
                    Apple iPhone 16 Pro
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('3d-studio', 'framework-laptop-16')} className="hover:text-studio-accent transition-colors">
                    Framework Laptop 16
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('3d-studio', 'sony-playstation-5-slim')} className="hover:text-studio-accent transition-colors">
                    PlayStation 5 Slim
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Intelligence */}
            <div className="space-y-2.5">
              <span className="font-bold text-studio-text block uppercase tracking-wider text-[11px] font-mono">
                Intelligence
              </span>
              <ul className="space-y-1.5 text-studio-muted">
                <li>
                  <button onClick={() => onOpenAIDiagnosis()} className="hover:text-studio-accent transition-colors">
                    AI Symptom Diagnosis
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('diagnostics')} className="hover:text-studio-accent transition-colors">
                    Hardware Diagnostic Suite
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('repair-hub', 'samsung-galaxy-m31s')} className="hover:text-studio-accent transition-colors">
                    Repair Guides
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('parts-tools')} className="hover:text-studio-accent transition-colors">
                    Parts & Tools
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('dashboard')} className="hover:text-studio-accent transition-colors">
                    Technician Work Orders
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 4: Standards & Legal */}
            <div className="space-y-2.5">
              <span className="font-bold text-studio-text block uppercase tracking-wider text-[11px] font-mono">
                Trust & Standards
              </span>
              <ul className="space-y-1.5 text-studio-muted">
                <li>Verification Standards</li>
                <li>Right to Repair Compliance</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
                <li>API Documentation</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-studio-border flex flex-col sm:flex-row items-center justify-between gap-4 text-studio-muted text-[11px]">
            <span>© 2026 FixMate Engineering Systems. Inspired by iFixit knowledge architecture and StringTune cinematic visualization.</span>
            <div className="flex items-center gap-3">
              <button onClick={() => onNavigate('login')} className="font-semibold text-studio-accent hover:underline">
                Login / Sign up
              </button>
              <span className="font-mono text-studio-text">Clean Product Studio • {studioColors.bg.toUpperCase()}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

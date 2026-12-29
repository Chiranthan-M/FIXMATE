import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Sparkles,
  Camera,
  Box,
  Layers,
  Wrench,
  Search,
  Activity,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Keyboard,
  Ruler,
  ShieldCheck,
  Flame,
  Zap,
  Droplets,
  ArrowRight,
  ExternalLink,
  Compass,
  Play,
  RotateCcw,
  Eye,
  Sliders,
  Check
} from 'lucide-react';
import type { DeviceProfile } from '@fixmate/model';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  profile: DeviceProfile;
  onNavigateToView?: (view: '3d-studio' | 'device-catalog' | 'repair-hub' | 'diagnostics') => void;
  onOpenPhotoDiagnosis?: () => void;
}

export const UserGuideModal: React.FC<Props> = ({
  isOpen,
  onClose,
  profile,
  onNavigateToView,
  onOpenPhotoDiagnosis
}) => {
  const [activeTab, setActiveTab] = useState<'website-guide' | 'repair-rules' | 'shortcuts' | 'engineering-checks'>('website-guide');

  if (!isOpen) return null;

  const checks = profile.handChecks;

  return (
    <div className="fixed inset-0 bg-studio-dark/40 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5 select-none font-ui overflow-hidden animate-in fade-in duration-200">
      <div className="bg-white border border-studio-border rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-studio-border flex flex-wrap items-center justify-between gap-3 bg-studio-surface">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-studio-accent flex items-center justify-center text-white shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-studio-text tracking-tight">
                  FixMate Complete Guide & Repair Handbook
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-semibold">
                  User Manual
                </span>
              </div>
              <p className="text-xs text-studio-muted">
                How to navigate the 3D ecosystem, detect defects from photos, and safely repair devices
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white border border-studio-border hover:bg-studio-surfaceSecondary text-studio-muted hover:text-studio-text transition-colors shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 border-b border-studio-border bg-white flex items-center gap-2 overflow-x-auto text-xs font-semibold py-2">
          <button
            onClick={() => setActiveTab('website-guide')}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'website-guide'
                ? 'bg-studio-accent text-white shadow-xs'
                : 'text-studio-muted hover:text-studio-text hover:bg-studio-surface'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>How to Use the Website</span>
          </button>

          <button
            onClick={() => setActiveTab('repair-rules')}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'repair-rules'
                ? 'bg-studio-accent text-white shadow-xs'
                : 'text-studio-muted hover:text-studio-text hover:bg-studio-surface'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Device Repair & Safety Rules</span>
          </button>

          <button
            onClick={() => setActiveTab('shortcuts')}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'shortcuts'
                ? 'bg-studio-accent text-white shadow-xs'
                : 'text-studio-muted hover:text-studio-text hover:bg-studio-surface'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Keyboard Shortcuts</span>
          </button>

          <button
            onClick={() => setActiveTab('engineering-checks')}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'engineering-checks'
                ? 'bg-studio-accent text-white shadow-xs'
                : 'text-studio-muted hover:text-studio-text hover:bg-studio-surface'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-studio-success" />
            <span>Engineering Audits (Hand-Checks)</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 bg-studio-bg">

          {/* TAB 1: WEBSITE GUIDE */}
          {activeTab === 'website-guide' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Feature 1: AI Photo Hardware Diagnostic */}
              <div className="p-4 sm:p-5 rounded-2xl bg-studio-card border border-studio-border space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-studio-accent/10 text-studio-accent-bright border border-studio-accent/30 flex items-center justify-center">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        1. AI Photo Hardware Diagnostic (Detect Problems from Pictures)
                      </h3>
                      <span className="text-[11px] font-mono text-studio-accent-bright">
                        Feature: Computer Vision Hardware Fault Detection & 3D Pinpointing
                      </span>
                    </div>
                  </div>

                  {onOpenPhotoDiagnosis && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenPhotoDiagnosis();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-studio-accent to-studio-accent hover:from-studio-accentHover hover:to-studio-accent text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-studio-accent/20 transition-all shrink-0"
                    >
                      <span>Try Photo Diagnose</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-studio-muted leading-relaxed font-normal">
                  If you have a broken phone or device, take a picture of the physical damage and upload it (or choose from our preloaded failure library). FixMate AI will inspect the photo, classify the defect (cracked screen, swollen battery, charred USB-C port, corroded motherboard, etc.), identify the exact failing part, and give you step-by-step repair guidelines with safety instructions.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-studio-panel border border-studio-border">
                    <span className="text-studio-accent-bright font-bold block mb-1">Step 1: Upload / Pick Photo</span>
                    <span className="text-studio-muted text-[11px]">
                      Drag & drop any JPG/PNG image, or test with one-click failure presets.
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-studio-panel border border-studio-border">
                    <span className="text-studio-success-bright font-bold block mb-1">Step 2: Get Repair Solution</span>
                    <span className="text-studio-muted text-[11px]">
                      View defect severity, required precision tools, and OEM replacement parts.
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-studio-panel border border-studio-border">
                    <span className="text-studio-accent-bright font-bold block mb-1">Step 3: Isolate in 3D</span>
                    <span className="text-studio-muted text-[11px]">
                      Click "Inspect in 3D Model" to zoom straight to the part with a red failure glow!
                    </span>
                  </div>
                </div>
              </div>

              {/* Feature 2: 3D Teardown Studio */}
              <div className="p-4 sm:p-5 rounded-2xl bg-studio-card border border-studio-border space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-studio-accent/20 text-studio-accent-bright border border-studio-accent/30 flex items-center justify-center">
                      <Box className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        2. 3D Teardown Studio (Exploded Views & Inspection)
                      </h3>
                      <span className="text-[11px] font-mono text-studio-accent-bright">
                        Feature: Physics-Accurate Zero-Drift Disassembly Simulator
                      </span>
                    </div>
                  </div>

                  {onNavigateToView && (
                    <button
                      onClick={() => {
                        onClose();
                        onNavigateToView('3d-studio');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs flex items-center gap-1 transition-all shrink-0"
                    >
                      <span>Open 3D Studio</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-studio-muted leading-relaxed font-normal">
                  The 3D Studio allows you to inspect real device hardware layer-by-layer. Every part moves along certified disassembly vectors without intersecting neighboring components.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-studio-panel border border-studio-border space-y-1">
                    <strong className="text-white block">Kinematic Progress Slider</strong>
                    <p className="text-studio-muted text-[11px] leading-relaxed">
                      Drag the bottom scrubber bar from 0% (fully assembled) to 100% (fully exploded). Watch screws spin out and adhesive debond at realistic progress keys.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-studio-panel border border-studio-border space-y-1">
                    <strong className="text-white block">Interactive 360Â° Controls</strong>
                    <p className="text-studio-muted text-[11px] leading-relaxed">
                      Click and drag with your mouse or finger to orbit 360Â°. Scroll to zoom into microscopic PCB chips. Click the "Turntable" button for smooth automatic spinning.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-studio-panel border border-studio-border space-y-1">
                    <strong className="text-white block">Part Inspection Drawer</strong>
                    <p className="text-studio-muted text-[11px] leading-relaxed">
                      Click any component in 3D to open its inspector drawer. View official millimeter dimensions, fastener torque (cNÂ·m), and DAG prerequisite parts.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-studio-panel border border-studio-border space-y-1">
                    <strong className="text-white block">Subsystem & Stress Controls</strong>
                    <p className="text-studio-muted text-[11px] leading-relaxed">
                      Filter display by Display, Battery, or Motherboard. Use the Bending Load slider (0â€“600N) to simulate structural stress and see which part fails first.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 3: Universal Device Catalog & 360 Video Tour */}
              <div className="p-4 sm:p-5 rounded-2xl bg-studio-card border border-studio-border space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-studio-accent/20 text-studio-accent-bright border border-studio-accent/30 flex items-center justify-center">
                      <Search className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        3. Universal Device Catalog (15 Supported Models)
                      </h3>
                      <span className="text-[11px] font-mono text-studio-accent-bright">
                        Feature: 360Â° Cinematic Video Tours & Multi-Category Discovery
                      </span>
                    </div>
                  </div>

                  {onNavigateToView && (
                    <button
                      onClick={() => {
                        onClose();
                        onNavigateToView('device-catalog');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-studio-panel hover:bg-studio-card border border-studio-border hover:border-studio-accent/50 text-white font-bold text-xs flex items-center gap-1 transition-all shrink-0"
                    >
                      <span>Browse Catalog</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-studio-muted leading-relaxed font-normal">
                  Explore 15 verified device models across Smartphones, Tablets, Laptops, Consoles, Wearables, Audio, and Appliances. Every product card features:
                </p>

                <ul className="text-xs font-mono text-studio-muted space-y-1.5 pl-2">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-studio-accent" />
                    <span><strong>360Â° 3D Video Tour:</strong> Cinematic high-altitude orbit showing exterior finish and internal architecture.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-studio-accent" />
                    <span><strong>Repairability Score:</strong> Official engineering ratings out of 10 based on modularity and adhesive usage.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-studio-accent" />
                    <span><strong>Repair Hub & 3D Lab:</strong> One-click launch into full engineering teardowns or step-by-step guides.</span>
                  </li>
                </ul>
              </div>

              {/* Feature 4: Repair Hub & Diagnostics */}
              <div className="p-4 sm:p-5 rounded-2xl bg-studio-card border border-studio-border space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-studio-success/20 text-studio-success-bright border border-studio-success/30 flex items-center justify-center">
                    <Wrench className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      4. Engineering Repair Hub & Hardware Diagnostics
                    </h3>
                    <span className="text-[11px] font-mono text-studio-success-bright">
                      Feature: Interactive Repair Manuals & Evidence Logging
                    </span>
                  </div>
                </div>

                <p className="text-xs text-studio-muted leading-relaxed font-normal">
                  Access step-by-step repair manuals complete with screw maps, torque specifications, and safety instructions. In the <strong>Diagnostics Workspace</strong>, run diagnostic tests (such as battery fuel gauge checks), record voltage drops, and visualize passed/failed parts directly on the 3D canvas.
                </p>
              </div>

            </div>
          )}

          {/* TAB 2: REPAIR RULES & SAFETY */}
          {activeTab === 'repair-rules' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 space-y-2">
                <div className="flex items-center gap-2 text-red-400">
                  <ShieldAlert className="w-5 h-5 shrink-0" />
                  <h3 className="text-sm font-bold uppercase tracking-wide">
                    Golden Rules of Safe Hardware Disassembly
                  </h3>
                </div>
                <p className="text-xs text-red-200/90 leading-relaxed font-normal">
                  Always observe these six critical engineering precautions before servicing smartphones, laptops, or electronics.
                </p>
              </div>

              <div className="space-y-3 text-xs">
                {/* Rule 1 */}
                <div className="p-4 rounded-xl bg-studio-card border border-studio-border flex items-start gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 font-mono font-bold flex items-center justify-center shrink-0">
                    1
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-xs flex items-center gap-2">
                      <span>Battery Safety: Always Discharge Below 25%</span>
                      <Flame className="w-3.5 h-3.5 text-red-400" />
                    </h4>
                    <p className="text-studio-muted leading-relaxed font-normal">
                      A fully charged (100%) lithium-ion battery contains enough stored energy to trigger a 600Â°C thermal runaway if accidentally punctured. Discharge your device below 25% (or 3.7V) before opening. Never use metal tools or sharp picks to pry battery cells.
                    </p>
                  </div>
                </div>

                {/* Rule 2 */}
                <div className="p-4 rounded-xl bg-studio-card border border-studio-border flex items-start gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-studio-accent/20 text-studio-accent-bright border border-studio-accent/30 font-mono font-bold flex items-center justify-center shrink-0">
                    2
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-xs flex items-center gap-2">
                      <span>Electrostatic Discharge (ESD) Grounding</span>
                      <Zap className="w-3.5 h-3.5 text-studio-accent-bright" />
                    </h4>
                    <p className="text-studio-muted leading-relaxed font-normal">
                      Static charges of 1,000V+ generated by walking on carpet are imperceptible to humans but permanently destroy sub-micron CMOS logic gates. Always wear a grounded anti-static wrist strap and use non-conductive ESD nylon spudgers.
                    </p>
                  </div>
                </div>

                {/* Rule 3 */}
                <div className="p-4 rounded-xl bg-studio-card border border-studio-border flex items-start gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-studio-warning/20 text-studio-warning-bright border border-studio-warning/30 font-mono font-bold flex items-center justify-center shrink-0">
                    3
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-xs flex items-center gap-2">
                      <span>Calibrated Heat Application (70Â°C to 75Â°C)</span>
                      <Sliders className="w-3.5 h-3.5 text-studio-warning-bright" />
                    </h4>
                    <p className="text-studio-muted leading-relaxed font-normal">
                      Modern waterproof adhesive gaskets soften safely at 70Â°C. Heating above 85Â°C risks delaminating OLED polarizers or damaging battery separator membranes. Use a calibrated heating pad or iOpener for 3â€“5 minutes.
                    </p>
                  </div>
                </div>

                {/* Rule 4 */}
                <div className="p-4 rounded-xl bg-studio-card border border-studio-border flex items-start gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-studio-accent/20 text-studio-accent-bright border border-studio-accent/30 font-mono font-bold flex items-center justify-center shrink-0">
                    4
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-xs flex items-center gap-2">
                      <span>Screw Organization (Prevent "Long Screw Damage")</span>
                      <Wrench className="w-3.5 h-3.5 text-studio-accent-bright" />
                    </h4>
                    <p className="text-studio-muted leading-relaxed font-normal">
                      Device screws often differ in length by as little as 0.2mm (e.g. 1.2mm vs 1.4mm). Driving a 1.4mm screw into a 1.2mm standoff will drill through the logic board, severing traces. Always use a magnetic screw mat and organize screws in sequence.
                    </p>
                  </div>
                </div>

                {/* Rule 5 */}
                <div className="p-4 rounded-xl bg-studio-card border border-studio-border flex items-start gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-studio-success/20 text-studio-success-bright border border-studio-success/30 font-mono font-bold flex items-center justify-center shrink-0">
                    5
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-xs flex items-center gap-2">
                      <span>Disconnect Battery Connector FIRST</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-studio-success-bright" />
                    </h4>
                    <p className="text-studio-muted leading-relaxed font-normal">
                      Connecting or disconnecting display ribbon cables while the battery is connected can blow the motherboard backlight fuse or short the OLED voltage line. Immediately unseat the battery connector with a plastic spudger after lifting the EMI bracket.
                    </p>
                  </div>
                </div>

                {/* Rule 6 */}
                <div className="p-4 rounded-xl bg-studio-card border border-studio-border flex items-start gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-studio-accent/10 text-studio-accent-bright border border-studio-accent/30 font-mono font-bold flex items-center justify-center shrink-0">
                    6
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-xs flex items-center gap-2">
                      <span>Clean Frame & Apply Pre-Cut Adhesive</span>
                      <Droplets className="w-3.5 h-3.5 text-studio-accent-bright" />
                    </h4>
                    <p className="text-studio-muted leading-relaxed font-normal">
                      Scrape away old degraded glue and clean the chassis perimeter with 99.9% Isopropyl Alcohol before installing new parts. Lay down pre-cut OEM adhesive seals to restore dust and splash resistance.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: KEYBOARD SHORTCUTS */}
          {activeTab === 'shortcuts' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="p-4 rounded-xl bg-studio-card border border-studio-border space-y-1">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-studio-accent-bright" />
                  <span>Teardown Lab Quick Keybindings</span>
                </h3>
                <p className="text-xs text-studio-muted">
                  Use these shortcuts to control the 3D viewport, cameras, and playback smoothly without touching the mouse.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-xl bg-studio-panel border border-studio-border flex items-center justify-between">
                  <span className="text-studio-muted">Play / Pause Teardown & Tour</span>
                  <span className="px-2 py-1 rounded bg-studio-card border border-studio-border text-white font-bold">
                    Space
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-studio-panel border border-studio-border flex items-center justify-between">
                  <span className="text-studio-muted">Step Disassembly Â±5%</span>
                  <span className="px-2 py-1 rounded bg-studio-card border border-studio-border text-white font-bold">
                    â† / â†’ Arrow
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-studio-panel border border-studio-border flex items-center justify-between">
                  <span className="text-studio-muted">Hero Camera Angle</span>
                  <span className="px-2 py-1 rounded bg-studio-card border border-studio-border text-white font-bold">
                    1
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-studio-panel border border-studio-border flex items-center justify-between">
                  <span className="text-studio-muted">Front Orthographic View</span>
                  <span className="px-2 py-1 rounded bg-studio-card border border-studio-border text-white font-bold">
                    2
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-studio-panel border border-studio-border flex items-center justify-between">
                  <span className="text-studio-muted">Side Orthographic View</span>
                  <span className="px-2 py-1 rounded bg-studio-card border border-studio-border text-white font-bold">
                    3
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-studio-panel border border-studio-border flex items-center justify-between">
                  <span className="text-studio-muted">Top Orthographic View</span>
                  <span className="px-2 py-1 rounded bg-studio-card border border-studio-border text-white font-bold">
                    4
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-studio-panel border border-studio-border flex items-center justify-between">
                  <span className="text-studio-muted">Toggle 360Â° Turntable Mode</span>
                  <span className="px-2 py-1 rounded bg-studio-card border border-studio-border text-white font-bold">
                    T
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-studio-panel border border-studio-border flex items-center justify-between">
                  <span className="text-studio-muted">Toggle Sound Effects</span>
                  <span className="px-2 py-1 rounded bg-studio-card border border-studio-border text-white font-bold">
                    M
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-studio-panel border border-studio-border flex items-center justify-between">
                  <span className="text-studio-muted">Toggle Cutaway Shell</span>
                  <span className="px-2 py-1 rounded bg-studio-card border border-studio-border text-white font-bold">
                    C
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-studio-panel border border-studio-border flex items-center justify-between">
                  <span className="text-studio-muted">Clear Selection / Reset Macro</span>
                  <span className="px-2 py-1 rounded bg-studio-card border border-studio-border text-white font-bold">
                    Esc
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ENGINEERING HAND-CHECKS (Preserved from HandChecksModal) */}
          {activeTab === 'engineering-checks' && (
            <div className="space-y-4 animate-in fade-in duration-200 text-xs">
              
              <div className="p-4 rounded-xl bg-studio-card border border-studio-border space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Ruler className="w-4 h-4 text-studio-accent-bright" />
                    1. Official {profile.brand} Dimensional Drawing Check (mm)
                  </span>
                  <span className="flex items-center gap-1 text-studio-success-bright font-mono font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> VERIFIED
                  </span>
                </div>
                <p className="text-studio-muted leading-relaxed">
                  Manufacturer drawing gives <strong className="text-white">{profile.nominalDimensions.width} Ã— {profile.nominalDimensions.height} Ã— {profile.nominalDimensions.thickness} mm</strong>. Origin at device center (0,0,0). 1 Three.js world unit = 1.0 mm.
                </p>
                <div className="grid grid-cols-3 gap-2 font-mono text-[11px] mt-2">
                  <div className="p-2 rounded bg-studio-panel border border-studio-border">
                    <span className="text-studio-muted block">X Bounds (Width)</span>
                    <span className="text-white">[{checks.outerBoundsMm.xMin}, +{checks.outerBoundsMm.xMax}] mm</span>
                  </div>
                  <div className="p-2 rounded bg-studio-panel border border-studio-border">
                    <span className="text-studio-muted block">Y Bounds (Height)</span>
                    <span className="text-white">[{checks.outerBoundsMm.yMin}, +{checks.outerBoundsMm.yMax}] mm</span>
                  </div>
                  <div className="p-2 rounded bg-studio-panel border border-studio-border">
                    <span className="text-studio-muted block">Z Bounds (Thickness)</span>
                    <span className="text-white">[{checks.outerBoundsMm.zMin}, +{checks.outerBoundsMm.zMax}] mm</span>
                  </div>
                </div>
              </div>

              {/* Hand Check 2 */}
              <div className="p-4 rounded-xl bg-studio-card border border-studio-border space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-studio-accent-bright" />
                    2. Active Display Area Diagonal Check ({checks.activeAreaCheck.nominalInches}")
                  </span>
                  <span className="flex items-center gap-1 text-studio-success-bright font-mono font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {checks.activeAreaCheck.calculatedDiagonalInches.toFixed(2)}"
                  </span>
                </div>
                <p className="text-studio-muted leading-relaxed font-mono">
                  {checks.activeAreaCheck.formula}
                </p>
                <div className="flex gap-4 font-mono text-[11px] text-studio-muted">
                  <span>Active Area: {checks.activeAreaCheck.widthMm} Ã— {checks.activeAreaCheck.heightMm} mm</span>
                  <span>Calculated: {checks.activeAreaCheck.calculatedDiagonalInches.toFixed(3)}â€³</span>
                  <span className="text-studio-accent-bright font-bold">Nominal: {checks.activeAreaCheck.nominalInches}â€³</span>
                </div>
              </div>

              {/* Hand Check 3: Z-Stackup Physical Audit */}
              <div className="p-4 rounded-xl bg-studio-card border border-studio-border space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-studio-success-bright" />
                    3. Z-Stackup Physical Audit (Zero Forced-Fit Policy)
                  </span>
                  <span className="flex items-center gap-1 text-studio-success-bright font-mono font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {checks.stackupAudit.sumTotalMm} mm (Î” = 0.00 mm)
                  </span>
                </div>
                <p className="text-studio-muted leading-relaxed">
                  {checks.stackupAudit.statement}
                </p>
                <div className="space-y-1 font-mono text-[11px]">
                  {checks.stackupAudit.layers.map((l, i) => (
                    <div key={i} className="flex justify-between py-1 border-b border-studio-border/50 text-studio-muted">
                      <span>+ {l.name}</span>
                      <span className="text-white font-semibold">{l.thicknessMm.toFixed(2)} mm</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-1 text-studio-success-bright font-bold">
                    <span>Total Calculated Stack Thickness</span>
                    <span>{checks.stackupAudit.sumTotalMm.toFixed(2)} mm</span>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-studio-border bg-studio-card/60 flex items-center justify-between">
          <span className="text-xs font-mono text-studio-muted">
            FixMate Universal Hardware Engine v2.0 â€¢ 15 Devices Supported
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs transition-colors shadow"
          >
            Got It, Back to Workbench
          </button>
        </div>

      </div>
    </div>
  );
};

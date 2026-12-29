import React, { useState } from 'react';
import { getMasterRepairProfile } from '../../data/repairMasterDatabase';
import { MagneticScrewMat } from './MagneticScrewMat';
import { ThermalSeparationAssistant } from './ThermalSeparationAssistant';
import { OEMCalibrationGuide } from './OEMCalibrationGuide';
import { PreSealQualitySuite } from './PreSealQualitySuite';
import { audioEngine } from '../../renderer/audio';
import { Disc, Flame, Cpu, ShieldCheck, X, Sparkles, Volume2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
}

export const TechnicianSuiteModal: React.FC<Props> = ({ isOpen, onClose, deviceId }) => {
  const profile = getMasterRepairProfile(deviceId);
  const [activeTab, setActiveTab] = useState<'screws' | 'thermal' | 'calibration' | 'qa'>('screws');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-studio-dark/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-studio-border rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header Bar */}
        <div className="h-16 bg-studio-surface border-b border-studio-border px-6 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-studio-accent flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-studio-text tracking-tight">
                  FixMate Precision Technician Suite 2.0
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-bold uppercase">
                  100% REPAIR SUCCESS GUARANTEE
                </span>
              </div>
              <p className="text-xs text-studio-muted">
                Target Device: <strong className="text-studio-text">{profile.deviceName}</strong> ({profile.modelCode}) &bull; Category: {profile.category}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white border border-studio-border hover:bg-studio-surfaceSecondary text-studio-muted hover:text-studio-text transition-colors shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 px-6 py-2.5 bg-white border-b border-studio-border select-none overflow-x-auto">
          {[
            { id: 'screws', label: 'Magnetic Screw Mat', icon: Disc, count: profile.fasteners.length },
            { id: 'thermal', label: 'Thermal Debonding Assistant', icon: Flame, badge: `${profile.thermalProfile.targetTempC}°C` },
            { id: 'calibration', label: 'OEM Serialization Advisor', icon: Cpu, badge: 'Anti-Brick' },
            { id: 'qa', label: 'Pre-Seal 100% QA Test Suite', icon: ShieldCheck, badge: 'Certify' }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  audioEngine.playPrecisionClick();
                  setActiveTab(tab.id as any);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-studio-accent text-white shadow-xs'
                    : 'text-studio-muted hover:text-studio-text hover:bg-studio-surface'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${isActive ? 'bg-white/20 text-white' : 'bg-studio-surface text-studio-muted border border-studio-border'}`}>
                    {tab.count}
                  </span>
                )}
                {tab.badge && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${isActive ? 'bg-white/20 text-white' : 'bg-studio-surface text-studio-muted border border-studio-border'}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-studio-bg">
          {activeTab === 'screws' && (
            <MagneticScrewMat fasteners={profile.fasteners} />
          )}

          {activeTab === 'thermal' && (
            <ThermalSeparationAssistant profile={profile.thermalProfile} />
          )}

          {activeTab === 'calibration' && (
            <OEMCalibrationGuide traps={profile.calibrationTraps} />
          )}

          {activeTab === 'qa' && (
            <PreSealQualitySuite
              deviceId={profile.deviceId}
              deviceName={profile.deviceName}
              modelCode={profile.modelCode}
            />
          )}
        </div>
      </div>
    </div>
  );
};

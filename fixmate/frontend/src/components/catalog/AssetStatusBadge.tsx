import React from 'react';
import { ShieldCheck, AlertCircle, Eye, HelpCircle, Layers } from 'lucide-react';

export type AssetAccuracyLevel =
  | 'VERIFIED_EXACT'
  | 'VERIFIED_APPROXIMATION'
  | 'PARTIAL_HARDWARE'
  | '2D_ONLY'
  | 'ASSET_PENDING'
  | 'UNAVAILABLE';

interface Props {
  status: AssetAccuracyLevel | string;
  showDetails?: boolean;
  className?: string;
}

export const AssetStatusBadge: React.FC<Props> = ({ status, showDetails = false, className = '' }) => {
  const normalized = (status || 'VERIFIED_EXACT').toUpperCase();

  switch (normalized) {
    case 'VERIFIED_EXACT':
      return (
        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-studio-success/10 border border-studio-success/30 text-studio-success text-[11px] font-mono font-medium shadow-xs ${className}`}>
          <ShieldCheck className="w-3.5 h-3.5 text-studio-success shrink-0" />
          <span>VERIFIED EXACT MODEL</span>
          {showDetails && <span className="text-[10px] text-studio-success/80 ml-1">1:1 Physical Metrology Calibrated</span>}
        </div>
      );

    case 'VERIFIED_APPROXIMATION':
      return (
        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-studio-accent/10 border border-studio-accent/30 text-studio-accent text-[11px] font-mono font-medium shadow-xs ${className}`}>
          <Eye className="w-3.5 h-3.5 text-studio-accent shrink-0" />
          <span>VERIFIED APPROXIMATION</span>
          {showDetails && <span className="text-[10px] text-studio-accent/80 ml-1">Verified Structural Dimensions</span>}
        </div>
      );

    case 'PARTIAL_HARDWARE':
      return (
        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-studio-warning/10 border border-studio-warning/30 text-studio-warning text-[11px] font-mono font-medium shadow-xs ${className}`}>
          <AlertCircle className="w-3.5 h-3.5 text-studio-warning shrink-0" />
          <span>PARTIAL HARDWARE MODEL</span>
          {showDetails && <span className="text-[10px] text-studio-warning/80 ml-1">Subsystem Exterior Calibrated</span>}
        </div>
      );

    case '2D_ONLY':
      return (
        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-studio-accent/10 border border-studio-accent/30 text-studio-accent text-[11px] font-mono font-medium shadow-xs ${className}`}>
          <Layers className="w-3.5 h-3.5 text-studio-accent shrink-0" />
          <span>2D HARDWARE ONLY</span>
          {showDetails && <span className="text-[10px] text-studio-accent/80 ml-1">Schematic Board Level Available</span>}
        </div>
      );

    case 'UNAVAILABLE':
      return (
        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-mono font-medium shadow-xs ${className}`}>
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span>UNAVAILABLE</span>
          {showDetails && <span className="text-[10px] text-rose-600/80 ml-1">Awaiting CAD Ingestion</span>}
        </div>
      );

    case 'ASSET_PENDING':
    default:
      return (
        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-300 text-zinc-700 text-[11px] font-mono font-medium shadow-xs ${className}`}>
          <HelpCircle className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
          <span>ASSET PENDING</span>
          {showDetails && <span className="text-[10px] text-zinc-500 ml-1">Under Lab Verification</span>}
        </div>
      );
  }
};

import React from 'react';
import { ArrowLeft, Crown } from 'lucide-react';

interface WholesaleHeaderProps {
  onBackToCatalog: () => void;
}

export const WholesaleHeader: React.FC<WholesaleHeaderProps> = ({
  onBackToCatalog
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
      <div className="flex items-center gap-3">
        <button
          onClick={onBackToCatalog}
          className="p-2 rounded-xl bg-[#2B070C] hover:bg-[#3D0A12] text-[#FFD700] border border-white/15 transition-all"
          title="Volver"
          aria-label="Volver"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-[#FFD700]" />
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Solicitud de cuenta mayorista
            </h1>
          </div>
          <p className="text-xs text-[#E2E8F0]/70 mt-0.5">
            Cuéntanos sobre tu negocio y envía tu solicitud.
          </p>
        </div>
      </div>
    </div>
  );
};

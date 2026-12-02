import React from 'react';
import { ArrowLeft, Receipt } from 'lucide-react';

interface PurchasesHeaderProps {
  onBackToCatalog: () => void;
}

export const PurchasesHeader: React.FC<PurchasesHeaderProps> = ({ onBackToCatalog }) => {
  return (
    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
      <button
        type="button"
        onClick={onBackToCatalog}
        className="p-2 rounded-xl bg-[#2B070C] hover:bg-[#3D0A12] text-[#FFD700] border border-white/15 transition-all"
        title="Volver al catálogo"
        aria-label="Volver al catálogo"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>
      <div>
        <div className="flex items-center gap-2">
          <Receipt className="w-5 h-5 text-[#FFD700]" />
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Historial de compras
          </h1>
        </div>
        <p className="text-xs text-[#E2E8F0]/70 mt-0.5">Todas tus compras en un solo lugar.</p>
      </div>
    </div>
  );
};

import React from 'react';
import { Tag, Zap } from 'lucide-react';

export type PurchasesTab = 'pins' | 'direct';

interface PurchasesTabsProps {
  active: PurchasesTab;
  onChange: (tab: PurchasesTab) => void;
}

const base =
  'flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all';

/** Solo se monta si la tienda vende recargas directas: con una sola pestaña no hay nada que elegir. */
export const PurchasesTabs: React.FC<PurchasesTabsProps> = ({ active, onChange }) => {
  return (
    <div
      role="tablist"
      className="flex items-center gap-2 p-1 rounded-xl bg-[#1A0407] border border-white/10 w-full sm:w-fit"
    >
      <button
        type="button"
        role="tab"
        aria-selected={active === 'pins'}
        onClick={() => onChange('pins')}
        className={`${base} ${active === 'pins' ? 'bg-[#FFD700] text-[#1A0407]' : 'text-[#E2E8F0]/60 hover:text-white'}`}
      >
        <Tag className="w-3.5 h-3.5" />
        Pines digitales
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={active === 'direct'}
        onClick={() => onChange('direct')}
        className={`${base} ${active === 'direct' ? 'bg-[#FFD700] text-[#1A0407]' : 'text-[#E2E8F0]/60 hover:text-white'}`}
      >
        <Zap className="w-3.5 h-3.5" />
        Recargas directas
      </button>
    </div>
  );
};

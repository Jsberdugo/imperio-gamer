import React from 'react';
import { Link } from 'react-router-dom';
import { Tag, Wallet, Zap } from 'lucide-react';

export type PurchasesTab = 'pins' | 'direct';

interface PurchasesTabsProps {
  active: PurchasesTab;
  onChange: (tab: PurchasesTab) => void;
  /** Ofrece las recargas directas (la tienda las vende). */
  conRecargas: boolean;
  /** Ofrece el historial de saldo (`/balance`). */
  conSaldo: boolean;
}

const base =
  'flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all';

/** Solo se monta si la tienda vende recargas directas: con una sola pestaña no hay nada que elegir. */
export const PurchasesTabs: React.FC<PurchasesTabsProps> = ({ active, onChange, conRecargas, conSaldo }) => {
  return (
    <div
      role="tablist"
      className="flex flex-wrap items-center gap-2 p-1 rounded-xl bg-[#090b0f] border border-[#d4a843]/15 w-full sm:w-fit"
    >
      <button
        type="button"
        role="tab"
        aria-selected={active === 'pins'}
        onClick={() => onChange('pins')}
        className={`${base} ${active === 'pins' ? 'bg-[#d4a843] text-[#090b0f]' : 'text-[#f0ede6]/60 hover:text-white'}`}
      >
        <Tag className="w-3.5 h-3.5" />
        Compras de pines
      </button>
      {conRecargas && (
      <button
        type="button"
        role="tab"
        aria-selected={active === 'direct'}
        onClick={() => onChange('direct')}
        className={`${base} ${active === 'direct' ? 'bg-[#d4a843] text-[#090b0f]' : 'text-[#f0ede6]/60 hover:text-white'}`}
      >
        <Zap className="w-3.5 h-3.5" />
        Recargas directas
      </button>
      )}
      {conSaldo && (
        <Link to="/balance" className={`${base} text-[#f0ede6]/60 hover:text-white`}>
          <Wallet className="w-3.5 h-3.5" />
          Movimientos de saldo
        </Link>
      )}
    </div>
  );
};

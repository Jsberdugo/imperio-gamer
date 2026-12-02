import React from 'react';
import { Wallet } from 'lucide-react';

interface BalanceKpiCardsProps {
  /** Saldo actual ya formateado. Los totales de ingresos/egresos no se muestran: el backend pagina y no resume. */
  currentBalance: string;
}

export const BalanceKpiCards: React.FC<BalanceKpiCardsProps> = ({ currentBalance }) => {
  return (
    <div className="p-4 rounded-2xl bg-[#10141c] border border-[#d4a843]/40 shadow-xl flex items-center justify-between max-w-md">
      <div>
        <span className="text-[11px] text-[#f0ede6]/60 uppercase font-semibold">
          Saldo disponible
        </span>
        <p className="text-2xl font-black font-mono text-[#d4a843] mt-1">{currentBalance}</p>
      </div>
      <div className="w-10 h-10 rounded-xl bg-[#d4a843]/15 flex items-center justify-center">
        <Wallet className="w-5 h-5 text-[#d4a843]" />
      </div>
    </div>
  );
};

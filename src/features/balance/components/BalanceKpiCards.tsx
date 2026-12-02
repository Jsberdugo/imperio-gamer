import React from 'react';
import { Wallet } from 'lucide-react';

interface BalanceKpiCardsProps {
  /** Saldo actual ya formateado. Los totales de ingresos/egresos no se muestran: el backend pagina y no resume. */
  currentBalance: string;
}

export const BalanceKpiCards: React.FC<BalanceKpiCardsProps> = ({ currentBalance }) => {
  return (
    <div className="p-4 rounded-2xl bg-[#220409] border border-[#FFD700]/40 shadow-xl flex items-center justify-between max-w-md">
      <div>
        <span className="text-[11px] text-[#E2E8F0]/60 uppercase font-semibold">
          Saldo disponible
        </span>
        <p className="text-2xl font-black font-mono text-[#FFD700] mt-1">{currentBalance}</p>
      </div>
      <div className="w-10 h-10 rounded-xl bg-[#FFD700]/15 flex items-center justify-center">
        <Wallet className="w-5 h-5 text-[#FFD700]" />
      </div>
    </div>
  );
};

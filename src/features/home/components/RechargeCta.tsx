import React from 'react';
import { Link } from 'react-router-dom';
import { Wallet } from 'lucide-react';

interface RechargeCtaProps {
  to: string;
}

/** Acceso a «Recargar saldo». El contenedor solo lo monta si hay sesión, saldo y alguna vía aceptada. */
export const RechargeCta: React.FC<RechargeCtaProps> = ({ to }) => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#330A10] to-[#220409] border border-[#FFD700]/30">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 shrink-0 rounded-xl bg-[#FFD700]/15 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-[#FFD700]" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white">Recarga tu saldo</p>
            <p className="text-xs text-[#E2E8F0]/70">Úsalo para pagar tus compras.</p>
          </div>
        </div>
        <Link
          to={to}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFF066] text-[#1A0407] text-xs font-black text-center shadow-md transition-all"
        >
          Recargar saldo
        </Link>
      </div>
    </section>
  );
};

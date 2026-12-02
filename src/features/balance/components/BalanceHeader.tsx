import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, History } from 'lucide-react';

interface BalanceHeaderProps {
  onBackToCatalog: () => void;
  /** Ruta de «Recargar saldo»; sin ella (ninguna vía aceptada) no se ofrece. */
  rechargeTo?: string;
}

export const BalanceHeader: React.FC<BalanceHeaderProps> = ({
  onBackToCatalog,
  rechargeTo
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
      <div className="flex items-center gap-3">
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
            <History className="w-5 h-5 text-emerald-400" />
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Historial de saldo
            </h1>
          </div>
          <p className="text-xs text-[#E2E8F0]/70 mt-0.5">
            Recargas, compras y reintegros de tu saldo.
          </p>
        </div>
      </div>

      {rechargeTo && (
        <Link
          to={rechargeTo}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] text-[#1A0407] text-xs font-black shadow-lg transition-all text-center"
        >
          + Recargar saldo
        </Link>
      )}
    </div>
  );
};

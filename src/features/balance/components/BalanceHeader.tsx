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
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#d4a843]/15">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="p-2 rounded-xl bg-[#10141c] hover:bg-[#1c2230] text-[#d4a843] border border-[#d4a843]/20 transition-all"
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
          <p className="text-xs text-[#f0ede6]/70 mt-0.5">
            Recargas, compras y reintegros de tu saldo.
          </p>
        </div>
      </div>

      {rechargeTo && (
        <Link
          to={rechargeTo}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a843] to-[#a07020] text-[#090b0f] text-xs font-black shadow-lg transition-all text-center"
        >
          + Recargar saldo
        </Link>
      )}
    </div>
  );
};

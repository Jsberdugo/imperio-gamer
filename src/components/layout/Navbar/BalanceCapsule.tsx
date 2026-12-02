import React from 'react';
import { Link } from 'react-router-dom';
import { Wallet, Plus } from 'lucide-react';

interface BalanceCapsuleProps {
  /** Saldo ya formateado. */
  balance: string;
  /** Sin esta ruta no se ofrece el botón de recargar. */
  rechargeTo?: string;
  onNavigate?: () => void;
}

export const BalanceCapsule: React.FC<BalanceCapsuleProps> = ({
  balance,
  rechargeTo,
  onNavigate
}) => {
  return (
    <div className="flex items-center rounded-2xl bg-[#220409] border border-[#FFD700]/40 shadow-lg px-3 sm:px-3.5 py-1.5 gap-2.5">
      <div className="flex items-center gap-1.5">
        <div className="w-7 h-7 rounded-xl bg-[#FFD700]/15 flex items-center justify-center">
          <Wallet className="w-4 h-4 text-[#FFD700]" />
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] text-[#E2E8F0]/60 uppercase font-bold tracking-wider leading-none">
            Saldo
          </span>
          <span className="text-xs sm:text-sm font-extrabold font-mono text-[#FFD700]">
            {balance}
          </span>
        </div>
      </div>

      {rechargeTo && (
        <Link
          to={rechargeTo}
          onClick={onNavigate}
          className="w-7 h-7 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFF066] text-[#1A0407] flex items-center justify-center font-black shadow-md transition-all"
          title="Recargar saldo"
          aria-label="Recargar saldo"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
        </Link>
      )}
    </div>
  );
};

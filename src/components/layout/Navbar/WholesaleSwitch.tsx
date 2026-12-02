import React from 'react';
import { Link } from 'react-router-dom';
import { Crown, Lock } from 'lucide-react';
import { useModoMayorista } from '../../../hooks/useModoMayorista';

/** Interruptor de modo mayorista: menú de usuario y menú móvil. */
export const WholesaleSwitch: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { activo, esMayorista, alternar } = useModoMayorista();

  return (
    <div className="pt-2 mt-2 border-t border-white/10 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Crown className={`w-3.5 h-3.5 ${activo ? 'text-[#FFD700]' : 'text-slate-400'}`} />
          <span className="text-xs font-bold text-white">Modo Mayorista</span>
        </div>
        {esMayorista ? (
          <button
            type="button"
            role="switch"
            aria-checked={activo}
            aria-label="Modo Mayorista"
            onClick={() => {
              alternar();
              onDone();
            }}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              activo ? 'bg-[#FFD700]' : 'bg-[#330A10] border border-white/20'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full transition-transform ${
                activo ? 'translate-x-6 bg-[#1A0407]' : 'translate-x-1 bg-white/70'
              }`}
            />
          </button>
        ) : (
          <Link
            to="/mayorista"
            onClick={onDone}
            className="text-[10px] font-bold text-amber-300 hover:text-amber-200 flex items-center gap-1 bg-amber-950/60 px-2 py-1 rounded border border-amber-500/30"
          >
            <Lock className="w-3 h-3" />
            <span>Postularse</span>
          </Link>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';
import { useModoMayorista } from '../../../hooks/useModoMayorista';

/** Mayorista: alterna el modo. Los demás: va a la solicitud. */
export const WholesaleButton: React.FC<{ logueado: boolean }> = ({ logueado }) => {
  const { activo, esMayorista, alternar } = useModoMayorista();

  if (logueado && esMayorista) {
    return (
      <button
        type="button"
        onClick={alternar}
        aria-pressed={activo}
        className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg border transition-all hover:scale-105 active:scale-95 ${
          activo
            ? 'bg-gradient-to-r from-[#F5B041] to-[#FFD700] text-[#1A0407] border-[#FFD700]'
            : 'bg-gradient-to-r from-[#801221] to-[#A3162A] text-white border-[#FFD700]/40'
        }`}
      >
        <Crown className="w-3.5 h-3.5" />
        <span>{activo ? 'Mayorista: ON' : 'Activar Mayorista'}</span>
      </button>
    );
  }

  return (
    <Link
      to="/mayorista"
      className="shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg border transition-all hover:scale-105 active:scale-95 bg-gradient-to-r from-[#801221] to-[#A3162A] text-white border-[#FFD700]/40"
      title="Solicitar cuenta mayorista"
    >
      <Crown className="w-3.5 h-3.5 text-[#FFD700]" />
      <span>Mayorista</span>
    </Link>
  );
};

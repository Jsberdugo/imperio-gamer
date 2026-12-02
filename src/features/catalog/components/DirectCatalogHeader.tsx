import React from 'react';
import { ArrowLeft, Zap } from 'lucide-react';

interface DirectCatalogHeaderProps {
  onBackToHome: () => void;
  count: number;
}

export const DirectCatalogHeader: React.FC<DirectCatalogHeaderProps> = ({
  onBackToHome,
  count
}) => {
  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#1E2E5D]/60 via-[#26050B] to-[#1A0407] border border-blue-500/30 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <button
            onClick={onBackToHome}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Volver a Inicio"
            aria-label="Volver a Inicio"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="px-3 py-0.5 rounded-full bg-[#1E40AF] text-blue-200 text-xs font-black uppercase tracking-wider border border-blue-400/40 flex items-center gap-1.5 shadow-md">
            <Zap className="w-3.5 h-3.5 text-blue-300 fill-current" />
            Recargas Directas
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Catálogo de Recargas Directas por ID
        </h1>
        <p className="text-xs sm:text-sm text-[#E2E8F0]/80 max-w-2xl leading-relaxed">
          Elige el juego, ingresa los datos de la cuenta del jugador y recarga directamente.
        </p>
      </div>

      <div className="flex md:flex-col items-center md:items-end gap-2 shrink-0">
        <span className="text-[11px] text-[#E2E8F0]/60">
          {count} {count === 1 ? 'título disponible' : 'títulos disponibles'}
        </span>
      </div>
    </div>
  );
};

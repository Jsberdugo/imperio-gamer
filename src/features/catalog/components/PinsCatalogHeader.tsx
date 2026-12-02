import React from 'react';
import { ArrowLeft, Tag } from 'lucide-react';

interface PinsCatalogHeaderProps {
  onBackToHome: () => void;
  count: number;
}

export const PinsCatalogHeader: React.FC<PinsCatalogHeaderProps> = ({
  onBackToHome,
  count
}) => {
  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#420B13]/70 via-[#26050B] to-[#1A0407] border border-[#FFD700]/30 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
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
          <span className="px-3 py-0.5 rounded-full bg-gradient-to-r from-[#801221] to-[#A3162A] text-[#FFD700] text-xs font-black uppercase tracking-wider border border-[#FFD700]/40 flex items-center gap-1.5 shadow-md">
            <Tag className="w-3.5 h-3.5 text-[#FFD700]" />
            Pines Digitales
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Catálogo de pines digitales
        </h1>
        <p className="text-xs sm:text-sm text-[#E2E8F0]/80 max-w-2xl leading-relaxed">
          Elige el juego o la plataforma y el paquete que quieres comprar.
        </p>
      </div>

      <div className="flex md:flex-col items-center md:items-end gap-2 shrink-0">
        <span className="text-[11px] text-[#E2E8F0]/60">
          {count} {count === 1 ? 'juego disponible' : 'juegos disponibles'}
        </span>
      </div>
    </div>
  );
};

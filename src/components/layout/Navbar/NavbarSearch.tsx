import React from 'react';
import { Search } from 'lucide-react';

interface NavbarSearchProps {
  onOpen: () => void;
}

/** Abre el buscador del catálogo (SearchModal). En móvil queda solo el ícono. */
export const NavbarSearch: React.FC<NavbarSearchProps> = ({ onOpen }) => {
  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        aria-label="Buscar en el catálogo"
        className="hidden md:flex flex-1 max-w-xl mx-2 items-center gap-2 h-11 px-4 rounded-2xl bg-[#220409] border border-[#FFD700]/30 hover:border-[#FFD700]/60 shadow-inner transition-all text-left"
      >
        <Search className="w-4 h-4 text-[#FFD700]/70 shrink-0" />
        <span className="text-xs sm:text-sm text-[#E2E8F0]/50 truncate">Buscar juego o paquete</span>
      </button>

      <button
        type="button"
        onClick={onOpen}
        aria-label="Buscar en el catálogo"
        className="md:hidden ml-auto w-10 h-10 rounded-xl bg-[#220409] border border-white/15 text-[#FFD700] flex items-center justify-center"
      >
        <Search className="w-5 h-5" />
      </button>
    </>
  );
};

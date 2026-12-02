import React from 'react';
import { Search } from 'lucide-react';

interface CatalogSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  placeholder: string;
  /** Cuántos resultados se muestran (el contenedor ya filtró). */
  resultCount: number;
  accent?: 'gold' | 'blue';
}

/** Buscador único de los catálogos. No hay filtros de desarrollador, región ni rango de precio: el backend no los entrega. */
export const CatalogSearch: React.FC<CatalogSearchProps> = ({
  searchQuery,
  onSearchChange,
  placeholder,
  resultCount,
  accent = 'gold'
}) => {
  const iconClass = accent === 'blue' ? 'text-blue-400' : 'text-[#FFD700]';
  const focusClass = accent === 'blue' ? 'focus:border-blue-400' : 'focus:border-[#FFD700]';
  const linkClass = accent === 'blue' ? 'text-blue-300' : 'text-[#FFD700]';

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-[#220409] border border-white/15 shadow-xl space-y-3">
      <div className="relative">
        <Search className={`w-4 h-4 ${iconClass} absolute left-3 top-1/2 -translate-y-1/2`} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#1A0407] border border-white/15 ${focusClass} text-white outline-none`}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-[#E2E8F0]/60 pt-1">
        <span>
          Mostrando <strong className="text-white">{resultCount}</strong>
        </span>
        {searchQuery && (
          <button onClick={() => onSearchChange('')} className={`${linkClass} hover:underline`}>
            Limpiar búsqueda
          </button>
        )}
      </div>
    </div>
  );
};

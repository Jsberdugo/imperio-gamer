import React from 'react';
import { RotateCw, TriangleAlert } from 'lucide-react';

interface CatalogErrorProps {
  message: string;
  onRetry: () => void;
}

/** Fallo de red al cargar el catálogo: se dice y se puede reintentar. No es mantenimiento. */
export const CatalogError: React.FC<CatalogErrorProps> = ({ message, onRetry }) => {
  return (
    <div role="alert" className="py-12 text-center rounded-3xl bg-[#10141c] border border-rose-500/30 p-8">
      <TriangleAlert className="w-10 h-10 text-rose-300 mx-auto mb-3" />
      <h3 className="text-base font-bold text-white">No pudimos cargar los productos</h3>
      <p className="text-xs text-[#f0ede6]/70 max-w-md mx-auto mt-1">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a843] to-[#a07020] text-[#090b0f] text-xs font-black inline-flex items-center gap-2"
      >
        <RotateCw className="w-3.5 h-3.5" />
        Reintentar
      </button>
    </div>
  );
};

/** Marcadores de posición mientras llega el catálogo. */
export const CatalogSkeleton: React.FC = () => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5" aria-busy="true">
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="animate-pulse rounded-2xl bg-[#161b26]/60 border border-[#d4a843]/15 aspect-[3/4]" />
    ))}
  </div>
);

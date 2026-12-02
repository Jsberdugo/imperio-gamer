import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  /** Página actual, empezando en 1. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

/** Paginación del historial: el backend pagina y filtra, aquí solo se pide otra página. */
export const Pagination: React.FC<PaginationProps> = ({
  page,
  pageCount,
  onPageChange,
  disabled = false
}) => {
  if (pageCount <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-3 pt-2 text-xs text-[#f0ede6]/80">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={disabled || page <= 1}
        className="p-2 rounded-xl bg-[#10141c] border border-[#d4a843]/20 text-[#d4a843] disabled:opacity-40 hover:bg-[#1c2230] transition-all"
        aria-label="Página anterior"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <span className="font-mono">
        Página <strong className="text-white">{page}</strong> de {pageCount}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={disabled || page >= pageCount}
        className="p-2 rounded-xl bg-[#10141c] border border-[#d4a843]/20 text-[#d4a843] disabled:opacity-40 hover:bg-[#1c2230] transition-all"
        aria-label="Página siguiente"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

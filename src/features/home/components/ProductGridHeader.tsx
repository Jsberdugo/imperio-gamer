import React from 'react';
import { Link } from 'react-router-dom';

interface ProductGridHeaderProps {
  totalCount: number;
}

export const ProductGridHeader: React.FC<ProductGridHeaderProps> = ({ totalCount }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-white/10">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#FFD700] animate-pulse" />
        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
          Pines digitales
        </h2>
        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[#330A10] text-[#FFD700] border border-[#FFD700]/30">
          {totalCount} {totalCount === 1 ? 'disponible' : 'disponibles'}
        </span>
      </div>

      <Link
        to="/catalog"
        className="text-xs font-bold text-[#FFD700] hover:underline whitespace-nowrap"
      >
        Ver el catálogo completo
      </Link>
    </div>
  );
};

import React from 'react';

export interface PurchasesTotalsData {
  purchases: number;
  completed: number;
  units: number;
  /** Una línea por moneda, ya formateada. */
  spent: string[];
}

interface PurchasesTotalsProps {
  totals: PurchasesTotalsData;
  hasFilters: boolean;
}

const card = 'p-4 rounded-2xl bg-[#10141c] border border-[#d4a843]/20 shadow-xl';
const label = 'text-[11px] text-[#f0ede6]/60 uppercase font-semibold';

/** Los totales los calcula el backend sobre TODO el filtro. Si no llegan, este bloque no se monta. */
export const PurchasesTotals: React.FC<PurchasesTotalsProps> = ({ totals, hasFilters }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className={card}>
        <span className={label}>Total de compras</span>
        <p className="text-2xl font-black font-mono text-white mt-1">{totals.purchases}</p>
        <p className="text-[11px] text-[#f0ede6]/50 mt-1">
          {hasFilters ? 'Con los filtros puestos' : 'Todo tu historial'}
        </p>
      </div>

      <div className={`${card} border-[#d4a843]/40`}>
        <span className={label}>Gastado</span>
        {totals.spent.length === 0 ? (
          <p className="text-2xl font-black font-mono text-[#d4a843] mt-1">—</p>
        ) : (
          totals.spent.map((s) => (
            <p key={s} className="text-2xl font-black font-mono text-[#d4a843] mt-1 break-words">
              {s}
            </p>
          ))
        )}
        <p className="text-[11px] text-[#f0ede6]/50 mt-1">
          Solo compras completadas ({totals.completed})
        </p>
      </div>

      <div className={card}>
        <span className={label}>Unidades</span>
        <p className="text-2xl font-black font-mono text-white mt-1">{totals.units}</p>
        <p className="text-[11px] text-[#f0ede6]/50 mt-1">De compras completadas</p>
      </div>
    </div>
  );
};

import React from 'react';
import { Search } from 'lucide-react';

export interface FilterOption {
  value: string;
  label: string;
}

interface PurchasesFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  /** Juegos que ESE cliente compró alguna vez (no solo los de la página visible). */
  gameOptions: FilterOption[];
  gameId: string;
  onGameChange: (value: string) => void;
  /** Productos del juego elegido (o todos). */
  productOptions: FilterOption[];
  productId: string;
  onProductChange: (value: string) => void;
  statusOptions: FilterOption[];
  status: string;
  onStatusChange: (value: string) => void;
  /** YYYY-MM-DD. */
  date: string;
  onDateChange: (value: string) => void;
  hasFilters: boolean;
  onClear: () => void;
  /** Texto de cuántas compras hay; solo si el backend manda totales. */
  summary?: string;
}

const control =
  'w-full h-10 px-3 text-xs rounded-lg bg-[#161b26] border border-[#d4a843]/20 focus:border-[#d4a843] text-foreground outline-none [color-scheme:dark]';
const labelClass = 'block text-xs text-muted-foreground mb-1.5';

const SelectField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  allLabel: string;
  options: FilterOption[];
}> = ({ label, value, onChange, allLabel, options }) => (
  <label className="block min-w-0">
    <span className={labelClass}>{label}</span>
    <select value={value} onChange={(e) => onChange(e.target.value)} className={control}>
      <option value="" className="bg-[#090b0f]">
        {allLabel}
      </option>
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-[#090b0f]">
          {o.label}
        </option>
      ))}
    </select>
  </label>
);

export const PurchasesFilters: React.FC<PurchasesFiltersProps> = ({
  searchQuery,
  onSearchChange,
  gameOptions,
  gameId,
  onGameChange,
  productOptions,
  productId,
  onProductChange,
  statusOptions,
  status,
  onStatusChange,
  date,
  onDateChange,
  hasFilters,
  onClear,
  summary
}) => {
  return (
    <div className="p-4 rounded-2xl space-y-3" style={{ background: "rgba(16,20,28,0.88)", border: "1px solid rgba(212,168,67,0.25)" }}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <label className="block min-w-0">
          <span className={labelClass}>Buscar</span>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#f0ede6]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="N.º de compra, producto o juego"
              className={`${control} pl-9`}
            />
          </div>
        </label>

        <SelectField
          label="Juego"
          value={gameId}
          onChange={onGameChange}
          allLabel="Todos los juegos"
          options={gameOptions}
        />
        <SelectField
          label="Producto"
          value={productId}
          onChange={onProductChange}
          allLabel="Todos los productos"
          options={productOptions}
        />
        <SelectField
          label="Estado"
          value={status}
          onChange={onStatusChange}
          allLabel="Todos los estados"
          options={statusOptions}
        />

        <label className="block min-w-0">
          <span className={labelClass}>Fecha</span>
          <input
            type="date"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            className={`${control} font-mono`}
          />
        </label>

        <div className="flex items-end">
          <button
            type="button"
            onClick={onClear}
            disabled={!hasFilters}
            className="h-10 w-full rounded-lg bg-[#161b26] border border-red-400/30 text-red-400 text-xs font-bold transition-colors hover:bg-[#1c2230] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {summary && <p className="text-[11px] text-[#f0ede6]/60">{summary}</p>}
    </div>
  );
};

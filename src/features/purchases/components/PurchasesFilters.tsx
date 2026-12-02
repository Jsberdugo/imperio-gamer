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
  'w-full h-10 px-3 text-xs rounded-xl bg-[#1A0407] border border-white/15 focus:border-[#FFD700] text-white outline-none';
const labelClass = 'block text-[11px] font-bold text-[#E2E8F0]/70 mb-1';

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
      <option value="" className="bg-[#1A0407]">
        {allLabel}
      </option>
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-[#1A0407]">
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
    <div className="p-4 rounded-2xl bg-[#220409] border border-white/15 space-y-3 shadow-xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <label className="block min-w-0">
          <span className={labelClass}>Buscar</span>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#E2E8F0]/50 absolute left-3 top-1/2 -translate-y-1/2" />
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
            className="h-10 w-full rounded-xl bg-[#330A10] border border-[#FFD700]/30 text-[#FFD700] text-xs font-bold transition-colors hover:bg-[#4D0F18] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {summary && <p className="text-[11px] text-[#E2E8F0]/60">{summary}</p>}
    </div>
  );
};

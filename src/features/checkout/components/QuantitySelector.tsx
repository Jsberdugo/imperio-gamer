import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  /** Mínimo por producto (por defecto 1). */
  min?: number;
  /** Máximo por producto; sin él no hay tope visible. */
  max?: number;
  step?: number;
}

/** Cantidad de pines. El mínimo y el máximo salen del producto; aquí no se inventan presets. */
export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  onQuantityChange,
  min = 1,
  max,
  step
}) => {
  const clamp = (n: number) => {
    const lower = Math.max(min, n);
    return max !== undefined ? Math.min(max, lower) : lower;
  };

  return (
    <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#161b26]/80 border border-[#d4a843]/15">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {step ? `${step}. ` : ''}Cantidad
        </p>
        <p className="text-[11px] text-[#f0ede6]/60">
          {max !== undefined ? `Mínimo ${min} · Máximo ${max}` : `Mínimo ${min}`}
        </p>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onQuantityChange(clamp(quantity - 1))}
          disabled={quantity <= min}
          className="w-8 h-8 rounded-xl bg-[#10141c] text-white border border-[#d4a843]/20 hover:border-white/40 flex items-center justify-center disabled:opacity-40"
          aria-label="Disminuir cantidad"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={quantity}
          onChange={(e) => {
            const n = Number.parseInt(e.target.value, 10);
            onQuantityChange(Number.isFinite(n) ? clamp(n) : min);
          }}
          className="w-14 h-8 text-center text-xs font-mono font-bold rounded-xl bg-[#10141c] text-white border border-[#d4a843]/20 focus:border-[#d4a843] outline-none"
          aria-label="Cantidad"
        />
        <button
          type="button"
          onClick={() => onQuantityChange(clamp(quantity + 1))}
          disabled={max !== undefined && quantity >= max}
          className="w-8 h-8 rounded-xl bg-[#10141c] text-white border border-[#d4a843]/20 hover:border-white/40 flex items-center justify-center disabled:opacity-40"
          aria-label="Aumentar cantidad"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

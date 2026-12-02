import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface CheckoutSummaryProps {
  /** Total a pagar, ya calculado por el contenedor (con comisión si aplica). */
  totalLabel: string;
  /** Texto auxiliar opcional, p. ej. "2 x 5.00". Lo arma el contenedor. */
  detailLabel?: string;
  onConfirm: () => void;
  /** Mientras envía: bloquea el botón para no cobrar dos veces. */
  isSubmitting?: boolean;
  disabled?: boolean;
  /** Si el botón está apagado, siempre se dice por qué. */
  disabledReason?: string;
  confirmLabel?: string;
}

export const CheckoutSummary: React.FC<CheckoutSummaryProps> = ({
  totalLabel,
  detailLabel,
  onConfirm,
  isSubmitting = false,
  disabled = false,
  disabledReason,
  confirmLabel = 'Confirmar compra'
}) => {
  const blocked = disabled || isSubmitting;

  return (
    <div className="pt-3 border-t border-white/10 space-y-3">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col text-center sm:text-left">
          <span className="text-xs text-[#E2E8F0]/60">Total a pagar:</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black font-mono text-[#FFD700]">{totalLabel}</span>
            {detailLabel && (
              <span className="text-[10px] text-[#E2E8F0]/50 ml-1">({detailLabel})</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onConfirm}
          disabled={blocked}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFF066] text-[#1A0407] font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,215,0,0.35)] transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{isSubmitting ? 'Procesando...' : confirmLabel}</span>
        </button>
      </div>

      {disabled && !isSubmitting && disabledReason && (
        <p className="text-[11px] text-amber-300 text-center sm:text-right">{disabledReason}</p>
      )}
    </div>
  );
};

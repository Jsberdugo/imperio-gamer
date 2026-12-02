import React from 'react';
import { Check } from 'lucide-react';

interface CheckoutSummaryProps {
  /** Total a pagar, ya calculado por el contenedor (con comisión si aplica). */
  totalLabel: string;
  /** Texto auxiliar opcional, p. ej. "2 unidades". Lo arma el contenedor. */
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
    <div className="pt-4 border-t border-[#d4a843]/15 space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">Total a pagar</p>
          <p className="text-2xl font-bold font-display" style={{ color: '#d4a843' }}>
            {totalLabel}
          </p>
          {detailLabel && <p className="text-[11px] text-muted-foreground">{detailLabel}</p>}
        </div>
      </div>

      <button
        type="button"
        onClick={onConfirm}
        disabled={blocked}
        className="w-full py-3 rounded-xl text-sm font-bold transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed font-display"
        style={{
          background: blocked ? '#1a1f2e' : 'linear-gradient(135deg,#18a554,#0f7a3d)',
          color: blocked ? '#8a8fa0' : '#fff',
          boxShadow: blocked ? 'none' : '0 4px 16px rgba(24,165,84,0.3)',
        }}
      >
        <span className="flex items-center justify-center gap-1.5 text-base">
          <Check className="w-4 h-4" />
          {isSubmitting ? 'Procesando...' : confirmLabel}
        </span>
      </button>

      {disabled && !isSubmitting && disabledReason && (
        <p className="text-[11px] text-amber-300 text-center">{disabledReason}</p>
      )}
    </div>
  );
};

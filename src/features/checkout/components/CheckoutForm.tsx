import React from 'react';
import { AlertCircle } from 'lucide-react';
import type { PlayerField, Product } from '@/types';
import { CheckoutHeader } from '@/features/checkout/components/CheckoutHeader';
import {
  PlayerIdSection,
  type PlayerVerification
} from '@/features/checkout/components/PlayerIdSection';
import { DenominationSelector } from '@/features/checkout/components/DenominationSelector';
import { QuantitySelector } from '@/features/checkout/components/QuantitySelector';
import {
  PaymentMethodSelector,
  type PaymentOptions
} from '@/features/checkout/components/PaymentMethodSelector';
import { CheckoutSummary } from '@/features/checkout/components/CheckoutSummary';

interface CheckoutFormProps {
  product: Product;

  selectedDenominationId: string | null;
  onSelectDenomination: (id: string) => void;

  /** Solo recargas directas: campos dinámicos del jugador. */
  playerFields?: PlayerField[];
  playerValues?: Record<string, string>;
  onPlayerValueChange?: (key: string, value: string) => void;
  playerVerification?: PlayerVerification;

  /** Solo pines: cantidad. */
  quantity?: number;
  onQuantityChange?: (quantity: number) => void;
  minQuantity?: number;
  maxQuantity?: number;

  payment: PaymentOptions;
  /** Paneles extra bajo el selector de pago (Binance directo/Merchant, cuenta, etc.). */
  paymentExtras?: React.ReactNode;

  /** Avisos propios (límites, solo saldo, términos) que el contenedor quiera insertar antes del total. */
  notices?: React.ReactNode;

  errorMsg?: string | null;

  totalLabel: string;
  detailLabel?: string;
  onConfirm: () => void;
  isSubmitting?: boolean;
  confirmDisabled?: boolean;
  confirmDisabledReason?: string;
  confirmLabel?: string;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  product,
  selectedDenominationId,
  onSelectDenomination,
  playerFields,
  playerValues,
  onPlayerValueChange,
  playerVerification,
  quantity,
  onQuantityChange,
  minQuantity,
  maxQuantity,
  payment,
  paymentExtras,
  notices,
  errorMsg,
  totalLabel,
  detailLabel,
  onConfirm,
  isSubmitting,
  confirmDisabled,
  confirmDisabledReason,
  confirmLabel
}) => {
  const isDirect = product.category === 'direct';
  const showPlayer = isDirect && playerFields && playerValues && onPlayerValueChange;
  const showQuantity = !isDirect && quantity !== undefined && onQuantityChange;

  // Numeración de pasos según lo que realmente se muestre.
  let step = 0;
  const nextStep = () => ++step;

  return (
    <div className="px-5 sm:px-6 py-5 space-y-5">
      <CheckoutHeader product={product} />

      {showPlayer && (
        <PlayerIdSection
          fields={playerFields}
          values={playerValues}
          onValueChange={onPlayerValueChange}
          verification={playerVerification}
          step={nextStep()}
        />
      )}

      <DenominationSelector
        denominations={product.denominations}
        selectedId={selectedDenominationId}
        onSelect={onSelectDenomination}
        step={nextStep()}
      />

      {showQuantity && (
        <QuantitySelector
          quantity={quantity}
          onQuantityChange={onQuantityChange}
          min={minQuantity}
          max={maxQuantity}
          step={nextStep()}
        />
      )}

      <PaymentMethodSelector {...payment} step={nextStep()}>
        {paymentExtras}
      </PaymentMethodSelector>

      {notices}

      {errorMsg && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <CheckoutSummary
        totalLabel={totalLabel}
        detailLabel={detailLabel}
        onConfirm={onConfirm}
        isSubmitting={isSubmitting}
        disabled={confirmDisabled}
        disabledReason={confirmDisabledReason}
        confirmLabel={confirmLabel}
      />
    </div>
  );
};

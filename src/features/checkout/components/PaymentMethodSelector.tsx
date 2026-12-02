import React from 'react';
import type { PaymentMethod } from '@/types';
import { BalancePaymentOption } from '@/features/checkout/components/BalancePaymentOption';
import { BinancePaymentOption } from '@/features/checkout/components/BinancePaymentOption';

export interface PaymentOptions {
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
  /** Se ofrece pagar con saldo (saldoEnabled). */
  showBalance: boolean;
  balanceLabel?: string;
  hasSufficientBalance: boolean;
  onOpenDeposit?: () => void;
  /** Se ofrece Binance (binancePayEnabled && binanceEnCompras). */
  showBinance: boolean;
  binanceDisabled?: boolean;
  binanceDisabledReason?: string;
}

interface PaymentMethodSelectorProps extends PaymentOptions {
  step?: number;
  /** Paneles propios del método elegido (Merchant, pago directo, selector de cuenta...). */
  children?: React.ReactNode;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  selected,
  onSelect,
  showBalance,
  balanceLabel,
  hasSufficientBalance,
  onOpenDeposit,
  showBinance,
  binanceDisabled,
  binanceDisabledReason,
  step,
  children
}) => {
  if (!showBalance && !showBinance) {
    return (
      <p className="text-xs text-amber-300">
        No hay métodos de pago disponibles en este momento.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block">
        {step ? `${step}. ` : ''}Método de pago
      </span>

      <div role="radiogroup" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {showBalance && (
          <BalancePaymentOption
            selected={selected}
            onSelect={onSelect}
            balanceLabel={balanceLabel}
            hasSufficientBalance={hasSufficientBalance}
            onOpenDeposit={onOpenDeposit}
          />
        )}

        {showBinance && (
          <BinancePaymentOption
            selected={selected}
            onSelect={onSelect}
            disabled={binanceDisabled}
            disabledReason={binanceDisabledReason}
          />
        )}
      </div>

      {children}
    </div>
  );
};

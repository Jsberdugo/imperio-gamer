import React from 'react';
import { Wallet } from 'lucide-react';
import type { PaymentMethod } from '@/types';

interface BalancePaymentOptionProps {
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
  /** Saldo disponible, ya formateado. */
  balanceLabel?: string;
  /** El contenedor decidió si el saldo alcanza para el total. */
  hasSufficientBalance: boolean;
  /** Sin esta función no se ofrece recargar desde aquí. */
  onOpenDeposit?: () => void;
}

export const BalancePaymentOption: React.FC<BalancePaymentOptionProps> = ({
  selected,
  onSelect,
  balanceLabel,
  hasSufficientBalance,
  onOpenDeposit
}) => {
  const isSelected = selected === 'balance';

  return (
    <div
      role="radio"
      aria-checked={isSelected}
      tabIndex={0}
      onClick={() => onSelect('balance')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect('balance');
        }
      }}
      className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
        isSelected
          ? 'bg-[#400D15] border-[#FFD700] shadow-[0_0_15px_rgba(255,215,0,0.25)]'
          : 'bg-[#2B070C] border-white/15 hover:border-white/30'
      }`}
    >
      <div className="w-8 h-8 rounded-xl bg-[#FFD700]/15 flex items-center justify-center shrink-0 mt-0.5">
        <Wallet className="w-4 h-4 text-[#FFD700]" />
      </div>
      <div className="flex-1">
        <p className="text-xs font-bold text-white">Saldo de la tienda</p>
        {balanceLabel && (
          <p className="text-xs font-mono font-bold text-[#FFD700] mt-0.5">
            Disponible: {balanceLabel}
          </p>
        )}
        {!hasSufficientBalance && (
          <>
            <p className="text-[10px] text-amber-300 font-semibold mt-1">Saldo insuficiente.</p>
            {onOpenDeposit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDeposit();
                }}
                className="text-[10px] text-amber-300 underline font-semibold block"
              >
                Recargar saldo
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

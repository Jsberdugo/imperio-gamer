import React from 'react';
import { QrCode } from 'lucide-react';
import type { PaymentMethod } from '@/types';

interface BinancePaymentOptionProps {
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
  /** Binance apagado o bloqueado (pedido pendiente, etc.). */
  disabled?: boolean;
  /** Por qué está apagado: siempre se dice. */
  disabledReason?: string;
}

export const BinancePaymentOption: React.FC<BinancePaymentOptionProps> = ({
  selected,
  onSelect,
  disabled = false,
  disabledReason
}) => {
  const isSelected = selected === 'binance';

  return (
    <div
      role="radio"
      aria-checked={isSelected}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onClick={() => {
        if (!disabled) onSelect('binance');
      }}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect('binance');
        }
      }}
      className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      } ${
        isSelected && !disabled
          ? 'bg-[#400D15] border-[#FFD700] shadow-[0_0_15px_rgba(255,215,0,0.25)]'
          : 'bg-[#2B070C] border-white/15 hover:border-white/30'
      }`}
    >
      <div className="w-8 h-8 rounded-xl bg-[#F5B041]/20 flex items-center justify-center shrink-0 mt-0.5">
        <QrCode className="w-4 h-4 text-[#F5B041]" />
      </div>
      <div className="flex-1">
        <p className="text-xs font-bold text-white">Binance Pay</p>
        <p className="text-[11px] text-[#E2E8F0]/70 mt-0.5">
          {disabled && disabledReason ? disabledReason : 'Paga con Binance Pay'}
        </p>
      </div>
    </div>
  );
};

import React from 'react';
import type { Denomination } from '@/types';

interface DenominationOptionProps {
  denom: Denomination;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const DenominationOption: React.FC<DenominationOptionProps> = ({
  denom,
  isSelected,
  onSelect
}) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(denom.id)}
      disabled={denom.disabled}
      aria-pressed={isSelected}
      className={`p-3 rounded-xl text-left border transition-all relative flex flex-col justify-between disabled:opacity-40 disabled:cursor-not-allowed ${
        isSelected
          ? 'bg-[#4D0F18] border-[#FFD700] shadow-[0_0_12px_rgba(255,215,0,0.3)]'
          : 'bg-[#2B070C] border-white/10 hover:border-white/30 text-[#E2E8F0]'
      }`}
    >
      {denom.offerLabel && (
        <span className="absolute -top-2 right-2 max-w-[90%] truncate px-1.5 py-0.5 rounded bg-[#FFD700] text-[#1A0407] text-[9px] font-black uppercase shadow">
          {denom.offerLabel}
        </span>
      )}
      <p className="text-xs font-bold text-white line-clamp-2">{denom.name}</p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="text-xs font-mono font-black text-[#FFD700]">
          {denom.price}
        </span>
        {denom.listPrice && (
          <span className="text-[10px] text-[#E2E8F0]/40 line-through font-mono">
            {denom.listPrice}
          </span>
        )}
      </div>
    </button>
  );
};

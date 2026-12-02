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
          ? 'bg-[#1c2230] border-[#d4a843] shadow-[0_0_12px_rgba(212,168,67,0.3)]'
          : 'bg-[#10141c] border-[#d4a843]/15 hover:border-white/30 text-[#f0ede6]'
      }`}
    >
      {denom.offerLabel && (
        <span className="absolute -top-2 right-2 max-w-[90%] truncate px-1.5 py-0.5 rounded bg-[#d4a843] text-[#090b0f] text-[9px] font-black uppercase shadow">
          {denom.offerLabel}
        </span>
      )}
      <p className="text-xs font-bold text-white line-clamp-2">{denom.name}</p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="text-xs font-mono font-black text-[#d4a843]">
          {denom.price}
        </span>
        {denom.listPrice && (
          <span className="text-[10px] text-[#f0ede6]/40 line-through font-mono">
            {denom.listPrice}
          </span>
        )}
      </div>
    </button>
  );
};

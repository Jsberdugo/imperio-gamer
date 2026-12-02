import React from 'react';

interface DualBarProps {
  point: { label: string; balance: number; binance: number; };
  balanceHeightPercent: number;
  binanceHeightPercent: number;
}

export const DualBar: React.FC<DualBarProps> = ({
  point,
  balanceHeightPercent,
  binanceHeightPercent
}) => {
  return (
    <div className="relative flex-1 min-w-0 flex flex-col items-center h-full justify-end group">
      {/* Tooltip on hover */}
      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-2 left-1/2 -translate-x-1/2 max-sm:hidden px-2 py-1 rounded bg-[#1A0407] border border-white/20 text-[10px] font-mono text-white text-center pointer-events-none whitespace-nowrap shadow-lg z-20">
        <p className="text-[#FFD700] font-bold">Saldo: ${point.balance}</p>
        <p className="text-blue-300 font-bold">Binance: ${point.binance}</p>
      </div>

      {/* Dual Bars */}
      <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full">
        {/* Gold Bar (Saldo) */}
        <div
          className="w-full max-w-[20px] sm:max-w-[28px] rounded-t-lg bg-gradient-to-t from-[#D4942A] to-[#FFD700] hover:brightness-110 transition-all shadow-[0_0_10px_rgba(255,215,0,0.2)]"
          style={{ height: `${Math.max(balanceHeightPercent, 4)}%` }}
        />
        {/* Blue Bar (Binance) */}
        <div
          className="w-full max-w-[20px] sm:max-w-[28px] rounded-t-lg bg-gradient-to-t from-[#1E40AF] to-[#2563EB] hover:brightness-110 transition-all shadow-[0_0_10px_rgba(37,99,235,0.2)]"
          style={{ height: `${Math.max(binanceHeightPercent, 4)}%` }}
        />
      </div>

      {/* X-Axis Label */}
      <span className="text-[10px] sm:text-xs font-mono text-[#E2E8F0]/70 mt-3 truncate">
        {point.label}
      </span>
    </div>
  );
};

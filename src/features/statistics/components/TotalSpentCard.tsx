import React from 'react';
import { TrendingUp } from 'lucide-react';
import type { AnalyticsPeriodData } from '@/features/statistics/datos';

interface TotalSpentCardProps {
  data: AnalyticsPeriodData;
}

export const TotalSpentCard: React.FC<TotalSpentCardProps> = ({
  data
}) => {
  return (
    <div className="p-5 rounded-2xl bg-[#220409] border border-[#FFD700]/30 shadow-xl flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-[#E2E8F0]/70 uppercase tracking-wide">
          1. Total Invertido (Costo Base)
        </span>
        <span className="p-1.5 rounded-lg bg-[#FFD700]/15 text-[#FFD700]">
          <TrendingUp className="w-4 h-4" />
        </span>
      </div>

      <div>
        <p className="text-2xl font-black font-mono text-[#FFD700]">
          ${data.totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-xs text-white/80">USDT</span>
        </p>
        <p className="text-[11px] text-[#E2E8F0]/60 mt-0.5">
          Inversión total sobre {data.ordersCount} órdenes procesadas
        </p>
      </div>

      <div className="pt-3 mt-3 border-t border-white/10 space-y-1 text-xs font-mono">
        <div className="flex items-center justify-between text-[#E2E8F0]">
          <span className="flex items-center gap-1.5 text-[11px] font-sans">
            <span className="w-2 h-2 rounded-full bg-[#FFD700]" />
            Saldo Bóveda:
          </span>
          <span className="font-bold">${data.spentBalance.toFixed(2)}</span>
        </div>
        <div className="flex items-center justify-between text-[#E2E8F0]">
          <span className="flex items-center gap-1.5 text-[11px] font-sans">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            Binance Pay:
          </span>
          <span className="font-bold text-blue-300">${data.spentBinance.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

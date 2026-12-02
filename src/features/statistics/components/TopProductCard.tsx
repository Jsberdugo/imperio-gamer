import React from 'react';
import { Flame } from 'lucide-react';
import type { AnalyticsPeriodData } from '@/features/statistics/datos';

interface TopProductCardProps {
  data: AnalyticsPeriodData;
}

export const TopProductCard: React.FC<TopProductCardProps> = ({
  data
}) => {
  return (
    <div className="p-5 rounded-2xl bg-[#220409] border border-white/15 shadow-xl flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-[#E2E8F0]/70 uppercase tracking-wide">
          4. Juego Líder en Volumen
        </span>
        <span className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400">
          <Flame className="w-4 h-4" />
        </span>
      </div>

      <div className="flex items-center gap-3 my-1">
        <div className="w-14 h-14 rounded-2xl overflow-hidden bg-[#1A0407] border border-[#FFD700]/40 shrink-0 shadow-md aspect-square">
          {data.mostPurchasedProduct.icon ? (
          <img
            src={data.mostPurchasedProduct.icon}
            alt={data.mostPurchasedProduct.name}
            className="w-full h-full object-cover"
          />
          ) : null}
        </div>
        <div className="flex-1 truncate">
          <p className="text-sm font-bold text-white truncate">
            {data.mostPurchasedProduct.name}
          </p>
          <p className="text-xs font-mono font-bold text-[#FFD700] mt-0.5">
            {data.mostPurchasedProduct.units}
          </p>
          <span className="text-[10px] text-[#E2E8F0]/60">
            {data.mostPurchasedProduct.category}
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-white/10 text-[11px] text-emerald-400 font-semibold">
        {data.growthPercent}
      </div>
    </div>
  );
};

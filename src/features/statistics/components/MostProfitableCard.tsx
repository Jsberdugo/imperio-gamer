import React from 'react';
import { Star } from 'lucide-react';
import type { AnalyticsPeriodData } from '@/features/statistics/datos';

interface MostProfitableCardProps {
  data: AnalyticsPeriodData;
}

export const MostProfitableCard: React.FC<MostProfitableCardProps> = ({
  data
}) => {
  return (
    <div className="p-5 rounded-2xl bg-[#220409] border border-white/15 shadow-xl flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-[#E2E8F0]/70 uppercase tracking-wide">
          5. Denominación Más Rentable
        </span>
        <span className="p-1.5 rounded-lg bg-amber-500/15 text-amber-400">
          <Star className="w-4 h-4" />
        </span>
      </div>

      <div>
        <p className="text-sm font-bold text-[#FFD700] leading-snug">
          {data.mostProfitablePackage.name}
        </p>
        <p className="text-[11px] text-[#E2E8F0]/70 mt-1">
          {data.mostProfitablePackage.rotation}
        </p>
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono">
        <span className="text-[#E2E8F0]/60 font-sans">Margen Sugerido:</span>
        <span className="font-bold text-emerald-400">{data.mostProfitablePackage.margin}</span>
      </div>
    </div>
  );
};

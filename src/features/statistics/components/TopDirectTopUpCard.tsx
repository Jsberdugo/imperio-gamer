import React from 'react';
import { Zap } from 'lucide-react';
import type { AnalyticsPeriodData } from '@/features/statistics/datos';

interface TopDirectTopUpCardProps {
  data: AnalyticsPeriodData;
}

export const TopDirectTopUpCard: React.FC<TopDirectTopUpCardProps> = ({
  data
}) => {
  return (
    <div className="p-5 rounded-2xl bg-[#220409] border border-blue-500/30 shadow-xl flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-[#E2E8F0]/70 uppercase tracking-wide">
          3. Rendimiento Recargas Directas
        </span>
        <span className="p-1.5 rounded-lg bg-blue-500/15 text-blue-400">
          <Zap className="w-4 h-4" />
        </span>
      </div>

      <div>
        <p className="text-base font-bold text-white leading-snug">
          {data.topDirectTopUp.name}
        </p>
        <p className="text-xs font-mono font-bold text-blue-300 mt-1">
          {data.topDirectTopUp.count} acreditaciones directas
        </p>
      </div>

      {/* Metricas operativas QoL: Tiempo promedio y Tasa de éxito */}
      <div className="pt-3 mt-2 border-t border-white/10 space-y-1 text-xs font-mono">
        <div className="flex items-center justify-between text-[#E2E8F0]">
          <span className="text-[#E2E8F0]/60 font-sans">Tiempo en ID:</span>
          <span className="font-bold text-blue-300">{data.topDirectTopUp.avgTime}</span>
        </div>
        <div className="flex items-center justify-between text-[#E2E8F0]">
          <span className="text-[#E2E8F0]/60 font-sans">Tasa de Éxito:</span>
          <span className="font-bold text-emerald-400">{data.topDirectTopUp.successRate}</span>
        </div>
      </div>
    </div>
  );
};

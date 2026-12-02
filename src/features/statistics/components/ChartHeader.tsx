import React from 'react';
import type { AnalyticsPeriodData } from '@/features/statistics/datos';
import { DualBarChart } from '@/features/statistics/components/DualBarChart';

interface ChartHeaderProps {
  data: AnalyticsPeriodData;
  maxVal: number;
}

export const ChartHeader: React.FC<ChartHeaderProps> = ({
  data,
  maxVal
}) => {
  return (
    <div className="p-6 rounded-3xl bg-[#220409] border border-white/15 shadow-2xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-lg font-black text-white">
            Evolución de Compras y Métodos de Liquidación
          </h2>
          <p className="text-xs text-[#E2E8F0]/70 mt-0.5">
            Comparativa de volumen auditado mediante Saldo en Bóveda vs Binance Pay Directo.
          </p>
        </div>

        {/* Badge QoL de "Hora Pico de tu Negocio" */}
        <div className="p-3 rounded-2xl bg-gradient-to-r from-[#330A10] to-[#2B070C] border border-[#FFD700]/40 max-w-md">
          <div className="flex items-center gap-2 text-xs font-bold text-[#FFD700]">
            <span>{data.peakHours.badge}</span>
          </div>
          <p className="text-[11px] text-[#E2E8F0]/70 mt-0.5">
            {data.peakHours.subtitle}
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-4 text-xs font-semibold">
        <span className="flex items-center gap-1.5 text-[#FFD700]">
          <span className="w-3 h-3 rounded-md bg-[#FFD700]" />
          Saldo Bóveda
        </span>
        <span className="flex items-center gap-1.5 text-blue-300">
          <span className="w-3 h-3 rounded-md bg-[#2563EB]" />
          Binance Pay
        </span>
      </div>

      {/* Dual Bar Chart Container */}
      <DualBarChart data={data} maxVal={maxVal} />
    </div>
  );
};

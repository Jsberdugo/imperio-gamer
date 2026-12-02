import React from 'react';
import type { AnalyticsPeriodData } from '@/features/statistics/datos';
import { ResaleMarginCalculator } from '@/features/statistics/components/ResaleMarginCalculator';

interface ResaleProfitCardProps {
  data: AnalyticsPeriodData;
  setResaleMarginPercent: React.Dispatch<React.SetStateAction<number>>;
  resaleMarginPercent: number;
  netProfitEstimated: number;
  grossIncomeEstimated: number;
}

export const ResaleProfitCard: React.FC<ResaleProfitCardProps> = ({
  data,
  setResaleMarginPercent,
  resaleMarginPercent,
  netProfitEstimated,
  grossIncomeEstimated
}) => {
  return (
    <div className="p-5 rounded-2xl bg-gradient-to-b from-[#182C1B] to-[#141F16] border border-emerald-500/40 shadow-xl flex flex-col justify-between md:col-span-2 lg:col-span-2">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wide">
            2. Mi Ganancia y Ahorro Mayorista
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px] font-black uppercase">
            Rentabilidad B2B
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-300 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-500/30">
          <span>Ahorro directo:</span>
          <strong className="text-white">${data.wholesaleSavings.toFixed(2)} USDT</strong>
        </div>
      </div>

      {/* Calculadora Interactiva de Margen de Reventa */}
      <ResaleMarginCalculator
        setResaleMarginPercent={setResaleMarginPercent}
        resaleMarginPercent={resaleMarginPercent}
      />

      {/* Resultados en Verde Brillante (#10B981) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-emerald-500/20">
        <div>
          <span className="text-[10px] font-bold text-emerald-300/80 uppercase">
            Ganancia Neta Estimada para tu Negocio
          </span>
          <p className="text-xl sm:text-2xl font-black font-mono text-[#10B981] mt-0.5">
            +${netProfitEstimated.toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-xs text-white/80">USDT</span>
          </p>
        </div>
        <div>
          <span className="text-[10px] font-bold text-[#E2E8F0]/60 uppercase">
            Ingreso Bruto Estimado en Caja
          </span>
          <p className="text-lg sm:text-xl font-bold font-mono text-white mt-0.5">
            ${grossIncomeEstimated.toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-xs text-[#E2E8F0]/70">USDT</span>
          </p>
        </div>
      </div>
    </div>
  );
};

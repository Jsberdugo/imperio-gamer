import React from 'react';
import { CheckCircle2, Zap, RotateCcw, Package } from 'lucide-react';
import type { AnalyticsPeriodData } from '@/features/statistics/datos';

interface StatusStripProps {
  data: AnalyticsPeriodData;
}

export const StatusStrip: React.FC<StatusStripProps> = ({
  data
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-[#220409] border border-white/15 shadow-xl">
      {/* Bloque 1: Completadas */}
      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#1A0407]/80 border border-emerald-500/20">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
        </div>
        <div className="flex-1 truncate">
          <span className="text-[10px] font-bold text-[#E2E8F0]/60 uppercase tracking-wider block">
            ✅ Completadas
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-sm font-black font-mono text-emerald-400">
              ${data.statusStrip.completed.amount.toFixed(2)}
            </span>
            <span className="text-[10px] text-white/70">USDT</span>
          </div>
          <span className="text-[10px] font-mono text-[#E2E8F0]/60">
            {data.statusStrip.completed.count} órdenes exitosas
          </span>
        </div>
      </div>

      {/* Bloque 2: Recargas en Proceso / Cola */}
      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#1A0407]/80 border border-amber-500/20">
        <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
          <Zap className="w-5 h-5 text-[#FFD700]" />
        </div>
        <div className="flex-1 truncate">
          <span className="text-[10px] font-bold text-[#E2E8F0]/60 uppercase tracking-wider block">
            ⚡ Recargas en Cola
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-sm font-black font-mono text-[#FFD700]">
              ${data.statusStrip.inQueue.amount.toFixed(2)}
            </span>
            <span className="text-[10px] text-white/70">USDT</span>
          </div>
          <span className="text-[10px] font-mono text-[#E2E8F0]/60">
            {data.statusStrip.inQueue.count} enviándose a ID
          </span>
        </div>
      </div>

      {/* Bloque 3: Devuelto a Saldo (Reembolsos) */}
      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#1A0407]/80 border border-blue-500/20">
        <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center shrink-0">
          <RotateCcw className="w-5 h-5 text-blue-400" />
        </div>
        <div className="flex-1 truncate">
          <span className="text-[10px] font-bold text-[#E2E8F0]/60 uppercase tracking-wider block">
            🔄 Reembolsos a Saldo
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-sm font-black font-mono text-blue-300">
              ${data.statusStrip.refunded.amount.toFixed(2)}
            </span>
            <span className="text-[10px] text-white/70">USDT</span>
          </div>
          <span className="text-[10px] font-mono text-[#E2E8F0]/60">
            {data.statusStrip.refunded.count} fallidas reintegradas
          </span>
        </div>
      </div>

      {/* Bloque 4: Volumen de Unidades Adquiridas */}
      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#1A0407]/80 border border-white/10">
        <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
          <Package className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 truncate">
          <span className="text-[10px] font-bold text-[#E2E8F0]/60 uppercase tracking-wider block">
            📦 Unidades Adquiridas
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-sm font-black font-mono text-white">
              {data.statusStrip.units.total}
            </span>
            <span className="text-[10px] text-[#E2E8F0]/70 font-sans">ítems totales</span>
          </div>
          <span className="text-[10px] font-mono text-[#E2E8F0]/60 truncate block">
            {data.statusStrip.units.directCount} IDs • {data.statusStrip.units.pinsCount} Pines
          </span>
        </div>
      </div>
    </div>
  );
};

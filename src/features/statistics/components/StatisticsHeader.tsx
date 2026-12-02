import React from 'react';
import { ArrowLeft, BarChart3, FileSpreadsheet } from 'lucide-react';
import { PeriodTabs } from '@/features/statistics/components/PeriodTabs';

interface StatisticsHeaderProps {
  onBackToCatalog: () => void;
  period: "daily" | "weekly" | "monthly" | "annual";
  setPeriod: React.Dispatch<React.SetStateAction<"daily" | "weekly" | "monthly" | "annual">>;
  handleExportCashClose: () => void;
}

export const StatisticsHeader: React.FC<StatisticsHeaderProps> = ({
  onBackToCatalog,
  period,
  setPeriod,
  handleExportCashClose
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
      <div className="flex items-center gap-3">
        <button
          onClick={onBackToCatalog}
          className="p-2 rounded-xl bg-[#2B070C] hover:bg-[#3D0A12] text-[#FFD700] border border-white/15 transition-all"
          title="Volver al Catálogo"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#2563EB]" />
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Estadísticas y Reportes B2B • Centro de Operaciones
            </h1>
          </div>
          <p className="text-xs text-[#E2E8F0]/70 mt-0.5">
            Auditoría contable, métricas de cuadre de caja y rentabilidad de recargas para dueños de negocio.
          </p>
        </div>
      </div>

      {/* Right Actions: Timeframe Selector + Golden Export Button */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Period Tabs: Diario | Semanal | Mensual | Anual */}
        <PeriodTabs period={period} setPeriod={setPeriod} />

        {/* Export Cash Close Button (Excel/PDF) */}
        <button
          onClick={handleExportCashClose}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFF066] text-[#1A0407] font-black text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(255,215,0,0.35)] border border-[#FFD700] transition-all transform hover:scale-105 active:scale-95"
          title="Descargar resumen contable para cuadre de caja de empleados"
        >
          <FileSpreadsheet className="w-4 h-4 stroke-[2.5]" />
          <span>🧾 Exportar Cierre de Turno (Excel/PDF)</span>
        </button>
      </div>
    </div>
  );
};

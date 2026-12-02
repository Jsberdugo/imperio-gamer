import React from 'react';
import { StatisticsHeader } from '@/features/statistics/components/StatisticsHeader';
import { StatusStrip } from '@/features/statistics/components/StatusStrip';
import { TotalSpentCard } from '@/features/statistics/components/TotalSpentCard';
import { ResaleProfitCard } from '@/features/statistics/components/ResaleProfitCard';
import { TopDirectTopUpCard } from '@/features/statistics/components/TopDirectTopUpCard';
import { TopProductCard } from '@/features/statistics/components/TopProductCard';
import { MostProfitableCard } from '@/features/statistics/components/MostProfitableCard';
import { ChartHeader } from '@/features/statistics/components/ChartHeader';
import { useStatistics } from '@/features/statistics/hooks/useStatistics';

interface StatisticsViewProps {
  onBackToCatalog: () => void;
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({ onBackToCatalog }) => {
  const {
    period,
    setPeriod,
    resaleMarginPercent,
    setResaleMarginPercent,
    data,
    netProfitEstimated,
    grossIncomeEstimated,
    maxVal,
    handleExportCashClose
  } = useStatistics();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-200">
      {/* ========================================================
          1. CABECERA Y EXPORTACIÓN DE CIERRE DE CAJA
          ======================================================== */}
      <StatisticsHeader
        onBackToCatalog={onBackToCatalog}
        period={period}
        setPeriod={setPeriod}
        handleExportCashClose={handleExportCashClose}
      />

      {/* ========================================================
          2. CINTA DE SALUD OPERATIVA Y CUADRE DE CAJA (STATUS STRIP)
          ======================================================== */}
      <StatusStrip data={data} />

      {/* ========================================================
          3. GRILLA DE TARJETAS PRINCIPALES (5 KPI CARDS DE ALTO IMPACTO)
          ======================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* CARD 1: Total Comprado / Invertido (Costo Base) */}
        <TotalSpentCard data={data} />

        {/* CARD 2: Mi Ganancia y Ahorro Mayorista (NUEVA - ENFOQUE RENTABILIDAD) */}
        <ResaleProfitCard
          data={data}
          setResaleMarginPercent={setResaleMarginPercent}
          resaleMarginPercent={resaleMarginPercent}
          netProfitEstimated={netProfitEstimated}
          grossIncomeEstimated={grossIncomeEstimated}
        />

        {/* CARD 3: Rendimiento de Recargas Directas (Top ID & Velocidad) */}
        <TopDirectTopUpCard data={data} />

        {/* CARD 4: Juego / Producto Líder en Volumen */}
        <TopProductCard data={data} />

        {/* CARD 5: Denominación / Paquete Más Rentable */}
        <MostProfitableCard data={data} />
      </div>

      {/* ========================================================
          4. GRÁFICO DE MOVIMIENTO Y HORAS PICO DE RECARGA DIRECTA
          ======================================================== */}
      <ChartHeader data={data} maxVal={maxVal} />
    </div>
  );
};

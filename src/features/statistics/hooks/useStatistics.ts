import { useState, useMemo } from 'react';
import { downloadCsv } from '@/utils/download';
import { DATOS } from '@/features/statistics/datos';

export const useStatistics = () => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'annual'>('weekly');
  const [resaleMarginPercent, setResaleMarginPercent] = useState<number>(15);

  const data = DATOS[period];

  // Interactive Resale Profitability Calculations
  const netProfitEstimated = useMemo(() => {
    return Number(((data.totalSpent * resaleMarginPercent) / 100).toFixed(2));
  }, [data.totalSpent, resaleMarginPercent]);

  const grossIncomeEstimated = useMemo(() => {
    return Number((data.totalSpent + netProfitEstimated).toFixed(2));
  }, [data.totalSpent, netProfitEstimated]);

  // Compute max value for scaling chart bars
  const maxVal = Math.max(...data.chartPoints.map((p) => p.balance + p.binance), 100);

  // Export Cash Closing Report (Excel / CSV)
  const handleExportCashClose = () => {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const timeStr = now.toLocaleTimeString();

    const periodLabels: Record<string, string> = {
      daily: 'Turno Diario',
      weekly: 'Cierre Semanal',
      monthly: 'Cierre Mensual',
      annual: 'Cierre Anual'
    };

    const csvContent = 
`========================================================================
GAMER VAULT B2B - REPORTE DE CIERRE DE CAJA Y CUADRE DE TURNO
========================================================================
Fecha y Hora de Emision: ${dateStr} ${timeStr}
Periodo Auditado: ${periodLabels[period]}

1. RESUMEN CONTABLE (COSTO BASE INVERTIDO)
------------------------------------------------------------------------
Total Invertido en Productos (USDT): $${data.totalSpent.toFixed(2)}
Pagado con Saldo Boveda (USDT): $${data.spentBalance.toFixed(2)}
Pagado con Binance Pay Directo (USDT): $${data.spentBinance.toFixed(2)}
Total de Transacciones: ${data.ordersCount}

2. SALUD OPERATIVA Y CUADRE DE ESTADOS
------------------------------------------------------------------------
Ordenes Completadas Exitosas: ${data.statusStrip.completed.count} ($${data.statusStrip.completed.amount.toFixed(2)} USDT)
Recargas Directas en Cola / Proceso: ${data.statusStrip.inQueue.count} ($${data.statusStrip.inQueue.amount.toFixed(2)} USDT)
Reembolsos Devueltos a Saldo: ${data.statusStrip.refunded.count} ($${data.statusStrip.refunded.amount.toFixed(2)} USDT)
Total Unidades Procesadas: ${data.statusStrip.units.total}
  - Recargas Directas por ID: ${data.statusStrip.units.directCount}
  - Pines y Gift Cards Descargadas: ${data.statusStrip.units.pinsCount}

3. RENTABILIDAD Y GANANCIA ESTIMADA DEL CLIENTE
------------------------------------------------------------------------
Ahorro Mayorista Directo Obtenido (USDT): $${data.wholesaleSavings.toFixed(2)}
Margen de Reventa Aplicado: ${resaleMarginPercent}%
Ganancia Neta Estimada en Tienda (USDT): +$${netProfitEstimated.toFixed(2)}
Ingreso Bruto Total en Caja (USDT): $${grossIncomeEstimated.toFixed(2)}

4. METRICAS DE OPERACION
------------------------------------------------------------------------
Juego Top en Volumen: ${data.mostPurchasedProduct.name} (${data.mostPurchasedProduct.units})
Recarga Directa mas Vendida: ${data.topDirectTopUp.name} (${data.topDirectTopUp.count} envios)
Tiempo Promedio de Acreditacion en ID: ${data.topDirectTopUp.avgTime}
Tasa de Exito de Envio: ${data.topDirectTopUp.successRate}
Subproducto mas Rentable: ${data.mostProfitablePackage.name}
Margen Sugerido: ${data.mostProfitablePackage.margin}
Horario Pico de Flujo: ${data.peakHours.badge}
========================================================================
`;

    downloadCsv(csvContent, `GAMER_VAULT_CIERRE_CAJA_${period.toUpperCase()}_${dateStr}.csv`);
  };

  return {
    period,
    setPeriod,
    resaleMarginPercent,
    setResaleMarginPercent,
    data,
    netProfitEstimated,
    grossIncomeEstimated,
    maxVal,
    handleExportCashClose
  };
};

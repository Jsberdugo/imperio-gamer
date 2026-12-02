import React from 'react';
import type { AnalyticsPeriodData } from '@/features/statistics/datos';
import { DualBar } from '@/features/statistics/components/DualBar';

interface DualBarChartProps {
  data: AnalyticsPeriodData;
  maxVal: number;
}

export const DualBarChart: React.FC<DualBarChartProps> = ({
  data,
  maxVal
}) => {
  return (
    <div className="pt-4 pb-2">
      <div className="h-64 sm:h-72 w-full flex items-end justify-between gap-2 sm:gap-4 px-2">
        {data.chartPoints.map((point, idx) => {
          const balanceHeightPercent = Math.min((point.balance / maxVal) * 100, 100);
          const binanceHeightPercent = Math.min((point.binance / maxVal) * 100, 100);

          return (
            <DualBar
              key={idx}
              point={point}
              balanceHeightPercent={balanceHeightPercent}
              binanceHeightPercent={binanceHeightPercent}
            />
          );
        })}
      </div>
    </div>
  );
};

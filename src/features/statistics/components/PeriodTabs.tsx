import React from 'react';

interface PeriodTabsProps {
  period: "daily" | "weekly" | "monthly" | "annual";
  setPeriod: React.Dispatch<React.SetStateAction<"daily" | "weekly" | "monthly" | "annual">>;
}

export const PeriodTabs: React.FC<PeriodTabsProps> = ({
  period,
  setPeriod
}) => {
  return (
    <div className="flex items-center p-1 rounded-xl bg-[#220409] border border-white/15 shadow-inner">
      {(['daily', 'weekly', 'monthly', 'annual'] as const).map((pKey) => {
        const labels = {
          daily: 'Diario',
          weekly: 'Semanal',
          monthly: 'Mensual',
          annual: 'Anual'
        };
        const isActive = period === pKey;
        return (
          <button
            key={pKey}
            onClick={() => setPeriod(pKey)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              isActive
                ? 'bg-[#FFD700] text-[#1A0407] shadow-md font-black'
                : 'text-[#E2E8F0]/70 hover:text-white'
            }`}
          >
            {labels[pKey]}
          </button>
        );
      })}
    </div>
  );
};

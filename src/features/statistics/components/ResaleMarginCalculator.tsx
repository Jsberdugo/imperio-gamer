import React from 'react';
import { Calculator } from 'lucide-react';

interface ResaleMarginCalculatorProps {
  setResaleMarginPercent: React.Dispatch<React.SetStateAction<number>>;
  resaleMarginPercent: number;
}

export const ResaleMarginCalculator: React.FC<ResaleMarginCalculatorProps> = ({
  setResaleMarginPercent,
  resaleMarginPercent
}) => {
  return (
    <div className="my-2 p-3 rounded-xl bg-[#0D160E] border border-emerald-500/30 space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label className="text-[11px] font-bold text-emerald-200 flex items-center gap-1.5">
          <Calculator className="w-3.5 h-3.5 text-emerald-400" />
          <span>Calculadora: Mi % de ganancia al revender en mostrador:</span>
        </label>

        {/* Quick Margin Pills + Editable Input */}
        <div className="flex items-center gap-1.5">
          {[10, 15, 20, 25].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setResaleMarginPercent(pct)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                resaleMarginPercent === pct
                  ? 'bg-emerald-400 text-[#0D160E] font-black'
                  : 'bg-white/10 text-emerald-200 hover:bg-white/20'
              }`}
            >
              {pct}%
            </button>
          ))}
          <div className="flex items-center bg-[#1A0407] rounded-md border border-emerald-500/40 px-1.5 py-0.5">
            <input
              type="number"
              min="1"
              max="100"
              value={resaleMarginPercent}
              onChange={(e) => setResaleMarginPercent(Math.max(1, parseFloat(e.target.value) || 0))}
              className="w-8 bg-transparent text-xs font-mono font-bold text-emerald-300 text-right outline-none"
            />
            <span className="text-[10px] text-emerald-400 ml-0.5">%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Check, Copy, FileSpreadsheet } from 'lucide-react';
import type { PinCodeItem } from '@/types';

interface PurchasePinsProps {
  pins: PinCodeItem[];
  copyAllPins: () => void;
  copiedAll: boolean;
  exportOrderPins: () => void;
  copyPin: (code: string, index: number) => void;
  copiedPinIndex: number | null;
}

export const PurchasePins: React.FC<PurchasePinsProps> = ({
  pins,
  copyAllPins,
  copiedAll,
  exportOrderPins,
  copyPin,
  copiedPinIndex
}) => {
  return (
    <div className="space-y-3 font-mono">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-bold text-white font-sans">
          Códigos entregados ({pins.length})
        </span>
        <div className="flex items-center gap-2 font-sans">
          <button
            type="button"
            onClick={copyAllPins}
            className="px-2.5 py-1 rounded-lg bg-[#161b26] hover:bg-[#1c2230] text-[#d4a843] text-xs font-bold border border-[#d4a843]/30 flex items-center gap-1"
          >
            {copiedAll ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedAll ? '¡Copiados!' : 'Copiar todos'}</span>
          </button>
          <button
            type="button"
            onClick={exportOrderPins}
            className="px-2.5 py-1 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 text-xs font-bold border border-emerald-500/30 flex items-center gap-1"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Exportar a Excel</span>
          </button>
        </div>
      </div>

      <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
        {pins.map((pin, idx) => (
          <div
            key={`${pin.code}-${idx}`}
            className="p-3 rounded-xl bg-[#090b0f] border border-[#d4a843]/15 flex items-center justify-between gap-3"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-bold text-[#d4a843] tracking-wider select-all break-all">
                {pin.code}
              </p>
              {(pin.denomination || pin.expires) && (
                <p className="text-[10px] text-[#f0ede6]/60 truncate">
                  {pin.denomination}
                  {pin.denomination && pin.expires ? ' • ' : ''}
                  {pin.expires ? `Vence: ${pin.expires}` : ''}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => copyPin(pin.code, idx)}
              className="px-2.5 py-1 rounded-lg bg-[#161b26] hover:bg-[#d4a843] text-white hover:text-[#090b0f] text-xs font-sans font-bold transition-all shrink-0 flex items-center gap-1"
            >
              {copiedPinIndex === idx ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedPinIndex === idx ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

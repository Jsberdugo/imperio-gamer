import React from 'react';
import { X } from 'lucide-react';
import type { PurchaseOrder } from '@/types';
import { PurchaseDetailHeader } from '@/features/purchases/components/PurchaseDetailHeader';
import { PurchasePins } from '@/features/purchases/components/PurchasePins';
import { PurchaseInstructions } from '@/features/purchases/components/PurchaseInstructions';
import { OrderStatusBadge } from '@/features/purchases/components/OrderStatusBadge';

interface PurchaseDetailModalProps {
  order: PurchaseOrder;
  onClose: () => void;
  /** Instrucciones del juego; `undefined` mientras no hay (se dice «Sin instrucciones»). */
  instructions?: string | null;
  isLoadingInstructions?: boolean;
  copyAllPins: () => void;
  copiedAll: boolean;
  exportOrderPins: () => void;
  copyPin: (code: string, index: number) => void;
  copiedPinIndex: number | null;
}

export const PurchaseDetailModal: React.FC<PurchaseDetailModalProps> = ({
  order,
  onClose,
  instructions,
  isLoadingInstructions = false,
  copyAllPins,
  copiedAll,
  exportOrderPins,
  copyPin,
  copiedPinIndex
}) => {
  const pins = order.pins ?? [];
  const hasPins = pins.length > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Compra ${order.id}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-gradient-to-b from-[#10141c] via-[#10141c] to-[#090b0f] border border-[#d4a843]/40 shadow-2xl p-5 sm:p-6 space-y-5 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/50 border border-[#d4a843]/25 text-white/80 hover:text-white flex items-center justify-center"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" />
        </button>

        <PurchaseDetailHeader order={order} />

        {order.type === 'pins' && (
          <PurchaseInstructions text={instructions} isLoading={isLoadingInstructions} />
        )}

        {hasPins ? (
          <PurchasePins
            pins={pins}
            copyAllPins={copyAllPins}
            copiedAll={copiedAll}
            exportOrderPins={exportOrderPins}
            copyPin={copyPin}
            copiedPinIndex={copiedPinIndex}
          />
        ) : (
          <div className="p-4 rounded-2xl bg-[#090b0f] border border-[#d4a843]/15 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#f0ede6]/60">Estado:</span>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-[#f0ede6]/70">Esta compra todavía no tiene pines asignados.</p>
            {order.statusMessage && (
              <p className="text-[11px] text-[#f0ede6]/70">{order.statusMessage}</p>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 text-xs font-mono">
          <span className="text-[#f0ede6]/60">Monto pagado</span>
          <span className="font-bold text-[#d4a843]">{order.amountPaid}</span>
        </div>

        <div className="text-right pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#d4a843] text-[#090b0f] font-black text-xs hover:bg-[#f0d58a] transition-all"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

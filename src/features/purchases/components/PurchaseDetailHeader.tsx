import React from 'react';
import { Gamepad2 } from 'lucide-react';
import type { PurchaseOrder } from '@/types';

interface PurchaseDetailHeaderProps {
  order: PurchaseOrder;
}

export const PurchaseDetailHeader: React.FC<PurchaseDetailHeaderProps> = ({
  order
}) => {
  return (
    <div className="flex items-center gap-3 pb-3 border-b border-[#d4a843]/15">
      {order.productIcon ? (
        <img
          src={order.productIcon}
          alt={order.productName}
          className="w-12 h-12 rounded-xl object-cover border border-[#d4a843]/40"
        />
      ) : (
        <span className="w-12 h-12 rounded-xl border border-[#d4a843]/40 bg-[#10141c] flex items-center justify-center">
          <Gamepad2 className="w-6 h-6 text-[#d4a843]/50" />
        </span>
      )}
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="text-base font-bold text-white break-words">{order.productName}</h3>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#d4a843]/20 text-[#d4a843]">
            {order.id}
          </span>
        </div>
        {order.groupName && (
          <p className="text-[11px] text-[#f0ede6]/70 mt-0.5">{order.groupName}</p>
        )}
        <p className="text-xs text-[#f0ede6]/60 font-mono mt-0.5">
          {order.date} • Pagado vía {order.paymentMethod === 'balance' ? 'Saldo' : 'Binance Pay'}
        </p>
      </div>
    </div>
  );
};

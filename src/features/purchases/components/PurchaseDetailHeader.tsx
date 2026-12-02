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
    <div className="flex items-center gap-3 pb-3 border-b border-white/10">
      {order.productIcon ? (
        <img
          src={order.productIcon}
          alt={order.productName}
          className="w-12 h-12 rounded-xl object-cover border border-[#FFD700]/40"
        />
      ) : (
        <span className="w-12 h-12 rounded-xl border border-[#FFD700]/40 bg-[#24050A] flex items-center justify-center">
          <Gamepad2 className="w-6 h-6 text-[#FFD700]/50" />
        </span>
      )}
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="text-base font-bold text-white break-words">{order.productName}</h3>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#FFD700]/20 text-[#FFD700]">
            {order.id}
          </span>
        </div>
        {order.groupName && (
          <p className="text-[11px] text-[#E2E8F0]/70 mt-0.5">{order.groupName}</p>
        )}
        <p className="text-xs text-[#E2E8F0]/60 font-mono mt-0.5">
          {order.date} • Pagado vía {order.paymentMethod === 'balance' ? 'Saldo' : 'Binance Pay'}
        </p>
      </div>
    </div>
  );
};

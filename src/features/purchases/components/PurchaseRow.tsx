import React from 'react';
import { Wallet, QrCode, ChevronRight, Gamepad2, Clock } from 'lucide-react';
import type { PurchaseOrder } from '@/types';
import { OrderStatusBadge } from '@/features/purchases/components/OrderStatusBadge';

interface PurchaseRowProps {
  order: PurchaseOrder;
  onSelectOrder: (order: PurchaseOrder) => void;
}

const ProductIcon: React.FC<{ order: PurchaseOrder }> = ({ order }) =>
  order.productIcon ? (
    <img
      src={order.productIcon}
      alt=""
      className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/10"
    />
  ) : (
    <span className="w-8 h-8 rounded-lg shrink-0 border border-white/10 bg-[#24050A] flex items-center justify-center">
      <Gamepad2 className="w-4 h-4 text-[#FFD700]/50" />
    </span>
  );

const MethodLabel: React.FC<{ order: PurchaseOrder }> = ({ order }) =>
  order.paymentMethod === 'balance' ? (
    <span className="inline-flex items-center gap-1 text-[11px] text-[#E2E8F0]">
      <Wallet className="w-3.5 h-3.5 text-[#FFD700]" /> Saldo
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[11px] text-[#F5B041]">
      <QrCode className="w-3.5 h-3.5" /> Binance
    </span>
  );

const UpdateChip: React.FC<{ label?: string | null }> = ({ label }) =>
  label ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/60 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-200">
      <Clock className="w-3 h-3" />
      {label}
    </span>
  ) : null;

/** Fila de la tabla (pantallas medianas y grandes). */
export const PurchaseRow: React.FC<PurchaseRowProps> = ({ order, onSelectOrder }) => {
  return (
    <tr
      className="hover:bg-[#330A10]/70 transition-colors cursor-pointer"
      onClick={() => onSelectOrder(order)}
    >
      <td className="py-3 px-4 font-bold text-[#FFD700]">{order.id}</td>
      <td className="py-3 px-4 text-[#E2E8F0]/70 whitespace-nowrap">{order.date}</td>
      <td className="py-3 px-4 font-sans">
        <div className="flex items-center gap-2">
          <ProductIcon order={order} />
          <div className="min-w-0">
            <p className="font-bold text-white truncate max-w-[200px]">{order.productName}</p>
            {order.groupName && (
              <p className="text-[10px] text-[#E2E8F0]/60 truncate max-w-[200px]">{order.groupName}</p>
            )}
          </div>
        </div>
      </td>
      <td className="py-3 px-4 text-[#E2E8F0]/80">{order.quantity ?? '—'}</td>
      <td className="py-3 px-4 font-sans">
        <MethodLabel order={order} />
      </td>
      <td className="py-3 px-4 text-right font-bold text-[#FFD700] whitespace-nowrap">{order.amountPaid}</td>
      <td className="py-3 px-4 font-sans">
        <div className="flex flex-col items-start gap-1">
          <OrderStatusBadge status={order.status} />
          <UpdateChip label={order.updateLabel} />
        </div>
      </td>
      <td className="py-3 px-4 text-center">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectOrder(order);
          }}
          className="px-2.5 py-1 rounded-lg bg-[#330A10] hover:bg-[#4D0F18] text-[#FFD700] border border-[#FFD700]/30 text-[11px] font-sans font-bold inline-flex items-center gap-1 transition-colors"
        >
          <span>Ver pines</span>
          <ChevronRight className="w-3 h-3" />
        </button>
      </td>
    </tr>
  );
};

/** Tarjeta de la misma compra (móvil): la tabla no cabe en 375 px sin scroll horizontal. */
export const PurchaseCard: React.FC<PurchaseRowProps> = ({ order, onSelectOrder }) => {
  return (
    <button
      type="button"
      onClick={() => onSelectOrder(order)}
      className="w-full text-left p-4 rounded-2xl bg-[#220409] border border-white/15 hover:border-[#FFD700]/40 transition-colors space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <ProductIcon order={order} />
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{order.productName}</p>
            <p className="text-[11px] text-[#E2E8F0]/60 truncate">
              {order.groupName ? `${order.groupName} · ` : ''}#{order.id}
            </p>
          </div>
        </div>
        <span className="text-sm font-black font-mono text-[#FFD700] whitespace-nowrap">{order.amountPaid}</span>
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <OrderStatusBadge status={order.status} />
          <UpdateChip label={order.updateLabel} />
        </div>
        <MethodLabel order={order} />
      </div>

      <p className="text-[11px] text-[#E2E8F0]/60 font-mono">
        {order.date}
        {order.quantity !== undefined ? ` · ${order.quantity} ud.` : ''}
      </p>
    </button>
  );
};

import React from 'react';
import type { PurchaseOrder } from '@/types';
import { PurchaseCard, PurchaseRow } from '@/features/purchases/components/PurchaseRow';

interface PurchasesTableProps {
  orders: PurchaseOrder[];
  isLoading?: boolean;
  /** Mensaje cuando no hay filas. */
  emptyMessage: string;
  onSelectOrder: (order: PurchaseOrder) => void;
}

export const PurchasesTable: React.FC<PurchasesTableProps> = ({
  orders,
  isLoading = false,
  emptyMessage,
  onSelectOrder
}) => {
  if (orders.length === 0) {
    return (
      <div className="rounded-2xl bg-[#10141c] border border-[#d4a843]/20 py-12 px-4 text-center text-xs text-[#f0ede6]/60">
        {isLoading ? 'Cargando...' : emptyMessage}
      </div>
    );
  }

  return (
    <>
      <div className="md:hidden space-y-3">
        {orders.map((order) => (
          <PurchaseCard key={order.id} order={order} onSelectOrder={onSelectOrder} />
        ))}
      </div>

      <div className="hidden md:block rounded-2xl overflow-hidden shadow-2xl bg-[#10141c]/90 border border-[#d4a843]/25">
        <table className="w-full text-left text-xs font-mono">
          <thead className="text-[#8a8fa0] uppercase tracking-widest text-[10px] border-b border-[#d4a843]/15 font-sans" style={{ background: "rgba(16,20,28,0.9)" }}>
            <tr>
              <th className="py-3 px-4">Orden</th>
              <th className="py-3 px-4">Fecha</th>
              <th className="py-3 px-4">Producto</th>
              <th className="py-3 px-4">Cant.</th>
              <th className="py-3 px-4">Método</th>
              <th className="py-3 px-4 text-right">Monto pagado</th>
              <th className="py-3 px-4">Estado</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-[#f0ede6]">
            {orders.map((order) => (
              <PurchaseRow key={order.id} order={order} onSelectOrder={onSelectOrder} />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

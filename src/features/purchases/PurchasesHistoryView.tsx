import React from 'react';
import { ShoppingBag } from 'lucide-react';
import type { PurchaseOrder } from '@/types';
import {
  PurchasesFilters,
  type FilterOption
} from '@/features/purchases/components/PurchasesFilters';
import {
  PurchasesTotals,
  type PurchasesTotalsData
} from '@/features/purchases/components/PurchasesTotals';
import { PurchasesTable } from '@/features/purchases/components/PurchasesTable';
import { PurchaseDetailModal } from '@/features/purchases/components/PurchaseDetailModal';
import { Pagination } from '@/components/widgets/Pagination';

interface PurchasesHistoryViewProps {
  /** La página actual, ya filtrada y paginada por el backend. */
  orders: PurchaseOrder[];
  isLoading?: boolean;
  /** Fallo al cargar: se pinta en lugar de la lista. */
  errorMessage?: string | null;

  searchQuery: string;
  onSearchChange: (value: string) => void;
  gameOptions: FilterOption[];
  gameId: string;
  onGameChange: (value: string) => void;
  productOptions: FilterOption[];
  productId: string;
  onProductChange: (value: string) => void;
  statusOptions: FilterOption[];
  status: string;
  onStatusChange: (value: string) => void;
  date: string;
  onDateChange: (value: string) => void;
  hasFilters: boolean;
  onClearFilters: () => void;

  /** Solo si el backend los manda. */
  totals?: PurchasesTotalsData | null;
  /** «N compras con estos filtros»: solo si llegan los totales. */
  summary?: string;

  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;

  /** Nunca compró nada. */
  isEmpty: boolean;
  onBrowseCatalog: () => void;

  selectedOrder: PurchaseOrder | null;
  onSelectOrder: (order: PurchaseOrder | null) => void;
  instructions?: string | null;
  isLoadingInstructions?: boolean;
  copiedPinIndex: number | null;
  copiedAll: boolean;
  onCopyPin: (code: string, index: number) => void;
  onCopyAllPins: () => void;
  onExportOrderPins: () => void;
}

export const PurchasesHistoryView: React.FC<PurchasesHistoryViewProps> = ({
  orders,
  isLoading = false,
  errorMessage,
  searchQuery,
  onSearchChange,
  gameOptions,
  gameId,
  onGameChange,
  productOptions,
  productId,
  onProductChange,
  statusOptions,
  status,
  onStatusChange,
  date,
  onDateChange,
  hasFilters,
  onClearFilters,
  totals,
  summary,
  page,
  pageCount,
  onPageChange,
  isEmpty,
  onBrowseCatalog,
  selectedOrder,
  onSelectOrder,
  instructions,
  isLoadingInstructions,
  copiedPinIndex,
  copiedAll,
  onCopyPin,
  onCopyAllPins,
  onExportOrderPins
}) => {
  return (
    <div className="space-y-6">
      <PurchasesFilters
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        gameOptions={gameOptions}
        gameId={gameId}
        onGameChange={onGameChange}
        productOptions={productOptions}
        productId={productId}
        onProductChange={onProductChange}
        statusOptions={statusOptions}
        status={status}
        onStatusChange={onStatusChange}
        date={date}
        onDateChange={onDateChange}
        hasFilters={hasFilters}
        onClear={onClearFilters}
        summary={summary}
      />

      {errorMessage ? (
        <div role="alert" className="p-5 rounded-2xl bg-rose-950/60 border border-rose-500/30 text-sm text-rose-200">
          {errorMessage}
        </div>
      ) : isEmpty ? (
        <div className="py-14 text-center rounded-3xl bg-[#10141c] border border-[#d4a843]/20 p-8">
          <ShoppingBag className="w-12 h-12 text-[#d4a843]/40 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">Aún no tienes compras</h3>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-4 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a843] to-[#a07020] text-[#090b0f] text-xs font-black"
          >
            Ver el catálogo
          </button>
        </div>
      ) : (
        <>
          <PurchasesTable
            orders={orders}
            isLoading={isLoading}
            emptyMessage="Ninguna compra coincide con los filtros. Prueba con otros o quítalos para ver tu historial completo."
            onSelectOrder={onSelectOrder}
          />

          <Pagination
            page={page}
            pageCount={pageCount}
            onPageChange={onPageChange}
            disabled={isLoading}
          />
        </>
      )}

      {totals && <PurchasesTotals totals={totals} hasFilters={hasFilters} />}

      {selectedOrder && (
        <PurchaseDetailModal
          order={selectedOrder}
          onClose={() => onSelectOrder(null)}
          instructions={instructions}
          isLoadingInstructions={isLoadingInstructions}
          copyAllPins={onCopyAllPins}
          copiedAll={copiedAll}
          exportOrderPins={onExportOrderPins}
          copyPin={onCopyPin}
          copiedPinIndex={copiedPinIndex}
        />
      )}
    </div>
  );
};

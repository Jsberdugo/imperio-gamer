import { useState } from "react";
import { toast } from "sonner";

import type { OrderStatus, PurchaseOrder } from "@/types";
import { PurchasesHeader } from "@/features/purchases/components/PurchasesHeader";
import {
  PurchasesTabs,
  type PurchasesTab,
} from "@/features/purchases/components/PurchasesTabs";
import { PurchasesHistoryView } from "@/features/purchases/PurchasesHistoryView";
import { HistorialRecargas } from "../components/recargas/HistorialRecargas";
import { formatAmount, useHistorialCompras } from "../hooks/useHistorialCompras";
import { useRecargasHabilitadas } from "../hooks/useRecargasHabilitadas";
import { getRecentUpdateLabel } from "../lib/sales";
import { useTiendaFeatures } from "../lib/tienda";

/** Mismos valores que el enum `SaleStatus` del backend, para el filtro. */
const ESTADO_OPTIONS = [
  { value: "COMPLETADO", label: "Completado" },
  { value: "EN_PROCESO", label: "En proceso" },
  { value: "PENDIENTE_PAGO", label: "Pendiente de pago" },
  { value: "CANCELADA", label: "Cancelado" },
  { value: "DEVUELTO", label: "Devuelto" },
];

const ESTADOS_CONOCIDOS: OrderStatus[] = [
  "PENDIENTE_PAGO",
  "EN_PROCESO",
  "PENDIENTE_PROVEEDOR",
  "EN_REVISION",
  "COMPLETADO",
  "FALLIDO",
  "CANCELADA",
  "DEVUELTO",
];

function estadoDe(raw: string): OrderStatus {
  const e = (raw || "").toUpperCase().trim();
  if (e === "CANCELADO") return "CANCELADA";
  return (ESTADOS_CONOCIDOS as string[]).includes(e)
    ? (e as OrderStatus)
    : "DESCONOCIDO";
}

type OrdenHook = ReturnType<typeof useHistorialCompras>["orders"][number];

const fechaVence = (iso?: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString("es-VE", { timeZone: "America/Caracas" });
};

/** Una compra del hook → la fila del diseño. No toca precios: `totalLabel` ya viene formateado. */
function aOrden(o: OrdenHook): PurchaseOrder {
  return {
    id: o.id,
    date: o.dateLabel,
    productName: o.product,
    groupName: o.productGroup,
    quantity: o.quantity,
    type: "pins",
    paymentMethod:
      (o.rawSale.paymentMethod || "").trim().toUpperCase() === "BINANCE"
        ? "binance"
        : "balance",
    amountPaid: o.totalLabel,
    status: estadoDe(o.statusRaw),
    updateLabel: getRecentUpdateLabel(o.rawSale),
    pins: (o.rawSale.pins || [])
      .filter((p) => !!p.codigo)
      .map((p) => ({ code: p.codigo, expires: fechaVence(p.fechaExpiracion) })),
  };
}

const COPIADO_MS = 1800;

/** Copia al portapapeles y avisa si el navegador lo impide; `true` si se copió. */
async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    toast.error("No se pudo copiar. Selecciona el código y cópialo a mano.");
    return false;
  }
}

export function PurchaseHistory() {
  const h = useHistorialCompras();
  const recargasOn = useRecargasHabilitadas(true);
  const features = useTiendaFeatures();

  const [pestana, setPestana] = useState<PurchasesTab>("pins");
  const [seleccion, setSeleccion] = useState<PurchaseOrder | null>(null);
  const [copiadoPin, setCopiadoPin] = useState<number | null>(null);
  const [copiadoTodos, setCopiadoTodos] = useState(false);

  // Si las recargas se apagan estando en su pestaña, se vuelve a la de pines.
  const activa: PurchasesTab = recargasOn ? pestana : "pins";

  const orders = h.orders.map(aOrden);

  const elegir = (orden: PurchaseOrder | null) => {
    setSeleccion(orden);
    setCopiadoPin(null);
    setCopiadoTodos(false);
    if (!orden) return;
    // El Excel y las instrucciones del modal salen del estado del hook.
    h.setSelectedCodes((orden.pins ?? []).map((p) => p.code));
    void h.resolveGroupByName(orden.groupName ?? "");
  };

  const copiarPin = async (codigo: string, indice: number) => {
    if (!(await copiar(codigo))) return;
    setCopiadoPin(indice);
    window.setTimeout(() => setCopiadoPin(null), COPIADO_MS);
  };

  const copiarTodos = async () => {
    if (!(await copiar(h.selectedCodes.join("\n")))) return;
    setCopiadoTodos(true);
    window.setTimeout(() => setCopiadoTodos(false), COPIADO_MS);
  };

  const totales = h.totales
    ? {
        purchases: h.totales.compras,
        completed: h.totales.completadas,
        units: h.totales.unidades,
        spent: h.totales.gastadoPorMoneda.map((g) =>
          formatAmount(g.total, g.currencyCode),
        ),
      }
    : null;

  const resumen = h.totales
    ? `${h.totales.compras} compra${h.totales.compras === 1 ? "" : "s"} ${
        h.hayFiltros ? "con estos filtros" : "en total"
      }`
    : undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <PurchasesHeader />

      <PurchasesTabs
        active={activa}
        onChange={setPestana}
        conRecargas={recargasOn}
        conSaldo={features.saldoEnabled}
      />

      {activa === "direct" ? (
        <HistorialRecargas />
      ) : (
        <PurchasesHistoryView
          orders={orders}
          isLoading={h.cargando}
          errorMessage={!h.cargando ? h.loadError : null}
          searchQuery={h.busqueda}
          onSearchChange={h.setBusqueda}
          gameOptions={h.opciones.juegos.map((g) => ({ value: g.id, label: g.nombre }))}
          gameId={h.filtros.juegoId}
          onGameChange={h.cambiarJuego}
          productOptions={h.productosDelJuego.map((p) => ({ value: p.id, label: p.nombre }))}
          productId={h.filtros.productoId}
          onProductChange={(v) => h.cambiarFiltro("productoId", v)}
          statusOptions={ESTADO_OPTIONS}
          status={h.filtros.estado}
          onStatusChange={(v) => h.cambiarFiltro("estado", v)}
          date={h.filtros.fecha}
          onDateChange={(v) => h.cambiarFiltro("fecha", v)}
          hasFilters={h.hayFiltros}
          onClearFilters={h.clearFilters}
          totals={totales}
          summary={resumen}
          page={h.page}
          pageCount={h.pageCount}
          onPageChange={h.setPage}
          isEmpty={h.sinNada}
          onBrowseCatalog={() => h.navigate("/catalog")}
          selectedOrder={seleccion}
          onSelectOrder={elegir}
          instructions={h.group?.instrucciones}
          isLoadingInstructions={h.loadingGroup}
          copiedPinIndex={copiadoPin}
          copiedAll={copiadoTodos}
          onCopyPin={copiarPin}
          onCopyAllPins={copiarTodos}
          onExportOrderPins={h.generateExcel}
        />
      )}
    </div>
  );
}

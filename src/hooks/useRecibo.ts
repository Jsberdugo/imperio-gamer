// src/hooks/useRecibo.ts
// Logica de pages/Receipt.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { getSaleById, getClientSales, isBinanceCreateSaleResponse, type UserSale } from "../lib/sales";
import { getClientMe } from "../lib/users";
import { getApiError } from "../lib/http";


/* -------------------------------------------------------
 * HELPERS
 * ----------------------------------------------------- */

function upper(v: any) {
  return String(v ?? "")
    .toUpperCase()
    .trim();
}

function toNumberAny(v: any): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function fmtDate(iso?: string) {
  if (!iso) return "-";

  return new Date(iso).toLocaleString("es-CO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mapPaymentLabel(method?: string | null) {
  const m = upper(method);

  if (m === "BINANCE") return "Binance Pay";
  if (m === "CXC") return "Saldo de plataforma";

  return method || "-";
}

/**
 * El recibo recibe la venta por `location.state.sale` desde ProductDetail (forma
 * `UserSale`), pero por robustez aceptamos también una respuesta de creación
 * `{ sale, binance }`.
 */
function normalizeIncomingSale(input: any): UserSale | null {
  if (!input) return null;

  if (isBinanceCreateSaleResponse(input)) {
    return input.sale ?? null;
  }

  if (input && typeof input === "object" && "sale" in input && input.sale) {
    return input.sale as UserSale;
  }

  return input as UserSale;
}

function extractPinsForReceipt(sale: UserSale): string[] {
  return (sale.pins ?? [])
    .map((p) => p?.codigo)
    .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
    .map((c) => c.trim());
}

function adaptSaleToUI(sale: UserSale) {
  return {
    id: sale.referencia || String(sale.id) || "N/A",

    currentDate: fmtDate(sale.createdAt),

    // En este contrato `product.grupo` es el juego y `product.nombre` el paquete.
    product: sale.product?.grupo || sale.product?.nombre || "Producto",

    subproduct: sale.product?.nombre || "Paquete",

    quantity: Math.max(1, Math.floor(toNumberAny(sale.cantidad) || 1)),

    totalPrice: toNumberAny(sale.total),

    currencyCode: sale.currencyCode || "USD",

    paymentMethod: mapPaymentLabel(sale.paymentMethod),

    status: upper(sale.estado || "PENDIENTE"),
  };
}

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function useRecibo() {
  const location = useLocation() as {
    state?: { sale?: any };
  };

  const [loading, setLoading] = useState(false);

  const [sale, setSale] = useState<UserSale | null>(() =>
    normalizeIncomingSale(location.state?.sale),
  );

  const [error, setError] = useState<string | null>(null);

  const [copiedPin, setCopiedPin] = useState<string | null>(null);

  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = () => {
    if (pollTimerRef.current) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  // Los pines de una venta "CLIENTES" se asignan async: mientras esté EN_PROCESO y sin
  // pines, se vuelve a pedir ESA venta.
  //
  // ⚠️ Antes esto bajaba las últimas 50 ventas del usuario —con todos sus pines— y
  // buscaba la suya entre ellas, CADA 4 SEGUNDOS: 50 filas para leer una, y los códigos
  // de las 50 compras más recientes viajando una y otra vez. Ahora es una fila.
  const startPollingIfNeeded = (current: UserSale) => {
    stopPolling();

    const status = upper(current.estado);
    const pins = extractPinsForReceipt(current);

    if (!(status === "EN_PROCESO" && pins.length === 0)) {
      return;
    }

    const saleId = current.id;

    if (saleId == null) return;

    pollTimerRef.current = window.setInterval(async () => {
      try {
        const found = await getSaleById(saleId);

        if (!found) return;

        setSale(found);

        const newPins = extractPinsForReceipt(found);
        const newStatus = upper(found.estado);

        const isFinal = newStatus === "COMPLETADO" || newStatus === "CANCELADA";

        if (isFinal || newPins.length > 0) {
          stopPolling();
        }
      } catch {}
    }, 4000);
  };

  useEffect(() => {
    let mounted = true;

    // Si ProductDetail ya nos pasó la venta, solo arrancamos el polling si aplica.
    if (sale) {
      startPollingIfNeeded(sale);
      return () => {
        mounted = false;
        stopPolling();
      };
    }

    // Fallback (acceso directo a /receipt, sin venta en el state): la última compra.
    // Se pide UNA, que es la que se muestra; antes bajaba 20 para usar la primera.
    (async () => {
      setLoading(true);
      setError(null);

      try {
        const me = await getClientMe();

        const res = await getClientSales(me.id, { page: 1, limit: 1 });

        const items = res.items ?? [];

        if (!items.length) {
          throw new Error("No tienes compras registradas.");
        }

        if (mounted) {
          setSale(items[0]);
          startPollingIfNeeded(items[0]);
        }
      } catch (e: any) {
        if (!mounted) return;

        setError(getApiError(e).message || "No se pudo cargar el recibo.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
      stopPolling();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ui = useMemo(() => {
    return sale ? adaptSaleToUI(sale) : null;
  }, [sale]);

  const pins = useMemo(() => {
    return sale ? extractPinsForReceipt(sale) : [];
  }, [sale]);

  const handleCopyPin = async (pin: string) => {
    const ok = await copyToClipboard(pin);

    if (!ok) return;

    setCopiedPin(pin);

    setTimeout(() => {
      setCopiedPin(null);
    }, 1200);
  };

  return {
    loading,
    error,
    copiedPin,
    ui,
    pins,
    handleCopyPin,
  };
}

// src/hooks/useHistorialCompras.ts
// Logica de pages/PurchaseHistory.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
//
// Historial de compras del cliente.
//
// ⚠️ ANTES esta pantalla bajaba `limit: 500` de una sola vez y filtraba y paginaba EN EL
// NAVEGADOR. Pasadas las 500 compras el historial dejaba de mostrar las más viejas, las
// tarjetas del pie decían 500 y nada avisaba — el mismo defecto que el monorepo ya había
// corregido en los historiales de saldo y de inventario. Ahora el filtrado, el orden, la
// paginación y los totales los resuelve el BACKEND (`GET /sales/client/:id`), así que la
// pantalla es honesta con cualquier cantidad de compras.
//
// ⚠️ Los desplegables de juego y producto NO se arman con las filas visibles: eso solo
// ofrecería lo que entró en la página actual. Salen de
// `GET /sales/client/:id/filter-options`, que lista lo que ESE cliente compró alguna vez.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { getClientMe } from "../lib/users";
import { getClientSales, getClientSalesFilterOptions, type ClientSalesFilterOptions, type ClientSalesTotales, type UserSale } from "../lib/sales";
import { esMantenimiento, getApiError } from "../lib/http";
import { getProductGroups, type ProductGroup } from "../lib/productGroups";


/* =========================================================
   UI TYPES
========================================================= */

export type OrderStatusUi =
  | "Completado"
  | "Pendiente"
  | "Cancelado"
  | "Devuelto"
  | "En proceso"
  | "Desconocido";

interface OrderUI {
  id: string;

  dateLabel: string;

  product: string;

  productGroup: string;

  quantity: number;

  method: string;

  totalLabel: string;

  status: OrderStatusUi;

  statusRaw: string;

  codes: string[];

  rawSale: UserSale;
}

/* =========================================================
   CONSTANTS
========================================================= */

const VE_TZ = "America/Caracas";

const PAGE_SIZE = 5;

/** Espera antes de consultar lo que se está tecleando. */
const BUSQUEDA_DEBOUNCE_MS = 400;

const SIN_FILTROS = {
  juegoId: "",
  productoId: "",
  estado: "",
  fecha: "",
};

/* =========================================================
   HELPERS
========================================================= */

function toCaracasDmy(iso: string): string {
  const d = new Date(iso);

  if (Number.isNaN(d.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("es-VE", {
    timeZone: VE_TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

function mapStatusToUi(estadoRaw: string): OrderStatusUi {
  const e = (estadoRaw || "").toUpperCase().trim();

  switch (e) {
    case "COMPLETADO":
      return "Completado";

    case "PENDIENTE_PAGO":
      return "Pendiente";

    case "EN_PROCESO":
      return "En proceso";

    case "CANCELADA":
    case "CANCELADO":
      return "Cancelado";

    case "DEVUELTO":
      return "Devuelto";

    default:
      return "Desconocido";
  }
}

function methodLabel(methodRaw: string | null | undefined) {
  const m = (methodRaw || "").trim().toUpperCase();

  // Binance queda soportado
  if (m === "BINANCE") {
    return "Binance";
  }

  if (m === "CXC") {
    return "USD";
  }

  return methodRaw || "Desconocido";
}

export function formatAmount(total: string, currencyCode: string) {
  const num = Number(total);

  const raw = (currencyCode || "USD").toUpperCase();

  if (!Number.isFinite(num)) {
    return `${total} ${raw}`.trim();
  }

  const code = /^[A-Z]{3}$/.test(raw) ? raw : "USD";

  try {
    return new Intl.NumberFormat("es-VE", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${num.toFixed(2)} ${raw}`.trim();
  }
}

function formatDisplayTotal(sale: UserSale) {
  const method = (sale.paymentMethod || "").trim().toUpperCase();

  if (method === "CXC") {
    const num = Number(sale.total);

    const nice = Number.isFinite(num)
      ? num.toLocaleString("es-VE")
      : sale.total;

    return `${nice} USD`;
  }

  // Binance soportado internamente
  return formatAmount(sale.total, sale.currencyCode);
}

function toOrderUI(sale: UserSale): OrderUI {
  const codes = (sale.pins || []).map((p) => p.codigo).filter(Boolean);

  return {
    id: String(sale.id),

    dateLabel: toCaracasDmy(sale.createdAt),

    product: sale.product?.nombre ?? "—",

    productGroup: sale.product?.grupo ?? "—",

    quantity: sale.cantidad ?? 0,

    method: methodLabel(sale.paymentMethod),

    totalLabel: formatDisplayTotal(sale),

    status: mapStatusToUi(sale.estado),

    statusRaw: sale.estado,

    codes,

    rawSale: sale,
  };
}

export function useHistorialCompras() {
  const location = useLocation();

  const navigate = useNavigate();

  /* =========================================================
     QUERY PARAMS
  ========================================================= */

  const qs = useMemo(
    () => new URLSearchParams(location.search),
    [location.search],
  );

  const qsSaleId = useMemo(() => {
    const v = qs.get("saleId");

    if (!v) return null;

    const n = Number(String(v).match(/\d+/)?.[0] ?? "");

    return Number.isFinite(n) ? n : null;
  }, [qs]);

  /* =========================================================
     STATES
  ========================================================= */

  const [clienteId, setClienteId] = useState<string | null>(null);

  // Lo que se teclea y lo que de verdad se consulta: el texto espera el debounce para no
  // disparar una petición por tecla.
  const [busqueda, setBusqueda] = useState("");

  const [busquedaAplicada, setBusquedaAplicada] = useState("");

  const [filtros, setFiltros] = useState(SIN_FILTROS);

  const [page, setPage] = useState(1);

  const [orders, setOrders] = useState<OrderUI[]>([]);

  const [pageCount, setPageCount] = useState(1);

  const [totales, setTotales] = useState<ClientSalesTotales | null>(null);

  const [opciones, setOpciones] = useState<ClientSalesFilterOptions>({
    juegos: [],
    productos: [],
  });

  const [cargandoSesion, setCargandoSesion] = useState(true);

  const [cargandoPagina, setCargandoPagina] = useState(false);

  const [loadError, setLoadError] = useState<string | null>(null);

  const [openPinsModal, setOpenPinsModal] = useState(false);

  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);

  const [group, setGroup] = useState<ProductGroup | null>(null);

  const [loadingGroup, setLoadingGroup] = useState(false);

  const hayFiltros =
    !!busquedaAplicada ||
    !!filtros.juegoId ||
    !!filtros.productoId ||
    !!filtros.estado ||
    !!filtros.fecha;

  /* =========================================================
     EFFECTS
  ========================================================= */

  // El id del cliente se resuelve UNA sola vez: es lo que identifica el historial y no
  // cambia mientras la pantalla esté montada.
  useEffect(() => {
    let vivo = true;

    (async () => {
      try {
        const me = await getClientMe();

        if (!vivo) return;

        setClienteId(me.id);
      } catch (err) {
        if (!vivo) return;

        setLoadError(
          esMantenimiento(err)
            ? "La tienda está en mantenimiento."
            : getApiError(err).message || "No se pudo cargar tu sesión.",
        );
      } finally {
        if (vivo) setCargandoSesion(false);
      }
    })();

    return () => {
      vivo = false;
    };
  }, []);

  // Opciones de los desplegables: todo lo que el cliente compró alguna vez, no solo lo de
  // la página visible.
  useEffect(() => {
    if (!clienteId) return;

    const ctrl = new AbortController();

    (async () => {
      try {
        const data = await getClientSalesFilterOptions(clienteId, {
          signal: ctrl.signal,
        });

        if (ctrl.signal.aborted) return;

        setOpciones(data);
      } catch {
        // Si falla, los desplegables quedan vacíos y el resto del historial sigue
        // funcionando: son una comodidad, no el dato.
      }
    })();

    return () => {
      ctrl.abort();
    };
  }, [clienteId]);

  useEffect(() => {
    const t = setTimeout(
      () => setBusquedaAplicada(busqueda.trim()),
      BUSQUEDA_DEBOUNCE_MS,
    );

    return () => clearTimeout(t);
  }, [busqueda]);

  // Al cambiar el texto aplicado, volver a la primera página: la página 7 de la búsqueda
  // anterior no significa nada en la nueva.
  const busquedaPrevia = useRef(busquedaAplicada);

  useEffect(() => {
    if (busquedaPrevia.current === busquedaAplicada) return;

    busquedaPrevia.current = busquedaAplicada;

    setPage(1);
  }, [busquedaAplicada]);

  useEffect(() => {
    if (!qsSaleId) return;

    setBusqueda(String(qsSaleId));
  }, [qsSaleId]);

  // La página: una petición por combinación de filtros. `AbortController` para que una
  // respuesta vieja no pise a la nueva al teclear o paginar rápido.
  useEffect(() => {
    if (!clienteId) return;

    const ctrl = new AbortController();

    (async () => {
      try {
        setCargandoPagina(true);

        setLoadError(null);

        const res = await getClientSales(
          clienteId,
          {
            page,
            limit: PAGE_SIZE,
            ...(busquedaAplicada ? { search: busquedaAplicada } : {}),
            ...(filtros.juegoId ? { grupoId: filtros.juegoId } : {}),
            ...(filtros.productoId ? { productoId: filtros.productoId } : {}),
            ...(filtros.estado ? { estado: filtros.estado } : {}),
            ...(filtros.fecha ? { date: filtros.fecha } : {}),
          },
          { signal: ctrl.signal },
        );

        if (ctrl.signal.aborted) return;

        setOrders((res.items || []).map(toOrderUI));

        setPageCount(res.meta?.pageCount || 1);

        setTotales(res.totales ?? null);

        // El backend acota la página al rango real; si la actual se quedó fuera (por
        // ejemplo al filtrar), se vuelve a la última que existe.
        const ultima = res.meta?.pageCount || 1;

        if (page > ultima) setPage(ultima);
      } catch (err) {
        if (ctrl.signal.aborted) return;

        setLoadError(
          esMantenimiento(err)
            ? "La tienda está en mantenimiento."
            : getApiError(err).message || "No se pudo cargar el historial.",
        );
      } finally {
        if (!ctrl.signal.aborted) setCargandoPagina(false);
      }
    })();

    return () => {
      ctrl.abort();
    };
  }, [
    clienteId,
    page,
    busquedaAplicada,
    filtros.juegoId,
    filtros.productoId,
    filtros.estado,
    filtros.fecha,
  ]);

  /* =========================================================
     FILTERS
  ========================================================= */

  // Un producto de otro juego no es una opción válida mientras ese juego esté elegido.
  const productosDelJuego = useMemo(() => {
    if (!filtros.juegoId) return opciones.productos;

    return opciones.productos.filter((p) => p.grupoId === filtros.juegoId);
  }, [opciones.productos, filtros.juegoId]);

  const cambiarJuego = (juegoId: string) => {
    setFiltros((prev) => {
      const sigueValiendo =
        !prev.productoId ||
        !juegoId ||
        opciones.productos.some(
          (p) => p.id === prev.productoId && p.grupoId === juegoId,
        );

      return {
        ...prev,
        juegoId,
        // Si el producto elegido no es de ese juego, dejarlo puesto daría una lista
        // vacía sin que se vea quién la vacía.
        productoId: sigueValiendo ? prev.productoId : "",
      };
    });

    setPage(1);
  };

  const cambiarFiltro = useCallback(
    (clave: keyof typeof SIN_FILTROS, valor: string) => {
      setFiltros((prev) => ({ ...prev, [clave]: valor }));

      setPage(1);
    },
    [],
  );

  const clearFilters = () => {
    setBusqueda("");

    setBusquedaAplicada("");

    busquedaPrevia.current = "";

    setFiltros(SIN_FILTROS);

    setPage(1);
  };

  /* =========================================================
     ACTIONS
  ========================================================= */

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const generateExcel = () => {
    const data = selectedCodes.map((code) => ({
      PIN: code,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Pines");

    XLSX.writeFile(workbook, "pines-compra.xlsx");
  };

  const resolveGroupByName = async (groupName: string) => {
    try {
      setLoadingGroup(true);

      setGroup(null);

      const groups = await getProductGroups();

      const found = groups.find((g) => g.nombre === groupName) || null;

      setGroup(found);
    } catch {
      setGroup(null);
    } finally {
      setLoadingGroup(false);
    }
  };

  const cargando = cargandoSesion || cargandoPagina;

  const sinNada =
    !cargando && !loadError && orders.length === 0 && !hayFiltros;

  const sinResultados =
    !cargando && !loadError && orders.length === 0 && hayFiltros;

  return {
    navigate,
    busqueda,
    setBusqueda,
    filtros,
    page,
    setPage,
    orders,
    pageCount,
    totales,
    opciones,
    cargandoPagina,
    loadError,
    openPinsModal,
    setOpenPinsModal,
    selectedCodes,
    setSelectedCodes,
    group,
    loadingGroup,
    hayFiltros,
    productosDelJuego,
    cambiarJuego,
    cambiarFiltro,
    clearFilters,
    copyText,
    generateExcel,
    resolveGroupByName,
    cargando,
    sinNada,
    sinResultados,
  };
}

// src/hooks/useMyDirectRecharges.ts
//
// Estado del historial de recargas directas del cliente.
//
// ⚠️ Todo el filtrado y el paginado los resuelve el BACKEND: filtrar en el navegador solo
// acotaría las filas ya bajadas, y pasadas las primeras páginas el historial mentiría.

import { useCallback, useEffect, useRef, useState } from "react";

import {
  getMisProductosRecarga,
  getMisRecargas,
  type MiRecargaDirecta,
} from "../lib/directRecharges";
import {
  dateFilterKey,
  emptyDateFilter,
  toDateRangeQuery,
  type DateFilterState,
} from "../lib/dateFilters";
import { esMantenimiento, getApiError } from "../lib/http";

const PAGE_SIZE = 10;

/** Espera antes de consultar lo que se está tecleando. */
const DEBOUNCE_MS = 400;

export interface FiltrosRecargas {
  estado: string;
  productoId: string;
  /** ID de jugador usado en la recarga. */
  cuenta: string;
  fecha: DateFilterState;
}

export const SIN_FILTROS_RECARGAS: FiltrosRecargas = {
  estado: "",
  productoId: "",
  cuenta: "",
  fecha: emptyDateFilter,
};

export function useMyDirectRecharges() {
  const [filtros, setFiltros] = useState<FiltrosRecargas>(SIN_FILTROS_RECARGAS);
  const [cuentaAplicada, setCuentaAplicada] = useState("");

  const [items, setItems] = useState<MiRecargaDirecta[]>([]);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [total, setTotal] = useState(0);

  const [productos, setProductos] = useState<Array<{ id: string; nombre: string }>>(
    [],
  );

  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cambia en cada recarga creada: sirve para que la pantalla pida la lista de nuevo.
  const [version, setVersion] = useState(0);
  const refrescar = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    const t = setTimeout(
      () => setCuentaAplicada(filtros.cuenta.trim()),
      DEBOUNCE_MS,
    );
    return () => clearTimeout(t);
  }, [filtros.cuenta]);

  const fechaKey = dateFilterKey(filtros.fecha);

  // Al cambiar un filtro se vuelve a la primera página: la página 4 del filtro anterior
  // no significa nada en el nuevo.
  const clavePrevia = useRef("");
  const clave = `${cuentaAplicada}|${filtros.estado}|${filtros.productoId}|${fechaKey}`;

  useEffect(() => {
    if (clavePrevia.current === clave) return;
    clavePrevia.current = clave;
    setPage(1);
  }, [clave]);

  const cargar = useCallback(
    async (pagina: number, signal: AbortSignal) => {
      const data = await getMisRecargas(
        {
          page: pagina,
          limit: PAGE_SIZE,
          ...(filtros.estado ? { status: filtros.estado } : {}),
          ...(filtros.productoId
            ? { recargaProductoId: filtros.productoId }
            : {}),
          ...(cuentaAplicada ? { cuenta: cuentaAplicada } : {}),
          ...toDateRangeQuery(filtros.fecha),
        },
        { signal },
      );

      if (signal.aborted) return;

      setItems((prev) =>
        pagina === 1 ? data.items : [...prev, ...data.items],
      );
      setPage(data.meta.page);
      setPageCount(data.meta.pageCount);
      setTotal(data.meta.total);
    },
    // Los filtros entran por su clave: el objeto se recrea en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clave],
  );

  useEffect(() => {
    const ctrl = new AbortController();

    (async () => {
      try {
        setCargando(true);
        setError(null);
        await cargar(1, ctrl.signal);
      } catch (err) {
        if (ctrl.signal.aborted) return;
        setError(
          esMantenimiento(err)
            ? "La tienda está en mantenimiento."
            : getApiError(err).message ||
                "No se pudo cargar el historial de recargas.",
        );
      } finally {
        if (!ctrl.signal.aborted) setCargando(false);
      }
    })();

    return () => ctrl.abort();
  }, [cargar, version]);

  // Las opciones del filtro de producto: lo que ESE cliente recargó alguna vez, no lo
  // que entró en la página visible.
  useEffect(() => {
    const ctrl = new AbortController();

    (async () => {
      try {
        const data = await getMisProductosRecarga({ signal: ctrl.signal });
        if (!ctrl.signal.aborted) setProductos(data);
      } catch {
        // Es una comodidad: si falla, el historial sigue andando sin el desplegable.
      }
    })();

    return () => ctrl.abort();
  }, [version]);

  const cargarMas = useCallback(async () => {
    const ctrl = new AbortController();
    try {
      setCargandoMas(true);
      await cargar(page + 1, ctrl.signal);
    } catch {
      // El error de una página extra no debe borrar lo ya visible.
    } finally {
      setCargandoMas(false);
    }
  }, [cargar, page]);

  return {
    filtros,
    setFiltros,
    items,
    productos,
    total,
    hayMas: page < pageCount,
    cargando,
    cargandoMas,
    error,
    cargarMas,
    refrescar,
  };
}

// src/hooks/useMovimientosSaldo.ts
// Logica de components/saldo/MovimientosSaldo.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
//
// Lo que ENTRÓ y lo que SALIÓ de la billetera del cliente.
//
// ⚠️ Hasta ahora la tienda solo podía mostrar las recargas acreditadas (`token-topups`
// filtra `amount > 0`): el cliente veía lo que le acreditaron y NADA de lo que gastó, así
// que el historial nunca explicaba su saldo.

import { useCallback, useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { etiquetaTipo, getHistorialSaldo, type FilaSaldo } from "../lib/historialCliente";
import { dateFilterKey, type DateFilterState } from "../lib/dateFilters";
import { esMantenimiento, getApiError } from "../lib/http";


const PAGE_SIZE = 20;

export function fechaCorta(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";

  return d.toLocaleString("es-VE", {
    timeZone: "America/Caracas",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export interface MovimientosSaldoProps {
  filtro: DateFilterState;
}

export function useMovimientosSaldo({ filtro }: MovimientosSaldoProps) {
  const [items, setItems] = useState<FilaSaldo[]>([]);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bajando, setBajando] = useState(false);

  const filtroKey = dateFilterKey(filtro);

  const cargar = useCallback(
    async (pagina: number, cancelado: () => boolean) => {
      const data = await getHistorialSaldo(filtro, {
        page: pagina,
        limit: PAGE_SIZE,
      });

      if (cancelado()) return;

      setItems((prev) =>
        pagina === 1 ? data.items : [...prev, ...data.items],
      );
      setPage(data.meta.page);
      setPageCount(data.meta.pageCount);
      setTotal(data.meta.total);
    },
    // El filtro entra por su clave: el objeto se recrea en cada render y dispararía
    // una consulta por tecla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtroKey],
  );

  useEffect(() => {
    let vivo = true;

    (async () => {
      try {
        setCargando(true);
        setError(null);
        await cargar(1, () => !vivo);
      } catch (err) {
        if (!vivo) return;
        setError(
          esMantenimiento(err)
            ? "La tienda está en mantenimiento."
            : getApiError(err).message ||
                "No se pudieron cargar tus movimientos.",
        );
      } finally {
        if (vivo) setCargando(false);
      }
    })();

    return () => {
      vivo = false;
    };
  }, [cargar]);

  const cargarMas = async () => {
    try {
      setCargandoMas(true);
      await cargar(page + 1, () => false);
    } catch (err) {
      toast.error(getApiError(err).message || "No se pudo cargar más.");
    } finally {
      setCargandoMas(false);
    }
  };

  const descargarExcel = async () => {
    try {
      setBajando(true);

      // ⚠️ Pide TODO el filtro, no las filas cargadas: un Excel con solo la primera
      // página se lee como el historial completo.
      const data = await getHistorialSaldo(filtro, { export: true });

      const filas = data.items.map((f) => ({
        Fecha: fechaCorta(f.fecha),
        Tipo: etiquetaTipo(f.tipo),
        Concepto: f.concepto,
        "Monto USD": Number(f.montoUSD),
        Estado: f.estado ?? "",
      }));

      const hoja = XLSX.utils.json_to_sheet(filas);
      const libro = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(libro, hoja, "Movimientos");

      const hoy = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(libro, `movimientos-de-saldo-${hoy}.xlsx`);

      if (data.truncado) {
        // Un Excel al que le faltan filas y no lo dice es peor que no tener Excel.
        toast.warning(
          `El archivo lleva las primeras ${data.limite} filas de ${data.meta.total}. Acotá el periodo para bajar el resto.`,
          { duration: 10000 },
        );
      }
    } catch (err) {
      toast.error(
        getApiError(err).message || "No se pudo generar el archivo.",
      );
    } finally {
      setBajando(false);
    }
  };

  return {
    items,
    page,
    pageCount,
    total,
    cargando,
    cargandoMas,
    error,
    bajando,
    cargarMas,
    descargarExcel,
  };
}

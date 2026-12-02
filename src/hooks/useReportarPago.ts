// src/hooks/useReportarPago.ts
// Logica de components/pagos/ReportarPagoCard.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
//
// "Reportar un pago": el cliente transfirió por fuera y lo informa con su comprobante.
//
// ⚠️ NO se muestra si el backend dice que está apagado o si no hay a dónde pagar: un
// formulario que no puede terminar en nada es peor que no ofrecerlo.
//
// ⚠️ Es el PRIMER `<input type="file">` de esta tienda. No hace falta tocar el cliente
// HTTP: axios pone el boundary del multipart solo.

import { useEffect, useMemo, useRef, useState } from "react";
import { getDestinosPago, getMisPagosReportados, getPagoReportadoConfig, reportarPago, type DestinoPago, type PagoReportado, type PagoReportadoConfig } from "../lib/pagosReportados";
import { getApiError } from "../lib/http";


const MAX_BYTES = 5 * 1024 * 1024;

export function money(v: string | number) {
  const n = Number(v);
  return Number.isFinite(n) ? n.toFixed(2) : "0.00";
}

export function useReportarPago() {
  const [config, setConfig] = useState<PagoReportadoConfig | null>(null);
  const [destinos, setDestinos] = useState<DestinoPago[]>([]);
  const [cargando, setCargando] = useState(true);

  const [destinoId, setDestinoId] = useState<string | null>(null);
  const [monto, setMonto] = useState("");
  const [referencia, setReferencia] = useState("");
  const [fechaPago, setFechaPago] = useState("");
  const [nota, setNota] = useState("");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<PagoReportado | null>(null);

  const [mios, setMios] = useState<PagoReportado[]>([]);
  const [verMios, setVerMios] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      try {
        const [c, d] = await Promise.all([
          getPagoReportadoConfig({ signal: ctrl.signal }),
          getDestinosPago({ signal: ctrl.signal }),
        ]);
        if (ctrl.signal.aborted) return;
        setConfig(c);
        setDestinos(d);
      } catch {
        // Falla CERRADO: sin saber si está habilitado, no se ofrece. Quien decide es
        // el backend, que rechaza el reporte igual.
        if (!ctrl.signal.aborted) setConfig(null);
      } finally {
        if (!ctrl.signal.aborted) setCargando(false);
      }
    })();
    return () => ctrl.abort();
  }, []);

  async function cargarMios() {
    try {
      const page = await getMisPagosReportados({ limit: 10 });
      setMios(page.items);
      setVerMios(true);
    } catch {
      /* si falla, no se abre la lista */
    }
  }

  const destino = useMemo(
    () => destinos.find((d) => d.id === destinoId) ?? null,
    [destinos, destinoId],
  );

  const min = Number(config?.minAmount ?? 0);
  const max = Number(config?.maxAmount ?? 0);
  const montoNum = Number(monto);

  const problema = useMemo(() => {
    if (!destinoId) return "Elige a dónde hiciste el pago";
    if (!monto.trim() || !Number.isFinite(montoNum) || montoNum <= 0)
      return "Escribe el monto que transferiste";
    if (min > 0 && montoNum < min) return `El mínimo es $${money(min)}`;
    if (max > 0 && montoNum > max) return `El máximo es $${money(max)}`;
    if (referencia.trim().length < 2)
      return "Escribe la referencia del pago";
    if (!archivo) return "Adjunta la foto del comprobante";
    if (archivo.size > MAX_BYTES) return "La imagen no puede pasar de 5 MB";
    return null;
  }, [destinoId, monto, montoNum, min, max, referencia, archivo]);

  // 🔴 Candado SINCRONO contra el doble toque: el estado recien se ve en el proximo
  // render, y dos toques seguidos crearian dos pedidos.
  const enCurso = useRef(false);

  async function enviar() {
    if (problema || !archivo || !destinoId || enCurso.current) return;
    enCurso.current = true;
    setEnviando(true);
    setError(null);
    try {
      const creado = await reportarPago({
        destinoId,
        amount: monto.trim(),
        referencia: referencia.trim(),
        fechaPago: fechaPago || undefined,
        notaCliente: nota.trim() || undefined,
        comprobante: archivo,
      });
      setExito(creado);
      // Limpiar para que no se reenvíe el mismo pago por error.
      setMonto("");
      setReferencia("");
      setFechaPago("");
      setNota("");
      setArchivo(null);
      setDestinoId(null);
    } catch (e) {
      setError(getApiError(e).message || "No se pudo reportar el pago.");
    } finally {
      enCurso.current = false;
      setEnviando(false);
    }
  }
  const publicados = destinos.filter((d) => d.dispo);

  return {
    config,
    cargando,
    destinoId,
    setDestinoId,
    monto,
    setMonto,
    referencia,
    setReferencia,
    fechaPago,
    setFechaPago,
    nota,
    setNota,
    archivo,
    setArchivo,
    enviando,
    error,
    setError,
    exito,
    mios,
    verMios,
    fileRef,
    cargarMios,
    destino,
    min,
    max,
    problema,
    enviar,
    publicados,
  };
}

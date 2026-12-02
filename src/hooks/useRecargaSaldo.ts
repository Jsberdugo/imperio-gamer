// src/hooks/useRecargaSaldo.ts
// Logica de pages/Recharge.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { isAuthenticated } from "../lib/session";
import { getClientMe, type ClientPublic } from "../lib/users";
import { getMyTokenRecharges, getTokenRechargeConfig, type TokenRecharge, type TokenRechargeConfig } from "../lib/tokenRecharges";
import { viasDeRecarga } from "../lib/recargaSaldo";
import { getPagoReportadoConfig } from "../lib/pagosReportados";
import { useTiendaFeatures, useWhatsapp } from "../lib/tienda";
import { useMisLimites } from "./useMisLimites";
import { dateFilterKey, emptyDateFilter, toDateRangeQuery, type DateFilterState } from "../lib/dateFilters";


/** Recargas por pagina en el historial. */
const PAGE_SIZE = 20;

export type Vista = "solicitudes" | "movimientos";

/* ---------------- helpers ---------------- */

export function toNumberSafe(value: unknown, fallback = 0) {
  const n =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : fallback;

  return Number.isFinite(n) ? n : fallback;
}

/* ---------------- WHATSAPP ---------------- */

function buildWhatsAppMessage(amount: number, client?: ClientPublic | null) {
  return encodeURIComponent(
    `Hola, quiero solicitar una recarga de saldo:

Cliente: ${client?.nombre_usuario || "N/A"}
Monto: $${amount.toFixed(2)}

Por favor confirmar.`,
  );
}

/** 🔴 El enlace sale del panel (`useWhatsapp`): acá había un número de relleno. */
function openWhatsApp(
  enlace: string,
  amount: number,
  client?: ClientPublic | null,
) {
  const msg = buildWhatsAppMessage(amount, client);
  const url = enlace + (enlace.includes("?") ? "&" : "?") + "text=" + msg;
  window.open(url, "_blank", "noopener,noreferrer");
}

export function useRecargaSaldo() {
  const navigate = useNavigate();
  const user = isAuthenticated();

  // C4: el tope de SALDO. Si ya llego, no tiene sentido que pida una recarga que el
  // backend va a rechazar. Falla abierto, como en la compra.
  const { limites } = useMisLimites(user);

  // Feature flags. ⚠️ `recargaSaldoEnabled` es SOLO la vía de WhatsApp: no decide si se
  // puede recargar, decide si se ofrece ese CTA. Ver el bloque de vías de abajo.
  const features = useTiendaFeatures();
  const whatsapp = useWhatsapp();
  const [configBinance, setConfigBinance] = useState<TokenRechargeConfig | null>(null);

  // 🔴 Las TRES vías, no dos. Antes era `recargaSaldoEnabled || binanceDisponible` y se
  // olvidaba los pagos reportados — y si eso daba falso, esta pantalla rebotaba al home.
  // Con WhatsApp y Binance apagados pero el reporte de pagos encendido, la tarjeta de
  // reportar un pago funcionaba perfecto y era INALCANZABLE: nada llevaba a ella.
  //
  // ⚠️ `recargaBinanceHabilitada` mira el interruptor MAESTRO además de `dispo`: con el
  // maestro apagado hay que esconder Binance aunque `dispo` siga diciendo que sí.
  const [reportadoAbierto, setReportadoAbierto] = useState<boolean | null>(null);
  const vias = viasDeRecarga(
    configBinance,
    reportadoAbierto,
    features.recargaSaldoEnabled,
    features.binancePayEnabled,
  );
  const binanceDisponible = vias.binance;
  const hayAlgunaVia = vias.hay;

  // El subtítulo nombra lo que de verdad hay. Nunca promete una vía apagada.
  const subtitulo = (() => {
    const abiertas: string[] = [];
    if (vias.binance) abiertas.push("Binance");
    if (vias.reportado) abiertas.push("transferencia");
    if (vias.whatsapp) abiertas.push("WhatsApp");
    if (abiertas.length === 0) return "Recarga tu saldo";
    if (abiertas.length === 1) return `Recarga tu saldo por ${abiertas[0]}`;
    return `Recarga tu saldo por ${abiertas.slice(0, -1).join(", ")} o ${abiertas.at(-1)}`;
  })();

  useEffect(() => {
    // ⚠️ No se echa a nadie mientras alguna config no llegó (`null`): con mala conexión
    // rebotaría al home a quien SÍ puede recargar. Ahora son DOS las que hay que esperar.
    if (!features.saldoEnabled) {
      navigate("/", { replace: true });
      return;
    }
    if (configBinance !== null && reportadoAbierto !== null && !hayAlgunaVia) {
      navigate("/", { replace: true });
    }
  }, [
    features.saldoEnabled,
    configBinance,
    reportadoAbierto,
    hayAlgunaVia,
    navigate,
  ]);

  useEffect(() => {
    let vivo = true;
    // Falla CERRADO, igual que Binance: sin saber si está abierto, no se cuenta como vía.
    //
    // ⚠️ `ReportarPagoCard` pide esta misma config por su cuenta, así que son 2 GET de
    // `/pagos-reportados/config` por visita. Es a propósito: la decisión de rebotar se
    // toma ANTES de montar la tarjeta, y pasarle la config por props obligaría a que la
    // página le pase también los destinos (la tarjeta tiene su propio gate con los dos).
    // Son ~200 bytes en una pantalla que el cliente abrió a propósito.
    getPagoReportadoConfig()
      .then((c) => vivo && setReportadoAbierto(!!c?.dispo))
      .catch(() => vivo && setReportadoAbierto(false));
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    let vivo = true;
    // Falla CERRADO para Binance: sin config no se ofrece una via de pago a ciegas.
    getTokenRechargeConfig()
      .then((c) => vivo && setConfigBinance(c))
      .catch(() => vivo && setConfigBinance({ dispo: false } as TokenRechargeConfig));
    return () => {
      vivo = false;
    };
  }, []);

  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);

  const [client, setClient] = useState<ClientPublic | null>(null);
  const [history, setHistory] = useState<TokenRecharge[]>([]);

  const [termsAccepted, setTermsAccepted] = useState(false);

  /* ---------------- load ---------------- */

  const [vista, setVista] = useState<Vista>("solicitudes");
  const [filtro, setFiltro] = useState<DateFilterState>(emptyDateFilter);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const filtroKey = dateFilterKey(filtro);

  /**
   * Trae una pagina del historial.
   *
   * El metodo y la fecha se piden al BACKEND. Antes se pedian 20 recargas de
   * CUALQUIER metodo y se filtraba a WHATSAPP aca con un .filter(): si esas 20
   * resultaban ser de Binance, el historial salia VACIO teniendo recargas por
   * WhatsApp. Filtrar en el cliente solo puede filtrar lo que ya se trajo.
   */
  const cargarHistorial = useCallback(
    async (pagina: number, estado: DateFilterState, cancelado: () => boolean) => {
      const mine = await getMyTokenRecharges({
        page: pagina,
        limit: PAGE_SIZE,
        paymentMethod: "WHATSAPP",
        ...toDateRangeQuery(estado),
      });

      if (cancelado()) return;

      const items = mine.items ?? [];
      setHistory((prev) => (pagina === 1 ? items : [...prev, ...items]));
      setPage(pagina);
      setHasMore(pagina < (mine.meta?.pageCount ?? 1));
    },
    [],
  );

  /**
   * Relee el saldo tras acreditarse una recarga por Binance.
   *
   * ⚠️ NO recarga el historial de "Mis solicitudes": ese esta filtrado a WHATSAPP en el
   * backend a proposito, asi que una recarga por Binance no sale ahi — sale en
   * "Movimientos de saldo" (el ledger) una vez acreditada, y mientras esta en curso la
   * muestra la propia tarjeta de Binance.
   */
  const recargarDatos = useCallback(async () => {
    try {
      setClient(await getClientMe());
    } catch {
      // Un fallo al releer el saldo no puede romper la pantalla: el numero se actualiza
      // en la proxima carga.
    }
  }, []);

  // El saldo se lee una sola vez: no depende del filtro del historial.
  useEffect(() => {
    let cancelado = false;

    (async () => {
      try {
        const me = await getClientMe();
        if (!cancelado) setClient(me);
      } catch {
        // El saldo del navbar ya avisa si la sesion se cayo; no apilamos otro toast.
      }
    })();

    return () => {
      cancelado = true;
    };
  }, []);

  // Primera pagina, y de nuevo cada vez que cambia el filtro.
  useEffect(() => {
    let cancelado = false;

    (async () => {
      try {
        setLoading(true);
        await cargarHistorial(1, filtro, () => cancelado);
      } catch {
        if (!cancelado) toast.error("No se pudo cargar el historial de recargas.");
      } finally {
        if (!cancelado) setLoading(false);
      }
    })();

    return () => {
      cancelado = true;
    };
    // filtroKey resume el filtro en una cadena: asi dos estados equivalentes no
    // disparan dos cargas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroKey, cargarHistorial]);

  const cargarMas = async () => {
    try {
      setLoadingMore(true);
      await cargarHistorial(page + 1, filtro, () => false);
    } catch {
      toast.error("No se pudieron cargar mas recargas.");
    } finally {
      setLoadingMore(false);
    }
  };

  /* ---------------- derived ---------------- */

  const amountNumber = useMemo(() => toNumberSafe(amount, NaN), [amount]);

  const presetAmounts = [10, 260, 500];

  const amountError = useMemo(() => {
    if (!amount.trim()) return "Ingresa un monto";
    if (!Number.isFinite(amountNumber)) return "Monto inválido";
    if (amountNumber <= 0) return "Debe ser mayor a 0";
    return null;
  }, [amount, amountNumber]);

  const canSubmit =
    !loading && termsAccepted && Number.isFinite(amountNumber) && !amountError;

  /* ---------------- history (WHATSAPP ONLY) ---------------- */

  // Ya viene filtrado por el backend (paymentMethod=WHATSAPP) y ordenado desc.
  const whatsappHistory = history;

  /* ---------------- submit ---------------- */

  function handleRecharge() {
    if (!canSubmit || !whatsapp) return;

    openWhatsApp(whatsapp, Number(amountNumber), client);
  }

  return {
    whatsapp,
    navigate,
    user,
    limites,
    configBinance,
    vias,
    binanceDisponible,
    subtitulo,
    amount,
    setAmount,
    loading,
    client,
    termsAccepted,
    setTermsAccepted,
    vista,
    setVista,
    filtro,
    setFiltro,
    hasMore,
    loadingMore,
    recargarDatos,
    cargarMas,
    presetAmounts,
    amountError,
    canSubmit,
    whatsappHistory,
    handleRecharge,
  };
}

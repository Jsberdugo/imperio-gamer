// El pedido de compra pagado por Binance directo, visto desde una pantalla de compra.
//
// 🔴 **Consulta el pendiente de los DOS tipos antes de pintar el formulario.** El backend
// permite UN solo pedido directo vivo por cliente, compartido entre pines y recargas
// directas: si esta pantalla solo mirara el suyo, el cliente con un pedido del otro tipo
// vería el formulario, tocaría comprar y se comería un 409 que se lee como un error de la
// tienda. Y todo lo que se confirma o cancela va con `pedido.tipo`, no con el tipo de la
// pantalla — a la ruta equivocada el backend responde 404 sobre un pedido que sí existe.
//
// ⚠️ El pedido se muestra incluso si un master devolvió la tienda a MERCHANT (ahí
// `datos.payId` llega en null): el cliente pudo haber transferido ya y necesita pegar el
// ID. Esconderlo le perdería la compra Y el dinero.

import { useCallback, useEffect, useRef, useState } from "react";

import {
  comprasBinanceHabilitadas,
  getTokenRechargeConfig,
  type TokenRechargeConfig,
} from "../lib/tokenRecharges";
import { getPagoReportadoConfig } from "../lib/pagosReportados";
import { viasDeRecarga } from "../lib/recargaSaldo";
import { useTiendaFeatures } from "../lib/tienda";

import {
  cancelarPedidoDirecto,
  confirmarPedidoDirecto,
  getPedidoDirectoPendiente,
  mensajeVerificacionCompra,
  MIN_ID_PAGO,
  puedeCancelarPedido,
  type DatosPagoDirecto,
  type PedidoDirecto,
  type ResultadoConfirmacion,
  type TipoPedidoDirecto,
  type TonoAviso,
} from "../lib/compraDirecta";
import { getApiError } from "../lib/http";

/**
 * ¿El error dice que el PEDIDO cambio en el backend?
 *
 * 404 = ya no esta donde se lo busco; 409 = cambio entre la lectura y la escritura
 * (vencio, lo resolvio un master, su pago se identifico). En los dos casos lo que se
 * tiene en pantalla es viejo. Un 400 (ID mal formado) o un 429 NO entran: ahi el
 * pedido sigue igual y recargarlo solo gastaria una peticion.
 */
function esCambioDeEstado(e: unknown): boolean {
  const status = (e as { response?: { status?: number } })?.response?.status;
  return status === 404 || status === 409;
}

/** Los dos tipos, en el orden en que se consultan. */
const TIPOS: TipoPedidoDirecto[] = ["venta", "recarga"];

export type EstadoCompraDirecta = {
  /** `undefined` = todavía no se consultó: la pantalla muestra su esqueleto. */
  pedido: PedidoDirecto | null | undefined;
  datos: DatosPagoDirecto | null;
  /** `true` si la consulta inicial falló: Binance se bloquea, el saldo no. */
  errorCarga: boolean;
  idPago: string;
  setIdPago: (v: string) => void;
  confirmando: boolean;
  cancelando: boolean;
  resultado: ResultadoConfirmacion | null;
  aviso: { tono: TonoAviso; texto: string } | null;
  /** ¿Se puede cancelar y empezar de nuevo? Regla espejo del backend. */
  cancelable: boolean;
  /** Hay un pedido vivo (o no se pudo saber): se bloquea SOLO el pago por Binance. */
  binanceBloqueado: boolean;
  /**
   * La tienda acepta pagar una COMPRA por Binance.
   *
   * 🔴 Es OTRA cosa que `binanceBloqueado`: aquel es temporal (hay un pedido en curso),
   * este es la decision del operador. Apagado, el cliente recarga saldo por Binance y
   * paga lo que compra con ese saldo.
   *
   * ⚠️ Un pedido directo VIVO se sigue mostrando aunque esto sea false: si no, quien ya
   * transfirio no tendria donde pegar el ID del pago.
   */
  binanceEnCompras: boolean;
  /**
   * Hay ALGUNA via para cargar saldo (Binance, pago reportado o WhatsApp). Lo usa el aviso
   * de "paga con tu saldo" para saber si vale la pena ofrecer el enlace a recargar.
   *
   * 🔴 Son las TRES, no solo WhatsApp: con el maestro de Binance apagado y los pagos
   * reportados encendidos, el aviso decia "te faltan $X" y NO ofrecia donde conseguirlos
   * — medido renderizado. Y si no hay ninguna, el enlace llevaria a una pantalla que
   * rebota al home.
   *
   * ⚠️ Falla CERRADO (si una config no llega, esa via no cuenta): ofrecer un camino
   * cerrado es peor que no ofrecerlo. Es la decision opuesta a `binanceEnCompras`, que
   * falla abierto porque ESCONDE una via en vez de ofrecerla.
   */
  recargaDisponible: boolean;
  confirmar: () => Promise<void>;
  cancelar: () => Promise<void>;
  /** La pantalla acaba de crear un pedido directo: se adopta sin volver a consultar. */
  adoptar: (pedido: PedidoDirecto, datos: DatosPagoDirecto) => void;
  recargar: () => Promise<void>;
};

export function useCompraDirecta(habilitado: boolean): EstadoCompraDirecta {
  const [pedido, setPedido] = useState<PedidoDirecto | null | undefined>(undefined);
  const [datos, setDatos] = useState<DatosPagoDirecto | null>(null);
  const [errorCarga, setErrorCarga] = useState(false);
  const [idPago, setIdPago] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoConfirmacion | null>(null);
  const [aviso, setAviso] = useState<{ tono: TonoAviso; texto: string } | null>(null);
  // La config de recargas de la tienda. `null` = todavia no llego, o fallo.
  //
  // ⚠️ Los dos booleanos que salen de aca fallan en sentidos OPUESTOS, y es a proposito:
  // `comprasBinanceHabilitadas(null)` da **true** (esconder Binance por un corte de red
  // costaria ventas; quien decide es el backend, que responde 400) y la via de recarga da
  // **false** (ofrecer un camino cerrado es peor que no ofrecerlo).
  const [configRecarga, setConfigRecarga] = useState<TokenRechargeConfig | null>(null);
  const [reportadoAbierto, setReportadoAbierto] = useState(false);
  const features = useTiendaFeatures();

  // ⚠️ `useRef` y no un flag de estado: con StrictMode React monta el efecto dos veces y
  // un flag en las dependencias deja la carga trabada (la primera pasada queda cancelada
  // por su cleanup y la segunda se encuentra el "ya está cargando" de la primera). Es el
  // mismo defecto que apareció en la pantalla de sorteos del árbol original.
  const vivo = useRef(true);

  const cargar = useCallback(async () => {
    if (!habilitado) {
      setPedido(null);
      setDatos(null);
      return;
    }
    // Los interruptores de la tienda van en la MISMA tanda que los pendientes: una
    // consulta aparte seria otro viaje para datos que se necesitan al mismo tiempo. Las 2
    // configs suman peticiones pero **cero round-trips**, porque van en paralelo.
    //
    // ⚠️ Cada una con su `.catch(() => null)`: un 500 en una config no puede dejar sin
    // pantalla de compra a quien paga con saldo.
    const [res, cfg, cfgReportado] = await Promise.all([
      // 🔴 `allSettled` y no `all`: si la consulta de un tipo falla, la del otro igual
      // sirve. Con `all`, un 500 en recargas escondería un pedido de pines que sí está vivo.
      Promise.allSettled(TIPOS.map((t) => getPedidoDirectoPendiente(t))),
      getTokenRechargeConfig().catch(() => null),
      getPagoReportadoConfig().catch(() => null),
    ]);
    if (!vivo.current) return;
    setConfigRecarga(cfg);
    setReportadoAbierto(cfgReportado?.dispo === true);

    const vivos = res
      .filter(
        (r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof getPedidoDirectoPendiente>>> =>
          r.status === "fulfilled",
      )
      .map((r) => r.value)
      .filter((v) => !!v.pedido);

    // 🔴 Si ALGUNA fallo y no se encontro pedido, NO SE SABE si hay uno vivo: se
    // bloquea Binance igual. Con una sola caida (500, timeout, mantenimiento
    // parcial) exigir que fallen las dos deja pasar el caso real: el pedido vivo
    // era del tipo que fallo, el cliente toca Binance y se come un 409.
    // El saldo sigue intacto, que es el punto.
    if (vivos.length === 0 && res.some((r) => r.status === "rejected")) {
      setErrorCarga(true);
      setPedido(null);
      setDatos(null);
      return;
    }

    setErrorCarga(false);
    const elegido = vivos[0];
    setPedido(elegido?.pedido ?? null);
    setDatos(elegido?.directo ?? null);
  }, [habilitado]);

  useEffect(() => {
    vivo.current = true;
    void cargar();
    return () => {
      vivo.current = false;
    };
  }, [cargar]);

  const confirmar = useCallback(async () => {
    const id = idPago.trim();
    // El mismo minimo que el DTO del backend (`@Length(6, 64)`): sin esto, otro
    // componente que llame a `confirmar()` gasta una peticion que termina en 400.
    if (!pedido || id.length < MIN_ID_PAGO || confirmando) return;
    setConfirmando(true);
    try {
      const r = await confirmarPedidoDirecto(pedido, id);
      setResultado(r);
      setPedido(r.pedido);
      setAviso(mensajeVerificacionCompra(r));
      // El saldo puede haber cambiado por dos vías: pagó de MENOS (lo recibido entró a su
      // saldo y el pedido se canceló) o pagó de MÁS y el excedente se acreditó solo.
      if (r.verificacion.saldoAcreditado || r.verificacion.excedente?.acreditado) {
        window.dispatchEvent(new Event("balance:refresh"));
      }
    } catch (e) {
      setAviso({
        tono: "error",
        texto: getApiError(e).message || "No pudimos confirmar tu pago.",
      });
      // 🔴 Un 404/409 significa que el pedido CAMBIO en el backend: vencio (y al
      // vencer se cancela), lo resolvio un master, o su pago ya se identifico. Sin
      // releerlo, el panel sigue mostrando el Pay ID y el boton de confirmar de un
      // pedido que ya no existe — y si el cliente transfiere mirando esa pantalla,
      // ese pago queda sin ningun pedido que lo reclame.
      if (esCambioDeEstado(e)) await cargar();
    } finally {
      setConfirmando(false);
    }
  }, [cargar, confirmando, idPago, pedido]);

  const cancelar = useCallback(async () => {
    if (!pedido || cancelando) return;
    setCancelando(true);
    try {
      await cancelarPedidoDirecto(pedido);
      setPedido(null);
      setDatos(null);
      setResultado(null);
      setAviso(null);
      setIdPago("");
    } catch (e) {
      setAviso({
        tono: "error",
        texto: getApiError(e).message || "No pudimos cancelar tu pedido.",
      });
      // Mismo motivo que en `confirmar`: si fallo porque el pedido cambio (su pago
      // se identifico justo ahora, o ya lo resolvieron), hay que releerlo o el
      // enlace de cancelar sigue ahi para siempre.
      if (esCambioDeEstado(e)) await cargar();
    } finally {
      setCancelando(false);
    }
  }, [cancelando, cargar, pedido]);

  const adoptar = useCallback((p: PedidoDirecto, d: DatosPagoDirecto) => {
    setPedido(p);
    setDatos(d);
    setResultado(null);
    setAviso(null);
    setIdPago("");
    setErrorCarga(false);
  }, []);

  return {
    pedido,
    datos,
    errorCarga,
    idPago,
    setIdPago,
    confirmando,
    cancelando,
    resultado,
    aviso,
    cancelable: !!pedido && puedeCancelarPedido(pedido),
    // Mientras no se sabe (undefined) también se bloquea: crear un pedido teniendo uno
    // vivo responde 409. Con saldo se compra igual, que es el punto.
    binanceBloqueado: habilitado && (pedido === undefined || !!pedido || errorCarga),
    binanceEnCompras: comprasBinanceHabilitadas(configRecarga),
    recargaDisponible: viasDeRecarga(
      configRecarga,
      reportadoAbierto,
      features.recargaSaldoEnabled,
      features.binancePayEnabled,
    ).hay,
    confirmar,
    cancelar,
    adoptar,
    recargar: cargar,
  };
}

export default useCompraDirecta;

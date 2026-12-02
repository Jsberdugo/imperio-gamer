// src/hooks/useRecargaBinance.ts
// Logica de components/saldo/RecargaBinanceCard.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
//
// Recargar saldo pagando por Binance: la tarjeta completa, con sus dos formas de cobro.
//
// 🔴 **Primera vez que esta tienda ofrece recargar saldo por Binance.** Antes solo tenía
// WhatsApp y los pagos reportados; `createTokenRecharge` estaba sin usar.
//
// ⚠️ La tienda **no decide el modo de cobro**: lo elige un master por tienda y el backend
// lo contesta en la respuesta del alta (`directo` presente = pago al Pay ID; `binance
// .checkoutUrl` = checkout). Deducirlo acá se desincronizaría en cuanto alguien lo cambie.

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { createTokenRecharge, type TokenRechargeConfig } from "../lib/tokenRecharges";
import { cancelarDirecta, confirmarDirecta, getDirectaPendiente, puedeCancelar, type DatosDirecto, type DirectaPendiente, type RecargaDirectaVista } from "../lib/binanceDirecto";
import { getApiError } from "../lib/http";
import { useBonoPreview } from "./useBonoPreview";


export type Props = {
  config: TokenRechargeConfig;
  /** Se llama cuando el saldo pudo haber cambiado (se acreditó una recarga). */
  onSaldoCambio?: () => void;
};

/** Lo mínimo que puede tener un ID de orden de Binance (el DTO del backend pide 6). */
export const MIN_ID_PAGO = 6;

export function useRecargaBinance({ config, onSaldoCambio }: Props) {
  const [monto, setMonto] = useState("");
  const [creando, setCreando] = useState(false);

  // Un pedido directo vivo. `undefined` = todavía no se consultó.
  const [pendiente, setPendiente] = useState<DirectaPendiente | null | undefined>(undefined);
  const [idPago, setIdPago] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [resultado, setResultado] = useState<RecargaDirectaVista | null>(null);
  /**
   * La cuenta de Binance elegida para el pago directo.
   *
   * 🔴 El pedido la SELLA: la verificación busca el pago en ESA cuenta. Con una sola
   * disponible el selector la elige solo; con varias, hasta que el cliente toque una
   * el botón queda bloqueado (el backend responde 400 y adivinar sería mandarle el
   * dinero a una cuenta que no vio).
   */
  const [cuentaId, setCuentaId] = useState<string | null>(null);
  /** Cuántas cuentas ofrece este portal. `null` = todavía no se sabe. */
  const [cuentasBinance, setCuentasBinance] = useState<number | null>(null);
  const faltaElegirCuenta =
    (cuentasBinance ?? 0) > 1 && !cuentaId;

  const min = Number(config.minAmount);
  const max = Number(config.maxAmount);

  /**
   * ⚠️ Se consulta ANTES de mostrar el formulario: con mala conexión, pintar el formulario
   * primero hace que el cliente cree un pedido nuevo teniendo uno vivo (y el backend
   * responde 409, que se lee como un error de la tienda).
   */
  const cargarPendiente = useCallback(async () => {
    try {
      setPendiente(await getDirectaPendiente());
    } catch {
      // Falla ABIERTO: que no se pueda leer el pendiente no puede impedir recargar.
      setPendiente(null);
    }
  }, []);

  useEffect(() => {
    void cargarPendiente();
  }, [cargarPendiente]);

  const montoNum = Number(monto);
  const montoValido = Number.isFinite(montoNum) && montoNum >= min && montoNum <= max;

  // El bono que le tocaría a este monto. ⚠️ Solo se consulta con el monto dentro de los
  // topes: fuera de rango la recarga no se puede crear, así que preguntar por su bono
  // gasta el cupo del rate limiter por un número que nadie va a ver.
  const { previa: bono } = useBonoPreview(monto, montoValido);

  // 🔴 Candado SINCRONO contra el doble toque: el estado recien se ve en el proximo
  // render, y dos toques seguidos crearian dos pedidos.
  const enCurso = useRef(false);

  async function crear() {
    if (!montoValido || creando || faltaElegirCuenta || enCurso.current) return;
    enCurso.current = true;
    setCreando(true);
    try {
      const res: any = await createTokenRecharge({
        amount: montoNum,
        // Con una sola cuenta queda elegida sola; con varias, es lo que tocó el
        // cliente. El pedido la sella y la verificación busca ahí su pago.
        binanceCuentaId: cuentaId ?? undefined,
      });

      // El checkout del Merchant: el cliente se va a pagar a Binance.
      const url = res?.binance?.checkoutUrl;
      if (url) {
        window.location.href = String(url);
        return;
      }

      // Pago directo: no hay checkout, hay un Pay ID.
      if (res?.directo) {
        setMonto("");
        setIdPago("");
        setResultado(null);
        setPendiente({
          recharge: res.recharge as RecargaDirectaVista,
          directo: res.directo as DatosDirecto,
          cancelable: true,
        });
        return;
      }

      // Ni una cosa ni la otra: no se inventa un camino de pago.
      toast.error("No pudimos iniciar el pago. Probá de nuevo o escribinos.");
      await cargarPendiente();
    } catch (e) {
      toast.error(getApiError(e).message || "No pudimos iniciar la recarga.");
      // Un 409 es "ya tenés un pedido abierto": se trae y se muestra.
      await cargarPendiente();
    } finally {
      enCurso.current = false;
      setCreando(false);
    }
  }

  async function confirmar() {
    const id = idPago.trim();
    if (!pendiente || id.length < MIN_ID_PAGO || confirmando) return;
    setConfirmando(true);
    try {
      const r = await confirmarDirecta(pendiente.recharge.id, id);
      setResultado(r);
      // 🔴 `cancelable` se RECALCULA con la regla, no se fija en false: si la
      // verificación no identificó ningún pago (`NO_DISPONIBLE`, que es lo que pasa
      // mientras el servidor no tenga claves de Binance), el cliente tiene que poder
      // cancelar y volver a intentar. Fijarlo en false lo dejaba trabado.
      setPendiente((prev) =>
        prev ? { ...prev, recharge: r, cancelable: puedeCancelar(r) } : prev,
      );
      if (r.status === "COMPLETADO") {
        onSaldoCambio?.();
        toast.success("Pago verificado: tu saldo ya está acreditado.");
      }
    } catch (e) {
      toast.error(getApiError(e).message || "No pudimos confirmar tu pago.");
    } finally {
      setConfirmando(false);
    }
  }

  async function cancelar() {
    if (!pendiente) return;
    const ok = window.confirm(
      `¿Cancelar esta recarga de ${pendiente.recharge.amount} USDT?\n\n` +
        "Si ya transferiste, NO la canceles: pegá el ID del pago.",
    );
    if (!ok) return;
    try {
      await cancelarDirecta(pendiente.recharge.id);
      setPendiente(null);
      setResultado(null);
      setIdPago("");
    } catch (e) {
      toast.error(getApiError(e).message || "No pudimos cancelar la recarga.");
    }
  }

  return {
    monto,
    setMonto,
    creando,
    pendiente,
    idPago,
    setIdPago,
    confirmando,
    resultado,
    cuentaId,
    setCuentaId,
    setCuentasBinance,
    faltaElegirCuenta,
    montoValido,
    bono,
    crear,
    confirmar,
    cancelar,
  };
}

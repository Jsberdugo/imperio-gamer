// Recargar saldo pagando por Binance.
//
// 🔴 **Hasta hoy esta tienda NUNCA creó una recarga por Binance**: `createTokenRecharge`
// existía en `lib/tokenRecharges.ts` y no lo llamaba ninguna pantalla. Esta es la primera
// vez que se le ofrece al cliente, así que acá viven las DOS formas de cobrar:
//
// - **MERCHANT**: el backend devuelve un `checkoutUrl` y el cliente se va a pagar a
//   Binance. Es el camino viejo del árbol original.
// - **DIRECTO**: no hay checkout. El cliente transfiere USDT al Pay ID y vuelve a pegar
//   el **ID de la orden** que le quedó en su app.
//
// ⚠️ **La tienda NO decide ni adivina el modo.** Lo elige un master por tienda y el
// backend lo contesta: si la respuesta trae `directo`, es pago directo; si trae
// `binance.checkoutUrl`, es checkout. Deducirlo acá obligaría a conocer la config de
// cobro desde el navegador y se desincronizaría el día que un master cambie el modo.
//
// ⚠️ El Pay ID viene **en la respuesta fresca**, no de un caché: es la cuenta a la que se
// manda dinero.

import { authClient } from "./http";
import type { ApiOk } from "./http";
import type { TokenRecharge } from "./tokenRecharges";

/** Los datos a los que el cliente transfiere. Los manda el backend, no se arman acá. */
export type DatosDirecto = {
  payId: string;
  nombreTitular: string | null;
  instrucciones: string | null;
  qrUrl: string | null;
  /** El monto EXACTO que tiene que transferir, ya formateado por el backend. */
  montoUSDT: string;
};

/** Lo que el cliente ve de su recarga directa (lista blanca del backend). */
export type RecargaDirectaVista = Pick<
  TokenRecharge,
  "id" | "amount" | "status" | "paymentMethod" | "createdAt"
> & {
  directoOrderId?: string | null;
  directoVerificacion?: string | null;
};

export type DirectaPendiente = {
  recharge: RecargaDirectaVista;
  /** `null` si un master quitó el Pay ID: queda solo para pegar el ID del pago. */
  directo: DatosDirecto | null;
  /**
   * `false` cuando el pago YA se identificó: ahí la resuelve un master.
   *
   * 🔴 Si el cliente pudiera cancelarla con el pago ya encontrado, ese dinero quedaría
   * sin acreditar **y fuera de la bandeja de revisión**.
   */
  cancelable: boolean;
};

/**
 * Saca el payload del envoltorio `{ success, data, message }`.
 *
 * 🔴 **NO se puede usar `envoltorio.data ?? envoltorio`**, que es el patrón del resto de
 * esta carpeta: cuando el backend responde `data: null` —y acá eso es LEGÍTIMO, significa
 * "no hay recarga pendiente"— el `??` cae al envoltorio entero, que es un objeto truthy.
 * Lo encontró la verificación renderizada: la tarjeta pintaba "Pago por Binance en curso"
 * sin que hubiera ninguno, con el Pay ID vacío.
 *
 * Por eso se mira si la clave EXISTE, no si su valor es nulo.
 */
function desenvolver<T>(data: unknown): T {
  if (data && typeof data === "object" && "data" in (data as any)) {
    return (data as any).data as T;
  }
  return data as T;
}

/**
 * La recarga directa que el cliente dejó a medias, si hay una.
 *
 * ⚠️ El backend vence sola la de más de 24 h y contesta `null`: no hace falta
 * contemplarlo acá.
 */
export async function getDirectaPendiente(): Promise<DirectaPendiente | null> {
  const { data } = await authClient.get<ApiOk<DirectaPendiente | null>>(
    "/token-recharges/mine/directo-pendiente",
  );
  return desenvolver<DirectaPendiente | null>(data) ?? null;
}

/**
 * El cliente pega el ID del pago.
 *
 * ⚠️ Viaja **CRUDO**: el backend lo normaliza (`claveReferencia`), porque las formas con
 * prefijo, guiones o espacios son el MISMO pago y recortarlo acá podría partir una clave
 * que allá sí se reconoce. Un **409** significa que ese pago ya está usado en otra
 * recarga — también de otra tienda.
 */
export async function confirmarDirecta(
  rechargeId: string,
  orderId: string,
): Promise<RecargaDirectaVista> {
  const { data } = await authClient.post<ApiOk<RecargaDirectaVista>>(
    `/token-recharges/${rechargeId}/confirmar-directo`,
    { orderId },
  );
  return desenvolver<RecargaDirectaVista>(data);
}

/** Cancela la directa. Solo funciona si todavía no se identificó ningún pago. */
export async function cancelarDirecta(rechargeId: string): Promise<void> {
  await authClient.post(`/token-recharges/${rechargeId}/cancelar-directo`);
}

/**
 * Verificaciones con las que el cliente TODAVÍA puede cancelar: las que **no
 * identificaron ningún pago**.
 *
 * 🔴 Espejo de `VERIFICACIONES_CANCELABLES_POR_CLIENTE` del backend. Hace falta porque
 * tras confirmar, la respuesta trae la recarga pero **no** el `cancelable`: dar por
 * sentado que ya no se puede cancelar dejaba trabado a quien recibe `NO_DISPONIBLE`
 * (que es TODO el mundo mientras el servidor no tenga claves de Binance) — no se le
 * acreditaba y tampoco podía reintentar.
 */
export const VERIFICACIONES_CANCELABLES: ReadonlyArray<string | null> = [
  null,
  "NO_ENCONTRADO",
  "NO_DISPONIBLE",
];

/** ¿El cliente todavía puede cancelar esta recarga y empezar de nuevo? */
export function puedeCancelar(r: RecargaDirectaVista): boolean {
  if (r.status === "COMPLETADO") return false;
  return VERIFICACIONES_CANCELABLES.includes(r.directoVerificacion ?? null);
}

/** El estado en que quedó la recarga tras pegar el ID, en palabras del cliente. */
export function mensajeVerificacion(
  r: RecargaDirectaVista,
): { tono: "ok" | "espera" | "error"; texto: string } {
  if (r.status === "COMPLETADO") {
    return { tono: "ok", texto: "¡Listo! Tu pago se verificó y el saldo ya está en tu cuenta." };
  }

  switch (r.directoVerificacion) {
    case "VERIFICADO":
      return {
        tono: "ok",
        texto: "Encontramos tu pago. Lo estamos acreditando.",
      };
    case "NO_ENCONTRADO":
      return {
        tono: "espera",
        texto:
          "Aún no detectamos tu pago en Binance.\nSi ya transferiste, esperá unos minutos y volvé a intentar con el mismo ID.",
      };
    case "NO_DISPONIBLE":
      return {
        tono: "espera",
        texto:
          "Recibimos el ID de tu pago. No pudimos confirmarlo automáticamente, así que lo va a revisar nuestro equipo.",
      };
    case "MONEDA_DISTINTA":
      return {
        tono: "error",
        texto:
          "El pago que encontramos está en otra moneda. Nuestro equipo lo va a revisar; escribinos si necesitás ayuda.",
      };
    case "MONTO_MENOR_AL_MINIMO":
      return {
        tono: "error",
        texto:
          "El pago que encontramos es menor al monto de esta recarga. Nuestro equipo lo va a revisar.",
      };
    default:
      return {
        tono: "espera",
        texto:
          "Recibimos el ID de tu pago. Nuestro equipo lo está revisando y vas a ver el saldo cuando se acredite.",
      };
  }
}

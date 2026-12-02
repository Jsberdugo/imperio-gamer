// Pagar una COMPRA por Binance directo: pines y recargas directas, el MISMO camino.
//
// 🔴 **Una sola capa para los dos tipos de compra, a propósito.** El backend de este fork
// ya unificó la forma del pedido (`PedidoDirectoCliente`: `tipo` + los mismos campos para
// una venta y para una recarga), así que la tienda no necesita dos clientes paralelos. Con
// uno por tipo, el día que se agregue un dato de pago uno de los dos se queda sin él y el
// cliente transfiere con información incompleta.
//
// ⚠️ **La tienda NO decide ni adivina el modo de cobro.** Lo elige un master por tienda y
// el backend lo contesta en la respuesta del alta: si trae `directo`, es pago al Pay ID; si
// trae `binance.checkoutUrl`, es checkout del Merchant. Deducirlo acá obligaría a conocer
// la config de cobro desde el navegador y se desincronizaría en cuanto alguien la cambie.
//
// ⚠️ El Pay ID viene **en la respuesta fresca**, nunca de un caché ni del `localStorage`:
// es la cuenta a la que se manda dinero.
//
// ⚠️ Esto es solo para COMPRAS. La recarga de SALDO por Binance directo (fase 1) vive en
// `lib/binanceDirecto.ts`: comparten el vocabulario de verificaciones pero no las rutas, y
// el backend las trata como pedidos distintos.

import { authClient } from "./http";
import type { ApiOk } from "./http";

/** Venta de pines o recarga directa. Lo dice el backend, no la pantalla. */
export type TipoPedidoDirecto = "venta" | "recarga";

/**
 * 🔴 Las dos rutas son las del BACKEND DE ESTE FORK, verificadas contra sus controllers:
 * `sales.controller.ts` y `recargas-directas.controller.ts`. El id de una venta es numérico
 * y el de una recarga es un uuid; los dos viajan como texto en la URL.
 */
const BASE: Record<TipoPedidoDirecto, string> = {
  venta: "/sales",
  recarga: "/recargas-directas",
};

/**
 * Los datos a los que el cliente transfiere.
 *
 * ⚠️ `payId` puede llegar en **null** con el pedido vivo: pasa cuando un master devolvió la
 * tienda a MERCHANT o le quitó el Pay ID. El pedido se sigue mostrando a propósito —el
 * cliente pudo haber transferido ya y necesita pegar el ID—, pero sin datos para pagar.
 */
export type DatosPagoDirecto = {
  payId: string | null;
  nombreTitular: string | null;
  instrucciones: string | null;
  qrUrl: string | null;
  /** El monto EXACTO a transferir, ya formateado por el backend (3 decimales). */
  montoUSDT: string;
};

/** El pedido directo, como lo ve el cliente (lista blanca del backend). */
export type PedidoDirecto = {
  tipo: TipoPedidoDirecto;
  id: string;
  numero: number;
  estado: string;
  total: string;
  productoNombre: string | null;
  /** Venta: unidades compradas. Recarga directa: siempre 1. */
  cantidad: number;
  /** Recarga directa: el ID del jugador que escribió el cliente. Venta: null. */
  playerId: string | null;
  createdAt: string;
  /** Hasta cuándo se puede confirmar el pago (24 h desde la creación). */
  venceAt: string;
  directoOrderId: string | null;
  directoVerificacion: string | null;
  directoMontoRecibido: string | null;
  directoMonedaRecibida: string | null;
};

/** Lo que contesta `mine/directo-pendiente`: `pedido: null` = no hay ninguno vivo. */
export type PedidoDirectoPendiente = {
  pedido: PedidoDirecto | null;
  directo: DatosPagoDirecto | null;
};

/** Lo pagado de MÁS, sin motivos internos. */
export type ExcedenteCliente = {
  monto: string;
  acreditado: boolean;
  rechazado: boolean;
};

export type VerificacionCompra = {
  resultado: string | null;
  montoRecibido: string | null;
  monedaRecibida: string | null;
  total: string | null;
  excedente: ExcedenteCliente | null;
  /** Pagó de MENOS: el pedido se canceló y esto entró a su saldo. null si no pasó. */
  saldoAcreditado: string | null;
};

export type ResultadoConfirmacion = {
  pedido: PedidoDirecto;
  verificacion: VerificacionCompra;
};

/** Lo mínimo que puede tener un ID de pago de Binance (el DTO del backend pide 6). */
export const MIN_ID_PAGO = 6;

/**
 * El pedido directo vivo del cliente para ESE tipo de compra.
 *
 * ⚠️ A diferencia de la recarga de saldo (fase 1), acá el payload **nunca es `null`**: "no
 * hay pedido" viaja como `{ pedido: null, directo: null }`. Por eso alcanza con
 * `res.data.data` y no hace falta el `desenvolver` de `lib/binanceDirecto.ts`.
 *
 * ⚠️ El backend vence solo el de más de 24 h sin pago y contesta `pedido: null`: no hace
 * falta contemplar el vencimiento acá.
 */
export async function getPedidoDirectoPendiente(
  tipo: TipoPedidoDirecto,
  opts?: { signal?: AbortSignal },
): Promise<PedidoDirectoPendiente> {
  const res = await authClient.get<ApiOk<PedidoDirectoPendiente>>(
    BASE[tipo] + "/mine/directo-pendiente",
    { signal: opts?.signal },
  );
  return res.data.data ?? { pedido: null, directo: null };
}

/**
 * El cliente pega el ID del pago.
 *
 * ⚠️ Viaja **CRUDO**: el backend lo normaliza (`claveReferencia`), porque las formas con
 * prefijo, guiones o espacios son el MISMO pago y recortarlo acá podría partir una clave
 * que allá sí se reconoce. Un **409** significa que ese pago ya está en uso en otro pedido
 * — también de otra tienda.
 *
 * 🔴 Se confirma con `pedido.tipo`, NO con el tipo de la pantalla: el pedido vivo puede ser
 * del otro tipo (el backend permite uno solo, compartido entre pines y recargas), y
 * mandarlo a la ruta equivocada responde 404 sobre un pedido que sí existe.
 */
export async function confirmarPedidoDirecto(
  pedido: PedidoDirecto,
  orderId: string,
): Promise<ResultadoConfirmacion> {
  const res = await authClient.post<ApiOk<ResultadoConfirmacion>>(
    BASE[pedido.tipo] + "/" + pedido.id + "/confirmar-directo",
    { orderId },
  );
  return res.data.data;
}

/** Cancela el pedido. Solo funciona si todavía no se identificó ningún pago. */
export async function cancelarPedidoDirecto(pedido: PedidoDirecto): Promise<void> {
  await authClient.post(BASE[pedido.tipo] + "/" + pedido.id + "/cancelar-directo");
}

/**
 * Verificaciones con las que el cliente TODAVÍA puede cancelar: las que **no identificaron
 * ningún pago**.
 *
 * 🔴 Espejo de `VERIFICACIONES_CANCELABLES_POR_CLIENTE` del backend. Hace falta porque
 * `mine/directo-pendiente` de una compra **no** manda un `cancelable` (a diferencia de la
 * recarga de saldo de la fase 1): la regla se aplica acá con los mismos valores. Con
 * cualquier otro resultado el pago apareció y lo resuelve un master — si el cliente lo
 * cancelara, ese dinero quedaría sin acreditar y encima fuera de la bandeja de revisión.
 */
export const VERIFICACIONES_CANCELABLES: ReadonlyArray<string | null> = [
  null,
  "NO_ENCONTRADO",
  "NO_DISPONIBLE",
];

/** ¿El cliente todavía puede cancelar este pedido y empezar de nuevo? */
export function puedeCancelarPedido(p: PedidoDirecto): boolean {
  if (p.estado !== "PENDIENTE_PAGO") return false;
  return VERIFICACIONES_CANCELABLES.includes(p.directoVerificacion ?? null);
}

/** El pedido ya salió de PENDIENTE_PAGO: se entregó, se canceló o lo resuelve el equipo. */
export function pedidoCerrado(p: PedidoDirecto): boolean {
  return p.estado !== "PENDIENTE_PAGO";
}

/**
 * ¿La respuesta del alta es un pedido directo?
 *
 * ⚠️ Se mira que vengan `pedido` **y** `directo`, no el método de pago: con el Merchant la
 * respuesta trae `binance.checkoutUrl` y ninguna de las dos claves. Así la pantalla no
 * tiene que conocer el modo de cobro.
 */
export function esAltaDirecta(
  res: unknown,
): res is { pedido: PedidoDirecto; directo: DatosPagoDirecto } {
  if (!res || typeof res !== "object") return false;
  const r = res as { pedido?: unknown; directo?: unknown };
  return !!r.pedido && typeof r.pedido === "object" && !!r.directo;
}

export type TonoAviso = "ok" | "espera" | "error";

/**
 * En qué quedó el pedido tras pegar el ID, en palabras del cliente.
 *
 * 🔴 El caso que más importa es `saldoAcreditado`: el cliente pagó MENOS que el total, así
 * que **no recibe su compra** — el pedido se canceló y lo que transfirió entró a su saldo.
 * Decirlo entero (cuánto llegó, cuánto era, y que su dinero está en el saldo) es lo que
 * evita que crea que perdió el pago.
 */
export function mensajeVerificacionCompra(r: ResultadoConfirmacion): {
  tono: TonoAviso;
  texto: string;
} {
  const v = r.verificacion;

  // ⚠️ `saldoAcreditado` solo llega cuando la acreditacion automatica de SU tienda de
  // verdad corrio (reglas de "Recargar saldo" puestas, cliente no bloqueado, bajo el
  // tope) o cuando un master la acredito. Verificado contra la base: con esas reglas sin
  // poner, el pedido queda esperando a un master y esto viene en null -- ese caso lo
  // cubre `MONTO_INSUFICIENTE` mas abajo.
  if (v.saldoAcreditado) {
    const recibido = v.montoRecibido ?? v.saldoAcreditado;
    const total = v.total ?? r.pedido.total;
    return {
      tono: "error",
      texto:
        "Recibimos " +
        recibido +
        " USDT de " +
        total +
        " USDT: no alcanzó para tu pedido, así que lo cancelamos y acreditamos " +
        v.saldoAcreditado +
        " USD a tu saldo.\nPodés comprar de nuevo pagando con tu saldo, o recargar la diferencia.",
    };
  }

  const extra = textoExcedente(v.excedente);

  if (v.resultado === "VERIFICADO") {
    const listo = pedidoCerrado(r.pedido)
      ? "¡Listo! Encontramos tu pago y tu compra ya está procesada."
      : "Encontramos tu pago. Estamos procesando tu compra.";
    return { tono: "ok", texto: listo + extra };
  }

  switch (v.resultado) {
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
          "Recibimos el ID de tu pago. No pudimos confirmarlo automáticamente, así que lo va a revisar nuestro equipo." +
          extra,
      };
    case "MONTO_INSUFICIENTE":
      // 🔴 Pago MENOR al total y la tienda no lo acredito sola. No se puede decir solo
      // "lo estamos revisando": el cliente tiene que saber que pago de menos, cuanto, y
      // que su dinero no se pierde.
      return {
        tono: "error",
        texto:
          "Recibimos " +
          (v.montoRecibido ?? "menos de lo necesario") +
          " USDT y tu pedido era de " +
          (v.total ?? r.pedido.total) +
          " USDT: no alcanza para entregarlo." +
          "\nNuestro equipo lo va a revisar y te acredita a tu saldo lo que transferiste.",
      };
    case "MONEDA_DISTINTA":
      return {
        tono: "error",
        texto:
          "El pago que encontramos está en otra moneda. Nuestro equipo lo va a revisar; escribinos si necesitás ayuda.",
      };
    case "PAGO_YA_USADO":
      return {
        tono: "error",
        texto:
          "Ese pago ya se usó en otra operación. Si creés que es un error, escribinos con el ID del pago.",
      };
    default:
      return {
        tono: "espera",
        texto:
          "Recibimos el ID de tu pago. Nuestro equipo lo está revisando y vas a tener novedades en breve." +
          extra,
      };
  }
}

/**
 * Lo pagado de más, dicho en una línea.
 *
 * ⚠️ Nunca se calla: si no se acreditó solo, se dice que quedó registrado. Un sobrante que
 * no aparece en ningún lado se lee como dinero perdido.
 */
function textoExcedente(e: ExcedenteCliente | null): string {
  if (!e || e.rechazado) return "";
  return e.acreditado
    ? "\nPagaste " + e.monto + " USDT de más: ya se acreditaron a tu saldo."
    : "\nPagaste " + e.monto + " USDT de más: quedó registrado y nuestro equipo lo va a revisar.";
}

// src/lib/directRecharges.ts
//
// Recargas directas (top-ups que ejecuta el proveedor, sin inventario de pines).
//
// ⚠️ El backend NUNCA le dice a la tienda de qué integración viene un producto: el
// catálogo del cliente trae solo id/nombre/game/precio/currency/dispo, y los campos que
// hay que pedirle al jugador se piden con `getAccountFields`. No deducir los campos de
// `game` ni de nada: deducirlos es lo que hacía que una compra se cobrara con el
// formulario equivocado.

import { authClient, type ApiOk } from "./http";
import type { ProductOffer } from "./offers";

export interface RecargasConfig {
  /** Switch maestro de la tienda. Apagado, la pantalla no se ofrece. */
  dispo: boolean;
}

/** Lo que el cliente ve de un producto. El resto (proveedor, sku, costo) no sale. */
export interface RecargaProductoPublico {
  id: string;
  nombre: string;
  /** Juego del proveedor. Es lo único que hay para agrupar en esta tienda. */
  game: string | null;
  precio: string;
  currency: string;
  dispo: boolean;

  /**
   * La oferta VIVA de esta recarga en esta tienda, o null.
   *
   * ⚠️ Para MOSTRAR: el precio que se cobra lo resuelve el backend dentro de la compra.
   * ⚠️ Opcional: contra un backend sin desplegar llega `undefined` y se pinta el precio
   * de lista, que es lo que se cobra.
   */
  oferta?: ProductOffer | null;
}

/**
 * Un campo del formulario del jugador, computado por el backend.
 *
 * `hidden` + `autoValue`: obligatorio pero no se muestra (lo completa la tienda).
 * `numeric`: solo dígitos — la tienda filtra al tipear y el backend lo valida igual.
 */
export interface AccountField {
  key: string;
  label: string;
  required: boolean;
  /** Este campo ES el ID del jugador: el que se puede verificar con el proveedor. */
  idField?: boolean;
  servers?: Array<{ id: string; name: string }>;
  hidden?: boolean;
  autoValue?: string;
  numeric?: boolean;
}

export type RecargaDirectaStatus =
  | "PENDIENTE_PAGO"
  | "EN_PROCESO"
  | "PENDIENTE_PROVEEDOR"
  | "EN_REVISION"
  | "COMPLETADO"
  | "FALLIDO"
  | "CANCELADA"
  | string;

export interface MiRecargaDirecta {
  id: string;
  numero: number;
  recargaProductoId: string;
  precio: string;
  currency: string;
  paymentMethod: string;
  estado: RecargaDirectaStatus;
  datosCuenta: Record<string, unknown>;
  referencia: string;
  /** Ya viene saneado: no nombra al proveedor. */
  mensaje: string | null;
  createdAt: string;
  updatedAt?: string | null;
  binanceCheckoutUrl?: string | null;
  recargaProducto?: { id: string; nombre: string } | null;
}

export interface PaginaRecargas {
  items: MiRecargaDirecta[];
  meta: { total: number; page: number; limit: number; pageCount: number };
}

export interface CrearRecargaPayload {
  recargaProductoId: string;
  /** "CXC" = saldo de la plataforma | "BINANCE" = checkout o pago directo. */
  paymentMethod: "CXC" | "BINANCE";
  datosCuenta: Record<string, unknown>;
  /**
   * La cuenta de Binance a la que el cliente va a transferir (pago DIRECTO).
   *
   * 🔴 El pedido la SELLA: la verificación busca su pago en ESA cuenta y en ninguna
   * otra. Con una sola cuenta disponible se puede omitir (el backend usa esa); con
   * VARIAS y sin elegir, el backend responde 400 — adivinar sería mandar el dinero del
   * cliente a una cuenta que no vio.
   *
   * ⚠️ No aplica al modo MERCHANT: ahí el checkout lo arma Binance.
   */
  binanceCuentaId?: string;
}

/** Lo que devuelve crear: la recarga y, si se pagó con Binance, a dónde mandar. */
export type CrearRecargaResponse =
  | MiRecargaDirecta
  | { recarga: MiRecargaDirecta; binance?: { checkoutUrl?: string } };

export function urlDeCheckout(res: CrearRecargaResponse): string | null {
  const anidado = (res as { binance?: { checkoutUrl?: string } }).binance
    ?.checkoutUrl;
  if (anidado) return anidado;

  const plano = (res as MiRecargaDirecta).binanceCheckoutUrl;
  return plano ?? null;
}

export function recargaDeRespuesta(
  res: CrearRecargaResponse,
): MiRecargaDirecta {
  const anidada = (res as { recarga?: MiRecargaDirecta }).recarga;
  return anidada ?? (res as MiRecargaDirecta);
}

export async function getRecargasConfig(opts?: {
  signal?: AbortSignal;
}): Promise<RecargasConfig> {
  const res = await authClient.get<ApiOk<RecargasConfig>>(
    "/recargas-directas/config",
    { signal: opts?.signal },
  );
  return res.data.data;
}

/**
 * El catálogo que puede comprar el cliente.
 *
 * ⚠️ Puede venir VACÍO sin que nada falle: el backend lo esconde cuando el monedero del
 * proveedor se queda sin saldo, porque en saldo el cobro va ANTES de hablar con él y el
 * reintegro es manual. La pantalla lo dice como "no disponible por ahora", no como error.
 */
export async function getCatalogoRecargas(opts?: {
  signal?: AbortSignal;
}): Promise<RecargaProductoPublico[]> {
  const res = await authClient.get<ApiOk<RecargaProductoPublico[]>>(
    "/recargas-directas/catalogo",
    { signal: opts?.signal },
  );
  return res.data.data ?? [];
}

export interface EspecieDeCampos {
  fields: AccountField[];
  /** El producto se puede verificar (su proveedor tiene consulta de cuenta). */
  requiereVerificacionId: boolean;
  /** La tienda EXIGE verificar antes de cobrar. */
  verificacionObligatoria: boolean;
}

/**
 * Los campos + las banderas de verificación.
 *
 * ⚠️ Sobre el cable `data` es el ARRAY de campos y las banderas viajan AL LADO, en el
 * envoltorio: por eso esto no usa `res.data.data` y ya. Si algún día alguien mete las
 * banderas dentro de `data`, las tiendas que hacen `data.map` se rompen.
 */
export async function getAccountFieldsConBanderas(
  productoId: string,
  opts?: { signal?: AbortSignal },
): Promise<EspecieDeCampos> {
  const res = await authClient.get<
    ApiOk<AccountField[]> & {
      requiereVerificacionId?: boolean;
      verificacionObligatoria?: boolean;
    }
  >(`/recargas-directas/catalogo/${productoId}/account-fields`, {
    signal: opts?.signal,
  });

  return {
    fields: res.data.data ?? [],
    // Contra un backend viejo no llegan: sin banderas no se ofrece verificar y la
    // compra sigue como hasta ahora.
    requiereVerificacionId: !!res.data.requiereVerificacionId,
    verificacionObligatoria: !!res.data.verificacionObligatoria,
  };
}

export interface VerificacionCuenta {
  verified: boolean;
  nickname: string | null;
  /** VERIFIED = existe | NOT_FOUND = no existe | UNAVAILABLE = no se pudo saber. */
  status: "VERIFIED" | "NOT_FOUND" | "UNAVAILABLE";
}

/**
 * Verifica el ID del jugador SIN cobrar nada.
 *
 * ⚠️ Manda el ID DEL PRODUCTO, nunca el proveedor: el cliente no sabe —ni tiene por qué—
 * de qué integración viene lo que está comprando.
 */
export async function verificarCuenta(
  recargaProductoId: string,
  playerId: string,
  opts?: { signal?: AbortSignal },
): Promise<VerificacionCuenta> {
  const res = await authClient.post<ApiOk<VerificacionCuenta>>(
    "/recargas-directas/verify-account",
    { recargaProductoId, playerId },
    { signal: opts?.signal },
  );
  return res.data.data;
}

export async function getAccountFields(
  productoId: string,
  opts?: { signal?: AbortSignal },
): Promise<AccountField[]> {
  const res = await authClient.get<ApiOk<AccountField[]>>(
    `/recargas-directas/catalogo/${productoId}/account-fields`,
    { signal: opts?.signal },
  );
  return res.data.data ?? [];
}

export async function crearRecargaDirecta(
  payload: CrearRecargaPayload,
): Promise<CrearRecargaResponse> {
  const res = await authClient.post<ApiOk<CrearRecargaResponse>>(
    "/recargas-directas",
    payload,
  );
  return res.data.data;
}

export interface ConsultaMisRecargas {
  page?: number;
  limit?: number;
  status?: string;
  recargaProductoId?: string;
  /** N.º de recarga visible al cliente. */
  numero?: number;
  /** Busca en el ID de jugador que se usó. */
  cuenta?: string;
  preset?: string;
  day?: string;
  month?: string;
  anio?: string;
  from?: string;
  to?: string;
}

export async function getMisRecargas(
  params: ConsultaMisRecargas = {},
  opts?: { signal?: AbortSignal },
): Promise<PaginaRecargas> {
  const res = await authClient.get<ApiOk<PaginaRecargas>>(
    "/recargas-directas/mine",
    { params, signal: opts?.signal },
  );
  return res.data.data;
}

/** Los productos que ESE cliente recargó alguna vez, para el filtro del historial. */
export async function getMisProductosRecarga(opts?: {
  signal?: AbortSignal;
}): Promise<Array<{ id: string; nombre: string }>> {
  const res = await authClient.get<ApiOk<Array<{ id: string; nombre: string }>>>(
    "/recargas-directas/mine/productos",
    { signal: opts?.signal },
  );
  return res.data.data ?? [];
}

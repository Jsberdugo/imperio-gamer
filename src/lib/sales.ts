// src/lib/sales.ts
import { authClient, type ApiOk } from "./http";

/** Estados que el back está usando ahora */
export type SaleStatus =
  | "PENDIENTE_PAGO"
  | "EN_PROCESO"
  | "COMPLETADO"
  | "CANCELADA"
  | "DEVUELTO"
  | string;

/** Pin: en listados por usuario puede venir solo {id,codigo}; en workers viene más info */
export interface SalePin {
  id: string; // back devuelve string
  codigo: string;
  precioCompra?: string | null;
  fechaExpiracion?: string | null;
}

export interface SaleProductRef {
  id: string;
  nombre?: string | null;
  grupo?: string | null;
}

export interface SaleUserRef {
  id: string;
  nombre_usuario?: string | null;
  correo?: string | null;
  telefono?: string | null;
}

/** Venta tal cual la retorna el back */
export interface UserSale {
  id: number;
  userId: string;
  productoId: string;

  currencyCode: string;
  cantidad: number;

  total: string;
  unitPriceUSD: string;
  rateAtSale?: number | null;

  paymentMethod: string;
  referencia?: string | null;
  mensaje?: string | null;

  estado: SaleStatus;
  createdAt: string;
  updatedAt?: string | null; // ISO — se bumpea al actualizar la venta (p. ej. cambio de estado)

  gananciaUSD?: string | null;

  // Binance fields (pueden venir null)
  binanceStatus?: string | null;
  binanceCheckoutUrl?: string | null;
  binanceExpireAt?: string | null;
  binanceTransactionId?: string | null;
  binanceMerchantTradeNo?: string | null;
  binancePrepayId?: string | null;
  paidAt?: string | null;

  user?: SaleUserRef | null;
  product?: SaleProductRef | null;

  pins: SalePin[];

  pinIds?: string[];
}

/**
 * Etiqueta "Actualizado hace X min" para ventas modificadas recientemente.
 * Sirve para que el cliente vea de un vistazo cuáles ventas cambiaron de estado.
 * Reglas:
 *  - NO aplica a canceladas.
 *  - Solo si la venta fue modificada DESPUÉS de crearse (updatedAt > createdAt).
 *  - Solo dentro de la última hora; pasada 1h ya no se muestra.
 * Devuelve null si no debe mostrarse.
 */
export function getRecentUpdateLabel(sale: {
  estado?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}): string | null {
  const estado = (sale.estado ?? "").toUpperCase();
  if (estado === "CANCELADA" || estado === "CANCELADO") return null;
  if (!sale.updatedAt || !sale.createdAt) return null;

  const upd = new Date(sale.updatedAt).getTime();
  const cre = new Date(sale.createdAt).getTime();
  if (!Number.isFinite(upd) || !Number.isFinite(cre)) return null;

  // Timestamps ~iguales al crear: la venta no se ha actualizado todavía.
  if (upd - cre < 5000) return null;

  const diffMs = Date.now() - upd;
  if (diffMs < 0 || diffMs > 60 * 60 * 1000) return null; // solo última hora

  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Actualizado hace un momento";
  if (mins === 1) return "Actualizado hace 1 min";
  return `Actualizado hace ${mins} min`;
}

export interface Paginated<T> {
  items: T[];
  meta: { total: number; page: number; limit: number; pageCount: number };
}

export interface CreateSalePayload {
  userId: string;
  productoId: string;
  currencyCode: string;
  cantidad: number;
  paymentMethod: string; // "BINANCE" | "CXC"
  referencia?: string | null;
  mensaje?: string | null;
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

/** Lo mínimo que necesitas para redirigir (hosted checkout) */
export interface BinanceCheckout {
  merchantTradeNo: string;
  prepayId: string;
  checkoutUrl: string;

  qrcodeLink?: string;
  deeplink?: string;
  universalUrl?: string;
  expireTime?: number;
  totalFee?: string;
  currency?: string;
}

export type CreateSaleResponse =
  | UserSale
  | { sale: UserSale; binance: BinanceCheckout };

export function isBinanceCreateSaleResponse(
  x: any
): x is { sale: UserSale; binance: BinanceCheckout } {
  return (
    !!x &&
    typeof x === "object" &&
    "sale" in x &&
    "binance" in x &&
    !!(x as any).binance?.checkoutUrl
  );
}

// Crear venta
export async function createSale(
  payload: CreateSalePayload
): Promise<CreateSaleResponse> {
  const res = await authClient.post<ApiOk<CreateSaleResponse>>("/sales", payload);
  return res.data.data;
}

// Historial por usuario (paginado)
export async function getSalesByUser(
  userId: string,
  params?: { page?: number; limit?: number }
): Promise<Paginated<UserSale>> {
  const { page = 1, limit = 500 } = params ?? {};
  const res = await authClient.get<ApiOk<Paginated<UserSale>>>(`/sales/user/${userId}`, {
    params: { page, limit },
  });
  return res.data.data;
}

/* =========================================================
   HISTORIAL DEL CLIENTE (paginado y filtrado EN EL BACKEND)
========================================================= */

/**
 * Totales de TODO el filtro, no de la pagina.
 *
 * Las tarjetas del pie del historial se calculaban sumando el arreglo que el navegador
 * tenia cargado, que eran como maximo 500 compras: pasado ese numero decian 500 y nadie
 * se enteraba. Ahora los calcula la base.
 */
export interface ClientSalesTotales {
  /** Compras que entran en el filtro, de cualquier estado. */
  compras: number;
  /** De esas, cuantas estan COMPLETADO. */
  completadas: number;
  /** Unidades de las completadas. */
  unidades: number;
  /**
   * Gastado, UNA ENTRADA POR MONEDA. `Sale.total` esta en su `currencyCode`, asi que
   * sumarlas todas juntas daria un numero que no es plata de ninguna moneda. Solo cuenta
   * las COMPLETADO: una compra cancelada no se entrego ni se cobro.
   */
  gastadoPorMoneda: Array<{ currencyCode: string; total: string }>;
}

export interface ClientSalesQuery {
  page?: number;
  limit?: number;
  estado?: string;
  paymentMethod?: string;
  productoId?: string;
  /** Juego (ProductGroup) del producto comprado. */
  grupoId?: string;
  /** Texto libre: numero de compra, producto o juego. */
  search?: string;
  /** YYYY-MM-DD interpretado en hora de Venezuela por el backend. */
  date?: string;
}

export interface ClientSalesPage {
  client: {
    id: string;
    nombre_usuario?: string | null;
    correo?: string | null;
    telefono?: string | null;
  };
  items: UserSale[];
  meta: { total: number; page: number; limit: number; pageCount: number };
  /**
   * Opcional a proposito: contra un backend viejo no llega y la pantalla esconde las
   * tarjetas en vez de inventar un total. El orden de despliegue es backend -> tienda.
   */
  totales?: ClientSalesTotales;
}

export interface ClientSalesFilterOptions {
  juegos: Array<{ id: string; nombre: string }>;
  productos: Array<{ id: string; nombre: string; grupoId: string | null }>;
}

/** Historial del cliente: lo filtra, lo ordena y lo pagina el BACKEND. */
export async function getClientSales(
  clientId: string,
  params: ClientSalesQuery = {},
  opts?: { signal?: AbortSignal }
): Promise<ClientSalesPage> {
  const res = await authClient.get<ApiOk<ClientSalesPage>>(
    `/sales/client/${clientId}`,
    { params, signal: opts?.signal }
  );
  return res.data.data;
}

/**
 * Juegos y productos que ESE cliente compro alguna vez.
 *
 * Los desplegables no se pueden armar con las filas que el navegador tiene cargadas: la
 * tabla pagina de a pocas, asi que solo ofrecerian lo que entro en la pagina visible y
 * elegir un juego de hace meses seria imposible.
 */
export async function getClientSalesFilterOptions(
  clientId: string,
  opts?: { signal?: AbortSignal }
): Promise<ClientSalesFilterOptions> {
  const res = await authClient.get<ApiOk<ClientSalesFilterOptions>>(
    `/sales/client/${clientId}/filter-options`,
    { signal: opts?.signal }
  );
  return res.data.data;
}

/**
 * UNA venta, por su id. La ruta es del dueño de la venta o de un trabajador.
 *
 * El recibo la consulta cada 4 s mientras la compra está EN_PROCESO esperando sus pines.
 * Antes hacía eso bajando las últimas 50 ventas del usuario —con todos sus pines— para
 * buscar la suya entre ellas: 50 filas cada 4 segundos para leer una.
 *
 * ⚠️ A un cliente que pide una venta ajena el backend le responde **404**, no 403: los
 * ids son enteros correlativos y un 403 delataría qué ventas existen.
 */
export async function getSaleById(
  saleId: number,
  opts?: { signal?: AbortSignal }
): Promise<UserSale> {
  const res = await authClient.get<ApiOk<UserSale>>(`/sales/${saleId}`, {
    signal: opts?.signal,
  });
  return res.data.data;
}

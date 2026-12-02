import { authClient, type ApiOk } from "./http";
import type { DateRangeQuery } from "./dateFilters";

export type TokenRechargeStatus =
  | "PENDIENTE_PAGO"
  | "EN_REVISION"
  | "COMPLETADO"
  | "CANCELADA"
  | "RECHAZADA";

export type TokenRechargeConfig = {
  dispo: boolean;
  automaticApproval: boolean;
  minAmount: string;
  maxAmount: string;
  paymentMethod: "BINANCE" | string;
  /**
   * Interruptor MAESTRO de Binance de esta tienda. Apagado, Binance no se ofrece por
   * ningún lado: ni para recargar saldo ni para pagar una compra.
   *
   * 🔴 MANDA sobre `dispo`, así que no se mira solo: usá `recargaBinanceHabilitada()`.
   *
   * ⚠️ Opcional: con un backend viejo no llega y se asume ENCENDIDO (su default).
   */
  binanceHabilitado?: boolean;
  /**
   * ¿Se puede pagar una COMPRA (pines o recarga directa) por Binance?
   *
   * 🔴 Apagado NO afecta a recargar saldo, y ese es el punto entero del interruptor: el
   * cliente recarga por Binance y paga lo que compra con ese saldo.
   *
   * ⚠️ Opcional: con un backend viejo no llega y se asume ENCENDIDO.
   */
  binanceComprasHabilitado?: boolean;
};

/**
 * ¿La tienda puede ofrecer Binance para PAGAR UNA COMPRA (pines o recarga directa)?
 *
 * ⚠️ Mira los DOS interruptores: el maestro manda sobre el de compras. Falso solo si el
 * backend lo dijo — con un backend viejo o sin config, se asume que sí: quien decide es el
 * backend (responde 400) y esconder Binance ante un corte de red costaría ventas.
 */
export function comprasBinanceHabilitadas(
  config: TokenRechargeConfig | null | undefined,
): boolean {
  return (
    config?.binanceHabilitado !== false &&
    config?.binanceComprasHabilitado !== false
  );
}

/**
 * ¿La tienda puede ofrecer Binance para RECARGAR SALDO?
 *
 * 🔴 `dispo` NO alcanza: el maestro manda sobre él, así que con el maestro apagado hay que
 * esconder Binance aunque `dispo` siga diciendo que sí. El backend lo rechaza con 400 de
 * todas formas; esto evita ofrecerle al cliente un camino cerrado.
 *
 * ⚠️ Acá sí hace falta `dispo`, así que sin config es `false`: al revés que en las
 * compras, lo que está en juego es mostrar un formulario de monto sin conocer los topes.
 */
export function recargaBinanceHabilitada(
  config: TokenRechargeConfig | null | undefined,
): boolean {
  return !!config?.dispo && config.binanceHabilitado !== false;
}

export type TokenRechargeUser = {
  id: string;
  nombre_usuario: string;
  correo?: string | null;
  telefono?: string | null;
};

export type TokenRecharge = {
  id: string;
  userId: string;
  user?: TokenRechargeUser;

  amount: string;
  status: TokenRechargeStatus;
  paymentMethod: string;

  creditedAt?: string | null;
  creditedByWorkerId?: string | null;
  approvedByWorkerId?: string | null;
  rejectedByWorkerId?: string | null;
  rejectionReason?: string | null;

  binanceMerchantTradeNo?: string | null;
  binancePrepayId?: string | null;
  binanceCheckoutUrl?: string | null;
  binanceTransactionId?: string | null;
  binanceStatus?: string | null;
  binanceExpireAt?: string | null;
  paidAt?: string | null;

  /**
   * Bono de recarga. `null` = sin bono (lo normal y todo el historico).
   *
   * ⚠️ `amount` sigue siendo el DINERO REAL que pagó el cliente; el bono va APARTE. El
   * saldo que se le acreditó fue `amount + montoBono`. Sumarlo a `amount` para mostrar
   * "lo que pagué" diría de más.
   *
   * ⚠️ Opcionales: contra un backend sin desplegar llegan `undefined` y no se pinta nada.
   */
  montoBono?: string | null;
  bonoPorcentaje?: string | null;

  createdAt: string;
  updatedAt: string;
};

/**
 * Lo que el servidor contesta cuando se le pregunta "¿cuánto bono me tocaría?".
 *
 * ⚠️ NO trae la tabla de escalones ni el motivo interno: son datos del negocio. Lo único
 * que se le dice al cliente es cuánto le tocaría y, si no llega, desde cuánto sí.
 */
export type PreviaBono = {
  aplica: boolean;
  /** `"5.00"` = 5 %. `null` cuando no aplica. */
  porcentaje: string | null;
  bono: string;
  total: string;
  /** Desde cuánto bonifica, para el incentivo "recargá X más". */
  minimoMasBajo: string | null;
};

export type TokenRechargeCreateInput = {
  amount: number | string;
  description?: string;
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
};

export type TokenRechargeCreateResponse = {
  recharge: TokenRecharge;
  binance: {
    merchantTradeNo?: string;
    prepayId?: string;
    checkoutUrl?: string;
    expireTime?: number;
    [key: string]: unknown;
  };
};

export type PaginatedTokenRecharges = {
  items: TokenRecharge[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pageCount: number;
  };
};

export type GetMineTokenRechargesQuery = {
  page?: number;
  limit?: number;
  status?: TokenRechargeStatus;
  paymentMethod?: string;
} & DateRangeQuery;

export async function getTokenRechargeConfig(): Promise<TokenRechargeConfig> {
  const { data } = await authClient.get<ApiOk<TokenRechargeConfig>>(
    "/token-recharges/config"
  );
  return ((data as any).data ?? data) as TokenRechargeConfig;
}

export async function createTokenRecharge(
  input: TokenRechargeCreateInput
): Promise<TokenRechargeCreateResponse> {
  const payload = {
    amount:
      typeof input.amount === "number"
        ? input.amount.toFixed(3)
        : String(input.amount),
    description: input.description?.trim() || undefined,
    binanceCuentaId: input.binanceCuentaId || undefined,
  };

  const { data } = await authClient.post<ApiOk<TokenRechargeCreateResponse>>(
    "/token-recharges",
    payload
  );

  return ((data as any).data ?? data) as TokenRechargeCreateResponse;
}

/**
 * Previa del bono para un monto. Se llama con debounce mientras el cliente teclea.
 *
 * ⚠️ NO es autoridad: el bono se recalcula en el servidor al acreditar, bajo el lock. Esto
 * es lo que se le MUESTRA, y sale de la misma función que acredita para que no pueda
 * prometer un número y entregar otro.
 *
 * ⚠️ El cliente sale del JWT: no hay parámetro de usuario.
 */
export async function previewBono(
  amount: number | string,
  opts?: { signal?: AbortSignal },
): Promise<PreviaBono> {
  const { data } = await authClient.get<ApiOk<PreviaBono>>(
    "/token-recharges/preview-bono",
    {
      params: {
        amount: typeof amount === "number" ? amount.toFixed(3) : String(amount),
      },
      signal: opts?.signal,
    },
  );
  return ((data as any).data ?? data) as PreviaBono;
}

export async function getMyTokenRecharges(
  query: GetMineTokenRechargesQuery = {}
): Promise<PaginatedTokenRecharges> {
  const { data } = await authClient.get<ApiOk<PaginatedTokenRecharges>>(
    "/token-recharges/mine",
    {
      params: query,
    }
  );

  return ((data as any).data ?? data) as PaginatedTokenRecharges;
}
// src/lib/historialCliente.ts
//
// Historial de saldo del cliente: lo que ENTRÓ y lo que SALIÓ de su billetera.
//
// ⚠️ Antes la tienda solo podía mostrar `GET /users/me-cliente/token-topups`, que filtra
// `amount > 0`: el cliente veía lo que le acreditaron y NADA de lo que gastó, así que el
// historial nunca explicaba su saldo.

import { authClient, type ApiOk } from "./http";
import { toDateRangeQuery, type DateFilterState } from "./dateFilters";

export type TipoSaldo =
  | "recarga"
  | "carga-manual"
  | "compra-pines"
  | "recarga-directa"
  | "reintegro";

export interface FilaSaldo {
  id: string;
  tipo: TipoSaldo;
  /** "Recarga de saldo" | "Compra #123" | "Recarga directa #45". */
  concepto: string;
  /** Firmado y con signo explícito: "+10.000" | "-2.400". */
  montoUSD: string;
  /** El estado nativo de la compra; una recarga acreditada no tiene. */
  estado: string | null;
  /** ISO. En JSON no existen las fechas. */
  fecha: string;
}

export interface PaginaSaldo {
  items: FilaSaldo[];
  meta: { total: number; page: number; limit: number; pageCount: number };
  /** Solo en un export: había más filas que el tope y quedaron afuera. */
  truncado?: boolean;
  limite?: number;
}

export interface ConsultaSaldo {
  page?: number;
  limit?: number;
  /** Baja TODO el filtro de una (con tope) para el Excel, en vez de una página. */
  export?: boolean;
}

export async function getHistorialSaldo(
  filtro: DateFilterState,
  params: ConsultaSaldo = {},
  opts?: { signal?: AbortSignal },
): Promise<PaginaSaldo> {
  const res = await authClient.get<ApiOk<PaginaSaldo>>(
    "/historial-cliente/saldo",
    {
      params: { ...toDateRangeQuery(filtro), ...params },
      signal: opts?.signal,
    },
  );
  return res.data.data;
}

/** ¿La fila suma o resta? El backend ya manda el signo pegado al monto. */
export function esEntrada(fila: FilaSaldo): boolean {
  return fila.montoUSD.trim().startsWith("+");
}

const ETIQUETAS: Record<TipoSaldo, string> = {
  recarga: "Recarga",
  "carga-manual": "Carga de saldo",
  "compra-pines": "Compra",
  "recarga-directa": "Recarga directa",
  reintegro: "Reintegro",
};

export function etiquetaTipo(tipo: TipoSaldo): string {
  return ETIQUETAS[tipo] ?? tipo;
}

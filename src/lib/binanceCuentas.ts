// Las cuentas de Binance entre las que el cliente elige para el pago directo.
//
// 🔴 **Hasta 2026-11-23 había UNA sola para toda la instalación**, así que no había nada
// que elegir: el backend devolvía su Pay ID y listo. Ahora las cuentas son globales, se
// ASIGNAN a portales, y el cliente de este portal elige a cuál transferir. El pedido
// SELLA la elegida: la verificación va a buscar su pago en ESA cuenta y en ninguna otra,
// así que mandar la equivocada es mandar el dinero a donde nadie lo va a buscar.
//
// ⚠️ **Exige sesión**: lleva el Pay ID y el titular de las cuentas del negocio. Va con
// `authClient` porque es una ruta de cliente; un visitante anónimo no la pide.
//
// ⚠️ Solo trae las ACTIVAS de SU portal, y el backend lo acota con la tienda del header —
// la tienda no manda ningún id de portal. Si la lista viene vacía, este portal no puede
// cobrar por pago directo aunque su modo lo diga.
//
// ⚠️ **Sin nada de credenciales.** El cliente no tiene por qué saber si una cuenta puede
// verificar sola: eso cambia si su pago se acredita al instante o lo revisa un humano, y
// es información interna.

import { authClient } from "./http";
import type { ApiOk } from "./http";

export type CuentaBinance = {
  id: string;
  /** Cómo la nombró el operador ("Principal", "Cuenta 2"): es lo que el cliente ve. */
  alias: string;
  payId: string | null;
  nombreTitular: string | null;
  qrUrl: string | null;
  instrucciones: string | null;
};

/**
 * Las cuentas que este portal ofrece.
 *
 * ⚠️ Devuelve `[]` si falla: la pantalla lo trata como "no hay pago directo disponible" y
 * deja el resto funcionando. Quien decide de verdad es el backend al crear el pedido.
 */
export async function getCuentasBinance(): Promise<CuentaBinance[]> {
  try {
    const { data } = await authClient.get<ApiOk<CuentaBinance[]>>(
      "/binance-cuentas",
    );
    const lista = (data as any)?.data ?? data;
    return Array.isArray(lista) ? (lista as CuentaBinance[]) : [];
  } catch {
    return [];
  }
}

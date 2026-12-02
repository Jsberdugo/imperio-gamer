// src/lib/limites.ts
//
// Lo UNICO que la tienda sabe de los topes del cliente: 2 booleanos.
//
// ⚠️ El backend NO devuelve el tope, ni lo consumido, ni lo que queda, y eso es a proposito:
// el cliente no tiene por que conocer su limite. No agregar campos "para mostrar cuanto le
// falta" — habria que cambiar el backend, y la decision fue que no.

import { authClient } from "./http";

export interface MisLimites {
  /** `false` = ya llego al tope de saldo (o lo pasaria con lo que ya pidio). */
  puedeRecargarSaldo: boolean;
  /** `false` = ya llego al tope de consumo de hoy. */
  puedeComprar: boolean;
}

/** Lo que se asume cuando no se sabe: que puede. Ver `getMisLimites`. */
export const SIN_RESTRICCION: MisLimites = {
  puedeRecargarSaldo: true,
  puedeComprar: true,
};

/**
 * ⚠️ **FALLA ABIERTO.** Si la consulta no responde, la tienda asume que el cliente puede y
 * lo deja intentar: quien de verdad decide es el backend, que rechaza con un 400. Fallar
 * cerrado aca convertiria un hipo de red en "no podes comprar", que es peor y encima
 * mentiria.
 */
export async function getMisLimites(): Promise<MisLimites> {
  const { data } = await authClient.get("/limites/mi-estado");
  const d = data?.data ?? {};
  return {
    puedeRecargarSaldo: d.puedeRecargarSaldo !== false,
    puedeComprar: d.puedeComprar !== false,
  };
}

/** El `code` que manda el backend cuando corta por tope (el filtro lo conserva). */
export const CODE_LIMITE_SALDO = "LIMITE_SALDO";
export const CODE_LIMITE_CONSUMO = "LIMITE_CONSUMO";

/**
 * ¿Este error es un tope alcanzado?
 *
 * ⚠️ Se mira el `code` y NO el texto del mensaje: el texto es copia que puede cambiar, y
 * comparar cadenas de cara al usuario es como se rompen estas cosas en silencio.
 */
export function esLimiteAlcanzado(err: unknown): boolean {
  const code = (err as any)?.response?.data?.code;
  return code === CODE_LIMITE_SALDO || code === CODE_LIMITE_CONSUMO;
}

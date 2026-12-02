// src/lib/busquedaCatalogo.ts
//
// Reglas de búsqueda del catálogo, compartidas por el buscador del navbar y el de la
// página de catálogo. Viven acá para que los dos den EXACTAMENTE los mismos resultados:
// con una copia por pantalla, el día que cambie el criterio cambia en una y no en la
// otra, y el cliente ve dos respuestas distintas a la misma búsqueda.

import type { Product } from "./products";

/** Minúsculas y sin acentos: "Pubg" y "púbg" tienen que encontrar lo mismo. */
export function normalizar(s?: string | null): string {
  return (s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

/** ¿`valor` contiene el término ya normalizado? */
export function coincide(valor: string | null | undefined, term: string): boolean {
  return normalizar(valor).includes(term);
}

export interface JuegoConPaquetes {
  /** Nombre del juego tal como lo devuelve el backend. Vacío = producto sin juego. */
  juego: string;
  paquetes: Product[];
}

/**
 * Agrupa por juego los productos que coinciden con la búsqueda.
 *
 * Si lo que coincide es el NOMBRE DEL JUEGO se devuelven todos sus paquetes; si coincide
 * solo algún paquete, solo esos. Es lo que espera quien escribe: "pubg" lista el juego
 * entero, "310" lleva al paquete.
 *
 * Con el término vacío devuelve [] a propósito: el buscador no muestra el catálogo
 * completo hasta que se escribe algo.
 */
export function buscarEnCatalogo(
  productos: Product[],
  termino: string,
): JuegoConPaquetes[] {
  const term = normalizar(termino);
  if (!term) return [];

  const porJuego = new Map<string, Product[]>();
  for (const p of productos) {
    const juego = (p.grupo ?? "").trim();
    const lista = porJuego.get(juego);
    if (lista) lista.push(p);
    else porJuego.set(juego, [p]);
  }

  const salida: JuegoConPaquetes[] = [];

  for (const [juego, paquetes] of porJuego) {
    const juegoCoincide = coincide(juego, term);
    const paquetesCoinciden = paquetes.filter((p) => coincide(p.nombre, term));

    if (!juegoCoincide && paquetesCoinciden.length === 0) continue;

    salida.push({
      juego,
      paquetes: juegoCoincide ? paquetes : paquetesCoinciden,
    });
  }

  // Orden estable: sin esto, dos búsquedas iguales pueden listar los juegos distinto
  // según el orden en que el backend devolvió las filas.
  return salida.sort((a, b) => a.juego.localeCompare(b.juego));
}

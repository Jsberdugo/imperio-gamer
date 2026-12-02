// src/lib/recargasDisplay.ts
//
// Cómo se agrupa y se busca el catálogo de recargas directas.
//
// ⚠️ En este backend una recarga NO tiene juego propio (`ProductGroup`) ni foto: lo único
// con qué agrupar es `game`, el nombre del juego que da el proveedor. Un producto sin
// `game` sale solo, con su nombre — no se inventa un grupo.

import { normalizar } from "./busquedaCatalogo";
import type { RecargaProductoPublico } from "./directRecharges";

export interface GrupoRecargas {
  /** Nombre del juego tal como viene. Vacío = el producto va suelto. */
  juego: string;
  paquetes: RecargaProductoPublico[];
}

/** "100" antes que "1060": orden natural, no alfabético. */
function naturalCompare(a: string, b: string): number {
  return a.localeCompare(b, "es", { numeric: true, sensitivity: "base" });
}

/** El `game` del proveedor viene en MAYÚSCULAS_CON_GUIONES. Se lee mejor así. */
export function nombreJuego(game: string | null | undefined): string {
  const limpio = (game ?? "").trim();
  if (!limpio) return "";

  return limpio
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .toUpperCase();
}

export function agruparRecargas(
  productos: RecargaProductoPublico[],
): GrupoRecargas[] {
  const porJuego = new Map<string, RecargaProductoPublico[]>();

  for (const p of productos) {
    const juego = nombreJuego(p.game);
    const lista = porJuego.get(juego);
    if (lista) lista.push(p);
    else porJuego.set(juego, [p]);
  }

  const grupos: GrupoRecargas[] = [];
  for (const [juego, paquetes] of porJuego) {
    grupos.push({
      juego,
      paquetes: [...paquetes].sort((a, b) => naturalCompare(a.nombre, b.nombre)),
    });
  }

  // Los que no traen juego van al final: es el cajón de lo que el proveedor no
  // clasificó, no un juego más.
  return grupos.sort((a, b) => {
    if (!a.juego) return 1;
    if (!b.juego) return -1;
    return naturalCompare(a.juego, b.juego);
  });
}

/**
 * Filtra por texto. Cada palabra tiene que aparecer en el juego o en el paquete, así
 * "free 310" encuentra el paquete de 310 de Free Fire.
 *
 * Si lo que coincide es el NOMBRE DEL JUEGO se devuelven todos sus paquetes.
 */
export function filtrarGrupos(
  grupos: GrupoRecargas[],
  termino: string,
): GrupoRecargas[] {
  const palabras = normalizar(termino).split(" ").filter(Boolean);
  if (!palabras.length) return grupos;

  const salida: GrupoRecargas[] = [];

  for (const g of grupos) {
    const juegoNorm = normalizar(g.juego);
    const juegoCoincide = palabras.every((w) => juegoNorm.includes(w));

    if (juegoCoincide) {
      salida.push(g);
      continue;
    }

    const paquetes = g.paquetes.filter((p) => {
      const texto = `${juegoNorm} ${normalizar(p.nombre)}`;
      return palabras.every((w) => texto.includes(w));
    });

    if (paquetes.length) salida.push({ ...g, paquetes });
  }

  return salida;
}

export function contarPaquetes(grupos: GrupoRecargas[]): number {
  return grupos.reduce((acc, g) => acc + g.paquetes.length, 0);
}

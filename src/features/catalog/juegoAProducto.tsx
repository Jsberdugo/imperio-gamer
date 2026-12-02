import type { Product as ProductoVista } from "@/types";
import type { JuegoCatalogo } from "../../hooks/useCatalogo";
import { OfertaBadge, PrecioConOferta } from "../../components/ofertas/OfertaUI";

/**
 * Un juego del catálogo real → la tarjeta del diseño.
 *
 * 🔴 No se calcula ningún precio: se elige el paquete de menor precio de LISTA y se
 * pinta con las piezas de ofertas (`PrecioConOferta` / `OfertaBadge`), que usan el precio
 * y la oferta que mandó el backend.
 *
 * `nowMs` mueve el vencimiento de las ofertas: una con fecha de fin se apaga sola.
 */
export function juegoAProducto(juego: JuegoCatalogo, nowMs: number): ProductoVista {
  const { grupo, paquetes, minimo } = juego;
  const masBarato = paquetes.find((p) => Number(p.precio) === minimo) ?? paquetes[0];

  return {
    id: grupo.id,
    name: grupo.nombre,
    category: "pins",
    iconUrl: grupo.logoUrl && String(grupo.logoUrl).trim() ? grupo.logoUrl : null,
    instructions: grupo.instrucciones || undefined,
    priceFromSlot: masBarato ? (
      <PrecioConOferta
        precio={masBarato.precio}
        oferta={masBarato.oferta}
        nowMs={nowMs}
      />
    ) : undefined,
    offerBadgeSlot: masBarato?.oferta ? (
      <OfertaBadge oferta={masBarato.oferta} nowMs={nowMs} />
    ) : undefined,
    denominations: paquetes.map((p) => ({
      id: p.id,
      name: p.nombre,
      price: String(p.precio),
    })),
  };
}

/** ¿Algún paquete de la lista trae oferta? Si no, el reloj de 1 s no hace falta. */
export function hayOfertas(juegos: JuegoCatalogo[]): boolean {
  return juegos.some((j) => j.paquetes.some((p) => !!p.oferta));
}

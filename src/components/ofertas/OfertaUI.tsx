// Las piezas con las que GamerVault pinta una oferta: la insignia del descuento y el
// precio con el de lista tachado.
//
// 🔴 **El precio de pantalla sale de `lib/offers.ts`, que espeja la aritmética del
// backend.** Si alguien calcula el descuento acá "a mano", la tienda promete un número y
// la compra cobra otro — y el que manda es el backend.
//
// ⚠️ Una oferta con fecha de fin se APAGA sola al vencer (`ofertaViva`): la pestaña puede
// quedar abierta, y a partir de ese momento el backend cobra el precio normal. Mostrar el
// descuento ahí sería mentir.

import { useEffect, useState } from "react";

import {
  effectiveUnitPrice,
  offerBadgeLabel,
  offerDetalles,
  ofertaViva,
  toNum,
  type ProductOffer,
} from "../../lib/offers";

/** Reloj de 1 s, solo para que el countdown y el vencimiento se muevan. */
export function useAhora(activo = true): number {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    if (!activo) return;
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [activo]);
  return ahora;
}

const fmt = (n: number) =>
  n.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

/** "-20%" / "-$2.00" / "Para ti -20%". `null` si la oferta ya terminó. */
export function OfertaBadge({
  oferta,
  nowMs,
  className = "",
}: {
  oferta?: ProductOffer | null;
  nowMs: number;
  className?: string;
}) {
  const viva = ofertaViva(oferta ?? null, nowMs);
  if (!viva) return null;
  return (
    <span
      className={
        "inline-flex shrink-0 items-center rounded-md bg-emerald-500/15 px-2 py-0.5 " +
        "text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 " +
        className
      }>
      {offerBadgeLabel(viva)}
    </span>
  );
}

/**
 * El precio unitario: con oferta, el efectivo + el de lista tachado.
 *
 * ⚠️ En una oferta de monto fijo POR VENTA el unitario NO se puede mostrar (depende de la
 * cantidad): `precioFinalUnidad` llega `null` y acá se pinta el de lista con su insignia.
 * El total con descuento sí se calcula en la pantalla de compra.
 */
export function PrecioConOferta({
  precio,
  oferta,
  nowMs,
  className = "",
}: {
  precio: number | string;
  oferta?: ProductOffer | null;
  nowMs: number;
  className?: string;
}) {
  const viva = ofertaViva(oferta ?? null, nowMs);
  const lista = toNum(precio);
  const efectivo = effectiveUnitPrice(precio, viva);
  const conDescuento = !!viva && efectivo < lista;

  if (!conDescuento) {
    return <span className={className}>${fmt(lista)}</span>;
  }

  return (
    <span className={"inline-flex items-baseline gap-1.5 " + className}>
      <span className="text-white/40 line-through">${fmt(lista)}</span>
      <span className="font-semibold text-emerald-300">${fmt(efectivo)}</span>
    </span>
  );
}

/**
 * Lo que la oferta dice ADEMÁS del precio: cuándo termina, cuántos usos quedan y cuántos
 * le quedan a quien mira.
 *
 * ⚠️ Esto no es decoración: una oferta con tope por cliente que ya se agotó se cobra a
 * precio normal, y enterarse recién al pagar es la peor forma de descubrirlo.
 */
export function OfertaDetalles({
  oferta,
  nowMs,
  className = "",
}: {
  oferta?: ProductOffer | null;
  nowMs: number;
  className?: string;
}) {
  const lineas = offerDetalles(oferta ?? null, nowMs);
  if (!lineas.length) return null;
  return (
    <p className={"text-xs text-white/60 " + className}>{lineas.join(" · ")}</p>
  );
}

// src/lib/offers.ts
//
// Portado del arbol original. Es el CONTRATO de las ofertas y la matematica de
// DISPLAY: espeja `offer.rules.ts` del backend para que el precio que se PINTA sea el
// que se va a cobrar.
//
// 🔴 Aca NO hay nada de tienda, y es correcto: el backend devuelve SOLO las ofertas de
// la tienda que esta sirviendo esta pagina (`Offer.tiendaId`). La tienda no elige ni
// filtra nada — si lo hiciera, bastaria con tocar el front para cobrarse el descuento
// de otra marca.
//
// ⚠️ El backend SIEMPRE manda: esto es para mostrar. Si difieren, gana el backend.
import { headersSesionOpcional, publicClient, type ApiOk } from "./http";
import { lecturaCacheada } from "./cacheLectura";

export type OfferTipo = "PERCENT" | "FIXED";
export type OfferFixedMode = "POR_UNIDAD" | "POR_VENTA";

/** Bloque `oferta` que viaja DENTRO de cada producto del catálogo (o null). */
export type ProductOffer = {
  id: string;
  titulo: string;
  tipo: OfferTipo;
  fixedMode: OfferFixedMode | null;
  valor: string; // 3 dec (PERCENT: >0..100 con decimales, FIXED: USD)
  desde: string | null; // ISO
  hasta: string | null; // ISO
  stockRestante: number | null;
  /** Límite de usos por cliente (o null). El catálogo es anónimo: se muestra
   * como leyenda para que nadie descubra el tope recién al pagar. */
  maxUsesPorUsuario: number | null;
  /** Unitario con descuento; null si FIXED POR_VENTA (depende de la cantidad). */
  precioFinalUnidad: string | null;
  /** Oferta PERSONAL de quien mira (llega solo con sesión iniciada). Opcional: un
   *  backend sin desplegar no lo manda. */
  personal?: boolean;
  /** Usos que le quedan a quien mira si hay tope por cliente (null = sin tope o
   *  sin sesión). Opcional: un backend sin desplegar no lo manda. */
  usosRestantesTuyos?: number | null;
};

/** Tarjeta del carrusel público de ofertas. */
export type PublicOffer = {
  id: string;
  titulo: string;
  tipo: OfferTipo;
  fixedMode: OfferFixedMode | null;
  valor: string;
  desde: string | null;
  hasta: string | null;
  stockRestante: number | null;
  empiezaEnFuturo: boolean;
  esVigente: boolean;
  /** Oferta personal de quien mira (solo con sesión). */
  personal?: boolean;
  usosRestantesTuyos?: number | null;
  ejemplo: {
    nombre: string;
    precioLista: string;
    precioFinalUnidad: string | null;
    /** A dónde lleva la tarjeta (opcionales: un backend sin desplegar no los manda). */
    productId?: string | null;
    grupo?: string | null;
    esRecarga?: boolean;
  } | null;
};

export async function getPublicOffers(): Promise<PublicOffer[]> {
  // Caché corta (15 s): ofertas PERSONALES del cliente, invalidada al cambiar de
  // sesión (setAuthToken → invalidarLecturas).
  // ⚠️ `publicClient` y no `authClient`: el backend nunca da 401 acá (token
  // vencido = anónimo) y el interceptor de `authClient` cerraría la sesión.
  return lecturaCacheada(
    "offers:public",
    async () => {
      const { data } = await publicClient.get<ApiOk<PublicOffer[]>>("/offers/public", {
        headers: headersSesionOpcional(),
      });
      const arr = ((data as any).data ?? (data as any)) as PublicOffer[];
      return Array.isArray(arr) ? arr : [];
    },
    15_000,
  );
}

// ---------- Matemática de DISPLAY (el backend siempre manda) ----------
// Espeja offer.rules.ts del backend: 3 decimales, efectivo nunca < 0, y en
// POR_VENTA el descuento se redondea a precisión por-unidad para que
// total == unitario × cantidad.

function round3(n: number): number {
  return Math.round((n + Number.EPSILON) * 1000) / 1000;
}

export function toNum(v: number | string | null | undefined): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** Precio unitario efectivo para pintar. En POR_VENTA devuelve el de lista. */
export function effectiveUnitPrice(
  precioLista: number | string,
  oferta?: ProductOffer | null
): number {
  const lista = toNum(precioLista);
  if (!oferta) return lista;
  if (oferta.precioFinalUnidad != null) return toNum(oferta.precioFinalUnidad);
  return lista;
}

export type OfferTotals = {
  bruto: number; // lista × cantidad
  descuento: number; // >= 0
  total: number; // lo que cobra el backend (estimación exacta)
  unit: number; // unitario efectivo
};

/** Totales estimados de una compra con oferta (misma matemática del backend). */
export function computeOfferTotals(
  precioLista: number | string,
  cantidad: number,
  oferta?: ProductOffer | null
): OfferTotals {
  const lista = round3(toNum(precioLista));
  const qty = Math.max(1, Math.trunc(cantidad || 1));
  const bruto = round3(lista * qty);

  if (!oferta) return { bruto, descuento: 0, total: bruto, unit: lista };

  const valor = toNum(oferta.valor);
  let unit: number;

  if (oferta.tipo === "PERCENT") {
    unit = round3(lista * (1 - valor / 100));
  } else if (oferta.fixedMode === "POR_VENTA") {
    const totalDesc = Math.max(0, bruto - valor);
    unit = round3(totalDesc / qty);
  } else {
    unit = round3(lista - valor);
  }

  if (unit < 0) unit = 0;
  if (unit >= lista) return { bruto, descuento: 0, total: bruto, unit: lista };

  const total = round3(unit * qty);
  const descuento = round3(bruto - total);
  if (descuento <= 0) return { bruto, descuento: 0, total: bruto, unit: lista };

  return { bruto, descuento, total, unit };
}

/** "Máx. N por cliente" cuando la oferta tiene tope por usuario. */
export function offerLimiteLabel(
  oferta: ProductOffer | null | undefined
): string | null {
  const n = oferta?.maxUsesPorUsuario;
  return n != null ? `Máx. ${n} por cliente` : null;
}

/** "-20%" | "-$2.00" | "-$2.00 por venta" (para badges). */
export function offerBadgeLabel(oferta: ProductOffer | PublicOffer): string {
  // Una oferta personal se anuncia como tal: el cliente tiene que saber que ese precio
  // es SUYO y no el que ve todo el mundo. Así cambia en todas las pantallas a la vez.
  const paraTi = "personal" in oferta && oferta.personal ? "Para ti " : "";
  const v = toNum(oferta.valor);
  if (oferta.tipo === "PERCENT") {
    // ⚠️ El porcentaje EXACTO que se cobra (hasta 3 decimales, coma decimal). Antes
    // se redondeaba a 1 decimal y un 0,25 % se anunciaba como "-0.3%".
    const pct = v.toLocaleString("es-VE", { maximumFractionDigits: 3 });
    return `${paraTi}-${pct}%`;
  }
  // ⚠️ Hasta 3 decimales y con "$": con 2, un descuento de 0,001 salía "-0.00" y
  // se leía como que la oferta no descontaba nada.
  const monto = `-$${v.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  })}`;
  return `${paraTi}${oferta.fixedMode === "POR_VENTA" ? `${monto} por venta` : monto}`;
}

/** Partes de countdown hacia un ISO futuro; null si ya pasó o no hay fecha. */
export function countdownParts(
  iso: string | null | undefined,
  nowMs: number
): { d: number; h: number; m: number; s: number } | null {
  if (!iso) return null;
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) return null;
  const diff = target - nowMs;
  if (diff <= 0) return null;
  const total = Math.floor(diff / 1000);
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

export function countdownLabel(
  iso: string | null | undefined,
  nowMs: number
): string | null {
  const p = countdownParts(iso, nowMs);
  if (!p) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (p.d > 0) return `${p.d}d ${pad(p.h)}h ${pad(p.m)}m ${pad(p.s)}s`;
  return `${pad(p.h)}h ${pad(p.m)}m ${pad(p.s)}s`;
}

/**
 * Lo que la página del producto dice de la oferta, además del precio:
 * "Termina en 9d 07h 31m", "Quedan 5 usos" (stock total) y "Te quedan 2 usos"
 * (o, sin sesión, "Máx. 2 por cliente"). Vacío si la oferta no tiene fin ni topes.
 */
export function offerDetalles(
  oferta: ProductOffer | null | undefined,
  nowMs: number
): string[] {
  if (!oferta) return [];
  // Terminada: una sola línea, y sin usos (ya no hay qué usar).
  if (ofertaTerminada(oferta, nowMs)) return ["Oferta terminada"];
  const out: string[] = [];
  const termina = countdownLabel(oferta.hasta, nowMs);
  if (termina) out.push(`Termina en ${termina}`);
  const stock = oferta.stockRestante;
  if (stock != null) out.push(stock === 1 ? "Queda 1 uso" : `Quedan ${stock} usos`);
  const tuyos = oferta.usosRestantesTuyos;
  if (tuyos != null) {
    out.push(tuyos === 1 ? "Te queda 1 uso" : `Te quedan ${tuyos} usos`);
  } else {
    const limite = offerLimiteLabel(oferta);
    if (limite) out.push(limite);
  }
  return out;
}

/** ¿Hace falta el aviso "si ya lo usaste, se cobra el precio normal"? Solo cuando
 *  hay tope por cliente y NO se sabe cuántos usó (sin sesión). */
export function offerAvisoTope(oferta: ProductOffer | null | undefined): boolean {
  return oferta?.maxUsesPorUsuario != null && oferta.usosRestantesTuyos == null;
}

/** ¿Ya pasó la fecha de fin? (sin fecha de fin, nunca termina por tiempo). */
export function ofertaTerminada(
  oferta: { hasta: string | null } | null | undefined,
  nowMs: number
): boolean {
  if (!oferta?.hasta) return false;
  const fin = new Date(oferta.hasta).getTime();
  return !Number.isNaN(fin) && fin <= nowMs;
}

/**
 * La oferta si sigue vigente, o null si ya terminó. Para calcular el precio en
 * pantalla: la página puede quedar abierta cuando la oferta vence, y a partir de
 * ahí el backend cobra el precio normal — mostrar el descuento sería mentir.
 */
export function ofertaViva<T extends { hasta: string | null }>(
  oferta: T | null | undefined,
  nowMs: number
): T | null {
  if (!oferta) return null;
  return ofertaTerminada(oferta, nowMs) ? null : oferta;
}

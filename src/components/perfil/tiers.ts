export const TIERS = [
  {
    name: "Bronce",
    min: 0,
    max: 99.99,
    discount: 0,
    color: "#CD7F32",
    dimColor: "#7a4a18",
    bg: "rgba(205,127,50,0.1)",
    border: "rgba(205,127,50,0.35)",
    next: 100,
    label: "Nivel de entrada",
    perks: ["Acceso al catálogo completo", "Soporte estándar"],
  },
  {
    name: "Plata",
    min: 100,
    max: 499.99,
    discount: 3,
    color: "#B8C4CC",
    dimColor: "#6b7a82",
    bg: "rgba(184,196,204,0.1)",
    border: "rgba(184,196,204,0.3)",
    next: 500,
    label: "Comprador frecuente",
    perks: ["3% descuento", "Soporte prioritario", "Ofertas Plata"],
  },
  {
    name: "Oro",
    min: 500,
    max: 1999.99,
    discount: 7,
    color: "#D4A843",
    dimColor: "#8a6a1a",
    bg: "rgba(212,168,67,0.1)",
    border: "rgba(212,168,67,0.3)",
    next: 2000,
    label: "Comprador premium",
    perks: [
      "7% descuento",
      "Soporte VIP 24/7",
      "Acceso anticipado",
      "Bonos de recarga",
    ],
  },
  {
    name: "Diamante",
    min: 2000,
    max: Infinity,
    discount: 12,
    color: "#5DD9FC",
    dimColor: "#1a7a9a",
    bg: "rgba(93,217,252,0.08)",
    border: "rgba(93,217,252,0.3)",
    next: null,
    label: "Élite Imperio Gamer",
    perks: [
      "12% descuento",
      "Gestor dedicado",
      "Precios especiales",
      "Productos limitados",
      "Cashback 2%",
    ],
  },
] as const;

export type Tier = (typeof TIERS)[number];
export type TierName = Tier["name"];

export function getTier(spent: number): Tier {
  return [...TIERS].reverse().find((tier) => spent >= tier.min) ?? TIERS[0];
}

/**
 * 🔌 PENDIENTE DE BACKEND: el total gastado y el nivel del cliente los tiene que mandar el
 * backend. Mientras no exista ese dato, TODOS los clientes se muestran en el primer nivel
 * (Bronce). Es el ÚNICO punto del front que decide el nivel: cuando el backend lo mande,
 * se reemplaza este valor por el dato real y no se toca nada más.
 *
 * ⚠️ El nivel es solo una insignia: NO cambia ningún precio. El precio de cada cliente lo
 * calcula y lo manda el backend; el front nunca aplica `discount`.
 */
export const NIVEL_PENDIENTE = 0;

export const nivelActual = (): Tier => getTier(NIVEL_PENDIENTE);

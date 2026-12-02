// ¿El cliente tiene ALGUNA vía aceptada para cargar saldo, y cuál?
//
// 🔴 Existe porque `Recharge.tsx` decidía con `recargaSaldoEnabled || binanceDisponible` y
// se OLVIDABA los pagos reportados — y si eso daba falso, rebotaba al cliente al home. Con
// WhatsApp y Binance apagados pero el reporte de pagos encendido, la tarjeta de reportar un
// pago funcionaba perfecto y era INALCANZABLE: nada llevaba a ella.
//
// ⚠️ La vía de Binance sale de `recargaBinanceHabilitada`, que ya mira el interruptor
// MAESTRO además de `dispo`. No comparar `dispo` a mano: el maestro manda sobre él.
//
// ⚠️ Se decide por el INTERRUPTOR de cada vía, no por si esa vía está lista para usarse. En
// particular, los pagos reportados cuentan con su switch encendido aunque todavía no haya
// ningún método de pago publicado: con una vía aceptada el acceso se ofrece, y si adentro
// no hay a dónde pagar, esa pantalla ya lo dice.
import {
  recargaBinanceHabilitada,
  type TokenRechargeConfig,
} from "./tokenRecharges";

export type ViasDeRecarga = {
  /** Recargar por Binance (automático). Respeta el interruptor maestro y `binancePayEnabled`. */
  binance: boolean;
  /** Transferir por fuera y reportarlo con su comprobante. */
  reportado: boolean;
  /** El CTA de recargar por WhatsApp (feature `recargaSaldoEnabled`). */
  whatsapp: boolean;
  /** ¿Hay alguna aceptada? Es lo que decide si se ofrece "Recargar saldo". */
  hay: boolean;
};

export function viasDeRecarga(
  config: TokenRechargeConfig | null | undefined,
  reportadoAceptado: boolean | null | undefined,
  whatsappAceptado: boolean | null | undefined,
  /**
   * La feature `binancePayEnabled` de la tienda (GET /config).
   *
   * 🔴 El protocolo pide las TRES cosas para la via Binance: `dispo`, el maestro
   * `binanceHabilitado` y esta feature. Sin ella, una tienda con Binance apagado seguia
   * ofreciendo recargar saldo por Binance y el cliente chocaba con el backend.
   */
  binancePayEnabled: boolean,
): ViasDeRecarga {
  const binance = binancePayEnabled && recargaBinanceHabilitada(config);
  const reportado = reportadoAceptado === true;
  const whatsapp = whatsappAceptado === true;
  return { binance, reportado, whatsapp, hay: binance || reportado || whatsapp };
}

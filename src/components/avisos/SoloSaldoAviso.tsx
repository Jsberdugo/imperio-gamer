// src/components/avisos/SoloSaldoAviso.tsx
//
// C9: decirle al cliente POR QUE no puede comprar, y cuanto le falta.
//
// 🔴 El hueco que cierra: cuando la tienda tiene Binance Pay apagado
// (`binancePayEnabled = false`, que en este fork es POR TIENDA) la unica forma de pagar
// es el saldo. Si no le alcanza, el boton de comprar se queda DESHABILITADO Y MUDO: el
// cliente ve un boton gris y no sabe si es un error de la tienda, si falta aceptar los
// terminos o si le falta plata. Encima no tiene a mano el camino para resolverlo.
//
// ⚠️ Si Binance SI esta disponible no se muestra nada: ahi el cliente tiene otra forma
// de pagar y el aviso seria ruido.

import { Link } from "react-router-dom";
import { AlertTriangle, Wallet } from "lucide-react";

function money(v: number) {
  return Number.isFinite(v) ? v.toFixed(2) : "0.00";
}

export function SoloSaldoAviso({
  binanceDisponible,
  saldoEnabled,
  recargaDisponible,
  saldo,
  total,
}: {
  /** `features.binancePayEnabled` de la tienda. */
  binanceDisponible: boolean;
  /** `features.saldoEnabled`. Sin saldo ni Binance no hay con que pagar. */
  saldoEnabled: boolean;
  /** `features.recargaSaldoEnabled`: si esta apagado, el enlace a recargar no existe. */
  recargaDisponible: boolean;
  saldo: number;
  total: number;
}) {
  // Con Binance a mano, el cliente tiene otra puerta: no hace falta avisar nada.
  if (binanceDisponible) return null;

  // Sin saldo NI Binance no hay forma de pagar. Es un problema de configuracion de la
  // tienda, no del cliente: se lo dice sin mandarlo a recargar (no serviria).
  if (!saldoEnabled) {
    return (
      <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
        <p className="text-red-200 text-sm">
          Por ahora no hay un método de pago disponible. Escríbenos y lo resolvemos.
        </p>
      </div>
    );
  }

  const falta = total - saldo;
  const alcanza = falta <= 1e-9;

  if (alcanza) {
    // Alcanza: solo se aclara con qué se paga, sin alarma.
    return (
      <div className="rounded-xl border border-[#d4a843]/15 bg-black/20 p-3 flex items-start gap-2">
        <Wallet className="w-4 h-4 text-white/60 shrink-0 mt-0.5" />
        <p className="text-white/70 text-sm">
          Esta compra se paga con tu saldo.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-4">
      <div className="flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="text-yellow-200">
            Esta compra se paga con tu saldo, y te faltan{" "}
            <b>${money(falta)}</b>.
          </p>
          <p className="text-white/60 mt-1">
            Tienes ${money(saldo)} y el total es ${money(total)}.
          </p>
          {recargaDisponible && (
            <Link
              to="/recharge"
              className="inline-block mt-3 rounded-lg bg-[#d4a843] px-4 py-2 font-bold text-[#090b0f] text-sm font-medium"
            >
              Recargar saldo
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default SoloSaldoAviso;

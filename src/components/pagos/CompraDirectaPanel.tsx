// El panel de pago de una COMPRA por Binance directo: pines y recargas directas, el mismo.
//
// 🔴 Lo usan las DOS pantallas de compra para que digan lo mismo del mismo pago. Con una
// copia por pantalla, el día que se agregue un dato de pago una de las dos se queda sin él
// y el cliente transfiere con información incompleta.
//
// ⚠️ **El QR va sobre placa BLANCA**: esta tienda es de fondo oscuro y un QR sobre oscuro
// no lo lee ningún teléfono.
//
// ⚠️ El estado lo trae la pantalla (`useCompraDirecta`), que es la que sabe si acaba de
// crear un pedido. Este componente no consulta nada por su cuenta.

import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Loader2,
  ShieldCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { MIN_ID_PAGO, pedidoCerrado, type PedidoDirecto } from "../../lib/compraDirecta";
import type { EstadoCompraDirecta } from "../../hooks/useCompraDirecta";

type Props = {
  estado: EstadoCompraDirecta;
  /**
   * Qué hacer cuando el pedido ya se resolvió. Recibe el pedido porque **no da igual
   * cómo terminó**: entregado se va a ver la compra; cancelado (pagó de menos) lo que
   * corresponde es volver al formulario, no mandarlo a ver algo que no existe.
   */
  onCerrado?: (pedido: PedidoDirecto) => void;
};

function Monto({ children }: { children: React.ReactNode }) {
  return <span className="font-mono font-semibold text-white">{children}</span>;
}

/**
 * Copia al portapapeles sin dar por hecho que la API esté disponible (http sin TLS).
 *
 * ⚠️ Mismo comportamiento que el `copiar` de `components/saldo/RecargaBinanceCard`. Es
 * cortesía de UI, no una regla de negocio: se deja local en vez de llevarlo a `lib/utils`,
 * que hoy no depende de ninguna librería de avisos.
 */
async function copiar(texto: string, queCosa: string) {
  try {
    await navigator.clipboard.writeText(texto);
    toast.success(queCosa + " copiado");
  } catch {
    toast.info("Copiá el dato a mano: tu navegador no permitió copiarlo solo.");
  }
}

export function CompraDirectaPanel({ estado, onCerrado }: Props) {
  const { pedido, datos, idPago, setIdPago, confirmando, cancelando, aviso, cancelable } =
    estado;

  if (!pedido) return null;

  const cerrado = pedidoCerrado(pedido);
  // 🔴 Cancelado NO es entregado: es el caso de haber pagado de menos. Un tilde verde
  // y un "Ver mi compra" ahí dicen lo contrario de lo que pasó.
  const cancelado = pedido.estado === "CANCELADA";
  const esVenta = pedido.tipo === "venta";
  // 🔴 Mientras el pago NO se identifico, el cliente todavia tiene que transferir y
  // pegar el ID. En cuanto se identifica —aunque el pedido siga PENDIENTE_PAGO,
  // como pasa con `MONTO_INSUFICIENTE` o `MONEDA_DISTINTA` cuando la tienda no
  // acredita sola— seguir mostrando el Pay ID y el boton es una invitacion a
  // transferir otra vez: ese segundo pago NO tendria ningun pedido que lo reclame
  // (el backend responde 409 a un segundo ID) y quedaria sin acreditar y fuera de
  // la bandeja. `cancelable` ES esa condicion (espejo de
  // `VERIFICACIONES_CANCELABLES_POR_CLIENTE` + PENDIENTE_PAGO).
  const pagoPendiente = cancelable;
  const textoCerrado = cancelado
    ? esVenta
      ? "Volver a comprar"
      : "Volver a recargar"
    : esVenta
      ? "Ver mi compra"
      : "Ver mis recargas";
  const tonoClase =
    aviso?.tono === "ok"
      ? "border-green-500/40 bg-green-500/10 text-green-300"
      : aviso?.tono === "error"
        ? "border-red-500/40 bg-red-500/10 text-red-300"
        : "border-yellow-500/40 bg-yellow-500/10 text-yellow-200";

  const queCompra =
    (pedido.productoNombre ?? "Tu compra") +
    (pedido.tipo === "venta" && pedido.cantidad > 1 ? " x" + pedido.cantidad : "");

  return (
    <div className="bg-[#10141c] p-6 rounded-xl border border-border/50 space-y-4">
      <div className="flex items-center gap-2">
        {cancelado ? (
          <XCircle className="w-5 h-5 text-red-400" />
        ) : cerrado ? (
          <CheckCircle2 className="w-5 h-5 text-green-400" />
        ) : (
          <Wallet className="w-5 h-5 text-[#d4a843]" />
        )}
        <h3 className="text-white font-semibold">
          {cancelado
            ? "Tu pedido se canceló"
            : cerrado
              ? "Tu pedido ya se resolvió"
              : "Pago por Binance en curso"}
        </h3>
      </div>

      {/* Qué se está pagando. Sin esto, un cliente con un pedido del OTRO tipo no entiende
          por qué esta pantalla le muestra un pago que no reconoce. */}
      <div className="rounded-lg border border-[#d4a843]/15 bg-black/20 p-3 space-y-1">
        <p className="text-sm text-white">
          {pedido.tipo === "venta" ? "Pedido" : "Recarga"} #{pedido.numero} · {queCompra}
        </p>
        {pedido.playerId && (
          <p className="text-xs text-white/60">ID del jugador: {pedido.playerId}</p>
        )}
        <p className="text-xs text-white/60">
          Total: <Monto>{pedido.total} USDT</Monto>
        </p>
      </div>

      {!cerrado &&
        pagoPendiente &&
        (datos?.payId ? (
          <>
            <p className="text-sm text-white/70">
              Transferí <Monto>{datos.montoUSDT} USDT</Monto> a este Pay ID y después pegá
              el ID del pago.
            </p>

            <div className="rounded-lg border border-[#d4a843]/15 bg-black/30 p-4 space-y-3">
              <div>
                <p className="text-xs text-white/50">Pay ID</p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-lg text-white break-all">
                    {datos.payId}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copiar(datos.payId as string, "Pay ID")}
                    className="text-white/60 hover:text-white"
                    aria-label="Copiar el Pay ID">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {datos.nombreTitular && (
                <div>
                  <p className="text-xs text-white/50">Titular</p>
                  <p className="text-sm text-white">{datos.nombreTitular}</p>
                </div>
              )}

              <div>
                <p className="text-xs text-white/50">Monto exacto</p>
                <div className="flex items-center gap-2">
                  <Monto>{datos.montoUSDT} USDT</Monto>
                  <button
                    type="button"
                    onClick={() => void copiar(datos.montoUSDT, "Monto")}
                    className="text-white/60 hover:text-white"
                    aria-label="Copiar el monto">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* ⚠️ Placa BLANCA: sobre el fondo oscuro de la tienda, ningún teléfono lee
                  el QR. */}
              {datos.qrUrl && (
                <div className="bg-white p-2 rounded-lg w-fit">
                  <img
                    src={datos.qrUrl}
                    alt="QR del Pay ID"
                    className="w-40 h-40 object-contain"
                  />
                </div>
              )}

              {datos.instrucciones && (
                <p className="text-xs text-white/60 whitespace-pre-line">
                  {datos.instrucciones}
                </p>
              )}
            </div>
          </>
        ) : (
          /* 🔴 Un master devolvió la tienda a MERCHANT o quitó el Pay ID. El pedido se
             sigue mostrando a propósito: el cliente pudo haber transferido ya y necesita
             pegar el ID. Esconderlo le perdería la compra Y el dinero. */
          <div className="flex items-start gap-2 rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-300" />
            <p className="text-sm text-yellow-200">
              Si ya transferiste, pegá abajo el ID del pago. Si todavía no pagaste,
              escribinos antes de transferir.
            </p>
          </div>
        ))}

      {!cerrado && pagoPendiente && (
        <div className="space-y-2">
          <label className="text-sm text-white/80" htmlFor="id-pago-compra">
            ID del pago (en tu app de Binance figura como «ID de orden»)
          </label>
          <input
            id="id-pago-compra"
            value={idPago}
            onChange={(e) => setIdPago(e.target.value)}
            placeholder="Pegá acá el ID del pago"
            className="w-full px-4 py-3 bg-[#090b0f] border border-border/50 rounded-lg text-white font-mono"
          />
          <button
            type="button"
            onClick={() => void estado.confirmar()}
            disabled={idPago.trim().length < MIN_ID_PAGO || confirmando}
            className="w-full bg-[#d4a843] font-bold text-[#090b0f] p-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
            {confirmando ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            Ya transferí: verificar mi pago
          </button>
          {idPago.trim().length > 0 && idPago.trim().length < MIN_ID_PAGO && (
            <p className="text-xs text-white/50">
              El ID del pago es más largo: copialo completo desde tu app.
            </p>
          )}
        </div>
      )}

      {aviso && (
        <div className={"rounded-lg border p-3 text-sm whitespace-pre-line " + tonoClase}>
          {aviso.texto}
        </div>
      )}

      {cerrado ? (
        <button
          type="button"
          onClick={() => onCerrado?.(pedido)}
          className="w-full bg-[#d4a843] font-bold text-[#090b0f] p-3 rounded-lg">
          {textoCerrado}
        </button>
      ) : cancelable ? (
        /* 🔴 Solo se ofrece cancelar si NO hay un pago identificado: si lo hay, cancelarlo
           dejaría ese dinero sin acreditar y fuera de la bandeja de revisión. */
        <button
          type="button"
          onClick={() => void estado.cancelar()}
          disabled={cancelando}
          className="text-xs text-white/50 underline hover:text-white/80 disabled:opacity-50">
          {cancelando
            ? "Cancelando…"
            : esVenta
              ? "Cancelar y hacer otra compra"
              : "Cancelar y hacer otra recarga"}
        </button>
      ) : (
        <p className="text-xs text-white/50">
          Ya informaste tu pago, así que este pedido lo resuelve nuestro equipo.
        </p>
      )}
    </div>
  );
}

export default CompraDirectaPanel;

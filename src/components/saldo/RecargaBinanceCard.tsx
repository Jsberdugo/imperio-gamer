import PaymentInfo from "../purchase/PaymentInfo";
import SelectorCuentaBinance from "../pagos/SelectorCuentaBinance";
import { ArrowRight, Copy, Gift, Loader2, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { mensajeVerificacion } from "../../lib/binanceDirecto";
import { useRecargaBinance, type Props, MIN_ID_PAGO } from "../../hooks/useRecargaBinance";


function Monto({ children }: { children: React.ReactNode }) {
  return <span className="font-mono font-semibold text-white">{children}</span>;
}

/** Copia al portapapeles sin dar por hecho que la API esté disponible (http sin TLS). */
async function copiar(texto: string, queCosa: string) {
  try {
    await navigator.clipboard.writeText(texto);
    toast.success(`${queCosa} copiado`);
  } catch {
    toast.info("Copiá el dato a mano: tu navegador no permitió copiarlo solo.");
  }
}

export function RecargaBinanceCard({ config, onSaldoCambio }: Props) {
  const {
    monto,
    setMonto,
    creando,
    pendiente,
    idPago,
    setIdPago,
    confirmando,
    resultado,
    cuentaId,
    setCuentaId,
    setCuentasBinance,
    faltaElegirCuenta,
    montoValido,
    bono,
    crear,
    confirmar,
    cancelar,
  } = useRecargaBinance({ config, onSaldoCambio });


  // ------------------------------------------------------------------ esqueleto
  if (pendiente === undefined) {
    return (
      <div className="bg-[#10141c] p-6 rounded-xl border border-border/50">
        <div className="flex items-center gap-2 text-white/60">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Cargando el pago por Binance…</span>
        </div>
      </div>
    );
  }

  // ------------------------------------------------- hay un pedido directo vivo
  if (pendiente) {
    const d = pendiente.directo;
    const msg = resultado ? mensajeVerificacion(resultado) : null;
    const tonoClase =
      msg?.tono === "ok"
        ? "border-green-500/40 bg-green-500/10 text-green-300"
        : msg?.tono === "error"
          ? "border-red-500/40 bg-red-500/10 text-red-300"
          : "border-yellow-500/40 bg-yellow-500/10 text-yellow-200";

    return (
      <div className="bg-[#10141c] p-6 rounded-xl border border-border/50 space-y-4">
        <div className="flex items-center gap-2">
          <Wallet className="w-5 h-5 text-[#d4a843]" />
          <h3 className="text-white font-semibold">Pago por Binance en curso</h3>
        </div>

        {d ? (
          <>
            <p className="text-sm text-white/70">
              Transferí <Monto>{d.montoUSDT} USDT</Monto> a este Pay ID y después pegá el
              ID de la orden.
            </p>

            <div className="rounded-lg border border-[#d4a843]/15 bg-black/30 p-4 space-y-3">
              <div>
                <p className="text-xs text-white/50">Pay ID</p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-lg text-white break-all">{d.payId}</span>
                  <button
                    type="button"
                    onClick={() => void copiar(d.payId, "Pay ID")}
                    className="text-white/60 hover:text-white"
                    aria-label="Copiar el Pay ID">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {d.nombreTitular && (
                <div>
                  <p className="text-xs text-white/50">Titular</p>
                  <p className="text-sm text-white">{d.nombreTitular}</p>
                </div>
              )}

              <div>
                <p className="text-xs text-white/50">Monto exacto</p>
                <div className="flex items-center gap-2">
                  <Monto>{d.montoUSDT} USDT</Monto>
                  <button
                    type="button"
                    onClick={() => void copiar(d.montoUSDT, "Monto")}
                    className="text-white/60 hover:text-white"
                    aria-label="Copiar el monto">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* ⚠️ Sobre placa BLANCA: esta tienda es de fondo oscuro y un QR sobre
                  oscuro no lo lee ningun telefono. */}
              {d.qrUrl && (
                <div className="bg-white p-2 rounded-lg w-fit">
                  <img src={d.qrUrl} alt="QR del Pay ID" className="w-40 h-40 object-contain" />
                </div>
              )}

              {d.instrucciones && (
                <p className="text-xs text-white/60 whitespace-pre-line">{d.instrucciones}</p>
              )}
            </div>
          </>
        ) : (
          <p className="text-sm text-yellow-200">
            Si ya transferiste, pegá abajo el ID de la orden. Si todavía no pagaste,
            escribinos antes de transferir.
          </p>
        )}

        {/* El ID del pago */}
        <div className="space-y-2">
          <label className="text-sm text-white/80" htmlFor="id-pago-binance">
            ID de la orden (en tu app de Binance figura como «ID de orden»)
          </label>
          <input
            id="id-pago-binance"
            value={idPago}
            onChange={(e) => setIdPago(e.target.value)}
            placeholder="Pegá acá el ID del pago"
            className="w-full px-4 py-3 bg-[#090b0f] border border-border/50 rounded-lg text-white font-mono"
          />
          <button
            type="button"
            onClick={() => void confirmar()}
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

        {msg && (
          <div className={`rounded-lg border p-3 text-sm whitespace-pre-line ${tonoClase}`}>
            {msg.texto}
          </div>
        )}

        {/* 🔴 Solo se ofrece cancelar si NO hay un pago identificado: si lo hay, cancelarla
            dejaría ese dinero sin acreditar y fuera de la bandeja de revisión. */}
        {pendiente.cancelable ? (
          <button
            type="button"
            onClick={() => void cancelar()}
            className="text-xs text-white/50 underline hover:text-white/80">
            Cancelar y hacer otra recarga
          </button>
        ) : (
          <p className="text-xs text-white/50">
            Ya informaste tu pago, así que esta recarga la resuelve nuestro equipo.
          </p>
        )}
      </div>
    );
  }

  // ------------------------------------------------------------ formulario nuevo
  return (
    <div className="bg-[#10141c] p-6 rounded-xl border border-border/50 space-y-4">
      <div className="flex items-center gap-2">
        <Wallet className="w-5 h-5 text-[#d4a843]" />
        <h3 className="text-white font-semibold">Recargar con Binance</h3>
      </div>
      <p className="text-sm text-white/60">
        Mínimo <Monto>{config.minAmount}</Monto> · Máximo <Monto>{config.maxAmount}</Monto>
      </p>

      <input
        type="number"
        step="0.01"
        value={monto}
        onChange={(e) => setMonto(e.target.value)}
        placeholder="Monto a recargar"
        className="w-full px-4 py-3 bg-[#090b0f] border border-border/50 rounded-lg text-white text-lg"
      />
      {monto.trim() !== "" && !montoValido && (
        <p className="text-sm text-red-400">
          El monto tiene que estar entre {config.minAmount} y {config.maxAmount}.
        </p>
      )}

      {/* 🔴 Lo que se promete acá tiene que ser lo que se acredita: sale de la previa del
          SERVIDOR, no de un cálculo propio. */}
      {bono?.aplica && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
          <Gift className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <p className="text-sm text-emerald-200">
            Recargas <Monto>{monto}</Monto> y recibes <Monto>{bono.total}</Monto>: tenés un{" "}
            <Monto>{bono.porcentaje}%</Monto> de bono (<Monto>+{bono.bono}</Monto>).
          </p>
        </div>
      )}

      {/* El incentivo: cuánto le falta para que empiece a bonificar. Sin esto, un cliente
          que recarga justo por debajo del primer escalón no se entera de que existe. */}
      {bono && !bono.aplica && bono.minimoMasBajo && (
        <p className="text-sm text-white/60">
          Desde <Monto>{bono.minimoMasBajo}</Monto> tu recarga lleva bono.
        </p>
      )}

      {montoValido && (
        <PaymentInfo
          paymentMethod="binance"
          totalUsd={Number(monto)}
          currentCxcBalance={0}
        />
      )}

      {/* 🔴 Arriba del botón, no debajo: elegir la cuenta es parte de decidir a
          dónde se manda el dinero, no un detalle que aparece después de pagar. */}
      <SelectorCuentaBinance
        value={cuentaId}
        onChange={setCuentaId}
        onCuentas={(lista) => setCuentasBinance(lista.length)}
      />


      <button
        type="button"
        onClick={() => void crear()}
        disabled={!montoValido || creando || faltaElegirCuenta}
        className="w-full bg-[#d4a843] font-bold text-[#090b0f] p-4 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
        {creando ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        Pagar con Binance
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}


export default RecargaBinanceCard;

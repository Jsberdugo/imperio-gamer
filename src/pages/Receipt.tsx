import { CheckCircle2, Clock, Check, Copy, History, Loader2, ShoppingCart, XCircle } from "lucide-react";
import { Link } from "react-router-dom";

import { useRecibo } from "../hooks/useRecibo";

/** Lo que pasó de verdad: una compra cancelada o sin pagar no es "exitosa". */
function estadoUi(estado: string) {
  switch (estado) {
    case "COMPLETADO":
      return { titulo: "¡Compra completada!", Icono: CheckCircle2, color: "#18a554", aro: "rgba(24,165,84," };
    case "EN_PROCESO":
      return { titulo: "Procesando compra", Icono: Loader2, color: "#d4a843", aro: "rgba(212,168,67,", gira: true };
    case "CANCELADA":
    case "CANCELADO":
      return { titulo: "Compra cancelada", Icono: XCircle, color: "#ef4444", aro: "rgba(239,68,68," };
    case "DEVUELTO":
      return { titulo: "Compra devuelta", Icono: XCircle, color: "#ef4444", aro: "rgba(239,68,68," };
    case "PENDIENTE_PAGO":
      return { titulo: "Pendiente de pago", Icono: Clock, color: "#d4a843", aro: "rgba(212,168,67," };
    default:
      return { titulo: "Recibo de compra", Icono: Clock, color: "#d4a843", aro: "rgba(212,168,67," };
  }
}

const panel = { background: "rgba(16,20,28,0.9)", border: "1px solid rgba(212,168,67,0.25)" };

export const Receipt = () => {
  const { loading, error, copiedPin, ui, pins, handleCopyPin } = useRecibo();

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <h2 className="mb-2 text-xl font-bold font-display">No se pudo mostrar</h2>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (loading || !ui) {
    return <p className="py-20 text-center text-muted-foreground">Cargando recibo...</p>;
  }

  const { titulo, Icono, color, aro, gira } = estadoUi(ui.status);
  const filas: Array<[string, string]> = [
    ["Paquete", ui.subproduct],
    ["Cantidad", `${ui.quantity} unidad${ui.quantity === 1 ? "" : "es"}`],
    ["Método de pago", ui.paymentMethod],
    ["Estado", ui.status],
  ];

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ background: `${aro}0.15)`, border: `2px solid ${aro}0.5)`, boxShadow: `0 0 30px ${aro}0.2)` }}>
          <Icono className={`w-8 h-8 ${gira ? "animate-spin" : ""}`} style={{ color }} />
        </div>
        <h1 className="text-2xl font-bold mb-1 font-display" style={{ color }}>
          {titulo}
        </h1>
        <p className="text-sm text-muted-foreground break-all">
          N.º {ui.id} · {ui.currentDate}
        </p>
      </div>

      <div className="rounded-2xl overflow-hidden" style={panel}>
        <div className="px-6 py-5 flex items-center gap-4" style={{ borderBottom: "1px solid rgba(212,168,67,0.1)" }}>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Producto</p>
            <p className="font-bold font-display break-words">{ui.product}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="font-bold text-lg font-display" style={{ color: "#d4a843" }}>
              {ui.totalPrice.toFixed(2)} {ui.currencyCode}
            </p>
          </div>
        </div>

        <div className="px-6 py-4 space-y-2.5" style={{ borderBottom: "1px solid rgba(212,168,67,0.1)" }}>
          {filas.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 text-sm">
              <span className="text-muted-foreground">{k}</span>
              <span className="min-w-0 break-words text-right font-semibold">{v}</span>
            </div>
          ))}
        </div>

        {pins.length > 0 && (
          <div className="px-6 py-5" style={{ borderBottom: "1px solid rgba(212,168,67,0.1)" }}>
            <p className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: "#d4a843" }}>
              Tus códigos ({pins.length})
            </p>
            <div className="space-y-2">
              {pins.map((pin, i) => (
                <div
                  key={`${pin}-${i}`}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-bold w-5 text-center shrink-0" style={{ color: "#d4a843" }}>
                      #{i + 1}
                    </span>
                    <span className="font-mono text-sm font-semibold tracking-wider break-all">{pin}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyPin(pin)}
                    className="shrink-0 inline-flex items-center gap-1 p-1.5 rounded text-xs text-muted-foreground hover:text-foreground"
                    aria-label="Copiar código">
                    {copiedPin === pin ? <Check className="w-3.5 h-3.5 text-[#18a554]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedPin === pin && <span className="text-[#18a554]">Copiado</span>}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="px-6 py-5 flex gap-3">
          <Link
            to="/history"
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all hover:bg-secondary active:scale-95"
            style={{ border: "1px solid rgba(212,168,67,0.2)", color: "#8a8fa0" }}>
            <History className="w-4 h-4" />
            Historial
          </Link>
          <Link
            to="/"
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all hover:brightness-110 active:scale-95 font-display"
            style={{ background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10", boxShadow: "0 4px 16px rgba(212,168,67,0.3)" }}>
            <ShoppingCart className="w-4 h-4" />
            Seguir comprando
          </Link>
        </div>
      </div>
    </div>
  );
};

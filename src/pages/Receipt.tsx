import { CheckCircle2, Clock, Copy, History, Home, Loader2, XCircle } from "lucide-react";
import { Link } from "react-router-dom";

import { useRecibo } from "../hooks/useRecibo";

function Fila({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-white/10 pb-3 text-sm">
      <span className="text-[#E2E8F0]/60">{label}</span>
      <span className="min-w-0 break-words text-right font-semibold text-white">{value}</span>
    </div>
  );
}

/** Lo que pasó de verdad: una compra cancelada o sin pagar no es "exitosa". */
function estadoUi(estado: string) {
  switch (estado) {
    case "COMPLETADO":
      return { titulo: "Compra completada", Icono: CheckCircle2, color: "text-emerald-400" };
    case "EN_PROCESO":
      return {
        titulo: "Procesando compra",
        Icono: Loader2,
        color: "animate-spin text-[#FFD700]",
      };
    case "CANCELADA":
    case "CANCELADO":
      return { titulo: "Compra cancelada", Icono: XCircle, color: "text-rose-400" };
    case "DEVUELTO":
      return { titulo: "Compra devuelta", Icono: XCircle, color: "text-rose-400" };
    case "PENDIENTE_PAGO":
      return { titulo: "Pendiente de pago", Icono: Clock, color: "text-[#FFD700]" };
    default:
      return { titulo: "Recibo de compra", Icono: Clock, color: "text-[#FFD700]" };
  }
}

export const Receipt = () => {
  const { loading, error, copiedPin, ui, pins, handleCopyPin } = useRecibo();

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <h2 className="mb-2 text-xl font-bold text-white">No se pudo mostrar</h2>
          <p className="text-white/70">{error}</p>
        </div>
      </div>
    );
  }

  if (loading || !ui) {
    return <p className="py-20 text-center text-white/60">Cargando recibo...</p>;
  }

  const { titulo, Icono, color } = estadoUi(ui.status);

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <div className="text-center">
        <Icono className={`mx-auto mb-3 h-14 w-14 ${color}`} />
        <h1 className="text-2xl font-black text-white sm:text-3xl">{titulo}</h1>
        <p className="mt-1 font-mono text-xs text-[#FFD700]">
          N.º {ui.id} · {ui.currentDate}
        </p>
      </div>

      <div className="space-y-3 rounded-3xl border border-[#FFD700]/30 bg-[#220409] p-5 sm:p-7">
        <Fila label="Producto" value={ui.product} />
        <Fila label="Paquete" value={ui.subproduct} />
        <Fila
          label="Cantidad"
          value={`${ui.quantity} unidad${ui.quantity === 1 ? "" : "es"}`}
        />
        <Fila label="Método de pago" value={ui.paymentMethod} />
        <Fila label="Estado" value={ui.status} />
        <div className="flex items-center justify-between pt-2">
          <span className="font-bold text-white">Total</span>
          <span className="font-mono text-2xl font-black text-[#FFD700]">
            {ui.totalPrice.toFixed(2)} {ui.currencyCode}
          </span>
        </div>
      </div>

      {pins.length > 0 && (
        <div className="space-y-3 rounded-3xl border border-white/10 bg-[#220409] p-5 sm:p-7">
          <h2 className="text-sm font-bold text-white">
            Códigos entregados ({pins.length})
          </h2>
          {pins.map((pin, i) => (
            <div
              key={`${pin}-${i}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#1A0407] p-3">
              <span className="break-all font-mono text-sm text-[#FFD700]">{pin}</span>
              <button
                type="button"
                onClick={() => void handleCopyPin(pin)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#330A10] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#FFD700] hover:text-[#1A0407]">
                <Copy className="h-3 w-3" />
                {copiedPin === pin ? "Copiado" : "Copiar"}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] py-3 text-sm font-black text-[#1A0407]">
          <Home className="h-4 w-4" /> Ir al inicio
        </Link>
        <Link
          to="/history"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#330A10] py-3 text-sm font-bold text-white">
          <History className="h-4 w-4" /> Ver historial
        </Link>
      </div>
    </div>
  );
};

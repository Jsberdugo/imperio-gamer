import { DollarSign, ArrowRight, MessageCircle, Zap } from "lucide-react";
import { FiltroFecha } from "../components/filters/FiltroFecha";
import { MovimientosSaldo } from "../components/saldo/MovimientosSaldo";
import { ReportarPagoCard } from "../components/pagos/ReportarPagoCard";
import { RecargaBinanceCard } from "../components/saldo/RecargaBinanceCard";
import { LimiteAviso } from "../components/avisos/LimiteAviso";
import { useRecargaSaldo, type Vista, toNumberSafe } from "../hooks/useRecargaSaldo";


const VISTAS: Array<{ id: Vista; label: string }> = [
  { id: "solicitudes", label: "Mis solicitudes" },
  { id: "movimientos", label: "Movimientos de saldo" },
];

function formatMoney2(value: string | number) {
  const n = toNumberSafe(value, 0);
  return n.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/* ---------------- COMPONENT ---------------- */

export const Recharge = () => {
  const {
    whatsapp,
    user,
    limites,
    configBinance,
    vias,
    binanceDisponible,
    subtitulo,
    amount,
    setAmount,
    loading,
    client,
    termsAccepted,
    setTermsAccepted,
    vista,
    setVista,
    filtro,
    setFiltro,
    hasMore,
    loadingMore,
    recargarDatos,
    cargarMas,
    presetAmounts,
    amountError,
    canSubmit,
    whatsappHistory,
    handleRecharge,
  } = useRecargaSaldo();


  /* ---------------- auth ---------------- */

  if (!user) return null;

  /* ---------------- UI ---------------- */

  return (
    <div className="py-8">
      <div className="max-w-3xl mx-auto px-4">
        {/* Mi Saldo: el saldo real y, debajo, las vías que la tienda tiene abiertas. */}
        <div
          className="relative rounded-2xl overflow-hidden p-6 sm:p-8 mb-6"
          style={{
            background: "rgba(16,20,28,0.88)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(212,168,67,0.25)",
          }}>
          <div
            className="absolute -top-16 -right-16 w-64 h-64 rounded-full pointer-events-none"
            style={{ background: "radial-gradient(circle,rgba(212,168,67,0.1) 0%,transparent 70%)" }}
          />
          <div className="relative">
            <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: "#8a8fa0" }}>
              Tu Saldo
            </p>
            <h1
              className="text-5xl sm:text-6xl font-bold font-display break-all"
              style={{ color: "#d4a843", textShadow: "0 0 40px rgba(212,168,67,0.3)" }}>
              ${formatMoney2(client?.token ?? 0)}
            </h1>
            {/* El subtítulo nombra la vía que DE VERDAD está abierta. */}
            <p className="text-sm text-muted-foreground mt-2">{subtitulo}</p>
          </div>
        </div>

        <div
          className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6"
          style={{ background: "rgba(212,168,67,0.08)", border: "1px solid rgba(212,168,67,0.3)" }}>
          <Zap className="w-4 h-4 shrink-0" style={{ color: "#d4a843" }} />
          <p className="text-sm">
            <span className="font-semibold" style={{ color: "#d4a843" }}>
              Aviso:
            </span>{" "}
            El sistema aplica un{" "}
            <span className="font-semibold" style={{ color: "#d4a843" }}>
              1% de fee
            </span>{" "}
            adicional sobre el monto recargado con Binance. No se realizan reembolsos bajo ninguna circunstancia.
          </p>
        </div>

        {/* 🔴 El formulario de WhatsApp solo si ESA vía está encendida. Antes no
            estaba gateado y no se notaba porque la pantalla rebotaba al home cuando
            `recargaSaldoEnabled` estaba apagado; al contar las 3 vías queda a la
            vista, y ofrecer una vía apagada manda al cliente a un camino muerto. */}
        {vias.whatsapp && whatsapp && (
        <div className="bg-[#10141c] p-6 rounded-xl border border-border/50 mb-6">
          {/* presets */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {presetAmounts.map((p) => (
              <button
                key={p}
                onClick={() => setAmount(p.toString())}
                className={`p-4 rounded-lg border transition-all ${
                  amount === p.toString()
                    ? "border-[#d4a843] bg-[#d4a843]/10"
                    : "border-border/50 bg-[#090b0f] hover:border-[#d4a843]/50"
                }`}>
                <span className="text-white font-medium">${p}</span>
              </button>
            ))}
          </div>

          {/* input */}
          <label className="block text-white mb-3">Ingresa un monto</label>

          <div className="relative">
            <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-[#090b0f] border border-border/50 rounded-lg text-white text-xl"
              placeholder="0.00"
            />
          </div>

          {amountError && (
            <p className="text-red-500 text-sm mt-2">{amountError}</p>
          )}

          {/* terms */}
          <div className="flex items-center gap-2 mt-4 text-white text-sm">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
            />
            <span>Acepto términos</span>
          </div>

          {/* submit */}
          <button
            disabled={!canSubmit}
            onClick={handleRecharge}
            className="w-full mt-4 text-white p-4 rounded-xl flex items-center justify-center gap-2 font-display font-bold disabled:opacity-50 disabled:cursor-not-allowed" style={{ background: "linear-gradient(135deg,#18a554,#0f7a3d)" }}>
            <MessageCircle className="w-4 h-4" />
            Solicitar por WhatsApp
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        )}

        {/* C2: recargar pagando por Binance (checkout o pago directo al Pay ID). Se
            muestra solo si la tienda cobra por Binance Y el backend tiene la recarga
            habilitada. */}
        <LimiteAviso motivo="recarga" puede={limites.puedeRecargarSaldo} />

        {binanceDisponible && configBinance && (
          <div className="mt-6">
            <RecargaBinanceCard
              config={configBinance}
              onSaldoCambio={() => {
                // El saldo del navbar se refresca solo con este evento; la pagina
                // recarga sus propios datos.
                window.dispatchEvent(new Event("balance:refresh"));
                void recargarDatos();
              }}
            />
          </div>
        )}

        {/* C1: la OTRA via de entrada de saldo. Se oculta sola si la tienda la tiene
            apagada o si no hay ningun metodo de pago publicado. */}

        <ReportarPagoCard />

        {/* HISTORY (WHATSAPP ONLY) */}
        <div className="bg-[#10141c] p-6 rounded-xl border border-border/50">
          {/* Dos vistas del mismo periodo: lo que PEDI y lo que de verdad entro y salio */}
          <div className="mb-4 flex flex-wrap gap-2">
            {VISTAS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVista(v.id)}
                className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                  vista === v.id
                    ? "border-[#d4a843] bg-[#d4a843]/10 text-white"
                    : "border-[#d4a843]/15 bg-black/20 text-white/70 hover:bg-black/40"
                }`}>
                {v.label}
              </button>
            ))}
          </div>

          {/* El filtro viaja al backend: acota TODO el historial, no la pagina cargada. */}
          <div className="mb-4">
            <FiltroFecha valor={filtro} onChange={setFiltro} />
          </div>

          {vista === "movimientos" ? (
            <MovimientosSaldo filtro={filtro} />
          ) : loading ? (
            <p className="text-white/60">Cargando...</p>
          ) : whatsappHistory.length === 0 ? (
            <p className="text-white/60">No hay recargas por WhatsApp</p>
          ) : (
            <div className="space-y-3">
              {whatsappHistory.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-lg border border-[#d4a843]/15 bg-black/20">
                  <p className="text-white font-semibold">
                    ${formatMoney2(r.amount)}
                  </p>
                  <p className="text-white/60 text-sm">
                    {new Date(r.createdAt).toLocaleString()}
                  </p>
                  <p className="text-green-400 text-xs mt-1">WHATSAPP</p>
                </div>
              ))}

              {hasMore && (
                <button
                  type="button"
                  onClick={cargarMas}
                  disabled={loadingMore}
                  className="w-full rounded-lg border border-[#d4a843]/15 bg-black/20 px-4 py-2 text-sm
                    text-white transition-colors hover:bg-black/40 disabled:opacity-50">
                  {loadingMore ? "Cargando..." : "Cargar mas"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


export default Recharge;

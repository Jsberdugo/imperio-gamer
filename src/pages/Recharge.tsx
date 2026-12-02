import { Wallet, DollarSign, ArrowRight, MessageCircle } from "lucide-react";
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
    <div className="min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4">
        {/* header */}
        <div className="text-center mb-8">
          <Wallet className="w-12 h-12 text-[#FFD700] mx-auto" />
          <h1 className="mt-3 text-3xl font-black text-white">Recargar Saldo</h1>
          {/* ⚠️ El subtítulo nombra la vía que DE VERDAD está abierta. Decía siempre
              «vía WhatsApp», y con esa vía apagada mandaba a un camino que no existe. */}
          <p className="text-muted-foreground">{subtitulo}</p>
        </div>

        {/* balance */}
        <div className="mb-6 rounded-2xl border border-[#FFD700]/40 bg-[#330A10] p-6 text-white">
          <p>Saldo actual</p>
          <h2 className="font-mono text-3xl font-black text-[#FFD700]">
            ${formatMoney2(client?.token ?? 0)}
          </h2>
        </div>

        {/* 🔴 El formulario de WhatsApp solo si ESA vía está encendida. Antes no
            estaba gateado y no se notaba porque la pantalla rebotaba al home cuando
            `recargaSaldoEnabled` estaba apagado; al contar las 3 vías queda a la
            vista, y ofrecer una vía apagada manda al cliente a un camino muerto. */}
        {vias.whatsapp && whatsapp && (
        <div className="bg-[#220409] p-6 rounded-xl border border-border/50 mb-6">
          {/* presets */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {presetAmounts.map((p) => (
              <button
                key={p}
                onClick={() => setAmount(p.toString())}
                className={`p-4 rounded-lg border transition-all ${
                  amount === p.toString()
                    ? "border-[#FFD700] bg-[#FFD700]/10"
                    : "border-border/50 bg-[#1A0407] hover:border-[#FFD700]/50"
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
              className="w-full pl-12 pr-4 py-4 bg-[#1A0407] border border-border/50 rounded-lg text-white text-xl"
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
            className="w-full mt-4 bg-green-600 text-white p-4 rounded-lg flex items-center justify-center gap-2">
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
        <div className="bg-[#220409] p-6 rounded-xl border border-border/50">
          {/* Dos vistas del mismo periodo: lo que PEDI y lo que de verdad entro y salio */}
          <div className="mb-4 flex flex-wrap gap-2">
            {VISTAS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVista(v.id)}
                className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                  vista === v.id
                    ? "border-[#FFD700] bg-[#FFD700]/10 text-white"
                    : "border-white/10 bg-black/20 text-white/70 hover:bg-black/40"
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
                  className="p-4 rounded-lg border border-white/10 bg-black/20">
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
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-4 py-2 text-sm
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

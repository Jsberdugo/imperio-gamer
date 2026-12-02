import { AlertTriangle, Building2, Check, Clock, Copy, Upload, X } from "lucide-react";
import { ETIQUETA_PAGO_REPORTADO } from "../../lib/pagosReportados";
import { useReportarPago, money } from "../../hooks/useReportarPago";


function fecha(v: string | null) {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-VE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

const COLOR_ESTADO: Record<string, string> = {
  PENDIENTE: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  APROBADO: "text-green-400 bg-green-500/10 border-green-500/30",
  RECHAZADO: "text-red-400 bg-red-500/10 border-red-500/30",
};

// ⚠️ SIN callback de saldo a proposito: reportar un pago NO acredita nada (nace
// PENDIENTE y el unico punto que acredita es la aprobacion de un master). Refrescar el
// saldo aca prometeria un cambio que no ocurre.
export function ReportarPagoCard() {
  const {
    config,
    cargando,
    destinoId,
    setDestinoId,
    monto,
    setMonto,
    referencia,
    setReferencia,
    fechaPago,
    setFechaPago,
    nota,
    setNota,
    archivo,
    setArchivo,
    enviando,
    error,
    setError,
    exito,
    mios,
    verMios,
    fileRef,
    cargarMios,
    destino,
    min,
    max,
    problema,
    enviar,
    publicados,
  } = useReportarPago();


  // No se muestra nada si está apagado o no hay a dónde pagar.
  if (cargando) return null;
  if (!config?.dispo) return null;
  if (publicados.length === 0) return null;

  return (
    <div className="bg-[#10141c] p-6 rounded-xl border border-border/50 mb-6">
      <div className="flex items-center gap-2 mb-1">
        <Building2 className="w-5 h-5 text-[#d4a843]" />
        <h3 className="text-white text-lg font-semibold">
          Ya pagué por otro medio
        </h3>
      </div>
      <p className="text-muted-foreground text-sm mb-5">
        Si transferiste por fuera, infórmalo acá con tu comprobante y lo revisamos.
      </p>

      {exito && (
        <div className="mb-5 p-4 rounded-lg border border-green-500/30 bg-green-500/10">
          <div className="flex items-start gap-2">
            <Check className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="text-green-400 font-medium">
                Listo, recibimos tu reporte (#{exito.numero})
              </p>
              <p className="text-muted-foreground mt-1">
                Queda <b>en revisión</b>. Cuando lo aprobemos, el saldo aparece en tu
                cuenta. No hace falta reportarlo otra vez.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------- a dónde pagar */}
      <label className="block text-white mb-3 text-sm">
        ¿A dónde hiciste el pago?
      </label>
      <div className="grid gap-3 sm:grid-cols-2 mb-5">
        {publicados.map((d) => {
          const elegido = d.id === destinoId;
          return (
            <button
              key={d.id}
              type="button"
              aria-pressed={elegido}
              onClick={() => setDestinoId(elegido ? null : d.id)}
              className={`text-left p-4 rounded-lg border transition-all ${
                elegido
                  ? "border-[#d4a843] bg-[#d4a843]/10"
                  : "border-border/50 bg-[#090b0f] hover:border-[#d4a843]/50"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-white font-medium">{d.nombre}</span>
                {elegido && <Check className="w-4 h-4 text-[#d4a843] shrink-0" />}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {d.moneda && (
                  <span className="text-xs px-2 py-0.5 rounded bg-white/5 text-muted-foreground">
                    {d.moneda}
                  </span>
                )}
                {d.red && (
                  // Ámbar también acá: el cliente elige el método ANTES de ver los
                  // datos, y por la red equivocada el dinero se pierde.
                  <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/15 text-yellow-400 border border-yellow-500/30">
                    Red {d.red}
                  </span>
                )}
              </div>
              {d.titular && (
                <p className="text-xs text-muted-foreground mt-2 truncate" title={d.titular}>
                  {d.titular}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Sin destino elegido no se muestra el formulario: el primer error que se
          llevaría el cliente sería "elige a dónde pagaste" DESPUÉS de llenarlo todo. */}
      {!destino ? (
        <p className="text-muted-foreground text-sm">
          Elige arriba el método con el que pagaste para ver sus datos y reportar.
        </p>
      ) : (
        <>
          {/* --------------------------------------- datos de la cuenta */}
          <div className="p-4 rounded-lg bg-[#090b0f] border border-border/50 mb-5">
            {destino.red && (
              <div className="mb-3 p-3 rounded border border-yellow-500/40 bg-yellow-500/10 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                <p className="text-yellow-200 text-sm">
                  Transfiere <b>solo por la red {destino.red}</b>. Por otra red el
                  dinero se pierde.
                </p>
              </div>
            )}

            <p className="text-xs text-muted-foreground mb-1">Datos para pagar</p>
            <div className="flex items-start justify-between gap-3">
              <p className="text-white text-sm whitespace-pre-line break-words">
                {destino.datos}
              </p>
              <button
                type="button"
                onClick={() => void navigator.clipboard?.writeText(destino.datos)}
                className="shrink-0 text-muted-foreground hover:text-white"
                title="Copiar"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>

            {destino.instrucciones && (
              <p className="text-muted-foreground text-xs mt-3 whitespace-pre-line">
                {destino.instrucciones}
              </p>
            )}

            {destino.qrUrl && (
              <div className="mt-4">
                <p className="text-xs text-muted-foreground mb-2">O escanea el QR</p>
                {/* Placa BLANCA a propósito: esta tienda es de fondo oscuro y un QR
                    sobre oscuro no lo lee ningún teléfono. */}
                <div className="inline-block bg-white p-2 rounded-lg">
                  <img src={destino.qrUrl} alt="QR de pago" className="w-40 h-40 object-contain" />
                </div>
              </div>
            )}
          </div>

          {/* --------------------------------------------- formulario */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-white mb-2 text-sm">
                Monto transferido
              </label>
              <input
                type="number"
                step="0.01"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 bg-[#090b0f] border border-border/50 rounded-lg text-white"
              />
              {(min > 0 || max > 0) && (
                <p className="text-xs text-muted-foreground mt-1">
                  Entre ${money(min)} y ${money(max)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-white mb-2 text-sm">
                Referencia del pago
              </label>
              <input
                type="text"
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                placeholder="Nº de transferencia"
                maxLength={64}
                className="w-full px-4 py-3 bg-[#090b0f] border border-border/50 rounded-lg text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-white mb-2 text-sm">
                Fecha del pago (opcional)
              </label>
              <input
                type="date"
                value={fechaPago}
                onChange={(e) => setFechaPago(e.target.value)}
                className="w-full px-4 py-3 bg-[#090b0f] border border-border/50 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="block text-white mb-2 text-sm">
                Comprobante (foto o captura)
              </label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full px-4 py-3 bg-[#090b0f] border border-dashed border-border/50 rounded-lg text-left flex items-center gap-2 hover:border-[#d4a843]/50"
              >
                <Upload className="w-4 h-4 text-muted-foreground shrink-0" />
                <span className="text-sm text-white truncate">
                  {archivo ? archivo.name : "Elegir imagen…"}
                </span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  setArchivo(e.target.files?.[0] ?? null);
                  setError(null);
                }}
              />
              {archivo && (
                <button
                  type="button"
                  onClick={() => setArchivo(null)}
                  className="text-xs text-muted-foreground hover:text-white mt-1 inline-flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> quitar
                </button>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-white mb-2 text-sm">
              ¿Algo que debamos saber? (opcional)
            </label>
            <textarea
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              rows={2}
              maxLength={500}
              className="w-full px-4 py-3 bg-[#090b0f] border border-border/50 rounded-lg text-white text-sm"
              placeholder="Ej: lo pagué desde la cuenta de un familiar"
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm mt-3 whitespace-pre-line">{error}</p>
          )}

          {problema && !error && (
            <p className="text-muted-foreground text-sm mt-3">{problema}</p>
          )}

          <button
            type="button"
            disabled={!!problema || enviando}
            onClick={() => void enviar()}
            className="w-full mt-4 bg-[#d4a843] disabled:bg-[#d4a843]/40 disabled:cursor-not-allowed font-bold text-[#090b0f] p-4 rounded-lg font-medium"
          >
            {enviando ? "Enviando…" : "Reportar el pago"}
          </button>
        </>
      )}

      {/* --------------------------------------------- mis reportes */}
      <div className="mt-6 pt-5 border-t border-border/50">
        {!verMios ? (
          <button
            type="button"
            onClick={() => void cargarMios()}
            className="text-sm text-muted-foreground hover:text-white inline-flex items-center gap-1.5"
          >
            <Clock className="w-4 h-4" /> Ver mis pagos reportados
          </button>
        ) : (
          <div>
            <p className="text-white text-sm font-medium mb-3">
              Mis pagos reportados
            </p>
            {mios.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Todavía no reportaste ningún pago.
              </p>
            ) : (
              <div className="space-y-2">
                {mios.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-lg bg-[#090b0f] border border-border/50"
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="text-sm">
                        <span className="text-white font-medium">
                          ${money(p.amount)}
                        </span>
                        <span className="text-muted-foreground">
                          {" "}
                          · {p.destinoNombre} · #{p.numero}
                        </span>
                      </div>
                      <span
                        className={`text-xs px-2 py-0.5 rounded border ${
                          COLOR_ESTADO[p.status] ?? ""
                        }`}
                      >
                        {ETIQUETA_PAGO_REPORTADO[p.status]}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 font-mono break-all">
                      {p.referencia} · {fecha(p.createdAt)}
                    </p>
                    {p.motivoRechazo && (
                      <p className="text-xs text-red-400 mt-1">
                        Motivo: {p.motivoRechazo}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


export default ReportarPagoCard;

import { Download, Loader2 } from "lucide-react";
import { esEntrada, etiquetaTipo } from "../../lib/historialCliente";
import { useMovimientosSaldo, fechaCorta, type MovimientosSaldoProps } from "../../hooks/useMovimientosSaldo";


/** "+10.000" → "+10,00". El backend manda 3 decimales porque las columnas son (10,3). */
function montoCorto(montoUSD: string): string {
  const n = Number(montoUSD);
  if (!Number.isFinite(n)) return montoUSD;

  const signo = n < 0 ? "-" : "+";
  return `${signo}$${Math.abs(n).toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function MovimientosSaldo({ filtro }: MovimientosSaldoProps) {
  const {
    items,
    page,
    pageCount,
    total,
    cargando,
    cargandoMas,
    error,
    bajando,
    cargarMas,
    descargarExcel,
  } = useMovimientosSaldo({ filtro });


  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-white/60">
          {cargando
            ? "Cargando..."
            : `${total} movimiento${total === 1 ? "" : "s"}`}
        </p>

        <button
          type="button"
          onClick={descargarExcel}
          disabled={bajando || cargando || total === 0}
          className="flex items-center gap-2 rounded-xl border border-[#d4a843]/20 bg-[#161b26]/60 px-3 py-2
            text-sm text-white transition-colors hover:bg-[#1c2230] disabled:opacity-50">
          {bajando ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Descargar Excel
        </button>
      </div>

      {/* ⚠️ Los ajustes manuales negativos no se muestran, así que la suma de lo que se ve
          puede no dar el saldo actual. Un historial que no cuadra y no lo explica se lee
          como un error de la tienda. */}
      <p className="mb-4 rounded-xl border border-[#d4a843]/15 bg-[#090b0f] p-3 text-xs text-white/60">
        Es un resumen de tus recargas y compras, no un extracto contable: algunos
        ajustes internos no se listan, así que la suma puede no dar exactamente tu
        saldo actual.
      </p>

      {error ? (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      ) : cargando ? (
        <p className="text-white/60">Cargando...</p>
      ) : items.length === 0 ? (
        <p className="text-white/60">No hay movimientos en este periodo.</p>
      ) : (
        <div className="space-y-3">
          {items.map((f) => (
            <div
              key={f.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#d4a843]/15
                bg-[#090b0f] p-4">
              <div className="min-w-0">
                <p className="truncate text-white">{f.concepto}</p>

                <p className="text-xs text-white/50">
                  {fechaCorta(f.fecha)} · {etiquetaTipo(f.tipo)}
                  {f.estado ? ` · ${f.estado}` : ""}
                </p>
              </div>

              <p
                className={`shrink-0 font-semibold ${
                  esEntrada(f) ? "text-green-400" : "text-red-400"
                }`}>
                {montoCorto(f.montoUSD)}
              </p>
            </div>
          ))}

          {page < pageCount && (
            <button
              type="button"
              onClick={cargarMas}
              disabled={cargandoMas}
              className="w-full rounded-xl border border-[#d4a843]/20 bg-[#161b26]/60 px-4 py-2 text-sm
                text-white transition-colors hover:bg-[#1c2230] disabled:opacity-50">
              {cargandoMas ? "Cargando..." : "Cargar más"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

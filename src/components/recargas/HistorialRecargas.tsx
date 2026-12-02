// src/components/recargas/HistorialRecargas.tsx
//
// El historial de recargas directas del cliente: en qué estado quedó cada una.
//
// ⚠️ Importa de verdad: una recarga puede quedar EN_PROCESO o esperando al proveedor, y
// el saldo ya se descontó. Sin esta pantalla el cliente no tiene cómo saber si la están
// ejecutando, si falló o si ya se la devolvieron.

import { useEffect, useState } from "react";

import {
  SIN_FILTROS_RECARGAS,
  useMyDirectRecharges,
} from "../../hooks/useMyDirectRecharges";
import type { MiRecargaDirecta } from "../../lib/directRecharges";
import { FiltroFecha } from "../filters/FiltroFecha";

/** Los estados que el backend puede poner, con el color que le corresponde. */
const ESTADOS: Array<{ value: string; label: string; clase: string }> = [
  { value: "COMPLETADO", label: "Completada", clase: "text-green-400" },
  { value: "EN_PROCESO", label: "En proceso", clase: "text-cyan-300" },
  {
    value: "PENDIENTE_PROVEEDOR",
    label: "Esperando al proveedor",
    clase: "text-yellow-400",
  },
  { value: "EN_REVISION", label: "En revisión", clase: "text-yellow-400" },
  { value: "PENDIENTE_PAGO", label: "Pendiente de pago", clase: "text-white/70" },
  { value: "FALLIDO", label: "Fallida", clase: "text-red-400" },
  { value: "CANCELADA", label: "Cancelada", clase: "text-red-400" },
];

function estadoUi(estado: string) {
  return (
    ESTADOS.find((e) => e.value === estado) ?? {
      value: estado,
      label: estado,
      clase: "text-white/70",
    }
  );
}

function fechaCorta(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";

  return d.toLocaleString("es-VE", {
    timeZone: "America/Caracas",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** El ID de jugador que se usó. Las claves posibles las define el backend. */
function cuentaDe(r: MiRecargaDirecta): string | null {
  const d = r.datosCuenta ?? {};
  for (const k of ["userName", "userId", "playerId"]) {
    const v = d[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return null;
}

interface HistorialRecargasProps {
  /** Cambia al crear una recarga: vuelve a pedir la lista. */
  version?: number;
}

export function HistorialRecargas({ version = 0 }: HistorialRecargasProps) {
  const {
    filtros,
    setFiltros,
    items,
    productos,
    total,
    hayMas,
    cargando,
    cargandoMas,
    error,
    cargarMas,
    refrescar,
  } = useMyDirectRecharges();

  const [abierto, setAbierto] = useState(false);

  // La pantalla avisa cuando acaba de crear una recarga.
  useEffect(() => {
    if (version > 0) refrescar();
  }, [version, refrescar]);

  const campoClass =
    "rounded-xl border border-[#d4a843]/20 bg-[#090b0f] px-3 py-2 text-sm text-white";

  const hayFiltros =
    !!filtros.estado ||
    !!filtros.productoId ||
    !!filtros.cuenta.trim() ||
    filtros.fecha.preset !== "todas";

  return (
    <div className="rounded-3xl border border-[#d4a843]/20 bg-[#10141c] p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-white">Mis recargas</h3>

        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          className="rounded-xl border border-[#d4a843]/20 bg-[#161b26]/60 px-3 py-2 text-sm
            text-white transition-colors hover:bg-[#1c2230]">
          {abierto ? "Ocultar filtros" : "Filtros"}
        </button>
      </div>

      {abierto && (
        <div className="mb-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs text-white/60">
              Estado
              <select
                value={filtros.estado}
                onChange={(e) =>
                  setFiltros({ ...filtros, estado: e.target.value })
                }
                className={campoClass}>
                <option value="" className="bg-[#10141c]">
                  Todos
                </option>
                {ESTADOS.map((e) => (
                  <option key={e.value} value={e.value} className="bg-[#10141c]">
                    {e.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs text-white/60">
              Paquete
              <select
                value={filtros.productoId}
                onChange={(e) =>
                  setFiltros({ ...filtros, productoId: e.target.value })
                }
                className={campoClass}>
                <option value="" className="bg-[#10141c]">
                  Todos
                </option>
                {productos.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#10141c]">
                    {p.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs text-white/60">
              ID de jugador
              <input
                value={filtros.cuenta}
                onChange={(e) =>
                  setFiltros({ ...filtros, cuenta: e.target.value })
                }
                placeholder="El ID que usaste"
                className={campoClass}
              />
            </label>
          </div>

          <FiltroFecha
            valor={filtros.fecha}
            onChange={(fecha) => setFiltros({ ...filtros, fecha })}
          />

          {hayFiltros && (
            <button
              type="button"
              onClick={() => setFiltros(SIN_FILTROS_RECARGAS)}
              className="rounded-xl border border-[#d4a843]/20 bg-[#161b26]/60 px-3 py-2 text-sm
                text-white transition-colors hover:bg-[#1c2230]">
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {error ? (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      ) : cargando ? (
        <p className="text-white/60">Cargando...</p>
      ) : items.length === 0 ? (
        <p className="text-white/60">
          {hayFiltros
            ? "Ninguna recarga coincide con esos filtros."
            : "Todavía no has hecho recargas directas."}
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {total} recarga{total === 1 ? "" : "s"}
          </p>

          {items.map((r) => {
            const e = estadoUi(r.estado);
            const cuenta = cuentaDe(r);

            return (
              <div
                key={r.id}
                className="rounded-xl border border-[#d4a843]/20 bg-[#161b26]/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-white">
                      {r.recargaProducto?.nombre ?? "Recarga"}
                    </p>

                    <p className="text-xs text-white/50">
                      #{r.numero} · {fechaCorta(r.createdAt)}
                      {cuenta ? ` · ID ${cuenta}` : ""}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-white">
                      ${Number(r.precio).toFixed(2)}
                    </p>
                    <p className={`text-xs ${e.clase}`}>{e.label}</p>
                  </div>
                </div>

                {/* El backend ya sanea este mensaje: no nombra al proveedor. */}
                {r.mensaje && (
                  <p className="mt-2 text-xs text-white/60">{r.mensaje}</p>
                )}

                {r.estado === "PENDIENTE_PAGO" && r.binanceCheckoutUrl && (
                  <a
                    href={r.binanceCheckoutUrl}
                    className="mt-3 inline-block rounded-xl bg-[#d4a843] px-3 py-2 text-xs font-black text-[#090b0f]
                      transition-colors hover:bg-[#f0d58a]">
                    Continuar el pago
                  </a>
                )}
              </div>
            );
          })}

          {hayMas && (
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

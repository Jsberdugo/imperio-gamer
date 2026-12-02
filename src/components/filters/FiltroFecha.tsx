// src/components/filters/FiltroFecha.tsx
//
// La barra de periodo que comparten los historiales del cliente (saldo, recargas
// directas). Vive acá para que los tres digan lo mismo: con una copia por pantalla, el
// día que cambien las opciones cambian en una y no en las otras.
//
// Es CONTROLADA: quien la monta decide cuándo consultar. El filtro viaja al backend —
// filtrar en el navegador solo acotaría las filas ya cargadas.

import {
  DATE_PRESET_OPTIONS,
  yearOptions,
  type DateFilterState,
} from "../../lib/dateFilters";

interface FiltroFechaProps {
  valor: DateFilterState;
  onChange: (nuevo: DateFilterState) => void;
  /** Texto del primer control. */
  label?: string;
}

const campoClass =
  "rounded-xl border border-[#d4a843]/20 bg-[#090b0f] px-3 py-2 text-sm text-white";

const labelClass = "flex flex-col gap-1 text-xs text-white/60";

export function FiltroFecha({
  valor,
  onChange,
  label = "Periodo",
}: FiltroFechaProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className={labelClass}>
        {label}
        <select
          value={valor.preset}
          onChange={(e) =>
            onChange({ preset: e.target.value as DateFilterState["preset"] })
          }
          className={campoClass}>
          {DATE_PRESET_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} className="bg-[#10141c]">
              {o.label}
            </option>
          ))}
        </select>
      </label>

      {valor.preset === "especifico" && (
        <label className={labelClass}>
          Día
          <input
            type="date"
            value={valor.day ?? ""}
            onChange={(e) =>
              onChange({ preset: "especifico", day: e.target.value })
            }
            className={campoClass}
          />
        </label>
      )}

      {valor.preset === "mes" && (
        <label className={labelClass}>
          Mes
          <input
            type="month"
            value={valor.month ?? ""}
            onChange={(e) => onChange({ preset: "mes", month: e.target.value })}
            className={campoClass}
          />
        </label>
      )}

      {valor.preset === "anio" && (
        <label className={labelClass}>
          Año
          <select
            value={valor.anio ?? ""}
            onChange={(e) => onChange({ preset: "anio", anio: e.target.value })}
            className={campoClass}>
            <option value="" className="bg-[#10141c]">
              Elegir...
            </option>
            {yearOptions().map((y) => (
              <option key={y} value={y} className="bg-[#10141c]">
                {y}
              </option>
            ))}
          </select>
        </label>
      )}

      {valor.preset === "rango" && (
        <>
          <label className={labelClass}>
            Desde
            <input
              type="date"
              value={valor.from ?? ""}
              onChange={(e) =>
                onChange({ ...valor, preset: "rango", from: e.target.value })
              }
              className={campoClass}
            />
          </label>

          <label className={labelClass}>
            Hasta
            <input
              type="date"
              // Sin esto se puede elegir un "hasta" anterior al "desde" y el rango sale
              // vacío sin que se vea por qué.
              min={valor.from || undefined}
              value={valor.to ?? ""}
              onChange={(e) =>
                onChange({ ...valor, preset: "rango", to: e.target.value })
              }
              className={campoClass}
            />
          </label>

          {(!valor.from || !valor.to) && (
            <p className="text-xs text-white/50">
              Elige las dos fechas para aplicar el rango.
            </p>
          )}
        </>
      )}
    </div>
  );
}

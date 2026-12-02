// src/lib/dateFilters.ts
// Traduce el selector de fecha de la UI a los parametros del backend. Los cortes de dia,
// mes y anio los calcula el SERVIDOR en hora Caracas: si "ayer" se calculara aca, un cliente
// con la PC en otra zona veria el dia corrido.

export type DatePreset =
  | "todas"
  | "hoy"
  | "ayer"
  | "especifico"
  | "mes"
  | "anio"
  | "rango";

/** Estado del selector en la UI. */
export interface DateFilterState {
  preset: DatePreset;
  /** preset=especifico → YYYY-MM-DD */
  day?: string;
  /** preset=mes → YYYY-MM */
  month?: string;
  /** preset=anio → YYYY */
  anio?: string;
  /** preset=rango → YYYY-MM-DD */
  from?: string;
  to?: string;
}

/** Lo que viaja en la query string. */
export interface DateRangeQuery {
  preset?: DatePreset;
  day?: string;
  month?: string;
  anio?: string;
  from?: string;
  to?: string;
}

export const DATE_PRESET_OPTIONS: { value: DatePreset; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "hoy", label: "Hoy" },
  { value: "ayer", label: "Ayer" },
  { value: "especifico", label: "Día específico" },
  { value: "mes", label: "Mes" },
  { value: "anio", label: "Año" },
  { value: "rango", label: "Rango de fechas" },
];

export const emptyDateFilter: DateFilterState = { preset: "todas" };

/**
 * Convierte el estado del selector en parametros para el backend. Si el preset esta a
 * medio llenar (eligio "Rango" pero todavia no puso las dos fechas) cae a "todas": asi la
 * lista no se vacia mientras el usuario termina de elegir.
 */
export function toDateRangeQuery(state: DateFilterState): DateRangeQuery {
  switch (state.preset) {
    case "hoy":
    case "ayer":
      return { preset: state.preset };
    case "especifico":
      return state.day ? { preset: "especifico", day: state.day } : { preset: "todas" };
    case "mes":
      return state.month ? { preset: "mes", month: state.month } : { preset: "todas" };
    case "anio":
      return state.anio ? { preset: "anio", anio: state.anio } : { preset: "todas" };
    case "rango":
      return state.from && state.to
        ? { preset: "rango", from: state.from, to: state.to }
        : { preset: "todas" };
    default:
      return { preset: "todas" };
  }
}

/** Clave estable de un filtro, para comparar si cambio y resetear la pagina a 1. */
export function dateFilterKey(state: DateFilterState): string {
  const q = toDateRangeQuery(state);
  return [q.preset, q.day, q.month, q.anio, q.from, q.to].join("|");
}

/** Lista de anios para el select de "Año": del actual hacia atras. */
export function yearOptions(cantidad = 6): string[] {
  const actual = new Date().getFullYear();
  return Array.from({ length: cantidad }, (_, i) => String(actual - i));
}

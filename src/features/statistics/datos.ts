// De donde salen las estadisticas. 🔌 PENDIENTE DE BACKEND: reemplazar `DATOS` por la
// respuesta real. En desarrollo muestra la plantilla; en produccion va vacio, para no
// enseñarle a un cliente cifras que no son suyas.
import { ANALYTICS_DATA } from './demo';

type Datos = typeof ANALYTICS_DATA;
export type AnalyticsPeriodData = Datos[keyof Datos];

function vaciar(v: unknown, clave = ''): unknown {
  if (typeof v === 'number') return 0;
  if (typeof v === 'string') return clave === 'label' ? v : clave === 'icon' ? '' : '—';
  if (Array.isArray(v)) return v.map((x) => vaciar(x));
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, vaciar(x, k)]));
  }
  return v;
}

export const DATOS: Datos = import.meta.env.DEV
  ? ANALYTICS_DATA
  : (vaciar(ANALYTICS_DATA) as Datos);

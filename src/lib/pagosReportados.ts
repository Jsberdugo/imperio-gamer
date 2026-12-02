// src/lib/pagosReportados.ts
//
// El cliente informa un pago hecho por fuera (transferencia, pago movil, Zelle) y un
// master lo aprueba. C1 del plan de paridad.
//
// ⚠️ La tienda NO decide nada: el interruptor, los topes y los metodos de pago salen del
// backend, que los tiene POR TIENDA. Si `config.dispo` es false, ni se muestra.

import { authClient, type ApiOk } from "./http";

export type PagoReportadoStatus = "PENDIENTE" | "APROBADO" | "RECHAZADO";

/** Lo que el cliente ve de SU solicitud (lista blanca del backend). */
export type PagoReportado = {
  id: string;
  numero: number;
  destinoNombre: string;
  /** Decimal como string, 3 decimales. */
  amount: string;
  referencia: string;
  fechaPago: string | null;
  notaCliente: string | null;
  comprobanteUrl: string;
  status: PagoReportadoStatus;
  motivoRechazo: string | null;
  revisadoAt: string | null;
  creditedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PagoReportadoConfig = {
  dispo: boolean;
  minAmount: string;
  maxAmount: string;
  maxPendientesPorCliente: number;
};

/** A donde transferir. Lo carga un master en el panel. */
export type DestinoPago = {
  id: string;
  nombre: string;
  titular: string | null;
  datos: string;
  instrucciones: string | null;
  moneda: string | null;
  /**
   * ⚠️ En cripto, transferir por la red equivocada PIERDE el dinero. Por eso la
   * pantalla la muestra destacada y no como un dato mas.
   */
  red: string | null;
  qrUrl: string | null;
  dispo: boolean;
  orden: number;
};

export type PagosReportadosPage = {
  items: PagoReportado[];
  meta: { total: number; page: number; limit: number; pageCount: number };
};

export const ETIQUETA_PAGO_REPORTADO: Record<PagoReportadoStatus, string> = {
  PENDIENTE: "En revisión",
  APROBADO: "Acreditado",
  RECHAZADO: "Rechazado",
};

export async function getPagoReportadoConfig(opts?: {
  signal?: AbortSignal;
}): Promise<PagoReportadoConfig> {
  const res = await authClient.get<ApiOk<PagoReportadoConfig>>(
    "/pagos-reportados/config",
    { signal: opts?.signal },
  );
  return res.data.data;
}

/** Solo los publicados de la tienda del cliente. */
export async function getDestinosPago(opts?: {
  signal?: AbortSignal;
}): Promise<DestinoPago[]> {
  const res = await authClient.get<ApiOk<DestinoPago[]>>("/destinos-pago", {
    signal: opts?.signal,
  });
  return res.data.data ?? [];
}

/**
 * Reporta el pago. Multipart: el comprobante es obligatorio.
 *
 * ⚠️ NO se setea `Content-Type`: axios le pone el boundary del multipart solo, y
 * fijarlo a mano lo rompe.
 *
 * ⚠️ `status` y `comprobanteUrl` NO viajan (el backend los descarta igual con su lista
 * blanca): el estado lo fija el servidor y la URL la produce al subir el archivo.
 */
export async function reportarPago(datos: {
  destinoId: string;
  amount: string;
  referencia: string;
  fechaPago?: string;
  notaCliente?: string;
  comprobante: File;
}): Promise<PagoReportado> {
  const fd = new FormData();
  fd.append("destinoId", datos.destinoId);
  fd.append("amount", datos.amount);
  fd.append("referencia", datos.referencia);
  if (datos.fechaPago) fd.append("fechaPago", datos.fechaPago);
  if (datos.notaCliente) fd.append("notaCliente", datos.notaCliente);
  fd.append("comprobante", datos.comprobante);

  const res = await authClient.post<ApiOk<PagoReportado>>(
    "/pagos-reportados",
    fd,
  );
  return res.data.data;
}

export async function getMisPagosReportados(
  q: { page?: number; limit?: number; status?: PagoReportadoStatus } = {},
  opts?: { signal?: AbortSignal },
): Promise<PagosReportadosPage> {
  const params: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(q)) {
    if (v !== undefined && v !== null) params[k] = v as string | number;
  }
  const res = await authClient.get<ApiOk<PagosReportadosPage>>(
    "/pagos-reportados/mine",
    { params, signal: opts?.signal },
  );
  return res.data.data;
}

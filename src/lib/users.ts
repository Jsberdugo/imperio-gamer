import { authClient, type ApiOk } from "./http";

export interface EditClientPayload {
  nombre_usuario?: string;
  correo?: string;
  telefono?: string;
  tipoEmpresa?: string;
}

export interface ClientPublic {
  id: string;
  nombre_usuario: string;
  correo: string | null;
  telefono: string | null;
  tipoEmpresa: string | null;
  token: number; // saldo actual de XC
  isGoogleUser?: boolean; // ✅ NUEVO
}

// 🔹 Logs de recarga de tokens (XC) visibles para el cliente
export interface TokenTopupLog {
  id: string;
  amount: number;
  createdAt: string;
}

// ---- helpers ----
function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : fallback;

  if (typeof value === "string") {
    const cleaned = value.trim().replace(/\s/g, "").replace(",", ".");
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : fallback;
  }

  return fallback;
}

function toBool(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") return ["true", "1", "yes"].includes(value.toLowerCase());
  return fallback;
}

function normalizeClientPublic(raw: any): ClientPublic {
  return {
    id: String(raw?.id ?? ""),
    nombre_usuario: String(raw?.nombre_usuario ?? ""),
    correo: raw?.correo ?? null,
    telefono: raw?.telefono ?? null,
    tipoEmpresa: raw?.tipoEmpresa ?? null,
    token: toNumber(raw?.token, 0),
    isGoogleUser: raw?.isGoogleUser !== undefined ? toBool(raw?.isGoogleUser) : undefined,
  };
}

function normalizeTokenTopups(list: any[]): TokenTopupLog[] {
  return (Array.isArray(list) ? list : []).map((x) => ({
    id: String(x?.id ?? ""),
    amount: toNumber(x?.amount, 0),
    createdAt: String(x?.createdAt ?? ""),
  }));
}

// 🔹 Obtener usuario actual cliente según token (sin cache)
export async function getClientMe(): Promise<ClientPublic> {
  const res = await authClient.get<ApiOk<any>>(`/users/me-cliente?_=${Date.now()}`);
  return normalizeClientPublic(res.data.data);
}

export async function getClientById(id: string): Promise<ClientPublic> {
  const res = await authClient.get<ApiOk<any>>(`/users/${id}`);
  return normalizeClientPublic(res.data.data);
}

export async function updateClient(id: string, payload: EditClientPayload): Promise<any> {
  const res = await authClient.put<ApiOk<any>>(`/users/${id}/editar-cliente`, payload);
  return res.data.data;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: { total: number; page: number; limit: number; pageCount: number };
}

/** Bloque de fecha por presets que acepta el backend. Los cortes de día, mes y año los
 *  calcula el SERVIDOR en hora Caracas: el navegador del cliente puede estar en otra zona. */
export interface DateRangeQuery {
  preset?: "todas" | "hoy" | "ayer" | "especifico" | "mes" | "anio" | "rango";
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

export type TokenTopupsQuery = DateRangeQuery & {
  page?: number;
  limit?: number;
};

/** Historial de saldo del cliente. Pagina y filtra en el backend; los montos negativos
 *  ya no vienen en la respuesta (los descarta el servidor). */
export async function getMyTokenTopups(
  query: TokenTopupsQuery = {},
): Promise<PaginatedResult<TokenTopupLog>> {
  const res = await authClient.get<ApiOk<any>>(`/users/me-cliente/token-topups`, {
    params: { _: Date.now(), ...query },
  });
  const raw = res.data.data;
  return {
    items: normalizeTokenTopups(raw?.items),
    meta: {
      total: Number(raw?.meta?.total ?? 0),
      page: Number(raw?.meta?.page ?? 1),
      limit: Number(raw?.meta?.limit ?? 20),
      pageCount: Number(raw?.meta?.pageCount ?? 1),
    },
  };
}

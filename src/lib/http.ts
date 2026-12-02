// src/lib/http.ts
import axios from "axios";

import { invalidarLecturas } from "./cacheLectura";
import { emitAuthExpired } from "./authEvents";

export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

// Slug de la tienda (multitienda). El backend resuelve la tienda por dominio en
// producción y, en su defecto, por el header `X-Tienda` (dev). Esta web es
// mono-marca: siempre se identifica como GamerVault.
export const TIENDA_SLUG = (
  import.meta.env.VITE_TENANT_SLUG || "gamervault" // 🔌 PENDIENTE: Imperio usa por ahora el slug de GamerVault
).trim();

// Key ÚNICA para el JWT del CLIENTE en este front mayorista
export const AUTH_TOKEN_KEY = "imperio_client_jwt";

// Cliente público (sin token)
export const publicClient = axios.create({
  baseURL: API_URL,
});

// Cliente autenticado (para endpoints que requieren JWT)
export const authClient = axios.create({
  baseURL: API_URL,
});

// Adjunta el header `X-Tienda` a cada request (multitienda). Inofensivo en prod
// (allí el backend resuelve por dominio), imprescindible en dev/localhost.
function attachTiendaHeader(config: any) {
  if (TIENDA_SLUG) {
    config.headers = config.headers ?? {};
    config.headers["X-Tienda"] = TIENDA_SLUG;
  }
  return config;
}

publicClient.interceptors.request.use(attachTiendaHeader);
authClient.interceptors.request.use(attachTiendaHeader);

// ✅ Helper interno: borra Authorization de forma robusta
function stripAuthHeader(target: any) {
  if (!target) return;
  try {
    delete target.Authorization;
    delete target.authorization;
  } catch {}
}

// Leer token actual
/**
 * El header de sesion SOLO si hay token, para las lecturas publicas que muestran algo
 * distinto a un cliente logueado (el catalogo con sus ofertas personales).
 *
 * ⚠️ Va con `publicClient`, NO con `authClient`: el backend nunca responde 401 en esas
 * rutas (un token vencido entra como anonimo) y el interceptor de `authClient` cerraria
 * la sesion del cliente por una lectura de catalogo. Ese incidente ya paso (2026-10-03).
 */
export function headersSesionOpcional(): Record<string, string> {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

// Helpers para manejar el token desde fuera (login/logout)
export function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return;

  // 🔴 Cambio de sesion: se tira la cache de lectura. El catalogo y las ofertas llevan
  // precios PERSONALES, asi que un TTF de 15-30 s serviria los del estado anterior — al
  // cliente que recien entro, los precios del anonimo; o al revez, el descuento personal
  // de quien acaba de salir. Cubre login y logout, que es el unico lugar que escribe el
  // token.
  invalidarLecturas();

  if (!token) {
    localStorage.removeItem(AUTH_TOKEN_KEY);

    // ✅ quitar defaults comunes
    stripAuthHeader(authClient.defaults.headers?.common);
    stripAuthHeader(authClient.defaults.headers);

    return;
  }

  localStorage.setItem(AUTH_TOKEN_KEY, token);

  authClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  authClient.defaults.headers.common["authorization"] = `Bearer ${token}`;
}

// Limpieza de sesión (centralizado)
export function clearAuthSession() {
  if (typeof window === "undefined") return;
  setAuthToken(null);
  localStorage.removeItem("auth_username");
}

// Adjunta automáticamente el token al Authorization header
authClient.interceptors.request.use(
  (config: any) => {
    if (typeof window !== "undefined") {
      const token = getAuthToken();
      config.headers = config.headers ?? {};

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        config.headers.authorization = `Bearer ${token}`;
      } else {
        // ✅ si no hay token, removemos cualquier header “pegado”
        stripAuthHeader(config.headers);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Logout “duro”: limpia y redirige
export function logoutHard(redirectTo = "/login") {
  if (typeof window === "undefined") return;
  clearAuthSession();
  window.location.replace(redirectTo);
}

// ✅ Interceptor GLOBAL: si el token venció, limpia sesión + emite evento
let authExpiredAlreadyHandled = false;

authClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const skip = error?.config?.headers?.["x-skip-auth-expired"] === "1";

    // Un 401 SIN token guardado no es una sesión que venció: es un visitante que nunca
    // inició sesión. Sin esta guarda, basta con que cualquier llamada opcional de una
    // página pública responda 401 para mostrarle "Tu sesión expiró" y mandarlo al login
    // sin dejarlo ver nada.
    const habiaSesion =
      typeof window !== "undefined" && !!localStorage.getItem(AUTH_TOKEN_KEY);

    // SOLO 401, nunca 403. Una sesion muerta, un token ilegible o uno vencido son
    // siempre 401 (jwt.strategy / RolesGuard); el 403 es "usuario bloqueado" o
    // "esta ruta no es para tu rol", y ninguna de las dos es una sesion vencida.
    // Tratarlo como tal costo un incidente en produccion el 2026-10-03 en las tiendas
    // del arbol original: al restringir una ruta en el backend, la tienda vieja la
    // seguia llamando, recibia 403 y DESLOGUEABA a todo cliente con sesion que abria
    // esa pantalla. El .catch(() => []) del llamador no protege: este interceptor
    // corre antes. Consecuencia buscada: un cliente bloqueado se queda viendo el
    // mensaje real ("Usuario bloqueado") en vez de rebotar al login.
    if (!skip && habiaSesion && status === 401 && typeof window !== "undefined") {
      if (!authExpiredAlreadyHandled) {
        authExpiredAlreadyHandled = true;

        clearAuthSession();

        const returnTo =
          window.location.pathname +
          window.location.search +
          window.location.hash;

        emitAuthExpired({
          message: "Tu sesión expiró. Inicia sesión nuevamente.",
          returnTo,
        });

        setTimeout(() => {
          authExpiredAlreadyHandled = false;
        }, 1500);
      }
    }

    return Promise.reject(error);
  }
);

// Forma genérica de la respuesta que devuelve tu helper `ok()`
export type ApiOk<T> = {
  data: T;
  message?: string;
  success?: boolean;
  [key: string]: unknown;
};

export type ApiErrorShape = {
  message: string;
  statusCode?: number;
  errors?: Record<string, string[]>;
};

type AxiosErrorLike = {
  message?: string;
  response?: {
    status: number;
    data?: any;
  };
};

/**
 * ¿Este error es la tienda en mantenimiento?
 *
 * El guard de mantenimiento del backend responde 503 a TODO lo público. Sin este
 * helper, un catch que pinta err.message crudo le muestra al cliente
 * "Request failed with status code 503" — el defecto que el árbol original arregló
 * el 2026-10-03. Quien decide qué se ve es MaintenanceGate; esto solo evita que se
 * filtre el mensaje de axios mientras llega su respuesta.
 */
export function esMantenimiento(error: unknown): boolean {
  return (error as AxiosErrorLike)?.response?.status === 503;
}

// Normaliza errores de axios para que sea fácil mostrar mensajes
export function getApiError(error: unknown): ApiErrorShape {
  const err = error as AxiosErrorLike;
  const response = err.response;

  if (!response) {
    return { message: err.message || "Error de red", statusCode: undefined };
  }

  const data = response.data as any;
  return {
    message: data?.message || "Error inesperado",
    statusCode: response.status,
    errors: data?.errors,
  };
}

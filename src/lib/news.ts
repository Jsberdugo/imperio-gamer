import { publicClient, type ApiOk } from "./http";
import { lecturaCacheada } from "./cacheLectura";

export type NewsPublic = {
  id: string;
  imagenPromo: string;
  titulo: string;
  descripcion: string;
  urlNoticia: string;
  publishFrom: string; // ISO
  publishTo: string; // ISO
  dispo: boolean;
};

/**
 * El backend ya filtra por ventana de publicación (en hora de Venezuela) y ordena por
 * `publishFrom` desc, así que acá no se decide qué está vigente: lo que llega es lo
 * publicado. Y lo que llega es solo de ESTA tienda — el backend la resuelve por dominio
 * o por el header `X-Tienda` que inyecta `http.ts`.
 *
 * ⚠️ Va con `publicClient` y NO con `authClient`: las noticias son públicas y el
 * interceptor de `authClient` cerraría la sesión del cliente ante un 403 (el incidente
 * del 2026-10-03).
 */
export async function getPublicNews(): Promise<NewsPublic[]> {
  // Caché compartida (60 s): la piden el navbar, el home y la página de novedades a la
  // vez; sin coalescing serían 3 llamadas por carga.
  return lecturaCacheada(
    "news:public",
    async () => {
      const { data } = await publicClient.get<ApiOk<NewsPublic[]>>("/news/public");
      const arr = ((data as unknown as { data?: NewsPublic[] }).data ??
        (data as unknown as NewsPublic[])) as NewsPublic[];
      return Array.isArray(arr) ? arr : [];
    },
    60_000,
  );
}

/**
 * El enlace de la noticia, solo si es http(s).
 *
 * 🔴 **Segunda red, no la única**: el backend ya lo valida al guardar
 * (`@IsUrl({ protocols: ['http','https'], require_protocol: true })`), pero este valor
 * termina en un `window.open`, así que un `javascript:` sería código ejecutándose en el
 * navegador de cada cliente. Las noticias guardadas ANTES de ese blindaje no pasaron por
 * él: esta función es la que las frena.
 *
 * Devuelve `null` cuando no sirve, para que la tarjeta no se pinte como un enlace que no
 * lleva a ningún lado. Mismo criterio que `enlaceDelBanner` del árbol original.
 */
export function enlaceDeNoticia(n?: Pick<NewsPublic, "urlNoticia"> | null): string | null {
  const u = (n?.urlNoticia ?? "").trim();
  return /^https?:\/\/\S+$/i.test(u) ? u : null;
}

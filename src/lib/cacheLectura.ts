// src/lib/cacheLectura.ts
//
// Caché de lectura con TTL + "coalescing" de peticiones en vuelo. Sirve para que
// varios componentes que piden el MISMO dato al mismo tiempo (el home pide
// product-groups desde el Hero y el HomeCatalog, la config desde el Hero y la
// franja de servicios, el catálogo desde el Navbar y el HomeCatalog…) compartan
// UNA sola petición en vez de disparar una cada uno. Detrás del CGNAT móvil esos
// duplicados por carga eran parte del 429.
//
// ⚠️ Invalidá con `invalidarLecturas()` al cambiar de sesión: el catálogo y las
// ofertas llevan precios PERSONALES, y un TTL serviría los del estado anterior.
// Se engancha en `setAuthToken` (lib/http.ts), el único lugar que escribe el token.

type Entrada<T> = { valor: T; expira: number };

const cache = new Map<string, Entrada<unknown>>();
const enVuelo = new Map<string, Promise<unknown>>();

// 🔴 Generacion de la sesion. Sube en cada `invalidarLecturas()`, y una peticion solo
// escribe en el cache si la generacion con la que arranco sigue siendo la actual.
//
// Sin esto, borrar el cache no alcanza: una lectura disparada ANTES del cambio de sesion
// resuelve DESPUES y guarda su resultado igual. El catalogo y las ofertas llevan precios
// PERSONALES, asi que lo que quedaba cacheado eran las ofertas del cliente que acababa de
// salir — visibles para el que acababa de entrar en el mismo navegador.
let generacion = 0;

/**
 * Devuelve el valor cacheado si sigue fresco; si no, comparte la petición en vuelo
 * (si la hay) o lanza una nueva. Los errores NO se cachean (la próxima reintenta).
 */
export function lecturaCacheada<T>(
  clave: string,
  cargar: () => Promise<T>,
  ttlMs: number,
): Promise<T> {
  const hit = cache.get(clave);
  if (hit && hit.expira > Date.now()) return Promise.resolve(hit.valor as T);

  const yaEnVuelo = enVuelo.get(clave);
  if (yaEnVuelo) return yaEnVuelo as Promise<T>;

  const generacionAlPedir = generacion;

  const p: Promise<T> = cargar()
    .then((valor) => {
      // Si entre el pedido y la respuesta cambio la sesion, el valor es del estado
      // anterior: se devuelve a quien lo pidio, pero NO se cachea para nadie mas.
      if (generacionAlPedir === generacion) {
        cache.set(clave, { valor, expira: Date.now() + ttlMs });
      }
      return valor;
    })
    .finally(() => {
      // ⚠️ Solo si el mapa todavia tiene ESTA promesa: tras invalidar, la vieja podria
      // borrar la entrada de la peticion nueva y romper el "coalescing".
      if (enVuelo.get(clave) === p) enVuelo.delete(clave);
    });

  enVuelo.set(clave, p);
  return p;
}

/**
 * Borra todo lo cacheado y descarta lo que esté en vuelo. Llamar al cambiar de sesión
 * (login/logout).
 *
 * ⚠️ `enVuelo` TAMBIÉN se limpia: si no, el siguiente que pida esa clave recibiría la
 * promesa de la sesión anterior (`enVuelo.get` seguiría acertando) y vería los precios
 * personales del cliente que acaba de salir, sin necesidad de ninguna carrera.
 */
export function invalidarLecturas(): void {
  generacion += 1;
  cache.clear();
  enVuelo.clear();
}

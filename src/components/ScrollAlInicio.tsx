import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Sube la página al inicio cada vez que cambia la RUTA.
 *
 * Sin esto el navegador conserva el desplazamiento de la pantalla anterior: se entraba
 * a "Recargar saldo" desde el final del catálogo y se aterrizaba a mitad de página.
 *
 * - Solo mira `pathname`: cambiar un filtro o una pestaña por querystring NO debe
 *   tirar al usuario arriba.
 * - Con `#ancla` no hace nada: ahí el destino es el ancla, no el inicio.
 * - `useLayoutEffect` y sin `smooth`: sube ANTES de pintar, así no se ve el salto.
 *
 * ⚠️ Esta tienda usa `createBrowserRouter`, así que podría usar el `<ScrollRestoration>`
 * nativo de React Router. No se usa a propósito: ese RESTAURA la posición anterior, y
 * acá se replica el comportamiento de las tiendas del árbol original (ir al inicio).
 */
export function ScrollAlInicio() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

// src/hooks/useMisLimites.ts
//
// Los 2 booleanos de los topes del cliente, para avisarle ANTES de que llene un formulario
// que el backend va a rechazar igual.
//
// ⚠️ Se cachea en memoria del modulo (60 s) porque lo consultan la compra y la recarga, y el
// dato cambia poco. **60 s y no 5 min como la config de la tienda**: esto cambia solo —
// basta una compra para que `puedeComprar` pase a false—, asi que un cache largo mostraria
// un aviso viejo.
//
// ⚠️ `refrescar()` existe para invalidarlo despues de comprar o recargar.

import { useCallback, useEffect, useState } from "react";

import { SIN_RESTRICCION, getMisLimites, type MisLimites } from "../lib/limites";

const TTL_MS = 60 * 1000;

let cache: { valor: MisLimites; at: number } | null = null;

export function invalidarMisLimites() {
  cache = null;
}

export function useMisLimites(activo: boolean): {
  limites: MisLimites;
  cargando: boolean;
  refrescar: () => void;
} {
  // ⚠️ Arranca SIN restriccion: el estado inicial no puede pintar un aviso de "no podes"
  // antes de haber preguntado.
  const [limites, setLimites] = useState<MisLimites>(cache?.valor ?? SIN_RESTRICCION);
  const [cargando, setCargando] = useState(false);
  const [ciclo, setCiclo] = useState(0);

  const refrescar = useCallback(() => {
    invalidarMisLimites();
    setCiclo((c) => c + 1);
  }, []);

  useEffect(() => {
    // Sin sesion no se pregunta: la ruta es de cliente y daria 401.
    if (!activo) {
      setLimites(SIN_RESTRICCION);
      return;
    }

    if (cache && Date.now() - cache.at < TTL_MS) {
      setLimites(cache.valor);
      return;
    }

    let vivo = true;
    setCargando(true);

    (async () => {
      try {
        const v = await getMisLimites();
        cache = { valor: v, at: Date.now() };
        if (vivo) setLimites(v);
      } catch {
        // ⚠️ FALLA ABIERTO: ante la duda se deja intentar y decide el backend. Y no se
        // cachea el fallo, para volver a preguntar en el proximo render.
        if (vivo) setLimites(SIN_RESTRICCION);
      } finally {
        if (vivo) setCargando(false);
      }
    })();

    return () => {
      vivo = false;
    };
  }, [activo, ciclo]);

  return { limites, cargando, refrescar };
}

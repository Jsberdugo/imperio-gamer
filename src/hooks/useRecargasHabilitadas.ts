// src/hooks/useRecargasHabilitadas.ts
//
// ¿Esta tienda vende recargas directas? Lo usa el navbar para no ofrecer un enlace que
// lleva a una pantalla apagada.
//
// Se cachea en memoria del módulo (5 min) porque el navbar se monta en cada pantalla:
// sin caché sería una petición por navegación para un dato que casi nunca cambia.

import { useEffect, useState } from "react";

import { getRecargasConfig } from "../lib/directRecharges";

const TTL_MS = 5 * 60 * 1000;

let cache: { valor: boolean; at: number } | null = null;

export function useRecargasHabilitadas(activo: boolean): boolean {
  const [habilitadas, setHabilitadas] = useState<boolean>(
    cache ? cache.valor : false,
  );

  useEffect(() => {
    // Sin sesión no se pregunta: la ruta de config es de cliente y daría 401.
    if (!activo) return;

    if (cache && Date.now() - cache.at < TTL_MS) {
      setHabilitadas(cache.valor);
      return;
    }

    let vivo = true;

    (async () => {
      try {
        const cfg = await getRecargasConfig();
        cache = { valor: !!cfg.dispo, at: Date.now() };
        if (vivo) setHabilitadas(cache.valor);
      } catch {
        // Falla CERRADO a propósito: ante la duda no se ofrece el acceso, porque la
        // pantalla igual no podría vender nada.
        if (vivo) setHabilitadas(false);
      }
    })();

    return () => {
      vivo = false;
    };
  }, [activo]);

  return habilitadas;
}

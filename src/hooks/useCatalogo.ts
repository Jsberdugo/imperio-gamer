// src/hooks/useCatalogo.ts
//
// El catálogo de pines de esta tienda: los juegos con paquetes disponibles.
//
// ⚠️ UNA petición de productos, no una por juego. `/products/disponibles` trae lo mismo
// que `/products/grupo/:grupo` de cada juego (comparado juego por juego contra la API).
import { useCallback, useEffect, useState } from "react";

import { AUTH_EXPIRED_EVENT } from "../lib/authEvents";
import { lecturaCacheada } from "../lib/cacheLectura";
import { esMantenimiento, getApiError } from "../lib/http";
import { getProductGroups, type ProductGroup } from "../lib/productGroups";
import { getAvailableProducts, type Product } from "../lib/products";

export interface JuegoCatalogo {
  grupo: ProductGroup;
  paquetes: Product[];
  /** El precio más bajo de la lista, SIN oferta. El que se cobra lo decide el backend. */
  minimo: number;
}

const TTL_MS = 15_000;

/** La caché se invalida sola al entrar o salir (`setAuthToken`): hay precios personales. */
export function cargarCatalogo(): Promise<JuegoCatalogo[]> {
  return lecturaCacheada(
    "catalogo:juegos",
    async () => {
      const [grupos, productos] = await Promise.all([
        getProductGroups(),
        getAvailableProducts(),
      ]);
      const porGrupo = new Map<string, Product[]>();
      for (const p of productos) {
        if (!p.disponible || !p.grupo) continue;
        const lista = porGrupo.get(p.grupo);
        if (lista) lista.push(p);
        else porGrupo.set(p.grupo, [p]);
      }
      return grupos.flatMap((grupo) => {
        const paquetes = porGrupo.get(grupo.nombre) ?? [];
        if (!paquetes.length) return [];
        return [
          {
            grupo,
            paquetes,
            minimo: Math.min(...paquetes.map((p) => Number(p.precio))),
          },
        ];
      });
    },
    TTL_MS,
  );
}

export function useCatalogo() {
  const [juegos, setJuegos] = useState<JuegoCatalogo[]>([]);
  const [cargando, setCargando] = useState(true);
  /** `null` también en mantenimiento: de eso se encarga MaintenanceGate. */
  const [error, setError] = useState<string | null>(null);
  // Sube con cada reintento manual: vuelve a disparar la carga.
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vivo = true;
    let ultimo = 0;

    const cargar = async () => {
      const mio = ++ultimo;
      try {
        const data = await cargarCatalogo();
        if (!vivo || mio !== ultimo) return;
        setJuegos(data);
        setError(null);
      } catch (err) {
        if (!vivo || mio !== ultimo) return;
        setJuegos([]);
        setError(
          esMantenimiento(err)
            ? null
            : getApiError(err).message || "No se pudieron cargar los productos.",
        );
      } finally {
        if (vivo && mio === ultimo) setCargando(false);
      }
    };

    void cargar();
    // Al entrar o al vencer la sesión los precios cambian sin recargar la página.
    const recargar = () => void cargar();
    window.addEventListener("auth:changed", recargar);
    window.addEventListener(AUTH_EXPIRED_EVENT, recargar);

    return () => {
      vivo = false;
      window.removeEventListener("auth:changed", recargar);
      window.removeEventListener(AUTH_EXPIRED_EVENT, recargar);
    };
  }, [intento]);

  const reintentar = useCallback(() => {
    setCargando(true);
    setError(null);
    setIntento((n) => n + 1);
  }, []);

  return { juegos, cargando, error, reintentar };
}

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import type { Product as ProductoVista } from "@/types";
import { CatalogSection } from "@/components/catalogo/CatalogSection";
import { CatalogError } from "@/features/catalog/components/CatalogError";
import { hayOfertas, juegoAProducto } from "@/features/catalog/juegoAProducto";
import { useAhora } from "../components/ofertas/OfertaUI";
import { useCatalogo, type JuegoCatalogo } from "../hooks/useCatalogo";
import { normalizar } from "../lib/busquedaCatalogo";
import { toSlug } from "../lib/utils";

/**
 * Qué paquetes de un juego coinciden con el término, y si coincidió el propio juego.
 * Busca por juego Y por paquete: escribir "310 diamantes" encuentra el juego que lo tiene.
 */
function coincidencias(j: JuegoCatalogo, term: string) {
  const juego =
    normalizar(j.grupo.nombre).includes(term) || normalizar(j.grupo.id).includes(term);
  const paquetes = j.paquetes.filter((p) => normalizar(p.nombre).includes(term));
  return { juego, paquetes };
}

export const Catalog = () => {
  const navigate = useNavigate();
  const { juegos, cargando, error, reintentar } = useCatalogo();
  const [busqueda, setBusqueda] = useState("");
  // El reloj no es un adorno: una oferta con fecha de fin se apaga sola mientras la
  // pestaña está abierta. Solo corre si hay alguna oferta.
  const ahora = useAhora(hayOfertas(juegos));

  const term = normalizar(busqueda.trim());

  const visibles = useMemo(() => {
    if (!term) return juegos;
    return juegos.filter((j) => {
      const c = coincidencias(j, term);
      return c.juego || c.paquetes.length > 0;
    });
  }, [juegos, term]);

  const productos = useMemo(
    () => visibles.map((j) => juegoAProducto(j, ahora)),
    [visibles, ahora],
  );

  const irAlJuego = (producto: ProductoVista) => {
    const j = juegos.find((x) => x.grupo.id === producto.id);
    if (!j) return;

    // Si lo buscado fue un paquete concreto (y solo uno), se lleva ya elegido.
    let productoId: string | undefined;
    if (term) {
      const c = coincidencias(j, term);
      if (!c.juego && c.paquetes.length === 1) productoId = c.paquetes[0].id;
    }

    navigate(`/comprar/${toSlug(j.grupo.nombre)}`, {
      state: { productGroup: j.grupo, productoId },
    });
  };

  return (
    <CatalogSection
      titulo="Catálogo de pines digitales"
      tipo="pins"
      products={productos}
      searchQuery={busqueda}
      onSearchChange={setBusqueda}
      onSelectProduct={irAlJuego}
      placeholder="Buscar juego o paquete"
      isLoading={cargando}
      errorSlot={error ? <CatalogError message={error} onRetry={reintentar} /> : undefined}
      vacio="Sin pines disponibles"
    />
  );
};

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

import type { BannerSlide, Product as ProductoVista } from "@/types";
import { PeekCarousel } from "@/features/home/PeekCarousel";
import { ProductGrid } from "@/features/home/ProductGrid";
import { RechargeCta } from "@/features/home/components/RechargeCta";
import { CatalogError, CatalogSkeleton } from "@/features/catalog/components/CatalogError";
import { hayOfertas, juegoAProducto } from "@/features/catalog/juegoAProducto";
import { OfertasCarrusel } from "../components/ofertas/OfertasCarrusel";
import { NovedadesSection } from "../components/novedades/NovedadesSection";
import { useAhora } from "../components/ofertas/OfertaUI";
import { useBanners } from "../hooks/useBanners";
import { useCatalogo } from "../hooks/useCatalogo";
import { useSesion } from "../hooks/useSesion";
import { useViasDeRecarga } from "../hooks/useViasDeRecarga";
import { useTiendaFeatures } from "../lib/tienda";
import { toSlug } from "../lib/utils";

/** Solo http(s): el enlace del banner es texto libre del panel y termina en un `window.open`. */
function enlaceExterno(url?: string | null): string | null {
  const u = (url ?? "").trim();
  return /^https?:\/\/\S+$/i.test(u) ? u : null;
}

export const Home = () => {
  const navigate = useNavigate();
  const { logueado } = useSesion();
  const features = useTiendaFeatures();
  const vias = useViasDeRecarga();
  const banners = useBanners();
  const { juegos, cargando, error, reintentar } = useCatalogo();
  // El reloj solo corre si hay alguna oferta que vencer.
  const ahora = useAhora(hayOfertas(juegos));

  const productos = useMemo(
    () => juegos.map((j) => juegoAProducto(j, ahora)),
    [juegos, ahora],
  );

  const juegoDe = (grupoId: string) => juegos.find((j) => j.grupo.id === grupoId);

  const abrirJuego = (producto: ProductoVista) => {
    const j = juegoDe(producto.id);
    if (!j) return;
    navigate(`/comprar/${toSlug(j.grupo.nombre)}`, { state: { productGroup: j.grupo } });
  };

  // Un banner lleva a su enlace externo o a su juego. Sin ninguno de los dos no hay
  // acción, y entonces tampoco se pinta el botón.
  const slides: BannerSlide[] = banners.map((b) => {
    const externo = enlaceExterno(b.url);
    const juego = b.productGroupId ? juegoDe(b.productGroupId) : undefined;
    return {
      id: b.id,
      imageUrl: b.imagen,
      title: b.titulo,
      subtitle: b.descripcion || undefined,
      ctaText: externo ? "Ver más" : juego ? "Ver el juego" : undefined,
    };
  });

  const alAbrirSlide = (slide: BannerSlide) => {
    const b = banners.find((x) => x.id === slide.id);
    if (!b) return;

    const externo = enlaceExterno(b.url);
    if (externo) {
      window.open(externo, "_blank", "noopener,noreferrer");
      return;
    }

    const juego = b.productGroupId ? juegoDe(b.productGroupId) : undefined;
    if (juego) {
      navigate(`/comprar/${toSlug(juego.grupo.nombre)}`, {
        state: { productGroup: juego.grupo },
      });
    }
  };

  const mostrarRecarga = logueado && features.saldoEnabled && vias.hay;

  return (
    <div>
      {/* Sin banners no se monta. */}
      <PeekCarousel slides={slides} onSlideAction={alAbrirSlide} />

      {mostrarRecarga && <RechargeCta to="/recharge" />}

      {/* Se ocultan solas si no hay nada vigente / publicado. */}
      <OfertasCarrusel />
      <NovedadesSection />

      {cargando ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <CatalogSkeleton />
        </section>
      ) : error ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <CatalogError message={error} onRetry={reintentar} />
        </section>
      ) : (
        <ProductGrid products={productos} onSelectProduct={abrirJuego} />
      )}
    </div>
  );
};

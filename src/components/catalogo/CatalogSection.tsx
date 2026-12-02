import type { ReactNode } from "react";
import { Gift, Search, Zap } from "lucide-react";

import type { Product } from "@/types";
import { CatalogSkeleton } from "@/features/catalog/components/CatalogError";
import { ProductCard } from "./ProductCard";

/**
 * Catálogo de Imperio Gamer: título, buscador y la grilla de juegos. Es presentación
 * pura: el contenedor decide qué juegos se ven (ya filtrados) y qué pasa al elegir uno.
 * Sin juegos se dice; nunca se deja un hueco.
 */
export function CatalogSection({
  id,
  titulo,
  tipo,
  products,
  onSelectProduct,
  searchQuery,
  onSearchChange,
  placeholder = "Buscar juego o paquete",
  isLoading = false,
  errorSlot,
  vacio,
  accion,
}: {
  id?: string;
  titulo: string;
  tipo: "pins" | "direct";
  products: Product[];
  onSelectProduct: (product: Product) => void;
  /** Sin estas dos props no hay buscador. */
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  placeholder?: string;
  isLoading?: boolean;
  /** Fallo de red: se pinta en lugar de la lista. */
  errorSlot?: ReactNode;
  /** Mensaje cuando no hay nada que mostrar (sin búsqueda). */
  vacio: string;
  /** Enlace o botón a la derecha del título. */
  accion?: ReactNode;
}) {
  const Icono = tipo === "direct" ? Zap : Gift;
  const buscando = !!searchQuery?.trim();

  return (
    <section id={id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold font-display">{titulo}</h2>
          {!isLoading && !errorSlot && (
            <p className="text-sm text-muted-foreground mt-1">
              {products.length} {products.length === 1 ? "juego disponible" : "juegos disponibles"}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
          {onSearchChange && (
            <div className="relative sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input
                value={searchQuery ?? ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className="w-full pl-9 pr-3 py-2 rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#d4a843]/50"
                style={{ background: "#161b26", border: "1px solid rgba(212,168,67,0.18)" }}
              />
            </div>
          )}
          {accion}
        </div>
      </div>

      {isLoading ? (
        <CatalogSkeleton />
      ) : errorSlot ? (
        errorSlot
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
          {products.map((product) => (
            <ProductCard
              key={`${product.category}-${product.id}`}
              product={product}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      ) : (
        <div
          className="py-16 text-center rounded-2xl p-8"
          style={{ background: "rgba(16,20,28,0.88)", border: "1px solid rgba(212,168,67,0.18)" }}>
          <Icono className="w-12 h-12 text-[#d4a843]/40 mx-auto mb-3" />
          <h3 className="text-lg font-bold">
            {buscando ? `No se encontraron resultados para “${searchQuery?.trim()}”` : vacio}
          </h3>
        </div>
      )}
    </section>
  );
}

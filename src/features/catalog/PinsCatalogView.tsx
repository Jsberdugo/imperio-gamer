import React from 'react';
import { Gift } from 'lucide-react';
import type { Product } from '@/types';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { PinsCatalogHeader } from '@/features/catalog/components/PinsCatalogHeader';
import { CatalogSearch } from '@/features/catalog/components/CatalogSearch';
import { CatalogSkeleton } from '@/features/catalog/components/CatalogError';

interface PinsCatalogViewProps {
  /** Grupos de pines con productos disponibles, ya filtrados por la búsqueda. */
  products: Product[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectProduct: (product: Product) => void;
  onBackToHome: () => void;
  /** Mientras llega el catálogo no se afirma que esté vacío. */
  isLoading?: boolean;
  /** Fallo de red: se pinta esto en lugar de la lista, con su botón de reintentar. */
  errorSlot?: React.ReactNode;
}

export const PinsCatalogView: React.FC<PinsCatalogViewProps> = ({
  products,
  searchQuery,
  onSearchChange,
  onSelectProduct,
  onBackToHome,
  isLoading = false,
  errorSlot
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-200">
      <PinsCatalogHeader onBackToHome={onBackToHome} count={products.length} />

      <CatalogSearch
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        placeholder="Buscar juego o paquete"
        resultCount={products.length}
      />

      {isLoading ? (
        <CatalogSkeleton />
      ) : errorSlot ? (
        errorSlot
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-3xl bg-[#220409] border border-white/10 p-8">
          <Gift className="w-12 h-12 text-[#FFD700]/40 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">
            {searchQuery.trim() ? 'No se encontraron pines digitales' : 'Sin pines disponibles'}
          </h3>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { Zap } from 'lucide-react';
import type { Product } from '@/types';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { DirectCatalogHeader } from '@/features/catalog/components/DirectCatalogHeader';
import { CatalogSearch } from '@/features/catalog/components/CatalogSearch';

interface DirectCatalogViewProps {
  /** Grupos de recargas directas, ya filtrados por la búsqueda. */
  products: Product[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectProduct: (product: Product) => void;
  onBackToHome: () => void;
}

export const DirectCatalogView: React.FC<DirectCatalogViewProps> = ({
  products,
  searchQuery,
  onSearchChange,
  onSelectProduct,
  onBackToHome
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-200">
      <DirectCatalogHeader onBackToHome={onBackToHome} count={products.length} />

      <CatalogSearch
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        placeholder="Buscar por juego"
        resultCount={products.length}
        accent="blue"
      />

      {products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-3xl bg-[#220409] border border-white/10 p-8">
          <Zap className="w-12 h-12 text-blue-400/40 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">
            {searchQuery.trim() ? 'No se encontraron recargas directas' : 'Sin recargas disponibles'}
          </h3>
        </div>
      )}
    </div>
  );
};

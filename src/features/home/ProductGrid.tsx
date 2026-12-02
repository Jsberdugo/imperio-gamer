import React from 'react';
import { Shield } from 'lucide-react';
import type { Product } from '@/types';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { ProductGridHeader } from '@/features/home/components/ProductGridHeader';

interface ProductGridProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

/** Los juegos con paquetes disponibles. Sin ninguno se dice, no se deja un hueco. */
export const ProductGrid: React.FC<ProductGridProps> = ({ products, onSelectProduct }) => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <ProductGridHeader totalCount={products.length} />

      {products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 pt-6">
          {products.map((product) => (
            <ProductCard
              key={`${product.category}-${product.id}`}
              product={product}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-3xl bg-[#26050B] border border-white/10 mt-6 p-8">
          <Shield className="w-12 h-12 text-[#FFD700]/40 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No hay productos disponibles</h3>
        </div>
      )}
    </section>
  );
};

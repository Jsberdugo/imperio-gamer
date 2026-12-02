import React from 'react';
import { Zap, Tag } from 'lucide-react';
import type { Product } from '@/types';
import { ProductCardCover } from '@/features/catalog/components/ProductCardCover';
import { ProductCardInfo } from '@/features/catalog/components/ProductCardInfo';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const isDirect = product.category === 'direct';

  return (
    <div
      onClick={() => onSelect(product)}
      className="group relative flex flex-col rounded-2xl bg-[#330A10]/90 hover:bg-[#400D15] border border-white/15 hover:border-white/40 hover:shadow-[0_0_20px_rgba(255,255,255,0.15)] p-3.5 transition-all duration-300 hover:-translate-y-1 cursor-pointer select-none"
    >
      <div className="flex items-center justify-between gap-1 mb-2.5 z-10">
        {isDirect ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1E40AF] text-blue-100 text-[10px] font-bold border border-blue-400/40 shadow-[0_0_8px_rgba(30,64,175,0.4)]">
            <Zap className="w-2.5 h-2.5 text-blue-200 fill-current" />
            Recarga Directa
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#801221] to-[#A3162A] text-[#FFD700] text-[10px] font-bold border border-[#FFD700]/40 shadow-[0_0_8px_rgba(255,215,0,0.2)]">
            <Tag className="w-2.5 h-2.5 text-[#FFD700]" />
            Pin Digital
          </span>
        )}
      </div>

      <ProductCardCover product={product} />

      <ProductCardInfo product={product} onSelect={onSelect} />
    </div>
  );
};

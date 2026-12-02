import React from 'react';
import { ArrowUpRight, Gamepad2, Percent } from 'lucide-react';
import type { Product } from '@/types';

interface ProductCardCoverProps {
  product: Product;
}

export const ProductCardCover: React.FC<ProductCardCoverProps> = ({
  product
}) => {
  return (
    <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#24050A] border border-white/10 group-hover:border-[#FFD700]/40 transition-colors shadow-inner">
      {product.iconUrl ? (
        <img
          src={product.iconUrl}
          alt={product.name}
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500 ease-out"
          loading="lazy"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <Gamepad2 className="w-1/3 h-1/3 text-[#FFD700]/40" />
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#1A0407]/90 via-transparent to-black/20" />

      <div className="absolute inset-0 bg-[#2B070C]/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3">
        <span className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] text-[#1A0407] font-black text-xs flex items-center gap-1.5 shadow-xl transform translate-y-2 group-hover:translate-y-0 transition-transform">
          <span>Comprar</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>

      {product.offerBadgeSlot ? (
        <div className="absolute bottom-2 left-2 z-10 max-w-[90%]">{product.offerBadgeSlot}</div>
      ) : product.offerLabel && (
        <div className="absolute bottom-2 left-2 z-10 max-w-[90%]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFD700] text-[#1A0407] text-[10px] font-black uppercase shadow-lg border border-[#FFF066] truncate">
            <Percent className="w-3 h-3 shrink-0" />
            <span className="truncate">{product.offerLabel}</span>
          </span>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '@/types';

interface ProductCardInfoProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCardInfo: React.FC<ProductCardInfoProps> = ({
  product,
  onSelect
}) => {
  const count = product.denominations.length;

  return (
    <div className="mt-3 flex flex-col flex-1 justify-between gap-1.5">
      <div>
        <h3 className="text-sm font-bold text-white group-hover:text-[#FFD700] transition-colors line-clamp-1 leading-snug">
          {product.name}
        </h3>
        {count > 0 && (
          <p className="text-[11px] text-[#E2E8F0]/70 line-clamp-1 mt-0.5">
            {count === 1 ? '1 paquete disponible' : `${count} paquetes disponibles`}
          </p>
        )}
      </div>

      <div className="pt-2 mt-1 border-t border-white/10 flex items-center justify-between">
        <div className="flex flex-col">
          {product.priceFromSlot ? (
            <>
              <span className="text-[10px] text-[#E2E8F0]/60 uppercase font-semibold">
                Desde
              </span>
              <span className="text-sm sm:text-base font-extrabold font-mono text-white">
                {product.priceFromSlot}
              </span>
            </>
          ) : product.priceFrom ? (
            <>
              {product.listPriceFrom && (
                <span className="text-[10px] text-[#E2E8F0]/50 line-through font-mono">
                  {product.listPriceFrom}
                </span>
              )}
              <span className="text-[10px] text-[#E2E8F0]/60 uppercase font-semibold">
                Desde
              </span>
              <span className="text-sm sm:text-base font-extrabold font-mono text-white">
                {product.priceFrom}
              </span>
            </>
          ) : (
            <span className="text-[11px] text-[#E2E8F0]/60">Ver paquetes</span>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect(product);
          }}
          className="w-8 h-8 rounded-xl bg-[#26050B] group-hover:bg-[#FFD700] text-white group-hover:text-[#1A0407] border border-white/15 group-hover:border-[#FFD700] flex items-center justify-center transition-all shadow-md"
          title="Ver paquetes y comprar"
          aria-label={`Ver paquetes de ${product.name}`}
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import { Zap, Tag, Gamepad2 } from 'lucide-react';
import type { Product } from '@/types';

interface CheckoutHeaderProps {
  product: Product;
}

export const CheckoutHeader: React.FC<CheckoutHeaderProps> = ({
  product
}) => {
  const isDirect = product.category === 'direct';

  return (
    <div className="flex items-center gap-4 pb-4 border-b border-white/10">
      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[#24050A] border border-[#FFD700]/40 shrink-0 shadow-md flex items-center justify-center">
        {product.iconUrl ? (
          <img
            src={product.iconUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Gamepad2 className="w-8 h-8 text-[#FFD700]/40" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          {isDirect ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1E40AF] text-blue-100 text-[10px] font-bold border border-blue-400/40">
              <Zap className="w-2.5 h-2.5" /> Recarga Directa por ID
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#801221] to-[#A3162A] text-[#FFD700] text-[10px] font-bold border border-[#FFD700]/40">
              <Tag className="w-2.5 h-2.5" /> Pin Digital
            </span>
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
          {product.name}
        </h2>
        {product.instructions && (
          <p className="text-xs text-[#E2E8F0]/70 line-clamp-2 mt-0.5">
            {product.instructions}
          </p>
        )}
      </div>
    </div>
  );
};

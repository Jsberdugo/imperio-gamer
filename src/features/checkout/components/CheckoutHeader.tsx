import React from 'react';
import { Zap, Tag, Gamepad2 } from 'lucide-react';
import type { Product } from '@/types';

interface CheckoutHeaderProps {
  product: Product;
}

export const CheckoutHeader: React.FC<CheckoutHeaderProps> = ({ product }) => {
  const isDirect = product.category === 'direct';
  const color = isDirect ? '#38bdf8' : '#d4a843';

  return (
    <div className="flex items-center gap-4">
      <div
        className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 flex items-center justify-center"
        style={{ background: `${color}22`, border: `1px solid ${color}55` }}
      >
        {product.iconUrl ? (
          <img src={product.iconUrl} alt={product.name} className="w-full h-full object-cover" />
        ) : isDirect ? (
          <Zap className="w-7 h-7" style={{ color }} />
        ) : (
          <Gamepad2 className="w-7 h-7" style={{ color }} />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground font-semibold tracking-widest uppercase flex items-center gap-1">
          {isDirect ? (
            <>
              <Zap className="w-3 h-3" /> Recarga directa por ID
            </>
          ) : (
            <>
              <Tag className="w-3 h-3" /> Pin digital
            </>
          )}
        </p>
        <h2 className="font-bold text-base break-words font-display">{product.name}</h2>
        {product.instructions && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{product.instructions}</p>
        )}
      </div>
    </div>
  );
};

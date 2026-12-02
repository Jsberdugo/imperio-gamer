import { Gamepad2, ShoppingCart, Zap } from "lucide-react";

import type { Product } from "@/types";
import { TiltCard } from "../imperio/TiltCard";

/**
 * Tarjeta de un juego (pines o recargas directas), con la estética de Imperio Gamer.
 * Pinta solo lo que manda el contenedor: el precio "desde" y la oferta llegan ya armados.
 */
export function ProductCard({
  product,
  onSelect,
}: {
  product: Product;
  onSelect: (product: Product) => void;
}) {
  const directo = product.category === "direct";
  const color = directo ? "#38bdf8" : "#d4a843";
  const Icono = directo ? Zap : Gamepad2;
  const cantidad = product.denominations.length;

  return (
    <TiltCard className="h-full">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(product)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(product);
          }
        }}
        className="h-full rounded-xl p-4 flex flex-col gap-3 cursor-pointer select-none"
        style={{ background: "rgba(16,20,28,0.88)", backdropFilter: "blur(8px)" }}>
        <div
          className="h-0.5 rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
        />

        <div className="relative w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center"
          style={{ background: `${color}14`, border: `1px solid ${color}33` }}>
          {product.iconUrl ? (
            <img
              src={product.iconUrl}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          ) : (
            <Icono className="w-1/3 h-1/3" style={{ color: `${color}99` }} />
          )}
          {product.offerBadgeSlot && (
            <div className="absolute bottom-2 left-2 max-w-[90%]">{product.offerBadgeSlot}</div>
          )}
        </div>

        <div className="min-w-0">
          <p className="text-[10px] text-muted-foreground font-semibold tracking-widest uppercase">
            {directo ? "Recarga directa" : "Pin digital"}
          </p>
          <h3
            className="font-bold leading-tight mt-0.5 line-clamp-2 break-words font-display text-base">
            {product.name}
          </h3>
          {cantidad > 0 && (
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {cantidad === 1 ? "1 paquete disponible" : `${cantidad} paquetes disponibles`}
            </p>
          )}
        </div>

        <div>
          {product.priceFromSlot ? (
            <>
              <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
                Desde
              </span>
              <span className="text-xl font-bold font-display" style={{ color: "#d4a843" }}>
                {product.priceFromSlot}
              </span>
            </>
          ) : product.priceFrom ? (
            <>
              {product.listPriceFrom && (
                <span className="text-xs line-through text-muted-foreground font-mono block">
                  {product.listPriceFrom}
                </span>
              )}
              <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
                Desde
              </span>
              <span className="text-xl font-bold font-display" style={{ color: "#d4a843" }}>
                {product.priceFrom}
              </span>
            </>
          ) : (
            <span className="text-[11px] text-muted-foreground">Ver paquetes</span>
          )}
        </div>

        <div className="mt-auto">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            aria-label={`Ver paquetes de ${product.name}`}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-bold transition-all duration-200 hover:brightness-110 active:scale-95 font-display"
            style={{ background: "linear-gradient(135deg,#18a554,#0f7a3d)", color: "#fff" }}>
            <ShoppingCart className="w-3.5 h-3.5" />
            {directo ? "Recargar" : "Comprar"}
          </button>
        </div>
      </div>
    </TiltCard>
  );
}

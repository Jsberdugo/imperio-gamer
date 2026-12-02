import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import type { BannerSlide } from "@/types";

/**
 * Carrusel de portada de Imperio Gamer (Embla, tarjeta central con las vecinas asomando).
 *
 * Las diapositivas son los banners REALES del panel: sin banners no se monta. Cada una
 * trae su imagen, su título y, solo si el banner tiene una acción (enlace o juego), su
 * botón. Aquí no hay textos, cifras ni promesas propias.
 */
export function HeroBannerCarousel({
  slides,
  onSlideAction,
}: {
  slides: BannerSlide[];
  onSlideAction: (slide: BannerSlide) => void;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "center", skipSnaps: false });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const count = slides.length;

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect, count]);

  // Autoplay con pausa en hover; con una sola diapositiva no hay nada que girar.
  useEffect(() => {
    if (isHovered || !emblaApi || count < 2) return;
    const t = setInterval(() => emblaApi.scrollNext(), 5500);
    return () => clearInterval(t);
  }, [emblaApi, isHovered, count]);

  if (count === 0) return null;

  return (
    <div
      className="relative w-full mb-8 sm:mb-12 select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}>
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-2 sm:-ml-3 py-2">
          {slides.map((slide, index) => {
            const isActive = index === selectedIndex;
            return (
              <div
                key={slide.id}
                className="flex-[0_0_92%] sm:flex-[0_0_88%] md:flex-[0_0_82%] lg:flex-[0_0_78%] min-w-0 pl-2 sm:pl-3"
                onClick={() => {
                  if (!isActive) emblaApi?.scrollTo(index);
                }}>
                <div
                  className={`relative overflow-hidden rounded-2xl transition-all duration-500 border ${
                    isActive
                      ? "opacity-100 scale-100 border-[rgba(212,168,67,0.35)] shadow-[0_12px_45px_rgba(0,0,0,0.75)] cursor-default"
                      : "opacity-45 sm:opacity-55 scale-[0.97] hover:opacity-75 border-[#d4a843]/15 cursor-pointer"
                  }`}
                  style={{
                    background: "linear-gradient(135deg, #080d1a, #0d162b 50%, #17223c)",
                    minHeight: "280px",
                  }}>
                  {slide.imageUrl && (
                    <img
                      src={slide.imageUrl}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover opacity-60"
                    />
                  )}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(9,11,15,0.92) 0%, rgba(9,11,15,0.6) 55%, rgba(9,11,15,0.15) 100%)",
                    }}
                  />
                  <div
                    className="absolute top-0 left-0 w-full h-[1px] opacity-70"
                    style={{
                      background: "linear-gradient(90deg, transparent, rgba(212, 168, 67, 0.8), transparent)",
                    }}
                  />
                  <div
                    className="absolute bottom-0 left-0 w-full h-[1px] opacity-30"
                    style={{
                      background: "linear-gradient(90deg, transparent, rgba(212, 168, 67, 0.4), transparent)",
                    }}
                  />

                  <div className="relative z-10 min-h-[280px] sm:min-h-[300px] md:min-h-[320px] p-6 sm:p-8 md:p-10 flex flex-col justify-center items-start text-left space-y-3 sm:space-y-4 max-w-2xl">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-white leading-tight font-display break-words max-w-full">
                      {slide.title}
                    </h2>

                    {slide.subtitle && (
                      <p className="text-xs sm:text-sm md:text-base text-gray-300 font-normal max-w-lg leading-relaxed">
                        {slide.subtitle}
                      </p>
                    )}

                    {slide.ctaText && (
                      <div className="pt-2 sm:pt-3 flex justify-start">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSlideAction(slide);
                          }}
                          className="group flex items-center gap-2.5 px-5 sm:px-7 py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base transition-all duration-200 hover:brightness-110 active:scale-95 cursor-pointer font-display"
                          style={{
                            background: "linear-gradient(135deg, #d4a843, #a07020)",
                            color: "#0a0c10",
                            boxShadow: "0 4px 20px rgba(212, 168, 67, 0.4)",
                            letterSpacing: "0.03em",
                          }}>
                          <span>{slide.ctaText}</span>
                          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Banner anterior"
            className="absolute left-1 sm:left-3 md:left-6 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.6)] backdrop-blur-md"
            style={{
              background: "rgba(9, 11, 15, 0.85)",
              border: "1px solid rgba(212, 168, 67, 0.4)",
              color: "#d4a843",
            }}>
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Siguiente banner"
            className="absolute right-1 sm:right-3 md:right-6 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.6)] backdrop-blur-md"
            style={{
              background: "rgba(9, 11, 15, 0.85)",
              border: "1px solid rgba(212, 168, 67, 0.4)",
              color: "#d4a843",
            }}>
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="flex items-center justify-center gap-2 mt-4 sm:mt-5">
            {slides.map((_, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => emblaApi?.scrollTo(idx)}
                aria-label={`Ir al banner ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === selectedIndex
                    ? "w-8 bg-gradient-to-r from-[#d4a843] to-[#f5cb6c] shadow-[0_0_12px_rgba(212,168,67,0.7)]"
                    : "w-2 bg-[#8a8fa0]/30 hover:bg-[#8a8fa0]/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

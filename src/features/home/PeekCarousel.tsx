import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BannerSlide } from '@/types';
import { CarouselSlide } from '@/features/home/components/CarouselSlide';

interface PeekCarouselProps {
  /** Banners activos, en el orden que manda el backend. Sin banners no se pinta nada. */
  slides: BannerSlide[];
  onSlideAction: (slide: BannerSlide) => void;
}

export const PeekCarousel: React.FC<PeekCarouselProps> = ({
  slides,
  onSlideAction
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = slides.length;
  // Si la lista se acorta, el índice guardado puede quedar fuera de rango.
  const activeIndex = count > 0 ? currentIndex % count : 0;

  // Autoplay
  useEffect(() => {
    if (isPaused || count < 2) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % count);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, count]);

  if (count === 0) return null;

  const prevSlide = () => {
    setCurrentIndex((activeIndex - 1 + count) % count);
  };

  const nextSlide = () => {
    setCurrentIndex((activeIndex + 1) % count);
  };

  return (
    <div
      className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative overflow-hidden rounded-3xl h-[280px] sm:h-[320px] md:h-[350px]">
        <div className="relative w-full h-full flex items-center justify-center">
          {slides.map((slide, index) => {
            const position = (index - activeIndex + count) % count;

            let transformClass = '';
            let opacityClass = '';
            let zIndex = 10;

            if (position === 0) {
              transformClass = 'translate-x-0 scale-100';
              opacityClass = 'opacity-100';
              zIndex = 30;
            } else if (position === 1 || (position === count - 1 && count === 2)) {
              transformClass = 'translate-x-[75%] sm:translate-x-[65%] scale-90 md:scale-95';
              opacityClass = 'opacity-35 hover:opacity-60';
              zIndex = 20;
            } else if (position === count - 1) {
              transformClass = '-translate-x-[75%] sm:-translate-x-[65%] scale-90 md:scale-95';
              opacityClass = 'opacity-35 hover:opacity-60';
              zIndex = 20;
            } else {
              transformClass = 'translate-x-[120%] scale-75';
              opacityClass = 'opacity-0 pointer-events-none';
              zIndex = 10;
            }

            return (
              <CarouselSlide
                key={slide.id}
                slide={slide}
                transformClass={transformClass}
                opacityClass={opacityClass}
                zIndex={zIndex}
                position={position}
                onSlideAction={onSlideAction}
                nextSlide={nextSlide}
                prevSlide={prevSlide}
              />
            );
          })}
        </div>

        {count > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-[#1A0407]/80 hover:bg-[#330A10] border border-white/20 text-white flex items-center justify-center transition-all hover:scale-110 shadow-xl"
              aria-label="Anterior"
            >
              <ChevronLeft className="w-5 h-5 text-[#FFD700]" />
            </button>

            <button
              onClick={nextSlide}
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-[#1A0407]/80 hover:bg-[#330A10] border border-white/20 text-white flex items-center justify-center transition-all hover:scale-110 shadow-xl"
              aria-label="Siguiente"
            >
              <ChevronRight className="w-5 h-5 text-[#FFD700]" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              onClick={() => setCurrentIndex(idx)}
              className={`transition-all duration-300 rounded-full ${
                activeIndex === idx
                  ? 'w-8 h-2 bg-[#FFD700] shadow-[0_0_8px_rgba(255,215,0,0.8)]'
                  : 'w-2 h-2 bg-white/20 hover:bg-white/40'
              }`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

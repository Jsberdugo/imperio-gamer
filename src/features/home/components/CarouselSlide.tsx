import React from 'react';
import type { BannerSlide } from '@/types';
import { CarouselSlideContent } from '@/features/home/components/CarouselSlideContent';

interface CarouselSlideProps {
  slide: BannerSlide;
  transformClass: string;
  opacityClass: string;
  zIndex: number;
  position: number;
  onSlideAction: (slide: BannerSlide) => void;
  nextSlide: () => void;
  prevSlide: () => void;
}

export const CarouselSlide: React.FC<CarouselSlideProps> = ({
  slide,
  transformClass,
  opacityClass,
  zIndex,
  position,
  onSlideAction,
  nextSlide,
  prevSlide
}) => {
  return (
    <div
      className={`absolute w-[88%] sm:w-[82%] md:w-[75%] h-full rounded-3xl overflow-hidden transition-all duration-700 ease-out cursor-pointer shadow-2xl border border-white/15 bg-gradient-to-r from-[#330A10] to-[#1A0407] ${transformClass} ${opacityClass}`}
      style={{ zIndex }}
      onClick={() => {
        if (position === 0) {
          onSlideAction(slide);
        } else if (position === 1) {
          nextSlide();
        } else {
          prevSlide();
        }
      }}
    >
      <div className="absolute inset-0">
        {slide.imageUrl && (
          <img
            src={slide.imageUrl}
            alt={slide.title}
            className="w-full h-full object-cover opacity-40 mix-blend-luminosity transform scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A0407] via-[#220409]/90 to-transparent" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#1A0407]/40 to-[#1A0407]/90" />
      </div>

      <CarouselSlideContent slide={slide} onSlideAction={onSlideAction} />

      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#FFD700]/10 to-transparent pointer-events-none" />
    </div>
  );
};

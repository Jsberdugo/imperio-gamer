import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { BannerSlide } from '@/types';

interface CarouselSlideContentProps {
  slide: BannerSlide;
  onSlideAction: (slide: BannerSlide) => void;
}

export const CarouselSlideContent: React.FC<CarouselSlideContentProps> = ({
  slide,
  onSlideAction
}) => {
  return (
    <div className="relative z-10 h-full p-6 sm:p-10 flex flex-col justify-between max-w-xl">
      <div>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white leading-tight tracking-tight drop-shadow-md">
          {slide.title}
        </h2>

        {slide.subtitle && (
          <p className="text-xs sm:text-sm text-[#E2E8F0]/80 mt-2 sm:mt-3 leading-relaxed line-clamp-2 sm:line-clamp-none">
            {slide.subtitle}
          </p>
        )}
      </div>

      {slide.ctaText && (
        <div className="pt-4 flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSlideAction(slide);
            }}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFF066] text-[#1A0407] font-black text-xs sm:text-sm tracking-wide flex items-center gap-2 shadow-[0_0_15px_rgba(255,215,0,0.3)] transition-all transform hover:scale-105 active:scale-95"
          >
            <span>{slide.ctaText}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

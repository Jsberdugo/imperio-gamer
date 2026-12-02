import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { RocketCapsule } from '@/components/layout/RocketTransition/RocketCapsule';

interface RocketTransitionOverlayProps {
  mode: 'activating' | 'deactivating' | null;
  onComplete: () => void;
}

export const RocketTransitionOverlay: React.FC<RocketTransitionOverlayProps> = ({
  mode,
  onComplete
}) => {
  const [animationStep, setAnimationStep] = useState(0);

  useEffect(() => {
    if (!mode) return;

    // El paso 0 y el 1 se pintan igual; solo el 2 cambia la cápsula.
    const stepTimer = setTimeout(() => {
      setAnimationStep(2);
    }, 800);

    const completeTimer = setTimeout(() => {
      onComplete();
      setAnimationStep(0);
    }, 2000);

    return () => {
      clearTimeout(stepTimer);
      clearTimeout(completeTimer);
    };
  }, [mode, onComplete]);

  if (!mode) return null;

  const isActivating = mode === 'activating';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0407]/95 backdrop-blur-2xl transition-all duration-500 select-none overflow-hidden">
      {/* Ambient Radial Lights */}
      <div className={`absolute w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none transition-colors duration-1000 ${
        isActivating ? 'bg-[#FFD700]/20' : 'bg-[#2563EB]/20'
      }`} />
      <div className="absolute inset-0 bg-radial from-transparent via-[#1A0407]/60 to-[#1A0407]" />

      {/* Speed Streaks Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className={`absolute w-0.5 rounded-full ${
              isActivating ? 'bg-[#FFD700]/40' : 'bg-blue-400/30'
            }`}
            style={{
              height: `${40 + (i % 5) * 30}px`,
              left: `${8 + i * 8}%`,
              top: isActivating ? `${(i * 15) % 100}%` : `${100 - ((i * 15) % 100)}%`,
              animation: isActivating 
                ? `floatUp 1s ease-in-out infinite ${i * 0.1}s` 
                : `floatDown 1.2s ease-in-out infinite ${i * 0.1}s`
            }}
          />
        ))}
      </div>

      {/* Main Center Stage */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-md px-6 animate-in zoom-in-90 duration-300">
        {/* Rocket Capsule Stage */}
        <RocketCapsule isActivating={isActivating} animationStep={animationStep} />

        {/* Main Title Required */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-widest text-white/90">
            <Sparkles className={`w-3.5 h-3.5 ${isActivating ? 'text-[#FFD700]' : 'text-blue-400'}`} />
            <span>{isActivating ? 'MODO MAYORISTA' : 'RETORNO AL LOBBY'}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {isActivating ? 'Activando modo mayorista...' : 'Desactivando modo mayorista...'}
          </h2>
        </div>

        {/* Mandatory Gaming Flavor Text */}
        <p className="mt-4 text-xs sm:text-sm text-[#E2E8F0]/80 leading-relaxed font-medium italic border-t border-white/10 pt-4">
          {isActivating
            ? '“Activando el modo mayorista...”'
            : '“Volviendo al catálogo estándar...”'}
        </p>

        {/* Progress bar ticker */}
        <div className="w-48 h-1.5 bg-black/50 rounded-full overflow-hidden mt-6 border border-white/10">
          <div className={`h-full rounded-full transition-all duration-1000 ${
            isActivating ? 'bg-gradient-to-r from-[#F5B041] to-[#FFD700] w-full' : 'bg-gradient-to-r from-blue-600 to-blue-400 w-full'
          }`} />
        </div>
      </div>
    </div>
  );
};

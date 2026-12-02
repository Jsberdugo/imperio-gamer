import React from 'react';
import { Rocket } from 'lucide-react';

interface RocketCapsuleProps {
  isActivating: boolean;
  animationStep: number;
}

export const RocketCapsule: React.FC<RocketCapsuleProps> = ({
  isActivating,
  animationStep
}) => {
  return (
    <div className="relative mb-6">
      {/* Launch Pad or Halo */}
      <div className={`w-32 h-32 rounded-3xl flex items-center justify-center border shadow-2xl transition-all duration-700 ${
        isActivating
          ? 'bg-gradient-to-b from-[#330A10] to-[#220409] border-[#FFD700]/60 shadow-[0_0_60px_rgba(255,215,0,0.35)]'
          : 'bg-gradient-to-b from-[#1E293B] to-[#0F172A] border-blue-500/40 shadow-[0_0_60px_rgba(37,99,235,0.35)]'
      }`}>
        {/* Rocket Icon with Directional Animation */}
        <div className={`transform transition-all duration-700 ${
          isActivating
            ? animationStep === 2
              ? '-translate-y-8 scale-110'
              : '-translate-y-2'
            : animationStep === 2
            ? 'translate-y-2 scale-100'
            : '-translate-y-4 scale-105'
        }`}>
          <Rocket className={`w-16 h-16 drop-shadow-xl ${
            isActivating ? 'text-[#FFD700] rotate-[-45deg]' : 'text-blue-300 rotate-[135deg]'
          }`} />
        </div>
      </div>

      {/* Rocket Thruster Flame or Landing Sparks */}
      {isActivating ? (
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
          <div className="w-6 h-8 bg-gradient-to-t from-transparent via-amber-500 to-[#FFD700] rounded-full blur-[2px] animate-pulse" />
          <div className="w-2 h-4 bg-white rounded-full blur-[1px] -mt-5" />
        </div>
      ) : (
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-2 bg-blue-500/40 rounded-full blur-[4px]" />
      )}
    </div>
  );
};

import React from 'react';
import { Crown } from 'lucide-react';
import { RocketTransitionOverlay } from '@/components/layout/RocketTransition/RocketTransitionOverlay';
import { useModoMayorista } from '../../hooks/useModoMayorista';

/** El cohete al cambiar de modo y la cinta mientras está activo. */
export const WholesaleMode: React.FC = () => {
  const { activo, transicion, terminar } = useModoMayorista();
  return (
    <>
      {activo && (
        <div className="bg-gradient-to-r from-[#2B070C] via-[#3D0A12] to-[#2B070C] border-b border-[#FFD700]/30 py-2 px-4 flex items-center justify-center gap-2 text-xs font-bold text-[#FFD700]">
          <Crown className="w-4 h-4 fill-current" />
          <span>MODO MAYORISTA ACTIVO</span>
        </div>
      )}
      <RocketTransitionOverlay mode={transicion} onComplete={terminar} />
    </>
  );
};

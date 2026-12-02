import React from 'react';
import type { Denomination } from '@/types';
import { DenominationOption } from '@/features/checkout/components/DenominationOption';

interface DenominationSelectorProps {
  denominations: Denomination[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Número del paso en el título, si el formulario lo numera. */
  step?: number;
}

export const DenominationSelector: React.FC<DenominationSelectorProps> = ({
  denominations,
  selectedId,
  onSelect,
  step
}) => {
  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block">
        {step ? `${step}. ` : ''}Selecciona el paquete
      </label>

      {denominations.length === 0 ? (
        <p className="text-xs text-[#f0ede6]/60">No hay paquetes disponibles.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
          {denominations.map((denom) => (
            <DenominationOption
              key={denom.id}
              denom={denom}
              isSelected={selectedId === denom.id}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
};

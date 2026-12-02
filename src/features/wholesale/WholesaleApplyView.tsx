import React from 'react';
import { WholesaleHeader } from '@/features/wholesale/components/WholesaleHeader';
import {
  WholesaleForm,
  type WholesaleFormValues
} from '@/features/wholesale/components/WholesaleForm';

interface WholesaleApplyViewProps {
  values: WholesaleFormValues;
  onChange: (field: keyof WholesaleFormValues, value: string) => void;
  /** El contenedor arma el mensaje y abre WhatsApp (useWhatsapp). */
  onSubmit: () => void;
  isSubmitting?: boolean;
  /** Sin WhatsApp del panel no hay a dónde enviar: se dice por qué. */
  disabledReason?: string;
  onBackToCatalog: () => void;
}

export const WholesaleApplyView: React.FC<WholesaleApplyViewProps> = ({
  values,
  onChange,
  onSubmit,
  isSubmitting,
  disabledReason,
  onBackToCatalog
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      <WholesaleHeader onBackToCatalog={onBackToCatalog} />

      <WholesaleForm
        values={values}
        onChange={onChange}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        disabledReason={disabledReason}
      />
    </div>
  );
};

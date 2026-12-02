import React from 'react';
import { MessageCircle } from 'lucide-react';
import { CompanyFields } from '@/features/wholesale/components/CompanyFields';
import { ContactFields } from '@/features/wholesale/components/ContactFields';
import { SocialLinksFields } from '@/features/wholesale/components/SocialLinksFields';

export interface WholesaleFormValues {
  companyName: string;
  email: string;
  phone: string;
  facebook: string;
  instagram: string;
  website: string;
  other: string;
  notes: string;
}

interface WholesaleFormProps {
  values: WholesaleFormValues;
  onChange: (field: keyof WholesaleFormValues, value: string) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
  /** Sin WhatsApp configurado no se puede enviar la solicitud: se dice por qué. */
  disabledReason?: string;
}

export const WholesaleForm: React.FC<WholesaleFormProps> = ({
  values,
  onChange,
  onSubmit,
  isSubmitting = false,
  disabledReason
}) => {
  const blocked = isSubmitting || Boolean(disabledReason);

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-[#220409] border border-white/15 shadow-2xl">
      <div className="pb-4 mb-6 border-b border-white/10">
        <h2 className="text-lg sm:text-xl font-bold text-white">Datos de tu negocio</h2>
        <p className="text-xs text-[#E2E8F0]/70 mt-0.5">
          Enviaremos tu solicitud por WhatsApp para que el equipo la revise.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!blocked) onSubmit();
        }}
        className="space-y-6"
      >
        <CompanyFields
          companyName={values.companyName}
          onCompanyNameChange={(v) => onChange('companyName', v)}
          email={values.email}
          onEmailChange={(v) => onChange('email', v)}
        />

        <ContactFields phone={values.phone} onPhoneChange={(v) => onChange('phone', v)} />

        <SocialLinksFields
          facebook={values.facebook}
          onFacebookChange={(v) => onChange('facebook', v)}
          instagram={values.instagram}
          onInstagramChange={(v) => onChange('instagram', v)}
          website={values.website}
          onWebsiteChange={(v) => onChange('website', v)}
          other={values.other}
          onOtherChange={(v) => onChange('other', v)}
        />

        <div>
          <label htmlFor="wh-notes" className="text-xs font-bold text-white block mb-1.5">
            Detalles de la solicitud
          </label>
          <textarea
            id="wh-notes"
            rows={3}
            value={values.notes}
            onChange={(e) => onChange('notes', e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-[#1A0407] border border-white/15 focus:border-[#FFD700] text-white outline-none resize-none"
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10">
          <p className="text-xs text-[#E2E8F0]/70">
            {disabledReason ?? 'Al enviar se abrirá WhatsApp con tu solicitud.'}
          </p>

          <button
            type="submit"
            disabled={blocked}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-black text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg border border-emerald-400/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{isSubmitting ? 'Enviando...' : 'Enviar solicitud por WhatsApp'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

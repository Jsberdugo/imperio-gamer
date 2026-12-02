import React from 'react';
import { Building, Lock, Mail, Phone, User } from 'lucide-react';
import {
  fieldBox,
  fieldInput,
  fieldLabel,
  submitButton
} from '@/features/auth/components/fieldStyles';

export interface RegisterFormValues {
  company: string;
  businessType: string;
  email: string;
  phoneCode: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface PhonePrefixOption {
  callingCode: string;
  iso2: string;
  label: string;
  hint?: string;
}

interface RegisterFormProps {
  values: RegisterFormValues;
  onChange: (field: keyof RegisterFormValues, value: string) => void;
  businessTypeOptions: Array<{ value: string; label: string }>;
  prefixes: PhonePrefixOption[];
  selectedPrefix: PhonePrefixOption;
  /** Vista previa del número en formato internacional; vacía si no hay número. */
  phonePreview: string;
  passwordsMatch: boolean;
  /** Único punto de envío. */
  onSubmit: () => void;
  isSubmitting?: boolean;
}

function FlagImg({ iso2, title }: { iso2: string; title?: string }) {
  return (
    <img
      src={`https://flagcdn.com/24x18/${iso2}.png`}
      srcSet={`https://flagcdn.com/48x36/${iso2}.png 2x`}
      width={24}
      height={18}
      loading="lazy"
      alt=""
      title={title}
      className="rounded-sm border border-[#d4a843]/15"
    />
  );
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  values,
  onChange,
  businessTypeOptions,
  prefixes,
  selectedPrefix,
  phonePreview,
  passwordsMatch,
  onSubmit,
  isSubmitting = false
}) => {
  const mismatch = values.confirmPassword.length > 0 && !passwordsMatch;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!isSubmitting) onSubmit();
      }}
      className="space-y-3.5"
    >
      <div>
        <label htmlFor="reg-company" className={fieldLabel}>
          Nombre de usuario o de tu negocio *
        </label>
        <div className={fieldBox}>
          <User className="w-4 h-4 text-[#d4a843] shrink-0" />
          <input
            id="reg-company"
            type="text"
            required
            autoComplete="username"
            value={values.company}
            onChange={(e) => onChange('company', e.target.value)}
            className={fieldInput}
          />
        </div>
      </div>

      <div>
        <label htmlFor="reg-business" className={fieldLabel}>
          Tipo de negocio *
        </label>
        <div className={fieldBox}>
          <Building className="w-4 h-4 text-[#d4a843] shrink-0" />
          <select
            id="reg-business"
            required
            value={values.businessType}
            onChange={(e) => onChange('businessType', e.target.value)}
            className={fieldInput}
          >
            <option value="" disabled className="text-black">
              Selecciona una opción
            </option>
            {businessTypeOptions.map((o) => (
              <option key={o.value} value={o.value} className="text-black">
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="reg-email" className={fieldLabel}>
          Correo electrónico *
        </label>
        <div className={fieldBox}>
          <Mail className="w-4 h-4 text-[#f0ede6]/70 shrink-0" />
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={(e) => onChange('email', e.target.value)}
            className={`${fieldInput} font-mono`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="reg-phone" className={fieldLabel}>
          Número de contacto
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className={`${fieldBox} sm:w-56 shrink-0`}>
            <FlagImg
              iso2={selectedPrefix.iso2}
              title={`${selectedPrefix.hint ?? selectedPrefix.label} ${selectedPrefix.callingCode}`}
            />
            <select
              aria-label="Prefijo del país"
              value={values.phoneCode}
              onChange={(e) => onChange('phoneCode', e.target.value)}
              className={fieldInput}
            >
              {prefixes.map((p) => (
                <option key={`${p.iso2}-${p.callingCode}`} value={p.callingCode} className="text-black">
                  {p.label} {p.callingCode}
                  {p.hint ? ` (${p.hint})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className={`${fieldBox} flex-1`}>
            <Phone className="w-4 h-4 text-[#f0ede6]/70 shrink-0" />
            <input
              id="reg-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={values.phone}
              onChange={(e) => onChange('phone', e.target.value)}
              className={`${fieldInput} font-mono`}
            />
          </div>
        </div>
        <p className="text-[11px] text-[#f0ede6]/60 mt-1">
          Se guardará como:{' '}
          <span className="font-mono text-[#d4a843]">{phonePreview || '—'}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="reg-password" className={fieldLabel}>
            Contraseña *
          </label>
          <div className={fieldBox}>
            <Lock className="w-4 h-4 text-[#f0ede6]/70 shrink-0" />
            <input
              id="reg-password"
              type="password"
              required
              autoComplete="new-password"
              value={values.password}
              onChange={(e) => onChange('password', e.target.value)}
              className={`${fieldInput} font-mono`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-confirm" className={fieldLabel}>
            Confirmar contraseña *
          </label>
          <div className={fieldBox}>
            <Lock className="w-4 h-4 text-[#f0ede6]/70 shrink-0" />
            <input
              id="reg-confirm"
              type="password"
              required
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(e) => onChange('confirmPassword', e.target.value)}
              className={`${fieldInput} font-mono`}
            />
          </div>
        </div>
      </div>

      {mismatch && (
        <p role="alert" className="text-[11px] text-rose-300">
          Las contraseñas no coinciden.
        </p>
      )}

      <div className="pt-2">
        <button type="submit" disabled={isSubmitting || !passwordsMatch} className={submitButton}>
          {isSubmitting ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>
      </div>
    </form>
  );
};

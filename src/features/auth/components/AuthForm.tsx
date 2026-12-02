import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, User } from 'lucide-react';
import {
  fieldBox,
  fieldInput,
  fieldLabel,
  submitButton
} from '@/features/auth/components/fieldStyles';

/** En login `username` es usuario O correo. */
export interface AuthFormValues {
  username: string;
  password: string;
  remember: boolean;
}

interface AuthFormProps {
  values: AuthFormValues;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onRememberChange: (value: boolean) => void;
  /** Único punto de envío: el formulario no tiene ningún otro disparador. */
  onSubmit: () => void;
  isSubmitting?: boolean;
  /** «¿Olvidaste tu clave?»: se ofrece siempre, aunque el registro esté cerrado. */
  forgotPasswordTo: string;
}

export const AuthForm: React.FC<AuthFormProps> = ({
  values,
  onUsernameChange,
  onPasswordChange,
  onRememberChange,
  onSubmit,
  isSubmitting = false,
  forgotPasswordTo
}) => {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!isSubmitting) onSubmit();
      }}
      className="space-y-3.5"
      noValidate
    >
      <div>
        <label htmlFor="auth-username" className={fieldLabel}>
          Usuario o correo *
        </label>
        <div className={fieldBox}>
          <User className="w-4 h-4 text-[#FFD700] shrink-0" />
          {/* type="text" y no "email": con email el navegador rechaza un nombre de usuario. */}
          <input
            id="auth-username"
            type="text"
            autoComplete="username"
            value={values.username}
            onChange={(e) => onUsernameChange(e.target.value)}
            className={fieldInput}
          />
        </div>
      </div>

      <div>
        <label htmlFor="auth-password" className={fieldLabel}>
          Contraseña *
        </label>
        <div className={fieldBox}>
          <Lock className="w-4 h-4 text-[#E2E8F0]/70 shrink-0" />
          <input
            id="auth-password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={(e) => onPasswordChange(e.target.value)}
            className={`${fieldInput} font-mono`}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <label htmlFor="auth-remember" className="flex items-center gap-2 text-xs text-[#E2E8F0]/80 cursor-pointer">
          <input
            id="auth-remember"
            type="checkbox"
            checked={values.remember}
            onChange={(e) => onRememberChange(e.target.checked)}
            className="w-4 h-4 accent-[#FFD700]"
          />
          Recuérdame
        </label>

        <Link to={forgotPasswordTo} className="text-xs text-[#FFD700] hover:underline">
          ¿Olvidaste tu clave?
        </Link>
      </div>

      <div className="pt-2">
        <button type="submit" disabled={isSubmitting} className={submitButton}>
          {isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
        </button>
      </div>
    </form>
  );
};

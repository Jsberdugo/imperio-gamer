import React from 'react';
import { Shield } from 'lucide-react';

export type AuthMode = 'login' | 'register';

interface AuthModalHeaderProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  /** registroPublicoEnabled: sin registro público no se ofrece la pestaña de crear cuenta. */
  allowRegister: boolean;
}

export const AuthModalHeader: React.FC<AuthModalHeaderProps> = ({
  mode,
  onModeChange,
  allowRegister
}) => {
  return (
    <div className="p-6 pb-4 border-b border-white/10 text-center">
      <div className="w-12 h-12 rounded-2xl bg-[#330A10] border border-[#FFD700]/40 text-[#FFD700] mx-auto flex items-center justify-center shadow-lg mb-2">
        <Shield className="w-6 h-6" />
      </div>
      <h1 className="text-xl font-black text-white">
        {mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
      </h1>

      {allowRegister && (
        <div
          role="tablist"
          className="flex items-center justify-center gap-2 mt-4 p-1 rounded-xl bg-[#1A0407] border border-white/10 max-w-xs mx-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => onModeChange('login')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'login' ? 'bg-[#FFD700] text-[#1A0407]' : 'text-[#E2E8F0]/60'
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => onModeChange('register')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'register' ? 'bg-[#FFD700] text-[#1A0407]' : 'text-[#E2E8F0]/60'
            }`}
          >
            Crear cuenta
          </button>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { AuthModalHeader, type AuthMode } from '@/features/auth/components/AuthModalHeader';

interface AuthViewProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  /** registroPublicoEnabled. Falso = no se ofrece la pestaña de crear cuenta. */
  allowRegister: boolean;
  children: React.ReactNode;
}

/** Tarjeta de las rutas /login y /register. No es un modal: el estado y el envío viven en la página. */
export const AuthView: React.FC<AuthViewProps> = ({
  mode,
  onModeChange,
  allowRegister,
  children
}) => {
  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="rounded-3xl bg-gradient-to-b from-[#2B070C] via-[#220409] to-[#1A0407] border border-[#FFD700]/40 shadow-[0_0_50px_rgba(255,215,0,0.25)] overflow-hidden">
        <AuthModalHeader mode={mode} onModeChange={onModeChange} allowRegister={allowRegister} />
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

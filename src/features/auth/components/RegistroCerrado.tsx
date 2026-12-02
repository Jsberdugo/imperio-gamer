import React from 'react';
import { Link } from 'react-router-dom';
import { UserX } from 'lucide-react';

interface RegistroCerradoProps {
  loginTo: string;
}

/** El registro público está apagado en el panel: se dice y se ofrece entrar. */
export const RegistroCerrado: React.FC<RegistroCerradoProps> = ({ loginTo }) => {
  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="rounded-3xl bg-gradient-to-b from-[#2B070C] via-[#220409] to-[#1A0407] border border-[#FFD700]/40 shadow-[0_0_50px_rgba(255,215,0,0.25)] p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#330A10] border border-[#FFD700]/40 text-[#FFD700] mx-auto flex items-center justify-center">
          <UserX className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-black text-white">Registro cerrado</h1>
        <p className="text-sm text-[#E2E8F0]/80 leading-relaxed">
          Por ahora no estamos aceptando cuentas nuevas desde la web. Si ya tienes cuenta, puedes
          iniciar sesión con normalidad.
        </p>
        <Link
          to={loginTo}
          className="inline-block w-full py-3 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] text-[#1A0407] font-black text-sm"
        >
          Iniciar sesión
        </Link>
      </div>
    </div>
  );
};

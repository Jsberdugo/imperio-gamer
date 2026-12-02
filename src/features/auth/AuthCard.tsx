import React from 'react';
import { Shield } from 'lucide-react';

interface AuthCardProps {
  title: string;
  children: React.ReactNode;
}

/** Tarjeta simple (sin pestañas) para las pantallas de sesión que no son login ni registro. */
export const AuthCard: React.FC<AuthCardProps> = ({ title, children }) => {
  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="rounded-3xl bg-gradient-to-b from-[#2B070C] via-[#220409] to-[#1A0407] border border-[#FFD700]/40 shadow-[0_0_50px_rgba(255,215,0,0.25)] overflow-hidden">
        <div className="p-6 pb-4 border-b border-white/10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#330A10] border border-[#FFD700]/40 text-[#FFD700] mx-auto flex items-center justify-center shadow-lg mb-2">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-black text-white">{title}</h1>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

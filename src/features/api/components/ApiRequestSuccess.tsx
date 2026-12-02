import React from 'react';
import { Shield, Check, Copy } from 'lucide-react';

interface ApiRequestSuccessProps {
  ipAddress: string;
  sandboxApiKey: string;
  handleCopyKey: () => void;
  copiedKey: boolean;
  onClose: () => void;
}

export const ApiRequestSuccess: React.FC<ApiRequestSuccessProps> = ({
  ipAddress,
  sandboxApiKey,
  handleCopyKey,
  copiedKey,
  onClose
}) => {
  return (
    <div className="p-4 sm:p-6 text-center space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
        <Shield className="w-6 h-6" />
      </div>
      <h3 className="text-xl font-bold text-white">¡Solicitud Aprobada en Sandbox!</h3>
      <p className="text-xs text-[#E2E8F0]/80 max-w-md mx-auto">
        Tu IP <span className="font-mono text-[#FFD700]">{ipAddress}</span> ha sido pre-autorizada. A continuación tienes tu API Key para pruebas inmediatas en entorno de desarrollo.
      </p>
      <div className="p-3 rounded-xl bg-black/60 border border-white/15 flex items-center justify-between gap-2 max-w-lg mx-auto">
        <span className="text-xs font-mono text-emerald-400 truncate">
          {sandboxApiKey}
        </span>
        <button
          onClick={handleCopyKey}
          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
        >
          {copiedKey ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      <button
        onClick={onClose}
        className="px-6 py-2 rounded-xl bg-[#FFD700] text-[#1A0407] font-black text-xs hover:bg-[#FFF066] transition-all"
      >
        Listo, cerrar
      </button>
    </div>
  );
};

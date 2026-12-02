import React from 'react';
import { Send } from 'lucide-react';

interface ApiRequestFormProps {
  handleSubmit: (e: React.FormEvent) => void;
  company: string;
  setCompany: React.Dispatch<React.SetStateAction<string>>;
  taxId: string;
  setTaxId: React.Dispatch<React.SetStateAction<string>>;
  website: string;
  setWebsite: React.Dispatch<React.SetStateAction<string>>;
  ipAddress: string;
  setIpAddress: React.Dispatch<React.SetStateAction<string>>;
  webhook: string;
  setWebhook: React.Dispatch<React.SetStateAction<string>>;
  volume: string;
  setVolume: React.Dispatch<React.SetStateAction<string>>;
  stack: string;
  setStack: React.Dispatch<React.SetStateAction<string>>;
  onClose: () => void;
}

export const ApiRequestForm: React.FC<ApiRequestFormProps> = ({
  handleSubmit,
  company,
  setCompany,
  taxId,
  setTaxId,
  website,
  setWebsite,
  ipAddress,
  setIpAddress,
  webhook,
  setWebhook,
  volume,
  setVolume,
  stack,
  setStack,
  onClose
}) => {
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="text-[11px] font-bold text-white block mb-1">
            Nombre de Empresa / Razón Social *
          </label>
          <input
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#220409] border border-white/15 focus:border-[#FFD700] text-white outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-white block mb-1">
            RIF / NIT / Tax ID *
          </label>
          <input
            type="text"
            required
            value={taxId}
            onChange={(e) => setTaxId(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#220409] border border-white/15 focus:border-[#FFD700] text-white outline-none font-mono"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-white block mb-1">
            Sitio Web / Tienda Online
          </label>
          <input
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#220409] border border-white/15 focus:border-[#FFD700] text-white outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-white block mb-1">
            IP Whitelisting (Servidor de salida) *
          </label>
          <input
            type="text"
            required
            value={ipAddress}
            onChange={(e) => setIpAddress(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#220409] border border-white/15 focus:border-[#FFD700] text-white outline-none font-mono"
            placeholder="IP pública de tu servidor"
          />
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold text-white block mb-1">
          Webhook Endpoint de Callback (Status 200) *
        </label>
        <input
          type="url"
          required
          value={webhook}
          onChange={(e) => setWebhook(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-xl bg-[#220409] border border-white/15 focus:border-[#FFD700] text-white outline-none font-mono"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="text-[11px] font-bold text-white block mb-1">
            Volumen Mensual Estimado
          </label>
          <select
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#220409] border border-white/15 text-white outline-none"
          >
            <option>$5,000 - $20,000 USDT / mes</option>
            <option>$20,000 - $50,000 USDT / mes</option>
            <option>$50,000 - $100,000 USDT / mes</option>
            <option>&gt; $100,000 USDT / mes (Tier Mayorista Enterprise)</option>
          </select>
        </div>

        <div>
          <label className="text-[11px] font-bold text-white block mb-1">
            Stack Tecnológico / Lenguaje
          </label>
          <input
            type="text"
            value={stack}
            onChange={(e) => setStack(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#220409] border border-white/15 text-white outline-none"
          />
        </div>
      </div>

      <div className="pt-2 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-semibold text-[#E2E8F0] hover:text-white"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] hover:from-[#1D4ED8] hover:to-[#3B82F6] text-white text-xs font-bold border border-blue-400/40 shadow-lg flex items-center gap-1.5 transition-all"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Enviar Solicitud y Generar Sandbox</span>
        </button>
      </div>
    </form>
  );
};

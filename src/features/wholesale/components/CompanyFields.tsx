import React from 'react';
import { Building, Mail } from 'lucide-react';

interface CompanyFieldsProps {
  companyName: string;
  onCompanyNameChange: (value: string) => void;
  email: string;
  onEmailChange: (value: string) => void;
}

export const CompanyFields: React.FC<CompanyFieldsProps> = ({
  companyName,
  onCompanyNameChange,
  email,
  onEmailChange
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label htmlFor="wh-company" className="text-xs font-bold text-white block mb-1.5">
          Nombre de la empresa o tienda *
        </label>
        <div className="flex items-center px-3.5 py-2.5 rounded-xl bg-[#1A0407] border border-white/15 focus-within:border-[#FFD700] gap-2.5">
          <Building className="w-4 h-4 text-[#FFD700]" />
          <input
            id="wh-company"
            type="text"
            required
            value={companyName}
            onChange={(e) => onCompanyNameChange(e.target.value)}
            className="w-full bg-transparent text-xs sm:text-sm text-white outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="wh-email" className="text-xs font-bold text-white block mb-1.5">
          Correo de contacto *
        </label>
        <div className="flex items-center px-3.5 py-2.5 rounded-xl bg-[#1A0407] border border-white/15 focus-within:border-[#FFD700] gap-2.5">
          <Mail className="w-4 h-4 text-[#E2E8F0]/70" />
          <input
            id="wh-email"
            type="email"
            required
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            className="w-full bg-transparent text-xs sm:text-sm text-white outline-none font-mono"
          />
        </div>
      </div>
    </div>
  );
};

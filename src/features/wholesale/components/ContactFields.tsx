import React from 'react';
import { Phone } from 'lucide-react';

interface ContactFieldsProps {
  phone: string;
  onPhoneChange: (value: string) => void;
}

export const ContactFields: React.FC<ContactFieldsProps> = ({
  phone,
  onPhoneChange
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label htmlFor="wh-phone" className="text-xs font-bold text-white block mb-1.5">
          Teléfono de contacto (con código de país) *
        </label>
        <div className="flex items-center px-3.5 py-2.5 rounded-xl bg-[#1A0407] border border-white/15 focus-within:border-[#FFD700] gap-2">
          <Phone className="w-4 h-4 text-[#E2E8F0]/70" />
          <input
            id="wh-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => onPhoneChange(e.target.value)}
            className="w-full bg-transparent text-xs sm:text-sm text-white outline-none font-mono"
          />
        </div>
      </div>
    </div>
  );
};

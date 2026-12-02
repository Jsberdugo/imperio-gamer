import React from 'react';
import { Share2 } from 'lucide-react';

interface SocialLinksFieldsProps {
  facebook: string;
  onFacebookChange: (value: string) => void;
  instagram: string;
  onInstagramChange: (value: string) => void;
  website: string;
  onWebsiteChange: (value: string) => void;
  other: string;
  onOtherChange: (value: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2 text-xs rounded-xl bg-[#1A0407] border border-white/15 focus:border-[#FFD700] text-white outline-none';

export const SocialLinksFields: React.FC<SocialLinksFieldsProps> = ({
  facebook,
  onFacebookChange,
  instagram,
  onInstagramChange,
  website,
  onWebsiteChange,
  other,
  onOtherChange
}) => {
  return (
    <div className="space-y-2">
      <span className="text-xs font-bold text-white flex items-center gap-2">
        <Share2 className="w-4 h-4 text-[#FFD700]" />
        <span>Redes sociales y canales de venta</span>
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div>
          <label htmlFor="wh-facebook" className="text-[11px] font-semibold text-[#E2E8F0]/80 block mb-1">
            Facebook
          </label>
          <input id="wh-facebook" type="text" value={facebook} onChange={(e) => onFacebookChange(e.target.value)} className={INPUT_CLASS} />
        </div>

        <div>
          <label htmlFor="wh-instagram" className="text-[11px] font-semibold text-[#E2E8F0]/80 block mb-1">
            Instagram
          </label>
          <input id="wh-instagram" type="text" value={instagram} onChange={(e) => onInstagramChange(e.target.value)} className={INPUT_CLASS} />
        </div>

        <div>
          <label htmlFor="wh-website" className="text-[11px] font-semibold text-[#E2E8F0]/80 block mb-1">
            Página web
          </label>
          <input id="wh-website" type="text" value={website} onChange={(e) => onWebsiteChange(e.target.value)} className={INPUT_CLASS} />
        </div>

        <div>
          <label htmlFor="wh-other" className="text-[11px] font-semibold text-[#E2E8F0]/80 block mb-1">
            Otros (Discord, Telegram, WhatsApp)
          </label>
          <input id="wh-other" type="text" value={other} onChange={(e) => onOtherChange(e.target.value)} className={INPUT_CLASS} />
        </div>
      </div>
    </div>
  );
};

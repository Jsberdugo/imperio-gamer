import React from 'react';
import { WholesaleSwitch } from '@/components/layout/Navbar/WholesaleSwitch';

interface UserMenuHeaderProps {
  name: string;
  email?: string | null;
  onClose: () => void;
}

export const UserMenuHeader: React.FC<UserMenuHeaderProps> = ({
  name,
  email,
  onClose
}) => {
  return (
    <div className="p-3 rounded-xl bg-[#2B070C] border border-white/10 mb-2">
      <p className="text-xs font-bold text-white truncate">{name}</p>
      {email && <p className="text-[10px] text-[#E2E8F0]/60 truncate">{email}</p>}
      <WholesaleSwitch onDone={onClose} />
    </div>
  );
};

import React from 'react';
import { UserMenuHeader } from '@/components/layout/Navbar/UserMenuHeader';
import { UserMenuLinks } from '@/components/layout/Navbar/UserMenuLinks';

interface UserMenuDropdownProps {
  name: string;
  email?: string | null;
  showBalanceHistory: boolean;
  onClose: () => void;
  onOpenApi: () => void;
  onLogout: () => void;
}

export const UserMenuDropdown: React.FC<UserMenuDropdownProps> = ({
  name,
  email,
  showBalanceHistory,
  onClose,
  onOpenApi,
  onLogout
}) => {
  return (
    <div
      role="menu"
      className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#220409] border border-white/20 shadow-2xl p-2.5 z-50 backdrop-blur-2xl animate-in fade-in duration-150"
    >
      <UserMenuHeader name={name} email={email} onClose={onClose} />

      <UserMenuLinks
        showBalanceHistory={showBalanceHistory}
        onNavigate={onClose}
        onOpenApi={onOpenApi}
        onLogout={onLogout}
      />
    </div>
  );
};

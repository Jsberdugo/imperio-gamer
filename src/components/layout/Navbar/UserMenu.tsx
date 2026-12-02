import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { UserMenuButton } from '@/components/layout/Navbar/UserMenuButton';
import { UserMenuDropdown } from '@/components/layout/Navbar/UserMenuDropdown';

interface UserMenuProps {
  name: string;
  email?: string | null;
  /** Ofrece el historial de saldo (solo con saldo en la tienda). */
  showBalanceHistory: boolean;
  onOpenApi: () => void;
  onLogout: () => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({
  name,
  email,
  showBalanceHistory,
  onOpenApi,
  onLogout
}) => {
  const { pathname } = useLocation();
  // Se guarda la ruta en que se abrió: al navegar deja de coincidir y se cierra solo.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const isOpen = openAt === pathname;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpenAt(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenAt(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={ref}>
      <UserMenuButton
        name={name}
        isOpen={isOpen}
        onToggle={() => setOpenAt(isOpen ? null : pathname)}
      />

      {isOpen && (
        <UserMenuDropdown
          name={name}
          email={email}
          showBalanceHistory={showBalanceHistory}
          onClose={() => setOpenAt(null)}
          onOpenApi={onOpenApi}
          onLogout={onLogout}
        />
      )}
    </div>
  );
};

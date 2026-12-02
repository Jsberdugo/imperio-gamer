import React from 'react';
import { ChevronDown } from 'lucide-react';

interface UserMenuButtonProps {
  name: string;
  isOpen: boolean;
  onToggle: () => void;
}

export const UserMenuButton: React.FC<UserMenuButtonProps> = ({
  name,
  isOpen,
  onToggle
}) => {
  const initials = name.trim().slice(0, 2).toUpperCase();

  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl bg-[#330A10] border border-white/20 hover:border-[#FFD700]/60 transition-all text-left shadow-md"
      aria-haspopup="menu"
      aria-expanded={isOpen}
      aria-label="Menú de usuario"
    >
      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#801221] to-[#A3162A] border border-[#FFD700]/40 flex items-center justify-center font-black text-white text-xs">
        {initials}
      </div>
      <span className="hidden sm:block text-xs font-bold text-white truncate max-w-[110px]">
        {name}
      </span>
      <ChevronDown className="w-3.5 h-3.5 text-[#E2E8F0]/70 ml-0.5" />
    </button>
  );
};

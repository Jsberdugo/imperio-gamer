import React from 'react';
import { NavLink } from 'react-router-dom';
import { BarChart3, Code2, History, LogOut, Receipt, UserRound } from 'lucide-react';

interface UserMenuLinksProps {
  /** Solo con saldo en la tienda. */
  showBalanceHistory: boolean;
  onNavigate: () => void;
  onOpenApi: () => void;
  onLogout: () => void;
}

const itemClass = ({ isActive }: { isActive: boolean }) =>
  `w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
    isActive ? 'bg-[#4D0F18] text-[#FFD700]' : 'text-[#E2E8F0] hover:bg-white/10'
  }`;

export const UserMenuLinks: React.FC<UserMenuLinksProps> = ({
  showBalanceHistory,
  onNavigate,
  onOpenApi,
  onLogout
}) => {
  return (
    <div className="space-y-0.5">
      <NavLink to="/profile" role="menuitem" onClick={onNavigate} className={itemClass}>
        <UserRound className="w-4 h-4 text-[#FFD700]" />
        <span>Mi perfil</span>
      </NavLink>

      <NavLink to="/history" role="menuitem" onClick={onNavigate} className={itemClass}>
        <Receipt className="w-4 h-4 text-[#FFD700]" />
        <span>Historial de compras</span>
      </NavLink>

      {showBalanceHistory && (
        <NavLink to="/balance" role="menuitem" onClick={onNavigate} className={itemClass}>
          <History className="w-4 h-4 text-emerald-400" />
          <span>Historial de saldo</span>
        </NavLink>
      )}

      <NavLink to="/estadisticas" role="menuitem" onClick={onNavigate} className={itemClass}>
        <BarChart3 className="w-4 h-4 text-blue-400" />
        <span>Estadísticas</span>
      </NavLink>

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onNavigate();
          onOpenApi();
        }}
        className={itemClass({ isActive: false })}
      >
        <Code2 className="w-4 h-4 text-blue-400" />
        <span>Integración API</span>
      </button>

      <div className="pt-1 mt-1 border-t border-white/10">
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onNavigate();
            onLogout();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-950/40"
        >
          <LogOut className="w-4 h-4 text-rose-400" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );
};

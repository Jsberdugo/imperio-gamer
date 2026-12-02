import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Code2,
  Compass,
  Crown,
  Gift,
  History,
  LogIn,
  LogOut,
  Newspaper,
  Receipt,
  UserPlus,
  UserRound,
  Zap
} from 'lucide-react';
import type { Navegacion } from '@/components/layout/useNavegacion';
import { WholesaleSwitch } from '@/components/layout/Navbar/WholesaleSwitch';
import { BalanceCapsule } from '@/components/layout/Navbar/BalanceCapsule';

interface MobileMenuProps {
  nav: Navegacion;
  onClose: () => void;
  onOpenApi: () => void;
}

const itemClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold transition-all ${
    isActive ? 'bg-[#4D0F18] text-[#FFD700]' : 'text-[#E2E8F0] hover:bg-white/10'
  }`;

/** Menú completo de móvil: sesión, saldo, navegación y cuenta. Lo que la tienda no ofrece no aparece. */
export const MobileMenu: React.FC<MobileMenuProps> = ({ nav, onClose, onOpenApi }) => {
  return (
    <div
      className="md:hidden border-t border-white/10 max-h-[calc(100dvh-4rem)] overflow-y-auto px-4 py-4 space-y-4"
      role="menu"
    >
      {nav.logueado ? (
        <div className="p-3 rounded-2xl bg-[#2B070C] border border-white/10 space-y-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{nav.nombre}</p>
            {nav.correo && <p className="text-[11px] text-[#E2E8F0]/60 truncate">{nav.correo}</p>}
            <WholesaleSwitch onDone={onClose} />
          </div>
          {nav.saldo !== null && (
            <BalanceCapsule
              balance={nav.saldo}
              rechargeTo={nav.recargarSaldoTo ?? undefined}
              onNavigate={onClose}
            />
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2">
          <NavLink
            to="/login"
            onClick={onClose}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] text-[#1A0407] text-sm font-black"
          >
            <LogIn className="w-4 h-4" />
            <span>Iniciar sesión</span>
          </NavLink>
          {nav.registro && (
            <NavLink
              to="/register"
              onClick={onClose}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#330A10] border border-[#FFD700]/40 text-[#FFD700] text-sm font-black"
            >
              <UserPlus className="w-4 h-4" />
              <span>Crear cuenta</span>
            </NavLink>
          )}
        </div>
      )}

      <nav className="space-y-1" aria-label="Principal">
        <NavLink to="/" end onClick={onClose} className={itemClass}>
          <Compass className="w-4 h-4 text-[#FFD700]" />
          <span>Inicio</span>
        </NavLink>
        <NavLink to="/catalog" onClick={onClose} className={itemClass}>
          <Gift className="w-4 h-4 text-[#FFD700]" />
          <span>Pines digitales</span>
        </NavLink>
        {nav.recargasDirectas && (
          <NavLink to="/recargas" onClick={onClose} className={itemClass}>
            <Zap className="w-4 h-4 text-[#FFD700]" />
            <span>Recargas directas</span>
          </NavLink>
        )}
        {nav.novedades && (
          <NavLink to="/novedades" onClick={onClose} className={itemClass}>
            <Newspaper className="w-4 h-4 text-[#FFD700]" />
            <span>Novedades</span>
          </NavLink>
        )}
        {nav.whatsapp && (
          <NavLink to="/mayorista" onClick={onClose} className={itemClass}>
            <Crown className="w-4 h-4 text-[#FFD700]" />
            <span>Mayorista</span>
          </NavLink>
        )}
      </nav>

      {nav.logueado && (
        <nav className="space-y-1 pt-3 border-t border-white/10" aria-label="Mi cuenta">
          <NavLink to="/profile" onClick={onClose} className={itemClass}>
            <UserRound className="w-4 h-4 text-[#FFD700]" />
            <span>Mi perfil</span>
          </NavLink>
          <NavLink to="/history" onClick={onClose} className={itemClass}>
            <Receipt className="w-4 h-4 text-[#FFD700]" />
            <span>Historial de compras</span>
          </NavLink>
          {nav.hayHistorialSaldo && (
            <NavLink to="/balance" onClick={onClose} className={itemClass}>
              <History className="w-4 h-4 text-emerald-400" />
              <span>Historial de saldo</span>
            </NavLink>
          )}
          <NavLink to="/estadisticas" onClick={onClose} className={itemClass}>
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <span>Estadísticas</span>
          </NavLink>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenApi();
            }}
            className={`w-full ${itemClass({ isActive: false })}`}
          >
            <Code2 className="w-4 h-4 text-blue-400" />
            <span>Integración API</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              nav.cerrarSesion();
            }}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold text-rose-300 hover:bg-rose-950/40"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Cerrar sesión</span>
          </button>
        </nav>
      )}
    </div>
  );
};

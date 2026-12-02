import React from 'react';
import { NavLink } from 'react-router-dom';
import { Compass, Gift, Newspaper, Zap } from 'lucide-react';

export interface NavbarTabsProps {
  /** Se ofrece solo si la tienda vende recargas directas y hay sesión. */
  recargasDirectas: boolean;
  /** Solo si hay novedades publicadas. */
  novedades: boolean;
}

const base =
  'relative h-full px-4 text-xs font-black tracking-wide uppercase flex items-center gap-2 transition-all whitespace-nowrap';

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `${base} ${isActive ? 'text-[#FFD700]' : 'text-[#E2E8F0]/70 hover:text-white'}`;

const Underline: React.FC<{ active: boolean }> = ({ active }) =>
  active ? (
    <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#FFD700] shadow-[0_0_10px_#FFD700]" />
  ) : null;

export const NavbarTabs: React.FC<NavbarTabsProps> = ({ recargasDirectas, novedades }) => {
  return (
    <nav className="flex items-center gap-1 sm:gap-2 h-full" aria-label="Principal">
      <NavLink to="/" end className={tabClass}>
        {({ isActive }) => (
          <>
            <Compass className="w-3.5 h-3.5" />
            <span>Inicio</span>
            <Underline active={isActive} />
          </>
        )}
      </NavLink>

      <NavLink to="/catalog" className={tabClass}>
        {({ isActive }) => (
          <>
            <Gift className="w-3.5 h-3.5" />
            <span>Pines digitales</span>
            <Underline active={isActive} />
          </>
        )}
      </NavLink>

      {recargasDirectas && (
        <NavLink to="/recargas" className={tabClass}>
          {({ isActive }) => (
            <>
              <Zap className="w-3.5 h-3.5" />
              <span>Recargas directas</span>
              <Underline active={isActive} />
            </>
          )}
        </NavLink>
      )}

      {novedades && (
        <NavLink to="/novedades" className={tabClass}>
          {({ isActive }) => (
            <>
              <Newspaper className="w-3.5 h-3.5" />
              <span>Novedades</span>
              <Underline active={isActive} />
            </>
          )}
        </NavLink>
      )}
    </nav>
  );
};

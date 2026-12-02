import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useNavegacion } from '@/components/layout/useNavegacion';
import { NavbarLogo } from '@/components/layout/Navbar/NavbarLogo';
import { NavbarSearch } from '@/components/layout/Navbar/NavbarSearch';
import { BalanceCapsule } from '@/components/layout/Navbar/BalanceCapsule';
import { UserMenu } from '@/components/layout/Navbar/UserMenu';
import { NavbarTabs } from '@/components/layout/Navbar/NavbarTabs';
import { WholesaleButton } from '@/components/layout/Navbar/WholesaleButton';
import { MobileMenu } from '@/components/layout/Navbar/MobileMenu';
import { ApiRequestModal } from '@/features/api/ApiRequestModal';
import { SearchModal } from '@/components/layout/Navbar/SearchModal';

export const Navbar: React.FC = () => {
  const nav = useNavegacion();
  const { pathname } = useLocation();
  // Como en el menú de usuario: se guarda la ruta en que se abrió y al navegar se cierra.
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [apiOpen, setApiOpen] = useState(false);
  const menuOpen = menuAt === pathname;

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="backdrop-blur-2xl bg-[#1A0407]/92 border-b border-[#FFD700]/30 shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
        {/* Nivel superior: logo, buscador, saldo y usuario */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-6 md:border-b md:border-white/10">
          <NavbarLogo />

          <NavbarSearch onOpen={() => setSearchOpen(true)} />

          <div className="hidden md:flex items-center gap-3">
            {nav.saldo !== null && (
              <BalanceCapsule balance={nav.saldo} rechargeTo={nav.recargarSaldoTo ?? undefined} />
            )}

            {nav.logueado ? (
              <UserMenu
                name={nav.nombre}
                email={nav.correo}
                showBalanceHistory={nav.hayHistorialSaldo}
                onOpenApi={() => setApiOpen(true)}
                onLogout={nav.cerrarSesion}
              />
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFF066] text-[#1A0407] text-xs font-black shadow-md transition-all"
              >
                Iniciar sesión
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuAt(menuOpen ? null : pathname)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            className="md:hidden w-10 h-10 rounded-xl bg-[#220409] border border-white/15 text-white flex items-center justify-center"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Nivel inferior: pestañas (en móvil viven en el menú) */}
        <div className="hidden md:flex max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 items-center justify-between gap-2 overflow-x-auto">
          <NavbarTabs recargasDirectas={nav.recargasDirectas} novedades={nav.novedades} />

          {nav.whatsapp && <WholesaleButton logueado={nav.logueado} />}
        </div>

        {menuOpen && <MobileMenu
            nav={nav}
            onClose={() => setMenuAt(null)}
            onOpenApi={() => setApiOpen(true)}
          />}
      </div>

      <ApiRequestModal isOpen={apiOpen} onClose={() => setApiOpen(false)} />
      {searchOpen && <SearchModal onDismiss={() => setSearchOpen(false)} />}
    </header>
  );
};

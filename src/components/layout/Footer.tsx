import React from 'react';
import { Link } from 'react-router-dom';
import { RedesSociales } from '@/components/RedesSociales';

interface FooterProps {
  /** Solo con sesión iniciada se ofrece el panel de cliente. */
  isAuthenticated: boolean;
  /** La tienda vende recargas directas (y hay sesión). */
  showDirectCatalog?: boolean;
  /** Se pinta el enlace a la solicitud mayorista. */
  showWholesale?: boolean;
  /** Historial de saldo: solo si la tienda usa saldo. */
  showBalanceHistory?: boolean;
  /** Hay novedades publicadas. */
  showNews?: boolean;
  /** Enlace de WhatsApp del panel; sin él el bloque de contacto no existe. */
  whatsappUrl?: string | null;
  /** Hay redes cargadas en el panel (las pinta RedesSociales). */
  hasRedes?: boolean;
}

const linkClass = 'hover:text-[#FFD700] transition-colors';

export const Footer: React.FC<FooterProps> = ({
  isAuthenticated,
  showDirectCatalog = false,
  showWholesale = false,
  showBalanceHistory = false,
  showNews = false,
  whatsappUrl,
  hasRedes = false
}) => {
  return (
    <footer className="border-t border-white/10 bg-[#140205] py-12 px-4 sm:px-6 lg:px-8 mt-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
        <div className="space-y-3">
          <Link to="/" className="flex items-center gap-2">
      <img
        src="https://imagedelivery.net/mdYNjHMfu0qYk6YLCukv2Q/85916d89-a3bb-4d63-754b-c54c16b45b00/public"
        alt="Gamer Vault"
        className="h-24 w-auto"
      />
          </Link>
          <p className="text-xs text-[#E2E8F0]/70 leading-relaxed">
            {showDirectCatalog
              ? 'Pines digitales y recargas directas de videojuegos.'
              : 'Pines digitales de videojuegos.'}
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
            Tienda
          </h4>
          <ul className="space-y-2 text-xs text-[#E2E8F0]/70">
            <li>
              <Link to="/catalog" className={linkClass}>
                Pines digitales
              </Link>
            </li>
            {showDirectCatalog && (
              <li>
                <Link to="/recargas" className={linkClass}>
                  Recargas directas por ID
                </Link>
              </li>
            )}
            {showNews && (
              <li>
                <Link to="/novedades" className={linkClass}>
                  Novedades
                </Link>
              </li>
            )}
            {showWholesale && (
              <li>
                <Link to="/mayorista" className={linkClass}>
                  Solicitud mayorista
                </Link>
              </li>
            )}
          </ul>
        </div>

        {isAuthenticated && (
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Mi cuenta
            </h4>
            <ul className="space-y-2 text-xs text-[#E2E8F0]/70">
              <li>
                <Link to="/profile" className={linkClass}>
                  Mi perfil
                </Link>
              </li>
              <li>
                <Link to="/history" className={linkClass}>
                  Historial de compras
                </Link>
              </li>
              {showBalanceHistory && (
                <li>
                  <Link to="/balance" className={linkClass}>
                    Historial de saldo
                  </Link>
                </li>
              )}
            </ul>
          </div>
        )}

        {(whatsappUrl || hasRedes) && (
          <div className="space-y-5">
            {whatsappUrl && (
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                  Contacto
                </h4>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-4 py-2 rounded-xl bg-[#330A10] border border-[#FFD700]/30 text-xs font-bold text-[#FFD700] hover:bg-[#4D0F18] transition-colors"
                >
                  WhatsApp
                </a>
              </div>
            )}

            {/* Las redes que cargó el panel. Sin ninguna, la sección no existe. */}
            <RedesSociales />
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-white/5 text-[11px] text-[#E2E8F0]/50">
        <p>© {new Date().getFullYear()} GAMER VAULT. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
};

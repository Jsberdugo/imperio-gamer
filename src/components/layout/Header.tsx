import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Briefcase,
  Crown,
  History,
  LogIn,
  LogOut,
  Menu,
  Newspaper,
  Package,
  User,
  UserPlus,
  Wallet,
  X,
  Zap,
} from "lucide-react";

import type { Navegacion } from "./useNavegacion";
import { ApiButton } from "./ApiButton";
import TierIcon from "../perfil/TierIcon";
import { nivelActual } from "../perfil/tiers";

interface Pestana {
  to: string;
  label: string;
  Icon: React.ElementType;
  /** Rutas hijas que también la dejan marcada. */
  tambien?: string[];
}

/** Logo de Imperio: corona + nombre. */
export function Logo({ nombreSiempre = false }: { nombreSiempre?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 shrink-0" title="Ir al inicio">
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center"
        style={{ background: "linear-gradient(135deg,#d4a843,#a07020)" }}>
        <Crown className="w-4 h-4 text-black" />
      </div>
      <span
        className={`text-lg font-bold tracking-wider uppercase font-display ${nombreSiempre ? "" : "hidden sm:block"}`}
        style={{ color: "#d4a843" }}>
        Imperio Gamer
      </span>
    </Link>
  );
}

/** Pestañas según lo que la tienda y la sesión ofrecen: lo que no hay, no aparece. */
function pestanasDe(nav: Navegacion): Pestana[] {
  const lista: Pestana[] = [
    { to: "/", label: "Productos", Icon: Package, tambien: ["/catalog", "/comprar", "/receipt"] },
  ];
  if (nav.recargasDirectas) lista.push({ to: "/recargas", label: "Recargas", Icon: Zap });
  if (nav.saldo !== null)
    lista.push({
      to: nav.recargarSaldoTo ?? "/balance",
      label: "Mi Saldo",
      Icon: Wallet,
      tambien: ["/balance", "/recharge"],
    });
  if (nav.logueado) lista.push({ to: "/history", label: "Historial", Icon: History });
  if (nav.novedades) lista.push({ to: "/novedades", label: "Novedades", Icon: Newspaper });
  if (nav.logueado) lista.push({ to: "/profile", label: "Perfil", Icon: User });
  return lista;
}

export function Header({ nav }: { nav: Navegacion }) {
  const { pathname } = useLocation();
  // Se guarda la ruta en que se abrió el menú: al navegar deja de coincidir y se cierra.
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const menuAbierto = menuAt === pathname;
  const cerrar = () => setMenuAt(null);

  const pestanas = pestanasDe(nav);
  const tier = nivelActual();
  const activa = (p: Pestana) =>
    p.to === "/"
      ? pathname === "/" || (p.tambien ?? []).some((r) => pathname.startsWith(r))
      : pathname === p.to || (p.tambien ?? []).some((r) => pathname.startsWith(r));

  const estiloPestana = (p: Pestana) =>
    activa(p) ? { background: "rgba(212,168,67,0.12)", color: "#d4a843" } : { color: "#8a8fa0" };

  return (
    <nav
      className="sticky top-0 z-40 border-b border-border"
      style={{ background: "rgba(9,11,15,0.88)", backdropFilter: "blur(16px)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Logo />

        <div className="hidden lg:flex items-center gap-1 flex-1 justify-center">
          {pestanas.map((p) => (
            <NavLink
              key={p.to}
              to={p.to}
              end
              aria-current={activa(p) ? "page" : undefined}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200"
              style={estiloPestana(p)}>
              <p.Icon className="w-4 h-4" />
              {p.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <ApiButton />
          {nav.logueado ? (
            <>
              {nav.saldo !== null && (
                <Link
                  to={nav.recargarSaldoTo ?? "/balance"}
                  title={nav.recargarSaldoTo ? "Recargar saldo" : "Historial de saldo"}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all hover:brightness-110"
                  style={{ background: "rgba(24,165,84,0.12)", border: "1px solid rgba(24,165,84,0.3)" }}>
                  <Wallet className="w-3.5 h-3.5" style={{ color: "#18a554" }} />
                  <span className="text-sm font-bold font-mono" style={{ color: "#18a554" }}>
                    {nav.saldo}
                  </span>
                </Link>
              )}
              <Link
                to="/profile"
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full transition-all hover:brightness-110 min-w-0"
                style={{ background: tier.bg, border: `1px solid ${tier.border}` }}>
                <TierIcon tier={tier} size={16} />
                <span
                  className="text-sm font-semibold truncate max-w-[9rem] font-display"
                  style={{ color: tier.color }}>
                  {nav.nombre}
                </span>
                <span
                  className="text-xs font-bold hidden lg:block font-display"
                  style={{ color: tier.dimColor }}>
                  {tier.name}
                </span>
              </Link>
              <button
                type="button"
                onClick={nav.cerrarSesion}
                className="hidden lg:block p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                title="Salir"
                aria-label="Cerrar sesión">
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/mayorista"
                className="hidden lg:flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all hover:brightness-110 active:scale-95 font-display"
                style={{
                  background: "rgba(212,168,67,0.06)",
                  border: "1px solid rgba(240,213,138,0.8)",
                  color: "#f0d58a",
                }}>
                <Briefcase className="w-4 h-4" />
                Ser distribuidor
              </Link>
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all hover:brightness-110 active:scale-95 font-display"
                style={{ background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10" }}>
                <User className="w-4 h-4" />
                <span className="hidden min-[400px]:inline">Iniciar sesión</span>
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMenuAt(menuAbierto ? null : pathname)}
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuAbierto}
            className="lg:hidden w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-[#f0ede6]"
            style={{ background: "#161b26", border: "1px solid rgba(212,168,67,0.2)" }}>
            {menuAbierto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuAbierto && (
        <div
          className="lg:hidden border-t border-border max-h-[calc(100dvh-4rem)] overflow-y-auto px-4 py-4 space-y-4"
          role="menu">
          {nav.logueado ? (
            <div
              className="flex items-center gap-3 p-3 rounded-2xl"
              style={{ background: tier.bg, border: `1px solid ${tier.border}` }}>
              <TierIcon tier={tier} size={24} />
              <div className="min-w-0">
                <p className="text-sm font-bold truncate font-display" style={{ color: tier.color }}>
                  {nav.nombre}
                </p>
                {nav.correo && (
                  <p className="text-[11px] text-muted-foreground truncate">{nav.correo}</p>
                )}
                <p className="text-[11px] font-bold font-display" style={{ color: tier.dimColor }}>
                  {tier.name}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              <Link
                to="/login"
                onClick={cerrar}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold font-display"
                style={{ background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10" }}>
                <LogIn className="w-4 h-4" />
                Iniciar sesión
              </Link>
              {nav.registro && (
                <Link
                  to="/register"
                  onClick={cerrar}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold font-display"
                  style={{
                    background: "#161b26",
                    border: "1px solid rgba(212,168,67,0.4)",
                    color: "#d4a843",
                  }}>
                  <UserPlus className="w-4 h-4" />
                  Crear cuenta
                </Link>
              )}
              <Link
                to="/mayorista"
                onClick={cerrar}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold font-display"
                style={{
                  background: "rgba(212,168,67,0.06)",
                  border: "1px solid rgba(240,213,138,0.8)",
                  color: "#f0d58a",
                }}>
                <Briefcase className="w-4 h-4" />
                Ser distribuidor
              </Link>
            </div>
          )}

          <div className="space-y-1">
            {pestanas.map((p) => (
              <NavLink
                key={p.to}
                to={p.to}
                end
                onClick={cerrar}
                aria-current={activa(p) ? "page" : undefined}
                className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all"
                style={estiloPestana(p)}>
                <p.Icon className="w-4 h-4" />
                {p.label}
              </NavLink>
            ))}
          </div>

          {nav.logueado && (
            <button
              type="button"
              onClick={() => {
                cerrar();
                nav.cerrarSesion();
              }}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-950/40">
              <LogOut className="w-4 h-4 text-rose-400" />
              Cerrar sesión
            </button>
          )}

          <ApiButton enMenu />
        </div>
      )}
    </nav>
  );
}

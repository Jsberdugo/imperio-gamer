import { Wallet, User, LogOut, Crown, Briefcase, Plug } from "lucide-react";
import { API_AVAILABLE } from "../../data/formOptions";

import TierIcon from "../profile/TierIcon";
import { Receipt } from "../../types/transaction";
import { getTier } from "../../utils/getTier";

type Section = "productos" | "saldo" | "historial" | "perfil";

interface HeaderProps {
  navItems: [Section, string, React.ElementType][];
  section: Section;
  receipt: Receipt | null;

  handleSectionChange: (section: Section) => void;

  loggedIn: boolean;
  balance: number;
  scrollToBinance: () => void;

  tier: ReturnType<typeof getTier>;

  username: string;

  setReceipt: (receipt: Receipt | null) => void;
  setSection: (section: Section) => void;

  onLogout: () => void;
  onLoginNav: () => void;
  onDistributorNav: () => void;
}
export function Header({
  navItems,
  section,
  receipt,
  handleSectionChange,
  loggedIn,
  balance,
  scrollToBinance,
  tier,
  username,
  setReceipt,
  setSection,
  onLogout,
  onLoginNav,
  onDistributorNav,
}: HeaderProps) {
  return (
    <>
      {/* NAV */}
      <nav
        className="sticky top-0 z-40 border-b border-border"
        style={{
          background: "rgba(9,11,15,0.88)",
          backdropFilter: "blur(16px)",
        }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#d4a843,#a07020)" }}>
              <Crown className="w-4 h-4 text-black" />
            </div>
            <span
              className="text-lg font-bold tracking-wider uppercase hidden sm:block"
              style={{
                fontFamily: "'Rajdhani', sans-serif",
                color: "#d4a843",
              }}>
              Imperio Gamer
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1 flex-1 justify-center">
            {navItems.map(([key, label, Icon]) => (
              <button
                key={key}
                onClick={() => handleSectionChange(key)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={
                  section === key && !receipt
                    ? { background: "rgba(212,168,67,0.12)", color: "#d4a843" }
                    : { color: "#8a8fa0" }
                }>
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ApiButton />
            {loggedIn ? (
              <>
                <button
                  onClick={scrollToBinance}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all hover:brightness-110"
                  title="Recargar saldo"
                  style={{
                    background: "rgba(24,165,84,0.12)",
                    border: "1px solid rgba(24,165,84,0.3)",
                  }}>
                  <Wallet
                    className="w-3.5 h-3.5"
                    style={{ color: "#18a554" }}
                  />
                  <span
                    className="text-sm font-bold font-mono"
                    style={{ color: "#18a554" }}>
                    ${balance.toFixed(2)}
                  </span>
                </button>
                <button
                  onClick={() => {
                    setReceipt(null);
                    setSection("perfil");
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full transition-all hover:brightness-110"
                  style={{
                    background: tier.bg,
                    border: `1px solid ${tier.border}`,
                  }}>
                  <TierIcon tier={tier} size={16} />
                  <span
                    className="text-sm font-semibold hidden sm:block"
                    style={{
                      color: tier.color,
                      fontFamily: "'Rajdhani', sans-serif",
                    }}>
                    {username}
                  </span>
                  <span
                    className="text-xs font-bold hidden md:block"
                    style={{
                      color: tier.dimColor,
                      fontFamily: "'Rajdhani', sans-serif",
                    }}>
                    {tier.name}
                  </span>
                </button>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  title="Salir">
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
              <button
                onClick={onDistributorNav}
                className="flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 hover:brightness-110 active:scale-95"
                style={{
                  background: "rgba(212,168,67,0.06)",
                  border: "1px solid rgba(240,213,138,0.8)",
                  color: "#f0d58a",
                  fontFamily: "'Rajdhani', sans-serif",
                }}>
                <Briefcase className="w-4 h-4" />
                Ser distribuidor
              </button>
              <button
                onClick={onLoginNav}
                className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 hover:brightness-110 active:scale-95"
                style={{
                  background: "linear-gradient(135deg,#d4a843,#a07020)",
                  color: "#0a0c10",
                  fontFamily: "'Rajdhani', sans-serif",
                }}>
                <User className="w-4 h-4" />
                <span className="hidden min-[400px]:inline">Iniciar Sesión</span>
              </button>
              </>
            )}
          </div>
        </div>
        <div className="sm:hidden flex border-t border-border">
          {navItems.map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => handleSectionChange(key)}
              className="flex-1 flex flex-col items-center gap-1 py-2 text-xs font-medium transition-colors"
              style={{
                color: section === key && !receipt ? "#d4a843" : "#8a8fa0",
              }}>
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}

/* Botón "Solicitar API": gris y deshabilitado mientras la API no esté disponible */
function ApiButton() {
  const label = API_AVAILABLE ? "Solicitar API" : "Solicitar API (próximamente)";
  return (
    <button
      disabled={!API_AVAILABLE}
      title={label}
      aria-label={label}
      className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold transition-all enabled:hover:brightness-110 disabled:cursor-not-allowed"
      style={
        API_AVAILABLE
          ? { color: "#d4a843", border: "1px solid rgba(212,168,67,0.6)" }
          : { color: "#4a4f60", border: "1px solid #2a2f3c", background: "#12151d" }
      }>
      <Plug className="w-3.5 h-3.5" />
      Solicitar API
    </button>
  );
}

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { AUTH_EXPIRED_EVENT, type AuthExpiredDetail } from "../lib/authEvents";
import { logoutHard } from "../lib/http";
import { isAuthenticated } from "../lib/session";
import { getClientMe, type ClientPublic } from "../lib/users";
import { SesionContext } from "../hooks/useSesion";

/** 60 s: el saldo cambia poco y cada ciclo es una petición por cliente conectado. */
const SALDO_POLL_MS = 60_000;

/** Restos de sesión que `clearAuthSession` no borra. */
const RESTOS = [
  "auth_email",
  "last_binance_sale_id",
  "last_binance_order_draft_v2",
  "last_binance_merchant_trade_no",
  "last_binance_prepay_id",
];

function limpiarRestos() {
  RESTOS.forEach((k) => localStorage.removeItem(k));
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function SesionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [logueado, setLogueado] = useState(isAuthenticated);
  const [cliente, setCliente] = useState<ClientPublic | null>(null);
  const [cargando, setCargando] = useState(isAuthenticated);

  // Descarta la respuesta de una sesión anterior: si el cliente sale (o entra otro)
  // mientras `me-cliente` viaja, ese saldo no es suyo.
  const turno = useRef(0);

  const refrescar = useCallback(async () => {
    const mio = ++turno.current;
    if (!isAuthenticated()) {
      setLogueado(false);
      setCliente(null);
      setCargando(false);
      return;
    }
    setLogueado(true);
    try {
      const me = await getClientMe();
      if (mio === turno.current) setCliente(me);
    } catch {
      // Un corte de red no borra el saldo que ya se veía. Si la sesión murió de verdad
      // (401), el interceptor emite AUTH_EXPIRED y se limpia abajo.
    } finally {
      if (mio === turno.current) setCargando(false);
    }
  }, []);

  useEffect(() => {
    const alVolver = () => {
      if (document.visibilityState === "visible") void refrescar();
    };
    // Sin mirar la visibilidad: lo dispara una compra o una recarga recién hecha.
    const alCambiarSaldo = () => void refrescar();
    const alCambiarSesion = () => {
      setCliente(null);
      setCargando(isAuthenticated());
      void refrescar();
    };
    const alVencer = (e: Event) => {
      const d = (e as CustomEvent<AuthExpiredDetail>).detail;
      turno.current++;
      limpiarRestos();
      setLogueado(false);
      setCliente(null);
      setCargando(false);
      toast.error(d?.message ?? "Tu sesión expiró. Inicia sesión nuevamente.");
      const volver = d?.returnTo ?? "/";
      navigate(
        volver.startsWith("/login")
          ? "/login"
          : "/login?returnTo=" + encodeURIComponent(volver),
        { replace: true },
      );
    };

    const arranque = window.setTimeout(() => void refrescar(), 0);
    const timer = window.setInterval(() => {
      if (isAuthenticated()) alVolver();
    }, SALDO_POLL_MS);

    window.addEventListener("focus", alVolver);
    document.addEventListener("visibilitychange", alVolver);
    window.addEventListener("balance:refresh", alCambiarSaldo);
    window.addEventListener("auth:changed", alCambiarSesion);
    window.addEventListener(AUTH_EXPIRED_EVENT, alVencer);

    return () => {
      window.clearTimeout(arranque);
      window.clearInterval(timer);
      window.removeEventListener("focus", alVolver);
      document.removeEventListener("visibilitychange", alVolver);
      window.removeEventListener("balance:refresh", alCambiarSaldo);
      window.removeEventListener("auth:changed", alCambiarSesion);
      window.removeEventListener(AUTH_EXPIRED_EVENT, alVencer);
    };
  }, [navigate, refrescar]);

  const cerrarSesion = useCallback(() => {
    limpiarRestos();
    logoutHard("/login");
  }, []);

  return (
    <SesionContext.Provider
      value={{
        logueado,
        cliente,
        cargando,
        nombre:
          cliente?.nombre_usuario ||
          cliente?.correo ||
          localStorage.getItem("auth_username") ||
          "Mi cuenta",
        saldo: round2(cliente?.token ?? 0),
        refrescar,
        cerrarSesion,
      }}>
      {children}
    </SesionContext.Provider>
  );
}

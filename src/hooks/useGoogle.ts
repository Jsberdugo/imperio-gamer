// src/hooks/useGoogle.ts
//
// Entrar con Google. El backend vuelve a `<origen>/auth/callback?token=...` (o a
// `/login?error=registro_cerrado`). 🔴 El `origen` tiene que estar EXACTO en
// FRONTEND_ALLOWED_ORIGINS del backend o el cliente vuelve a otra tienda.
import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { API_URL, clearAuthSession, setAuthToken } from "../lib/http";
import { isTokenValid } from "../lib/session";
import { getClientMe } from "../lib/users";
import { destinoSeguro } from "./useSesion";

const RETURN_KEY = "google_return_to";

export function entrarConGoogle(returnTo: string | null) {
  if (returnTo) sessionStorage.setItem(RETURN_KEY, returnTo);
  else sessionStorage.removeItem(RETURN_KEY);
  window.location.assign(
    `${API_URL}/auth/google?origen=${encodeURIComponent(window.location.origin)}`,
  );
}

export function useGoogleCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  // StrictMode monta dos veces: el token se consume una sola.
  const hecho = useRef(false);

  useEffect(() => {
    if (hecho.current) return;
    hecho.current = true;

    const token = params.get("token");
    const destino = destinoSeguro(sessionStorage.getItem(RETURN_KEY));
    sessionStorage.removeItem(RETURN_KEY);
    // El token no se queda en la barra ni en el historial del navegador.
    window.history.replaceState(window.history.state, "", "/auth/callback");

    if (!token || !isTokenValid(token)) {
      toast.error("No se pudo iniciar sesión con Google.");
      navigate("/login", { replace: true });
      return;
    }

    void (async () => {
      clearAuthSession();
      setAuthToken(token);
      try {
        const me = await getClientMe();
        localStorage.setItem("auth_username", me.nombre_usuario);
        window.dispatchEvent(new Event("auth:changed"));
        toast.success("Sesión iniciada con Google.");
        navigate(destino, { replace: true });
      } catch {
        clearAuthSession();
        window.dispatchEvent(new Event("auth:changed"));
        toast.error("No se pudo iniciar sesión con Google.");
        navigate("/login", { replace: true });
      }
    })();
  }, [navigate, params]);
}

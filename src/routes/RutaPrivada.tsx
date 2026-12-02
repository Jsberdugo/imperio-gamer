import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSesion } from "../hooks/useSesion";

/**
 * Pantallas de cliente: sin sesión mandan a `/login` y, al entrar, el cliente vuelve a
 * donde iba (`returnTo`). Va aquí y no dentro de cada página para que una pantalla nueva
 * de cliente no pueda quedar abierta por olvido.
 */
export function RutaPrivada() {
  const { logueado } = useSesion();
  const { pathname, search } = useLocation();

  if (!logueado) {
    return (
      <Navigate
        to={`/login?returnTo=${encodeURIComponent(pathname + search)}`}
        replace
      />
    );
  }
  return <Outlet />;
}

// src/hooks/useReturnTo.ts
//
// El `returnTo` de /login y sus pantallas hermanas (/register, /recuperar-clave).
// Se conserva al pasar de una a otra para que, al terminar, el cliente vuelva a donde iba.
import { useSearchParams } from "react-router-dom";

import { destinoSeguro } from "./useSesion";

/** El `returnTo` ya validado (solo rutas propias), o `null` si no hay. */
export function useReturnTo(): string | null {
  const [params] = useSearchParams();
  const crudo = params.get("returnTo");
  if (!crudo) return null;
  const seguro = destinoSeguro(crudo);
  return seguro === "/" && crudo !== "/" ? null : seguro;
}

/** `/login` + `returnTo` → `/login?returnTo=...`. Sin `returnTo` devuelve la ruta tal cual. */
export function conReturnTo(ruta: string, returnTo: string | null): string {
  return returnTo ? `${ruta}?returnTo=${encodeURIComponent(returnTo)}` : ruta;
}

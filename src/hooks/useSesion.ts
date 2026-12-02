// src/hooks/useSesion.ts
//
// La sesion del cliente: si hay, quien es y cuanto saldo tiene. Una sola fuente para el
// navbar y las pantallas (antes cada una lo pedia por su cuenta).
import { createContext, useContext } from "react";

import type { ClientPublic } from "../lib/users";

export type EstadoSesion = {
  logueado: boolean;
  cliente: ClientPublic | null;
  /** Solo la PRIMERA carga: los refrescos no parpadean. */
  cargando: boolean;
  nombre: string;
  saldo: number;
  refrescar: () => Promise<void>;
  cerrarSesion: () => void;
};

export const SesionContext = createContext<EstadoSesion | null>(null);

export function useSesion(): EstadoSesion {
  const s = useContext(SesionContext);
  if (!s) throw new Error("useSesion va dentro de SesionProvider");
  return s;
}

/** Destino tras entrar: SOLO rutas propias. "//otro.com" o una URL entera caen al home. */
export function destinoSeguro(returnTo: string | null | undefined): string {
  const r = returnTo ?? "";
  const propia = r.startsWith("/") && r[1] !== "/" && r[1] !== "\\";
  return propia ? r : "/";
}

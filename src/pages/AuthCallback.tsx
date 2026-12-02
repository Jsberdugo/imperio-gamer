import { useGoogleCallback } from "../hooks/useGoogle";

export function AuthCallback() {
  useGoogleCallback();
  return <p className="py-20 text-center text-white/60">Iniciando sesión...</p>;
}

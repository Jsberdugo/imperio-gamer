import { Plug } from "lucide-react";

/**
 * 🔌 PENDIENTE DE BACKEND: la API para distribuidores todavía no existe. Mientras
 * `API_AVAILABLE` sea false el botón queda gris, deshabilitado y dice "próximamente".
 * No hay modal ni claves: cuando el backend la ofrezca se cambia este valor y se conecta
 * el `onClick`.
 */
export const API_AVAILABLE = false;

export function ApiButton({ enMenu = false }: { enMenu?: boolean }) {
  const label = API_AVAILABLE ? "Solicitar API" : "Solicitar API (próximamente)";
  return (
    <button
      type="button"
      disabled={!API_AVAILABLE}
      title={label}
      aria-label={label}
      className={`${
        enMenu ? "flex w-full justify-center py-3" : "hidden xl:flex py-1.5"
      } items-center gap-1.5 px-3 rounded-full text-sm font-semibold transition-all enabled:hover:brightness-110 disabled:cursor-not-allowed`}
      style={
        API_AVAILABLE
          ? { color: "#d4a843", border: "1px solid rgba(212,168,67,0.6)" }
          : { color: "#4a4f60", border: "1px solid #2a2f3c", background: "#12151d" }
      }>
      <Plug className="w-3.5 h-3.5" />
      {enMenu ? label : "Solicitar API"}
    </button>
  );
}

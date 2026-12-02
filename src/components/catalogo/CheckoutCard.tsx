import type { ReactNode } from "react";
import { X } from "lucide-react";

/**
 * Marco de la compra con el estilo del "Confirmar compra" de Imperio Gamer: tarjeta oscura
 * con borde dorado, título y cierre arriba. La usan la compra de pines y la de recargas.
 */
export function CheckoutCard({
  titulo,
  onCerrar,
  children,
}: {
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="rounded-2xl overflow-hidden shadow-2xl"
      style={{ background: "#10141c", border: "1px solid rgba(212,168,67,0.3)" }}>
      <div
        className="px-6 pt-5 pb-4 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(212,168,67,0.1)" }}>
        <h1 className="text-lg font-bold font-display">{titulo}</h1>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar"
          className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      {children}
    </div>
  );
}

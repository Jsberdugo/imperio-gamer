import React from 'react';
import { MessageCircle } from 'lucide-react';

interface FloatingWidgetsProps {
  /** Enlace de WhatsApp del panel (wa.me). Sin enlace, el botón no se pinta. */
  whatsappUrl?: string | null;
}

/** Botón flotante de WhatsApp. El chat simulado de la plantilla se eliminó. */
export const FloatingWidgets: React.FC<FloatingWidgetsProps> = ({ whatsappUrl }) => {
  if (!whatsappUrl) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 select-none">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)] border border-emerald-400/40 transition-all transform hover:scale-110 active:scale-95"
        title="Escríbenos por WhatsApp"
        aria-label="Escríbenos por WhatsApp"
      >
        <MessageCircle className="w-6 h-6 text-white fill-current" />
      </a>
    </div>
  );
};

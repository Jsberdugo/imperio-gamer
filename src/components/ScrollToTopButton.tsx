import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/**
 * Botón flotante para volver al inicio, visible solo después de bajar un poco.
 *
 * El umbral de 400 px es el mismo del árbol original: con menos aparece en pantallas
 * que apenas scrollean y se vuelve ruido.
 */
export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);

    onScroll(); // estado correcto si se entra con la página ya scrolleada
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label="Volver al inicio"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-6 left-5 z-[100] flex h-11 w-11 items-center justify-center
        rounded-full bg-[#d4a843] text-[#090b0f] shadow-lg transition-colors
        hover:bg-[#f0d58a] focus-visible:outline focus-visible:outline-2
        focus-visible:outline-offset-2 focus-visible:outline-[#d4a843]">
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}

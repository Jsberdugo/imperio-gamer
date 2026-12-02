import { Outlet } from "react-router-dom";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useNavegacion } from "@/components/layout/useNavegacion";
import { CoinCanvas } from "@/components/imperio/CoinCanvas";
import { FloatingWidgets } from "@/components/widgets/FloatingWidgets";
import { Toaster } from "@/components/ui/sonner";
import { ScrollAlInicio } from "@/components/ScrollAlInicio";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";

/**
 * Marco de toda la tienda. Fondo de monedas, header, footer, WhatsApp flotante y avisos se
 * montan UNA vez acá, fuera del <Outlet />: valen para todas las pantallas sin tocar
 * ninguna.
 */
export const Layout = () => {
  const nav = useNavegacion();

  return (
    <div
      className="relative min-h-screen bg-background text-foreground overflow-x-hidden font-sans selection:bg-[#d4a843] selection:text-[#090b0f]">
      <CoinCanvas />
      <div className="fixed inset-0 z-10 pointer-events-none" style={{ background: "rgba(9,11,15,0.72)" }} />
      <div className="relative z-20 min-h-screen flex flex-col">
        <ScrollAlInicio />
        <Header nav={nav} />
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
        <Footer
          isAuthenticated={nav.logueado}
          showDirectCatalog={nav.recargasDirectas}
          showWholesale
          showBalanceHistory={nav.hayHistorialSaldo}
          showNews={nav.novedades}
          whatsappUrl={nav.whatsapp}
          hasRedes={nav.redes.length > 0}
        />
      </div>
      <ScrollToTopButton />
      {/* Sale del WhatsApp que cargó el panel; sin él, no se pinta. */}
      <FloatingWidgets whatsappUrl={nav.whatsapp} />
      <Toaster position="top-right" richColors />
    </div>
  );
};

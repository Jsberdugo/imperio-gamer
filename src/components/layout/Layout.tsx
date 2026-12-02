import { Outlet } from "react-router-dom";

import { Navbar } from "@/components/layout/Navbar/Navbar";
import { WholesaleMode } from "@/components/layout/WholesaleMode";
import { Footer } from "@/components/layout/Footer";
import { useNavegacion } from "@/components/layout/useNavegacion";
import { FloatingWidgets } from "@/components/widgets/FloatingWidgets";
import { Toaster } from "@/components/ui/sonner";
import { ScrollAlInicio } from "@/components/ScrollAlInicio";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";

/**
 * Marco de toda la tienda. Navbar, footer, WhatsApp flotante y avisos se montan UNA vez
 * acá, fuera del <Outlet />: valen para todas las pantallas sin tocar ninguna.
 */
export const Layout = () => {
  const nav = useNavegacion();

  return (
    <div className="min-h-screen bg-[#1A0407] text-white flex flex-col font-sans selection:bg-[#FFD700] selection:text-[#1A0407]">
      <ScrollAlInicio />
      <Navbar />
      {nav.logueado && <WholesaleMode />}
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
      <Footer
        isAuthenticated={nav.logueado}
        showDirectCatalog={nav.recargasDirectas}
        showWholesale={!!nav.whatsapp}
        showBalanceHistory={nav.hayHistorialSaldo}
        showNews={nav.novedades}
        whatsappUrl={nav.whatsapp}
        hasRedes={nav.redes.length > 0}
      />
      <ScrollToTopButton />
      {/* Sale del WhatsApp que cargó el panel; sin él, no se pinta. */}
      <FloatingWidgets whatsappUrl={nav.whatsapp} />
      <Toaster position="top-right" richColors />
    </div>
  );
};

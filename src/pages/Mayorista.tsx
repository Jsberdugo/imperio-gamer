import { AuthPanel } from "@/components/auth/AuthPanel";
import { DistributorForm } from "@/components/auth/DistributorForm";

/**
 * 🔌 PENDIENTE DE BACKEND: solicitud de distribuidor. El formulario no se envía a ningún
 * endpoint: abre el WhatsApp del panel con el mensaje armado (ver `DistributorForm`).
 */
export function Mayorista() {
  return (
    <AuthPanel view="distribuidor">
      <DistributorForm />
    </AuthPanel>
  );
}

import { Link } from "react-router-dom";

import { AuthPanel } from "@/components/auth/AuthPanel";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { useRegistro, PREFIXES, onlyDigits } from "../hooks/useRegistro";
import { GoogleButton } from "@/features/auth/components/GoogleButton";
import { entrarConGoogle } from "../hooks/useGoogle";
import { conReturnTo, useReturnTo } from "../hooks/useReturnTo";

/** Mismas opciones y mismos valores que mandaba la página anterior al backend (`tipoEmpresa`). */
const TIPOS_DE_NEGOCIO = [
  { value: "online", label: "Tienda online" },
  { value: "fisica", label: "Tienda física" },
  { value: "marketplace", label: "Marketplace" },
  { value: "comunidad", label: "Comunidad gaming" },
  { value: "otro", label: "Otro" },
];

// Registro de clientes nuevos. La lógica vive en `useRegistro`; esta página solo la pinta.
export function Register() {
  const returnTo = useReturnTo();
  const {
    form,
    loading,
    features,
    selectedPrefix,
    passwordsMatch,
    phonePreview,
    handleChange,
    handleRegister,
  } = useRegistro();

  const loginTo = conReturnTo("/login", returnTo);

  // El registro público está apagado en el panel: se dice y se ofrece entrar.
  if (!features.registroPublicoEnabled) {
    return (
      <AuthPanel view="register" titulo="Registro cerrado" subtitulo="" loginTo={loginTo}>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Por ahora no estamos aceptando cuentas nuevas desde la web. Si ya tienes cuenta,
            puedes iniciar sesión con normalidad.
          </p>
          <Link
            to={loginTo}
            className="block w-full py-3 rounded-xl text-center text-sm font-bold font-display uppercase tracking-wider"
            style={{ background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10" }}>
            Iniciar sesión
          </Link>
        </div>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel view="register" loginTo={loginTo}>
      <RegisterForm
        values={form}
        onChange={(campo, valor) =>
          handleChange(campo, campo === "phone" ? onlyDigits(valor) : valor)
        }
        businessTypeOptions={TIPOS_DE_NEGOCIO}
        prefixes={PREFIXES}
        selectedPrefix={selectedPrefix}
        phonePreview={phonePreview}
        passwordsMatch={passwordsMatch}
        onSubmit={() => void handleRegister()}
        isSubmitting={loading}
      />
      <GoogleButton onClick={() => entrarConGoogle(returnTo)} />
    </AuthPanel>
  );
}

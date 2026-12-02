import { useNavigate } from "react-router-dom";

import { AuthView } from "@/features/auth/AuthView";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { RegistroCerrado } from "@/features/auth/components/RegistroCerrado";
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
  const navigate = useNavigate();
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

  if (!features.registroPublicoEnabled) {
    return <RegistroCerrado loginTo={loginTo} />;
  }

  return (
    <AuthView
      mode="register"
      allowRegister
      onModeChange={(m) => {
        if (m === "login") navigate(loginTo);
      }}>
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
    </AuthView>
  );
}

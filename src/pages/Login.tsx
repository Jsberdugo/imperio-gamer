import { useNavigate } from "react-router-dom";

import { AuthView } from "@/features/auth/AuthView";
import { AuthForm } from "@/features/auth/components/AuthForm";
import { useLogin } from "../hooks/useLogin";
import { GoogleButton } from "@/features/auth/components/GoogleButton";
import { entrarConGoogle } from "../hooks/useGoogle";
import { conReturnTo, useReturnTo } from "../hooks/useReturnTo";

// Inicio de sesión. La lógica (validar, autenticar, «Recuérdame», redirigir) vive en
// `useLogin`; esta página solo la pinta.
export const Login = () => {
  const navigate = useNavigate();
  const returnTo = useReturnTo();
  const {
    features,
    identificador,
    setIdentificador,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    loading,
    handleLogin,
  } = useLogin();

  return (
    <AuthView
      mode="login"
      allowRegister={features.registroPublicoEnabled}
      onModeChange={(m) => {
        if (m === "register") navigate(conReturnTo("/register", returnTo));
      }}>
      {/* Un solo envío: el formulario solo tiene onSubmit, y Enter lo dispara. */}
      <AuthForm
        values={{ username: identificador, password, remember: rememberMe }}
        onUsernameChange={setIdentificador}
        onPasswordChange={setPassword}
        onRememberChange={setRememberMe}
        onSubmit={() => void handleLogin()}
        isSubmitting={loading}
        forgotPasswordTo={conReturnTo("/recuperar-clave", returnTo)}
      />
      <GoogleButton onClick={() => entrarConGoogle(returnTo)} />
    </AuthView>
  );
};

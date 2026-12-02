import { AuthForm } from "@/features/auth/components/AuthForm";
import { GoogleButton } from "@/features/auth/components/GoogleButton";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { useLogin } from "../hooks/useLogin";
import { entrarConGoogle } from "../hooks/useGoogle";
import { conReturnTo, useReturnTo } from "../hooks/useReturnTo";

// Inicio de sesión. La lógica (validar, autenticar, «Recuérdame», redirigir) vive en
// `useLogin`; esta página solo la pinta.
export const Login = () => {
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
    <AuthPanel
      view="login"
      registerTo={features.registroPublicoEnabled ? conReturnTo("/register", returnTo) : undefined}
      distribuidorTo="/mayorista">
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
    </AuthPanel>
  );
};

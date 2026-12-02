// src/hooks/useRecuperarClave.ts
// Logica de pages/RecuperarClave.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { forgotPassword, resetPassword } from "../lib/auth";
import { getApiError } from "../lib/http";
import { conReturnTo, useReturnTo } from "./useReturnTo";


/**
 * Recuperar contraseña. Misma lógica que las tiendas del árbol original, diseño
 * GamerVault.
 *
 * Paso 1: pide el correo. Paso 2: "revisa tu correo". Paso 3: se llega desde el enlace
 * del correo con `?token=` y se pide la contraseña nueva.
 *
 * ⚠️ La RUTA no es decorativa: `auth.service.ts` del backend arma el enlace del correo
 * como `${FRONTEND_URL}/recuperar-clave?token=...`. Si esta pantalla cambia de ruta o de
 * nombre de parámetro, el correo sigue saliendo y el enlace cae en una pantalla que no
 * existe — que es justo lo que pasaba antes de portarla.
 *
 * ⚠️ El paso 2 NO afirma "te enviamos un correo": el backend responde lo mismo exista o
 * no la cuenta, para no revelar qué correos están registrados.
 */

/** Mismo mínimo que `ResetPasswordDto` del backend. */
export const MIN_PASSWORD = 8;

type Paso = "correo" | "revisa" | "nueva";

export function useRecuperarClave() {
  const navigate = useNavigate();
  const returnTo = useReturnTo();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [paso, setPaso] = useState<Paso>(token ? "nueva" : "correo");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) setPaso("nueva");
  }, [token]);

  const enviarCorreo = async () => {
    const correo = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      toast.error("Ingresa un correo electrónico válido.");
      return;
    }

    setLoading(true);
    try {
      await forgotPassword({ email: correo });
      setPaso("revisa");
    } catch (err) {
      toast.error(
        getApiError(err).message ||
          "No se pudo solicitar la recuperación. Intenta de nuevo.",
      );
    } finally {
      setLoading(false);
    }
  };

  const guardarContrasena = async () => {
    if (newPassword.length < MIN_PASSWORD) {
      toast.error(
        `La nueva contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`,
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword({ token, newPassword });
      toast.success("Contraseña actualizada. Ya puedes iniciar sesión.");
      navigate(conReturnTo("/login", returnTo), { replace: true });
    } catch (err) {
      toast.error(
        getApiError(err).message ||
          "No se pudo actualizar la contraseña. El enlace puede estar vencido.",
      );
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (paso === "correo") void enviarCorreo();
    if (paso === "nueva") void guardarContrasena();
  };

  const titulo =
    paso === "correo"
      ? "Recuperar contraseña"
      : paso === "revisa"
        ? "Revisa tu correo"
        : "Nueva contraseña";

  return {
    paso,
    setPaso,
    email,
    setEmail,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    loading,
    onSubmit,
    titulo,
  };
}

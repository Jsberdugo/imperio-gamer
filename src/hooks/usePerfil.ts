// src/hooks/usePerfil.ts
// Logica de pages/Profile.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
import { toast } from "sonner";
import { useEffect, useMemo, useState } from "react";
import { changePassword } from "../lib/auth";
import { getApiError } from "../lib/http";
import { getClientMe, type ClientPublic } from "../lib/users";
import { isAuthenticated } from "../lib/session";
import { useWhatsapp } from "../lib/tienda";
import { useTiendaFeatures } from "../lib/tienda";


/* -------------------------------------------------------------------------- */
/*                          CHANGE PASSWORD PAGE                               */
/* -------------------------------------------------------------------------- */
function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function usePerfil() {
  const features = useTiendaFeatures();
  // 🔴 El soporte sale del WhatsApp que cargó el panel. Este era el CUARTO enlace al
  // número de relleno de la web, y no estaba en la lista del plan: lo encontró el grep
  // sobre `src` entero en vez de sobre `src/components`.
  const whatsapp = useWhatsapp();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  /* ------------------------------ VALIDATIONS ------------------------------ */
  const isNewPasswordValid = newPassword.length >= 8;
  const passwordsMatch = newPassword === confirmPassword;
  const emailOrUser = localStorage.getItem("auth_username") || "—";
  const email = localStorage.getItem("auth_email") || "—";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!currentPassword) {
      setError("Debes ingresar tu contraseña actual.");
      return;
    }

    if (!isNewPasswordValid) {
      setError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (!passwordsMatch) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    try {
      setLoading(true);

      await changePassword({
        currentPassword,
        newPassword,
      });

      setSuccess("Contraseña actualizada correctamente.");
      toast.success("Contraseña actualizada correctamente.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const apiErr = getApiError(err);

      // Si el backend devuelve 401/403, tu interceptor ya maneja expiración;
      // aquí solo mostramos el mensaje para UX.
      const msg =
        apiErr.message ||
        "No se pudo actualizar la contraseña. Intenta nuevamente.";

      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const loggedIn = isAuthenticated();

  const [client, setClient] = useState<ClientPublic | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(true);

  const loadBalance = async () => {
    if (!loggedIn) {
      setClient(null);
      setLoadingBalance(false);
      return;
    }

    try {
      setLoadingBalance(true);
      const me = await getClientMe();
      setClient(me);
    } catch {
      setClient(null);
    } finally {
      setLoadingBalance(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    (async () => {
      if (!mounted) return;
      await loadBalance();
    })();

    const onFocus = () => loadBalance();
    const onRefresh = () => loadBalance();

    window.addEventListener("focus", onFocus);
    window.addEventListener("balance:refresh", onRefresh as EventListener);

    return () => {
      mounted = false;
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("balance:refresh", onRefresh as EventListener);
    };
  }, [loggedIn]);

  const balanceText = useMemo(() => {
    if (!loggedIn) return "";
    if (loadingBalance) return "Cargando...";
    const token = round2(client?.token ?? 0);
    return `${token.toFixed(2)} USD`;
  }, [client, loadingBalance, loggedIn]);

  return {
    features,
    whatsapp,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    error,
    success,
    loading,
    isNewPasswordValid,
    passwordsMatch,
    emailOrUser,
    email,
    handleSubmit,
    balanceText,
  };
}

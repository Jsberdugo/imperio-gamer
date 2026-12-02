// src/hooks/useLogin.ts
// Logica de pages/Login.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { loginCliente } from "../lib/auth";
import { getClientMe } from "../lib/users";
import { getApiError, setAuthToken, clearAuthSession } from "../lib/http";
import { isAuthenticated } from "../lib/session";
import { useTiendaFeatures } from "../lib/tienda";
import { destinoSeguro } from "./useSesion";


// Clave de "Recuérdame". ⚠️ El NOMBRE de la clave se conserva aunque ahora pueda
// guardar un usuario y no solo un correo: cambiar el string dejaría sin prefill a
// quien ya la tenía guardada.
const REMEMBER_EMAIL_KEY = "remember_email";

/** Forma de correo. Solo se exige cuando lo escrito LLEVA una arroba. */
const FORMA_DE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function esCorreo(valor: string): boolean {
  return FORMA_DE_CORREO.test(valor.trim());
}

/**
 * Qué le falta a lo que escribió el cliente, o `null` si está bien.
 *
 * 🔴 El backend acepta en `nombre_usuario` tanto el CORREO como el USUARIO, así que
 * el login acepta los dos. Antes exigía un correo con una regex y cortaba ANTES de
 * llamar al backend: a un cliente dado de alta desde el panel —donde se registra por
 * nombre de usuario— se le decía que su correo no era válido, sin que la pantalla
 * nombrara nunca la otra opción.
 *
 * Con arroba se comprueba la forma, porque ahí la intención es clara y un correo mal
 * escrito merece decirlo antes de gastar un intento. Sin arroba es un usuario y quien
 * decide si existe es el backend: la tienda no tiene por qué saber qué nombres valen.
 */
export function problemaDelIdentificador(valor: string): string | null {
  const v = valor.trim();
  if (!v) return "Escribe tu correo o tu nombre de usuario.";
  if (v.includes("@") && !FORMA_DE_CORREO.test(v))
    return "Ese correo no parece válido. Revísalo, o escribe tu nombre de usuario.";
  return null;
}

export function useLogin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Con el registro cerrado no se ofrece el enlace de "Regístrate aquí".
  const features = useTiendaFeatures();

  const [identificador, setIdentificador] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  // Ruta a la que se redirige al usuario después del login exitoso
  // Si no existe parámetro returnTo, redirige al home "/"
  const returnTo = destinoSeguro(searchParams.get("returnTo"));

  // El callback de Google vuelve aquí con ?error=registro_cerrado cuando el correo
  // no tenía cuenta y la tienda tiene el registro público apagado.
  useEffect(() => {
    if (searchParams.get("error") !== "registro_cerrado") return;
    toast.error(
      "No estamos aceptando cuentas nuevas por ahora. Si ya tenés cuenta, iniciá sesión con tu usuario.",
    );
  }, [searchParams]);
  // Efecto inicial:
  // 1. Redirige si el usuario ya está autenticado.
  // 2. Precarga el email guardado si "Recuérdame" fue activado previamente.
  useEffect(() => {
    // Si ya está autenticado, afuera del login
    if (isAuthenticated()) {
      navigate(returnTo, { replace: true });
      return;
    }

    // Prefill del remember
    const remembered = localStorage.getItem(REMEMBER_EMAIL_KEY);
    if (remembered) {
      setIdentificador(remembered);
      setRememberMe(true);
    } else {
      setRememberMe(false);
    }
  }, [navigate, returnTo]);
  // Maneja el proceso completo de autenticación:
  // - Validación básica de email y contraseña
  // - Limpieza de sesión previa
  // - Llamada a la API de login
  // - Almacenamiento de token
  // - Manejo de "Recuérdame"
  // - Notificaciones de éxito o error
  // - Redirección final
  const handleLogin = async (e?: React.SyntheticEvent) => {
    // 🔴 El formulario es `<form onSubmit={handleLogin}>` y el botón es
    // `type="submit"`, así que sin esto el navegador MANDA el formulario de verdad y
    // RECARGA la pantalla entera. Antes quedaba tapado: el `type="email"` + `required`
    // hacía que la validación nativa cortara el envío en los casos malos, y en el
    // bueno la recarga se confundía con el login (al volver a montar ya había sesión
    // y el propio login redirigía). Con el campo en `text` sale a la luz: el aviso de
    // error se pierde con la recarga y lo escrito se borra.
    e?.preventDefault();

    const problema = problemaDelIdentificador(identificador);
    if (problema) {
      toast.error(problema, {
        duration: 5000,
        position: "bottom-center",
      });
      return;
    }
    const usuario = identificador.trim();

    if (!password || password.length < 4) {
      toast.error("Por favor, ingrese su contraseña.", {
        duration: 5000,
        position: "bottom-center",
      });
      return;
    }

    setLoading(true);
    try {
      // Limpia cualquier sesión previa antes de iniciar una nueva autenticación
      clearAuthSession();

      // El backend resuelve por correo o por usuario, indistintamente.
      const result = await loginCliente({
        nombre_usuario: usuario,
        contraseña: password,
      });

      // Guarda el token JWT recibido del backend para futuras solicitudes autenticadas
      setAuthToken(result.access_token);
      window.dispatchEvent(new Event("auth:changed"));
      localStorage.setItem(
        "auth_username",
        result.user?.nombre_usuario || usuario,
      );

      // ⚠️ El login NO devuelve el correo —su `user` trae id, nombre_usuario, rol y
      // workerRole— aunque el tipo `LoginResultUser` diga que sí. Antes se guardaba lo
      // tecleado y colaba porque el formulario exigía un correo; ahora puede ser un
      // usuario, y el Perfil lee esta clave para mostrar "Correo". Así que se pide el
      // dato real y solo se cae a lo tecleado si de verdad era un correo: mejor un "—"
      // que mostrarle al cliente su usuario donde dice correo.
      try {
        const yo = await getClientMe();
        if (yo.correo) localStorage.setItem("auth_email", yo.correo);
        else localStorage.removeItem("auth_email");
      } catch {
        if (esCorreo(usuario)) localStorage.setItem("auth_email", usuario);
        else localStorage.removeItem("auth_email");
      }
      // Manejo del "Recuérdame":
      // Guarda o elimina el email del localStorage según la selección del usuario
      if (rememberMe) localStorage.setItem(REMEMBER_EMAIL_KEY, usuario);
      else localStorage.removeItem(REMEMBER_EMAIL_KEY);

      toast.success(`Bienvenido.`, {
        duration: 3500,
        position: "bottom-center",
      });

      navigate(returnTo, { replace: true });
    } catch (err) {
      const apiErr = getApiError(err);

      toast.error(apiErr.message || "No se pudo iniciar sesión", {
        duration: 6000,
        position: "bottom-center",
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    features,
    identificador,
    setIdentificador,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    loading,
    handleLogin,
  };
}

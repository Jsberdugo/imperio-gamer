// src/hooks/useRegistro.ts
// Logica de pages/Register.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { registerCliente } from "../lib/auth";
import { useTiendaFeatures } from "../lib/tienda";
import { getApiError } from "../lib/http";
import { conReturnTo, useReturnTo } from "./useReturnTo";


/** =========================
 *  Prefijos con banderas
 *  ========================= */
// Define la estructura tipada para los prefijos telefónicos internacionales
// callingCode: código internacional (+58)
// iso2: código ISO del país (ve, co, etc.)
// label: abreviatura visible
// hint: nombre completo opcional del país
type CountryPrefix = {
  callingCode: string; // "+58"
  iso2: string; // "ve"
  label: string; // "VE"
  hint?: string; // "Venezuela"
};
// Lista de prefijos telefónicos soportados en el registro
// Se usa para construir el selector con bandera y código internacional
export const PREFIXES: CountryPrefix[] = [
  { callingCode: "+58", iso2: "ve", label: "VE", hint: "Venezuela" },
  { callingCode: "+57", iso2: "co", label: "CO", hint: "Colombia" },
  { callingCode: "+51", iso2: "pe", label: "PE", hint: "Perú" },
  { callingCode: "+56", iso2: "cl", label: "CL", hint: "Chile" },
  { callingCode: "+54", iso2: "ar", label: "AR", hint: "Argentina" },
  { callingCode: "+52", iso2: "mx", label: "MX", hint: "México" },
  { callingCode: "+507", iso2: "pa", label: "PA", hint: "Panamá" },
  { callingCode: "+593", iso2: "ec", label: "EC", hint: "Ecuador" },
  { callingCode: "+591", iso2: "bo", label: "BO", hint: "Bolivia" },
  { callingCode: "+598", iso2: "uy", label: "UY", hint: "Uruguay" },
  { callingCode: "+595", iso2: "py", label: "PY", hint: "Paraguay" },
  { callingCode: "+1", iso2: "us", label: "US", hint: "Estados Unidos" },
  { callingCode: "+34", iso2: "es", label: "ES", hint: "España" },
  { callingCode: "+55", iso2: "br", label: "BR", hint: "Brasil" },
  { callingCode: "+502", iso2: "gt", label: "GT", hint: "Guatemala" },
  { callingCode: "+503", iso2: "sv", label: "SV", hint: "El Salvador" },
  { callingCode: "+504", iso2: "hn", label: "HN", hint: "Honduras" },
  { callingCode: "+505", iso2: "ni", label: "NI", hint: "Nicaragua" },
  { callingCode: "+506", iso2: "cr", label: "CR", hint: "Costa Rica" },
];
// Utilidad que elimina cualquier carácter que no sea numérico
// Se usa para sanitizar el número telefónico
export function onlyDigits(s: string) {
  return (s || "").replace(/[^\d]/g, "");
}
// Construye el número telefónico en formato internacional E.164
// Combina prefijo (+58) y número nacional limpio
function buildE164(prefixCode: string, nationalDigits: string) {
  const cc = (prefixCode || "").trim();
  const nat = onlyDigits(nationalDigits);
  if (!cc) return nat ? `+${nat}` : "";
  if (!cc.startsWith("+")) return `+${onlyDigits(cc)}${nat}`;
  return `${cc}${nat}`;
}

export function useRegistro() {
  const navigate = useNavigate();
  const returnTo = useReturnTo();

  const [form, setForm] = useState({
    company: "",
    businessType: "",
    phoneCode: "+58",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  // El registro público se puede cerrar desde el admin, por tienda.
  const features = useTiendaFeatures();

  // Obtiene el prefijo seleccionado según el estado actual del formulario
  // Se memoriza para evitar cálculos innecesarios
  const selectedPrefix = useMemo(() => {
    return (
      PREFIXES.find((p) => p.callingCode === form.phoneCode) ?? PREFIXES[0]
    );
  }, [form.phoneCode]);
  // Verifica si ambas contraseñas coinciden
  // Se usa para validación visual y habilitar el botón
  const passwordsMatch =
    form.password.length > 0 &&
    form.confirmPassword.length > 0 &&
    form.password === form.confirmPassword;
  // Genera una vista previa del número telefónico en formato E.164
  // Solo se calcula cuando cambia el prefijo o el número
  const phonePreview = useMemo(() => {
    const nat = onlyDigits(form.phone);
    if (!nat) return "";
    return buildE164(form.phoneCode, nat);
  }, [form.phoneCode, form.phone]);
  // Actualiza dinámicamente cualquier campo del formulario
  // Usa clave tipada para evitar errores de propiedades
  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };
  // Maneja el proceso completo de registro:
  // - Validaciones básicas
  // - Formateo del teléfono
  // - Llamada al backend
  // - Notificaciones de éxito/error
  // - Redirección al login
  const handleRegister = async () => {
    if (!form.company.trim())
      return toast.error("Ingresa el nombre de la empresa.");
    if (!form.businessType)
      return toast.error("Selecciona el tipo de negocio.");
    if (!form.email.trim()) return toast.error("Ingresa tu correo.");
    if (!form.password) return toast.error("Ingresa una contraseña.");
    if (!passwordsMatch) return toast.error("Las contraseñas no coinciden.");
    // Sanitiza el número antes de validarlo por longitud
    const nat = onlyDigits(form.phone);
    if (nat && nat.length < 7)
      return toast.error("El número de contacto es muy corto.");
    if (nat && nat.length > 15)
      return toast.error("El número de contacto es demasiado largo.");
    // Construye el número final en formato internacional si fue ingresado
    const telefonoE164 = nat ? buildE164(form.phoneCode, nat) : undefined;

    try {
      setLoading(true);
      // Envía los datos al backend para crear la nueva cuenta
      await registerCliente({
        nombre_usuario: form.company.trim(),
        correo: form.email.trim(),
        contraseña: form.password,
        tipoEmpresa: form.businessType,
        telefono: telefonoE164,
      });

      toast.success("Cuenta creada con éxito. Ahora puedes iniciar sesión.");
      navigate(conReturnTo("/login", returnTo));
    } catch (err) {
      const apiErr = getApiError(err);
      toast.error(apiErr.message || "Error al registrar la cuenta");
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    loading,
    features,
    selectedPrefix,
    passwordsMatch,
    phonePreview,
    handleChange,
    handleRegister,
  };
}

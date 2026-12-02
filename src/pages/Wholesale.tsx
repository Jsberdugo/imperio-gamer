import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { WholesaleApplyView } from "@/features/wholesale/WholesaleApplyView";
import type { WholesaleFormValues } from "@/features/wholesale/components/WholesaleForm";
import { useSesion } from "../hooks/useSesion";
import { useWhatsapp } from "../lib/tienda";

const MOTIVO_SIN_WHATSAPP =
  "Por ahora no podemos recibir solicitudes: la tienda no tiene un WhatsApp configurado.";

/** Une el enlace de WhatsApp del panel con el texto, respetando si ya trae parámetros. */
function enlaceConMensaje(enlace: string, texto: string): string {
  const separador = enlace.includes("?") ? "&" : "?";
  return `${enlace}${separador}text=${encodeURIComponent(texto)}`;
}

/** Arma el mensaje solo con lo que el cliente escribió. */
function armarMensaje(v: WholesaleFormValues, usuario: string | null): string {
  const lineas = [
    "Hola, quiero solicitar una cuenta mayorista.",
    "",
    `Empresa o tienda: ${v.companyName.trim()}`,
    `Correo: ${v.email.trim()}`,
    `Teléfono: ${v.phone.trim()}`,
  ];
  if (usuario) lineas.push(`Usuario en la tienda: ${usuario}`);
  if (v.facebook.trim()) lineas.push(`Facebook: ${v.facebook.trim()}`);
  if (v.instagram.trim()) lineas.push(`Instagram: ${v.instagram.trim()}`);
  if (v.website.trim()) lineas.push(`Página web: ${v.website.trim()}`);
  if (v.other.trim()) lineas.push(`Otros: ${v.other.trim()}`);
  if (v.notes.trim()) lineas.push("", `Detalles: ${v.notes.trim()}`);
  return lineas.join("\n");
}

/**
 * Solicitud de cuenta mayorista. NO hay aprobación automática ni precio alternativo: el
 * formulario arma un mensaje y abre el WhatsApp que cargó el panel; lo demás lo decide el
 * equipo de la tienda.
 */
export function Wholesale() {
  const navigate = useNavigate();
  const whatsapp = useWhatsapp();
  const { logueado, cliente } = useSesion();

  // Solo se precarga lo que de verdad se sabe de la sesión; lo demás empieza vacío. Lo que
  // el cliente edita pisa lo precargado.
  const [editado, setEditado] = useState<Partial<WholesaleFormValues>>({});
  const precarga: Partial<WholesaleFormValues> = logueado
    ? {
        companyName: cliente?.nombre_usuario ?? "",
        email: cliente?.correo ?? "",
        phone: cliente?.telefono ?? "",
      }
    : {};

  const values: WholesaleFormValues = {
    companyName: "",
    email: "",
    phone: "",
    facebook: "",
    instagram: "",
    website: "",
    other: "",
    notes: "",
    ...precarga,
    ...editado,
  };

  const enviar = () => {
    if (!whatsapp) return;
    const url = enlaceConMensaje(whatsapp, armarMensaje(values, logueado ? cliente?.nombre_usuario ?? null : null));
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <WholesaleApplyView
      values={values}
      onChange={(campo, valor) => setEditado((prev) => ({ ...prev, [campo]: valor }))}
      onSubmit={enviar}
      disabledReason={whatsapp ? undefined : MOTIVO_SIN_WHATSAPP}
      onBackToCatalog={() => navigate("/catalog")}
    />
  );
}

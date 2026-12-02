import { useState } from "react";
import { Building2, MessageCircle } from "lucide-react";

import { useWhatsapp } from "../../lib/tienda";
import { BUSINESS_TYPES, COUNTRIES, PURCHASE_VOLUMES } from "./formOptions";

const MOTIVO_SIN_WHATSAPP =
  "Por ahora no podemos recibir solicitudes: la tienda no tiene un WhatsApp configurado.";

type Form = {
  company: string;
  contact: string;
  email: string;
  phone: string;
  country: string;
  businessType: string;
  volume: string;
  website: string;
  notes: string;
};

const VACIO: Form = {
  company: "",
  contact: "",
  email: "",
  phone: "",
  country: "",
  businessType: "",
  volume: "",
  website: "",
  notes: "",
};

/** Une el enlace de WhatsApp del panel con el texto, respetando si ya trae parámetros. */
function enlaceConMensaje(enlace: string, texto: string): string {
  return `${enlace}${enlace.includes("?") ? "&" : "?"}text=${encodeURIComponent(texto)}`;
}

/** Arma el mensaje solo con lo que el cliente escribió. */
function armarMensaje(f: Form): string {
  const lineas = [
    "Hola, quiero solicitar una cuenta de distribuidor.",
    "",
    `Empresa: ${f.company.trim()}`,
    `Contacto: ${f.contact.trim()}`,
    `Teléfono: ${f.phone.trim()}`,
    `Correo: ${f.email.trim()}`,
    `País: ${f.country}`,
    `Tipo de negocio: ${f.businessType}`,
    `Volumen estimado: ${f.volume}`,
  ];
  if (f.website.trim()) lineas.push(`Sitio web o redes: ${f.website.trim()}`);
  if (f.notes.trim()) lineas.push("", `Detalles: ${f.notes.trim()}`);
  return lineas.join("\n");
}

/**
 * 🔌 PENDIENTE DE BACKEND: la solicitud de distribuidor todavía no se guarda en ningún
 * lado. Al enviar, el formulario arma un mensaje y abre el WhatsApp que cargó el panel
 * (`useWhatsapp`); lo demás lo decide el equipo de la tienda. Sin WhatsApp el botón queda
 * apagado y dice por qué. Cuando exista el endpoint, se envía aquí en vez de abrir WhatsApp.
 */
export function DistributorForm({ onDone }: { onDone?: () => void }) {
  const whatsapp = useWhatsapp();
  const [form, setForm] = useState<Form>(VACIO);
  const [abierto, setAbierto] = useState(false);
  const set =
    (k: keyof Form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const fieldCls =
    "w-full px-4 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2";
  const fieldStyle = {
    background: "#161b26",
    border: "1px solid rgba(212,168,67,0.2)",
    ["--tw-ring-color" as string]: "#d4a843",
  };

  if (abierto)
    return (
      <div className="text-center py-6">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ background: "rgba(24,165,84,0.15)", border: "1px solid rgba(24,165,84,0.4)" }}>
          <MessageCircle className="w-7 h-7" style={{ color: "#18a554" }} />
        </div>
        <p className="font-semibold mb-1">Continúa por WhatsApp</p>
        <p className="text-sm text-muted-foreground">
          Abrimos WhatsApp con los datos de <span className="text-foreground">{form.company}</span>.
          Envía el mensaje para que el equipo revise tu solicitud.
        </p>
        <div className="mt-6 flex flex-col items-center gap-3">
          {whatsapp && (
            <a
              href={enlaceConMensaje(whatsapp, armarMensaje(form))}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium"
              style={{ color: "#d4a843" }}>
              ¿No se abrió? Abrir WhatsApp de nuevo
            </a>
          )}
          {onDone && (
            <button type="button" onClick={onDone} className="text-sm font-medium text-muted-foreground">
              Volver al inicio de sesión
            </button>
          )}
        </div>
      </div>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!whatsapp) return;
        window.open(enlaceConMensaje(whatsapp, armarMensaje(form)), "_blank", "noopener,noreferrer");
        setAbierto(true);
      }}
      className="space-y-3">
      <div className="flex items-center gap-2 text-sm" style={{ color: "#d4a843" }}>
        <Building2 className="w-4 h-4" /> Datos de la empresa
      </div>
      <input required value={form.company} onChange={set("company")} placeholder="Nombre de la empresa *" aria-label="Nombre de la empresa" className={fieldCls} style={fieldStyle} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input required value={form.contact} onChange={set("contact")} placeholder="Persona de contacto *" aria-label="Persona de contacto" className={fieldCls} style={fieldStyle} />
        <input required type="tel" value={form.phone} onChange={set("phone")} placeholder="Teléfono / WhatsApp *" aria-label="Teléfono" className={fieldCls} style={fieldStyle} />
      </div>
      <input required type="email" value={form.email} onChange={set("email")} placeholder="Correo electrónico *" aria-label="Correo electrónico" className={fieldCls} style={fieldStyle} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select required value={form.country} onChange={set("country")} aria-label="País" className={fieldCls} style={fieldStyle}>
          <option value="">País *</option>
          {COUNTRIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select required value={form.businessType} onChange={set("businessType")} aria-label="Tipo de negocio" className={fieldCls} style={fieldStyle}>
          <option value="">Tipo de negocio *</option>
          {BUSINESS_TYPES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <select required value={form.volume} onChange={set("volume")} aria-label="Volumen de compra estimado" className={fieldCls} style={fieldStyle}>
        <option value="">Volumen de compra estimado *</option>
        {PURCHASE_VOLUMES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input value={form.website} onChange={set("website")} placeholder="Sitio web o redes sociales" aria-label="Sitio web o redes sociales" className={fieldCls} style={fieldStyle} />
      <textarea rows={3} value={form.notes} onChange={set("notes")} placeholder="Información adicional (productos de interés, plataformas…)" aria-label="Información adicional" className={fieldCls} style={fieldStyle} />

      <button
        type="submit"
        disabled={!whatsapp}
        className="w-full py-3.5 rounded-xl font-bold tracking-wider uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed font-display"
        style={{ background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10" }}>
        Enviar solicitud por WhatsApp
      </button>
      <p className="text-[11px] text-center text-muted-foreground">
        {whatsapp ? "Al enviar se abrirá WhatsApp con tu solicitud." : MOTIVO_SIN_WHATSAPP}
      </p>
    </form>
  );
}

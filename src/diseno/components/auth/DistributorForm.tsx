import { useState } from "react";
import { Building2, Check } from "lucide-react";
import { BUSINESS_TYPES, COUNTRIES, PURCHASE_VOLUMES } from "../../data/formOptions";

/* ──────────────────────────────────────────────────────────────
   SOLICITUD DE DISTRIBUIDOR (registro de cuentas mayoristas)
────────────────────────────────────────────────────────────── */
export function DistributorForm({ onDone }: { onDone: () => void }) {
  const [form, setForm] = useState({
    company: "", contact: "", email: "", phone: "", country: "", businessType: "", volume: "", website: "", notes: "",
  });
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const fieldCls = "w-full px-4 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2";
  const fieldStyle = { background: "#161b26", border: "1px solid rgba(212,168,67,0.2)", ["--tw-ring-color" as string]: "#d4a843" };

  if (sent)
    return (
      <div className="text-center py-6">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ background: "rgba(24,165,84,0.15)", border: "1px solid rgba(24,165,84,0.4)" }}>
          <Check className="w-7 h-7" style={{ color: "#18a554" }} />
        </div>
        <p className="font-semibold mb-1">Solicitud enviada</p>
        <p className="text-sm text-muted-foreground">
          Revisaremos los datos de <span className="text-foreground">{form.company}</span> y te contactaremos en{" "}
          <span style={{ color: "#d4a843" }}>{form.email}</span> para activar tu cuenta.
        </p>
        <button onClick={onDone} className="mt-6 text-sm font-medium" style={{ color: "#d4a843" }}>
          Volver al inicio de sesión
        </button>
      </div>
    );

  return (
    <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-3">
      <div className="flex items-center gap-2 text-sm" style={{ color: "#d4a843" }}>
        <Building2 className="w-4 h-4" /> Datos de la empresa
      </div>
      <input required value={form.company} onChange={set("company")} placeholder="Nombre de la empresa *" className={fieldCls} style={fieldStyle} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input required value={form.contact} onChange={set("contact")} placeholder="Persona de contacto *" className={fieldCls} style={fieldStyle} />
        <input required type="tel" value={form.phone} onChange={set("phone")} placeholder="Teléfono / WhatsApp *" className={fieldCls} style={fieldStyle} />
      </div>
      <input required type="email" value={form.email} onChange={set("email")} placeholder="Correo electrónico *" className={fieldCls} style={fieldStyle} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select required value={form.country} onChange={set("country")} className={fieldCls} style={fieldStyle}>
          <option value="">País *</option>
          {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select required value={form.businessType} onChange={set("businessType")} className={fieldCls} style={fieldStyle}>
          <option value="">Tipo de negocio *</option>
          {BUSINESS_TYPES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <select required value={form.volume} onChange={set("volume")} className={fieldCls} style={fieldStyle}>
        <option value="">Volumen de compra estimado *</option>
        {PURCHASE_VOLUMES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <input value={form.website} onChange={set("website")} placeholder="Sitio web o redes sociales" className={fieldCls} style={fieldStyle} />
      <textarea rows={3} value={form.notes} onChange={set("notes")} placeholder="Información adicional (productos de interés, plataformas…)" className={fieldCls} style={fieldStyle} />
      <button type="submit"
        className="w-full py-3.5 rounded-xl font-bold tracking-wider uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
        style={{ background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10", fontFamily: "'Rajdhani', sans-serif" }}>
        Enviar solicitud
      </button>
    </form>
  );
}

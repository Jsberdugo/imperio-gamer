import { BadgeCheck, Lock } from "lucide-react";

import { COUNTRIES, ID_TYPES } from "../auth/formOptions";

/**
 * 🔌 PENDIENTE DE BACKEND: la verificación de identidad todavía no existe. Se muestra el
 * formulario de la plantilla, pero DESHABILITADO ("próximamente"): no guarda nada ni en el
 * navegador (localStorage) ni en ningún servidor, y nadie queda "verificado" desde el front.
 */
export function IdentityVerification() {
  const fieldCls =
    "w-full px-4 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";
  const fieldStyle = { background: "#161b26", border: "1px solid rgba(212,168,67,0.2)" };

  return (
    <div
      className="rounded-2xl p-6"
      style={{ background: "rgba(16,20,28,0.88)", backdropFilter: "blur(12px)", border: "1px solid rgba(212,168,67,0.18)" }}>
      <h3 className="text-lg font-bold mb-1 flex items-center gap-2 font-display">
        <BadgeCheck className="w-5 h-5" style={{ color: "#d4a843" }} />
        Verificación de identidad
        <span
          className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full"
          style={{ background: "rgba(212,168,67,0.12)", color: "#d4a843", border: "1px solid rgba(212,168,67,0.3)" }}>
          Próximamente
        </span>
      </h3>
      <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-2 mb-3">
        <Lock className="w-3 h-3" /> Esta función todavía no está disponible.
      </p>

      <form onSubmit={(e) => e.preventDefault()}>
        <fieldset disabled className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input aria-label="Nombre" placeholder="Nombre" className={fieldCls} style={fieldStyle} />
            <input aria-label="Apellido" placeholder="Apellido" className={fieldCls} style={fieldStyle} />
            <select aria-label="País" className={fieldCls} style={fieldStyle}>
              <option value="">País</option>
              {COUNTRIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select aria-label="Tipo de identificación" className={fieldCls} style={fieldStyle}>
              <option value="">Tipo de identificación</option>
              {ID_TYPES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <input aria-label="Número de identificación" placeholder="Número de identificación" className={fieldCls} style={fieldStyle} />
          <button
            type="submit"
            className="w-full py-3 rounded-xl font-bold tracking-wider uppercase font-display disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10" }}>
            Verificar cuenta
          </button>
        </fieldset>
      </form>
    </div>
  );
}

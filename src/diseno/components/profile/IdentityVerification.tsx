import { useState } from "react";
import { BadgeCheck, Lock } from "lucide-react";
import { COUNTRIES, ID_TYPES, VERIFICATION_THRESHOLD } from "../../data/formOptions";

type Verification = { firstName: string; lastName: string; country: string; idType: string; idNumber: string };

/* ──────────────────────────────────────────────────────────────
   VERIFICACIÓN DE IDENTIDAD — se habilita al superar el umbral de compra
────────────────────────────────────────────────────────────── */
export function IdentityVerification({ totalSpent }: { totalSpent: number }) {
  const [data, setData] = useState<Verification>({ firstName: "", lastName: "", country: "", idType: "", idNumber: "" });
  const [verified, setVerified] = useState<Verification | null>(null);
  const canVerify = totalSpent >= VERIFICATION_THRESHOLD;
  const set = (k: keyof Verification) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setData((d) => ({ ...d, [k]: e.target.value }));

  const fieldCls = "w-full px-4 py-2.5 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2";
  const fieldStyle = { background: "#161b26", border: "1px solid rgba(212,168,67,0.2)", ["--tw-ring-color" as string]: "#d4a843" };

  return (
    <div
      className="rounded-2xl p-6"
      style={{ background: "rgba(16,20,28,0.88)", backdropFilter: "blur(12px)", border: "1px solid rgba(212,168,67,0.18)" }}>
      <h3 className="text-lg font-bold mb-1 flex items-center gap-2" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
        <BadgeCheck className="w-5 h-5" style={{ color: "#d4a843" }} />
        Verificación de identidad
        {verified && (
          <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ background: "rgba(24,165,84,0.15)", color: "#18a554", border: "1px solid rgba(24,165,84,0.35)" }}>
            Verificado
          </span>
        )}
      </h3>

      {verified ? (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 mt-4 text-sm">
          {[
            ["Nombre y apellido", `${verified.firstName} ${verified.lastName}`],
            ["País", verified.country],
            ["Tipo de identificación", verified.idType],
            ["Número de identificación", verified.idNumber],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ) : !canVerify ? (
        <div className="mt-3">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Lock className="w-3 h-3" /> Se habilita al alcanzar ${VERIFICATION_THRESHOLD} en compras (${totalSpent.toFixed(0)} acumulado).
          </p>
          <div className="h-2 rounded-full overflow-hidden mt-2" style={{ background: "#1a1f2e" }}>
            <div className="h-full rounded-full" style={{ width: `${Math.min(100, (totalSpent / VERIFICATION_THRESHOLD) * 100)}%`, background: "#d4a843" }} />
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setVerified({ ...data }); }} className="space-y-3 mt-3">
          <p className="text-xs text-muted-foreground">
            Tu cuenta superó el umbral de compra. Completa tus datos para identificarte como distribuidor verificado.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required aria-label="Nombre" placeholder="Nombre" value={data.firstName} onChange={set("firstName")} className={fieldCls} style={fieldStyle} />
            <input required aria-label="Apellido" placeholder="Apellido" value={data.lastName} onChange={set("lastName")} className={fieldCls} style={fieldStyle} />
            <select required aria-label="País" value={data.country} onChange={set("country")} className={fieldCls} style={fieldStyle}>
              <option value="">País</option>
              {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select required aria-label="Tipo de identificación" value={data.idType} onChange={set("idType")} className={fieldCls} style={fieldStyle}>
              <option value="">Tipo de identificación</option>
              {ID_TYPES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <input required aria-label="Número de identificación" placeholder="Número de identificación" value={data.idNumber} onChange={set("idNumber")} className={fieldCls} style={fieldStyle} />
          <button type="submit"
            className="w-full py-3 rounded-xl font-bold tracking-wider uppercase transition-all hover:brightness-110 active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10", fontFamily: "'Rajdhani', sans-serif" }}>
            Verificar cuenta
          </button>
        </form>
      )}
    </div>
  );
}

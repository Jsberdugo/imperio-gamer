import { Check } from "lucide-react";

import TierIcon from "./TierIcon";
import { TIERS, nivelActual } from "./tiers";

/**
 * 🔌 PENDIENTE DE BACKEND: sistema de niveles. Se muestra tal cual el diseño, pero el nivel
 * sale de `NIVEL_PENDIENTE` (Bronce) y ningún descuento se aplica a los precios.
 */
export function NivelesCard() {
  const tier = nivelActual();
  return (
    <div
      className="rounded-2xl p-6"
      style={{ background: "rgba(16,20,28,0.88)", backdropFilter: "blur(12px)", border: "1px solid rgba(212,168,67,0.18)" }}>
      <h3 className="text-lg font-bold mb-1 font-display">Sistema de Niveles</h3>
      <p className="text-xs text-muted-foreground mb-5">
        Próximamente: por ahora todas las cuentas parten del primer nivel.
      </p>
      <div className="space-y-3">
        {TIERS.map((t, i) => {
          const isActive = t.name === tier.name;
          const isPast = TIERS.indexOf(t) < TIERS.indexOf(tier);
          return (
            <div
              key={t.name}
              className="flex gap-4 p-4 rounded-xl"
              style={{
                background: isActive ? t.bg : "rgba(255,255,255,0.02)",
                border: `1px solid ${isActive ? t.border : "rgba(255,255,255,0.06)"}`,
                opacity: !isActive && !isPast ? 0.55 : 1,
              }}>
              <div className="shrink-0 flex flex-col items-center gap-1 pt-0.5">
                <TierIcon tier={t} size={24} />
                {i < TIERS.length - 1 && (
                  <div
                    className="w-px flex-1 mt-2"
                    style={{ background: isActive || isPast ? t.color + "44" : "rgba(255,255,255,0.08)", minHeight: "12px" }}
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="font-bold font-display" style={{ color: t.color }}>
                    {t.name}
                  </span>
                  <span className="text-xs text-muted-foreground">{t.label}</span>
                  {isActive && (
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: t.bg, color: t.color, border: `1px solid ${t.border}` }}>
                      Nivel actual
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground ml-auto">
                    {t.max === Infinity ? `$${t.min}+` : `$${t.min}–$${t.max}`}
                  </span>
                </div>
                <ul className="space-y-0.5">
                  {t.perks.map((p) => (
                    <li key={p} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Check className="w-3 h-3 shrink-0" style={{ color: isPast || isActive ? t.color : "#4a4f60" }} />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

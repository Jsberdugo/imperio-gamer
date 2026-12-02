import { memo } from "react";
import { Clock3, Crown, Wrench } from "lucide-react";
import { CoinCanvas } from "./imperio/CoinCanvas";

type Props = {
  title?: string;
  description?: string;
  /** Solo se pinta si el panel lo cargó: nada de tiempos inventados. */
  etaText?: string;
};

/**
 * Pantalla de mantenimiento. La monta `MaintenanceGate` con el texto que escribió el
 * admin; los textos por defecto no prometen ni plazos ni resultados.
 */
function MaintenanceNotice({
  title = "Estamos en mantenimiento",
  description = "La tienda no está disponible en este momento. Vuelve a intentarlo más tarde.",
  etaText,
}: Props) {
  return (
    <section className="relative min-h-screen w-full bg-[#090b0f] flex items-center justify-center px-4 py-10 overflow-hidden">
      <CoinCanvas />
      <div className="fixed inset-0 z-10 pointer-events-none" style={{ background: "rgba(9,11,15,0.72)" }} />
      <div className="relative z-20 w-full max-w-2xl overflow-hidden rounded-3xl border border-[#d4a843]/40 bg-gradient-to-b from-[#10141c] via-[#10141c] to-[#090b0f] shadow-[0_0_50px_rgba(212,168,67,0.2)]">
        <div className="h-1 w-full bg-gradient-to-r from-[#d4a843] to-[#a07020]" />

        <div className="p-6 sm:p-10 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#d4a843]/40 bg-[#161b26] shadow-lg">
            <Wrench className="h-8 w-8 text-[#d4a843]" />
          </div>

          <p className="mb-2 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#d4a843]">
            <Crown className="h-4 w-4" />
            <span className="font-display">Imperio Gamer</span>
          </p>

          <h1 className="text-2xl sm:text-4xl font-black leading-tight text-white">
            {title}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#f0ede6]/80 whitespace-pre-line">
            {description}
          </p>

          {etaText && (
            <div className="mt-8 flex justify-center">
              <div className="flex items-center gap-4 rounded-2xl border border-[#d4a843]/15 bg-[#090b0f] px-5 py-4 text-left">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#d4a843]/15 text-[#d4a843]">
                  <Clock3 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-[#f0ede6]/50">
                    Tiempo estimado
                  </p>
                  <p className="text-base font-semibold text-white">{etaText}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default memo(MaintenanceNotice);

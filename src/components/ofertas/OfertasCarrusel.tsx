// "Ofertas del momento": el carrusel del home.
//
// ⚠️ Se oculta SOLO si no hay ninguna oferta vigente: nada de un hueco vacío ni de un
// "no hay ofertas" que ocupe media pantalla.
//
// ⚠️ Las ofertas PERSONALES solo llegan con sesión iniciada, y el backend ya decide
// cuáles: acá no se filtra por cliente (si se filtrara en el navegador, bastaría con
// tocar el front para ver el descuento de otro).

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Tag } from "lucide-react";

import {
  countdownLabel,
  getPublicOffers,
  offerBadgeLabel,
  toNum,
  type PublicOffer,
} from "../../lib/offers";
import { toSlug } from "../../lib/utils";
import { useAhora } from "./OfertaUI";

const fmt = (n: number) =>
  n.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export function OfertasCarrusel() {
  const navigate = useNavigate();
  const [ofertas, setOfertas] = useState<PublicOffer[]>([]);
  const ahora = useAhora(ofertas.length > 0);

  const carril = useRef<HTMLDivElement | null>(null);
  const [puedeIzq, setPuedeIzq] = useState(false);
  const [puedeDer, setPuedeDer] = useState(false);

  useEffect(() => {
    let vivo = true;
    getPublicOffers()
      .then((o) => {
        if (vivo) setOfertas(o);
      })
      // Silencioso: el carrusel es un extra. Si no carga, el home sigue igual.
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, []);

  /**
   * Las flechas solo se renderizan si de verdad hay a dónde desplazarse.
   *
   * ⚠️ Con una sola tarjeta no hay flechas: en el árbol original estaban siempre y
   * tapaban la tarjeta.
   */
  const sincronizar = () => {
    const el = carril.current;
    if (!el) return;
    setPuedeIzq(el.scrollLeft > 4);
    setPuedeDer(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    const el = carril.current;
    if (!el) return;
    sincronizar();
    el.addEventListener("scroll", sincronizar);
    const ro = new ResizeObserver(sincronizar);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", sincronizar);
      ro.disconnect();
    };
  }, [ofertas.length]);

  if (!ofertas.length) return null;

  const mover = (dir: -1 | 1) => {
    const el = carril.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.8), behavior: "smooth" });
  };

  const irA = (o: PublicOffer) => {
    const ej = o.ejemplo;
    if (!ej) return;
    if (ej.esRecarga) {
      navigate("/recargas");
      return;
    }
    if (ej.grupo) {
      navigate(`/comprar/${toSlug(ej.grupo)}`);
      return;
    }
    navigate("/catalog");
  };

  return (
    <section className="py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center gap-2">
          <Tag className="h-5 w-5 text-[#d4a843]" />
          <h2 className="text-xl font-black tracking-tight text-white">Ofertas del momento</h2>
        </div>

        {/* El carril tiene su propio padding para que las flechas vivan en un carril
            aparte y no pisen las tarjetas. */}
        <div className="relative md:px-10">
          {puedeIzq && (
            <button
              type="button"
              aria-label="Ver ofertas anteriores"
              onClick={() => mover(-1)}
              className="absolute left-0 top-1/2 z-10 hidden -translate-y-1/2 rounded-full
                border border-[#d4a843]/25 bg-[#10141c] p-1.5 text-[#d4a843] md:block">
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          {puedeDer && (
            <button
              type="button"
              aria-label="Ver más ofertas"
              onClick={() => mover(1)}
              className="absolute right-0 top-1/2 z-10 hidden -translate-y-1/2 rounded-full
                border border-[#d4a843]/25 bg-[#10141c] p-1.5 text-[#d4a843] md:block">
              <ChevronRight className="h-5 w-5" />
            </button>
          )}

          <div
            ref={carril}
            className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none]
              [&::-webkit-scrollbar]:hidden">
            {ofertas.map((o) => {
              const ej = o.ejemplo;
              const lista = ej ? toNum(ej.precioLista) : 0;
              const final = ej?.precioFinalUnidad != null ? toNum(ej.precioFinalUnidad) : null;
              // ⚠️ Una oferta que todavía no arrancó se anuncia como "Empieza en…": es
              // promoción, no un precio que ya se pueda pagar.
              const cuenta = o.empiezaEnFuturo
                ? countdownLabel(o.desde, ahora)
                : countdownLabel(o.hasta, ahora);

              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => irA(o)}
                  className="min-w-[240px] max-w-[280px] shrink-0 rounded-2xl border
                    border-[#d4a843]/20 bg-[#161b26]/90 p-4 text-left transition-colors
                    hover:border-[#d4a843]/50">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-md bg-emerald-500/15
                      px-2 py-0.5 text-xs font-semibold text-emerald-300
                      ring-1 ring-emerald-500/30">
                      {offerBadgeLabel(o)}
                    </span>
                    {o.empiezaEnFuturo && (
                      <span className="text-xs text-white/50">Próximamente</span>
                    )}
                  </div>

                  <p className="truncate font-semibold text-white" title={o.titulo}>
                    {o.titulo}
                  </p>

                  {ej && (
                    <p className="mt-1 truncate text-sm text-white/70" title={ej.nombre}>
                      {ej.nombre}
                    </p>
                  )}

                  {ej && final != null && final < lista && (
                    <p className="mt-2 text-sm">
                      <span className="text-white/40 line-through">${fmt(lista)}</span>{" "}
                      <span className="font-semibold text-emerald-300">${fmt(final)}</span>
                    </p>
                  )}

                  <p className="mt-2 text-xs text-white/50">
                    {cuenta
                      ? o.empiezaEnFuturo
                        ? `Empieza en ${cuenta}`
                        : `Termina en ${cuenta}`
                      : "Sin fecha de fin"}
                    {o.stockRestante != null ? ` · ${o.stockRestante} usos` : ""}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default OfertasCarrusel;

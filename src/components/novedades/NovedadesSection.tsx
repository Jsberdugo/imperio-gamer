import { ExternalLink, Newspaper } from "lucide-react";
import { Link } from "react-router-dom";
import { usePublicNews } from "../../hooks/usePublicNews";
import { enlaceDeNoticia, type NewsPublic } from "../../lib/news";

function formatDateTime(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: "—", time: "" };
  return {
    date: d.toLocaleDateString("es-VE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    time: d.toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" }),
  };
}

/**
 * ⚠️ El enlace sale del panel: es texto libre que cargó un master. Llega ya filtrado
 * por `enlaceDeNoticia` (solo http/https) y se abre en pestaña nueva con
 * `noopener,noreferrer`, para no darle acceso a la ventana de la tienda.
 */
function abrir(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

export function NewsCard({ news }: { news: NewsPublic }) {
  const { date, time } = formatDateTime(news.publishFrom);

  // 🔴 Si el enlace no sirve (no es http/https), la tarjeta NO se pinta como enlace:
  // una tarjeta con cursor de mano que al tocarla no hace nada se lee como una falla.
  const enlace = enlaceDeNoticia(news);

  return (
    <article
      role={enlace ? "link" : undefined}
      tabIndex={enlace ? 0 : undefined}
      onClick={enlace ? () => abrir(enlace) : undefined}
      onKeyDown={
        enlace
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                abrir(enlace);
              }
            }
          : undefined
      }
      className={`group overflow-hidden rounded-2xl border border-[#d4a843]/20 bg-[#161b26]/90
        transition-colors ${
          enlace
            ? "cursor-pointer hover:border-[#d4a843]/50 focus:outline-none focus:ring-2 focus:ring-[#d4a843]/60"
            : ""
        }`}
    >
      <div className="relative aspect-[1080/600] w-full overflow-hidden bg-[#090b0f]">
        {/* Fondo decorativo: la misma imagen ampliada y desenfocada, para que una
            imagen vertical no deje dos franjas negras. */}
        <img
          src={news.imagenPromo}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl"
          loading="lazy"
        />
        {/* La imagen ENTERA, sea vertical o apaisada: no se recorta. */}
        <img
          src={news.imagenPromo}
          alt={news.titulo}
          className="relative h-full w-full object-contain transition-transform
            duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      <div className="p-4">
        <h3 className="line-clamp-2 text-base font-bold text-white">{news.titulo}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-white/70">{news.descripcion}</p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-xs text-white/50">
            {date}
            {time ? ` · ${time}` : ""}
          </span>
          {enlace && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#d4a843]">
              Ver más
              <ExternalLink className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

/**
 * Sección "Últimas novedades" del home.
 *
 * ⚠️ **Se oculta sola si no hay noticias publicadas** (y mientras carga): una sección
 * vacía con su título se lee como que la tienda está rota. Por eso no hay estado
 * "todavía no hay novedades" acá — ese sí existe en la página `/novedades`, donde el
 * cliente llegó a propósito.
 */
export function NovedadesSection({ limite = 3 }: { limite?: number }) {
  const { items, loading, hasNews } = usePublicNews();

  if (loading || !hasNews) return null;

  const visibles = items.slice(0, limite);
  const hayMas = items.length > visibles.length;

  return (
    <section className="py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Newspaper className="h-5 w-5 text-[#d4a843]" />
            <h2 className="text-xl font-black tracking-tight text-white">Últimas novedades</h2>
          </div>

          {hayMas && (
            <Link
              to="/novedades"
              className="text-sm font-semibold text-[#d4a843] transition-colors
                hover:text-[#f0d58a]"
            >
              Ver todas
            </Link>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((n) => (
            <NewsCard key={n.id} news={n} />
          ))}
        </div>
      </div>
    </section>
  );
}

import { Newspaper } from "lucide-react";
import { usePublicNews } from "../hooks/usePublicNews";
import { NewsCard } from "../components/novedades/NovedadesSection";

/**
 * Página de novedades. A diferencia de la sección del home, acá SÍ hay estado vacío y
 * estado de error: el cliente llegó a propósito, así que una pantalla en blanco sin
 * explicación se lee como una falla de la tienda.
 */
export function Novedades() {
  const { items, loading, error, hasNews } = usePublicNews();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-2">
        <Newspaper className="h-6 w-6 text-[#d4a843]" />
        <h1 className="text-xl font-black tracking-tight text-white sm:text-2xl">Novedades</h1>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-[#d4a843]/20 bg-[#10141c]"
            >
              <div className="aspect-[1080/600] w-full animate-pulse bg-white/5" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded bg-white/5" />
                <div className="h-3 w-full animate-pulse rounded bg-white/5" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-white/5" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[#d4a843]/20 bg-[#10141c] p-6 text-center">
          <p className="text-white/70">{error}</p>
        </div>
      ) : !hasNews ? (
        <div className="rounded-xl border border-[#d4a843]/20 bg-[#10141c] p-6 text-center">
          <p className="text-white/70">
            Por ahora no hay novedades publicadas.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((n) => (
            <NewsCard key={n.id} news={n} />
          ))}
        </div>
      )}
    </div>
  );
}

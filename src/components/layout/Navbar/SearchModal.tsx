import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2, Search, X } from "lucide-react";

import { toSlug } from "../../../lib/utils";
import { getAvailableProducts, type Product } from "../../../lib/products";
import { buscarEnCatalogo } from "../../../lib/busquedaCatalogo";
import { esMantenimiento, getApiError } from "../../../lib/http";
import { PrecioConOferta, useAhora } from "../../ofertas/OfertaUI";

/**
 * Buscador global del navbar: encuentra un juego o un paquete desde cualquier pantalla.
 *
 * El catálogo se pide **al abrir el buscador**, no al montar el navbar: así no le cuesta
 * una petición a cada carga de página a quien nunca lo usa. Se cachea en memoria del
 * módulo 5 minutos, de modo que abrirlo varias veces seguidas no repite la consulta.
 *
 * ⚠️ Es UNA sola petición (`/products/disponibles`), no la del catálogo, que pide los
 * grupos y después los productos de cada uno.
 */

const TTL_MS = 5 * 60 * 1000;

let cache: { productos: Product[]; at: number } | null = null;

async function cargarCatalogo(): Promise<Product[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.productos;

  const productos = await getAvailableProducts();
  cache = { productos, at: Date.now() };
  return productos;
}

interface SearchModalProps {
  onDismiss: () => void;
}

export function SearchModal({ onDismiss }: SearchModalProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);
  const ahora = useAhora();

  // Si la ruta cambia por debajo (una sesion que vence y manda al login, por ejemplo),
  // el buscador se cierra: si no, queda como un overlay tapando la pantalla a la que se
  // acaba de llegar. Elegir un resultado ya cierra por su cuenta, antes de navegar.
  const rutaAlAbrir = useRef(location.pathname);
  useEffect(() => {
    if (location.pathname !== rutaAlAbrir.current) onDismiss();
  }, [location.pathname, onDismiss]);

  const [termino, setTermino] = useState("");
  const [productos, setProductos] = useState<Product[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;

    (async () => {
      try {
        const data = await cargarCatalogo();
        if (cancelado) return;
        setError(null);
        setProductos(data);
      } catch (err) {
        if (cancelado) return;
        setProductos([]);
        setError(
          esMantenimiento(err)
            ? "La tienda está en mantenimiento."
            : getApiError(err).message || "No se pudo cargar el catálogo.",
        );
      } finally {
        if (!cancelado) setCargando(false);
      }
    })();

    return () => {
      cancelado = true;
    };
  }, []);

  // Escape cierra, y el fondo no scrollea mientras el buscador está abierto.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDismiss();
    };

    document.addEventListener("keydown", onKey);

    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    inputRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflowPrevio;
    };
  }, [onDismiss]);

  const resultados = useMemo(
    () => buscarEnCatalogo(productos, termino),
    [productos, termino],
  );

  const totalPaquetes = resultados.reduce((acc, r) => acc + r.paquetes.length, 0);
  const buscando = termino.trim().length > 0;

  const irAlPaquete = (juego: string, producto: Product) => {
    // Cerrar ANTES de navegar: si no, el buscador queda tapando la pantalla de destino.
    onDismiss();
    navigate(`/comprar/${toSlug(juego)}`, {
      state: { productoId: producto.id },
    });
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center bg-black/80 backdrop-blur-md p-4 pt-20 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label="Buscar en el catálogo"
      onClick={onDismiss}>
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#FFD700]/40 bg-gradient-to-b from-[#2B070C] via-[#220409] to-[#1A0407] shadow-[0_0_50px_rgba(255,215,0,0.2)]"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-white/10 p-4">
          <Search className="h-5 w-5 shrink-0 text-[#FFD700]" />
          <input
            ref={inputRef}
            type="text"
            value={termino}
            onChange={(e) => setTermino(e.target.value)}
            placeholder="Buscar juego o paquete…"
            className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/40
              focus:outline-none"
          />
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cerrar buscador"
            className="shrink-0 text-white/50 transition-colors hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {cargando ? (
            <p className="flex items-center gap-2 text-sm text-white/60">
              <Loader2 className="h-4 w-4 animate-spin" />
              Cargando el catálogo…
            </p>
          ) : error ? (
            <p className="text-sm text-white/70">{error}</p>
          ) : !buscando ? (
            <p className="text-sm text-white/50">
              Escribe el nombre de un juego o de un paquete.
            </p>
          ) : resultados.length === 0 ? (
            <p className="text-sm text-white/70">
              No encontramos nada para “{termino.trim()}”.
            </p>
          ) : (
            <>
              <p className="mb-3 text-xs text-[#E2E8F0]/60">
                {totalPaquetes} paquete{totalPaquetes === 1 ? "" : "s"} en{" "}
                {resultados.length} juego{resultados.length === 1 ? "" : "s"}
              </p>

              <div className="space-y-4">
                {resultados.map(({ juego, paquetes }) => (
                  <div key={juego || "__sin_juego__"}>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#FFD700]/80">
                      {juego || "Sin juego"}
                    </p>

                    <ul className="space-y-2">
                      {paquetes.map((p) => (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => irAlPaquete(juego, p)}
                            className="flex w-full items-center justify-between gap-3 rounded-xl
                              border border-white/10 bg-[#1A0407] px-4 py-3 text-left
                              transition-colors hover:border-[#FFD700]/50 hover:bg-[#330A10]">
                            <span className="min-w-0 truncate text-sm text-white">
                              {p.nombre}
                            </span>
                            <PrecioConOferta
                              precio={p.precio}
                              oferta={p.oferta}
                              nowMs={ahora}
                              className="shrink-0 text-sm font-mono text-[#FFD700]"
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Imports relativos a propósito: este hook se mantiene igual al de las tiendas del
// árbol original, que no tienen configurado el alias "@/".
import { useEffect, useState } from "react";
import { getPublicNews, type NewsPublic } from "../lib/news";

// Caché de módulo: navbar + home + página comparten un solo fetch (TTL 5 min).
let cache: { at: number; items: NewsPublic[] } | null = null;
const TTL_MS = 5 * 60 * 1000;

function sortByPublishFromDesc(items: NewsPublic[]): NewsPublic[] {
  return [...items].sort((a, b) => {
    const ta = new Date(a.publishFrom).getTime() || 0;
    const tb = new Date(b.publishFrom).getTime() || 0;
    return tb - ta;
  });
}

export function usePublicNews() {
  const [items, setItems] = useState<NewsPublic[]>(cache?.items ?? []);
  const [loading, setLoading] = useState(!cache);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fresh = cache && Date.now() - cache.at < TTL_MS && reloadKey === 0;
    if (fresh) {
      setItems(cache!.items);
      setLoading(false);
      return;
    }

    setLoading(true);
    getPublicNews()
      .then((data) => {
        const sorted = sortByPublishFromDesc(data);
        cache = { at: Date.now(), items: sorted };
        if (!cancelled) {
          setItems(sorted);
          setError(null);
        }
      })
      .catch(() => {
        // ⚠️ Falla en silencio para el visitante: las novedades son contenido
        // accesorio y una tienda en mantenimiento responde 503 a todo lo público.
        if (!cancelled) setError("No se pudieron cargar las novedades.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const reload = () => {
    cache = null;
    setReloadKey((k) => k + 1);
  };

  return { items, loading, error, reload, hasNews: items.length > 0 };
}

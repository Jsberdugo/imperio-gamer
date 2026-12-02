// src/lib/tienda.ts
// Config pública de la tienda (branding + feature flags) resuelta por X-Tienda/dominio.
// GamerVault no usa react-query: fetch cacheado a nivel módulo + hook con useState.
import { useEffect, useState } from "react";
import { publicClient } from "./http";

export interface TiendaFeatures {
  /** La tienda usa saldo/billetera (pago CXC + balance visible). */
  saldoEnabled: boolean;
  /** Binance Pay disponible como método de pago. */
  binancePayEnabled: boolean;
  /** Recarga de saldo desde la página disponible. */
  recargaSaldoEnabled: boolean;
  /** Registro público de clientes (formulario + alta por Google). */
  registroPublicoEnabled: boolean;
}

/** Mantenimiento de ESTA tienda. Lo enciende un master desde el admin. */
export interface TiendaMantenimiento {
  activo: boolean;
  titulo: string | null;
  mensaje: string | null;
  eta: string | null;
}

/** Fallback conservador si el backend no manda flags (tiendas viejas): todo prendido. */
export const DEFAULT_FEATURES: TiendaFeatures = {
  saldoEnabled: true,
  binancePayEnabled: true,
  recargaSaldoEnabled: true,
  registroPublicoEnabled: true,
};

let cache: TiendaFeatures | null = null;
let inflight: Promise<TiendaFeatures> | null = null;

/** GET /config — features de la tienda activa. Cacheado (una sola llamada). */
export function fetchTiendaFeatures(): Promise<TiendaFeatures> {
  if (cache) return Promise.resolve(cache);
  if (inflight) return inflight;
  inflight = publicClient
    .get("/config")
    .then((res) => {
      // `/config` responde el objeto crudo (sin wrapper `{ data }`); toleramos ambos.
      const body = res.data as any;
      const data = body?.data ?? body;
      const f: TiendaFeatures = { ...DEFAULT_FEATURES, ...(data?.features ?? {}) };
      cache = f;
      return f;
    })
    .catch(() => DEFAULT_FEATURES);
  return inflight;
}

/**
 * Estado de mantenimiento. A diferencia de las features NO se cachea: se consulta
 * cada tanto para que la tienda se cierre y se reabra sola sin recargar la página.
 *
 * Si la petición falla NO se asume mantenimiento: eso convertiría cualquier corte de
 * red en una tienda cerrada. Quien corta de verdad es el backend con su 503.
 */
export async function fetchMantenimiento(): Promise<TiendaMantenimiento> {
  try {
    const res = await publicClient.get("/config");
    const body = res.data as any;
    const data = body?.data ?? body;
    const m = data?.mantenimiento ?? {};

    return {
      activo: m?.activo === true,
      titulo: m?.titulo ?? null,
      mensaje: m?.mensaje ?? null,
      eta: m?.eta ?? null,
    };
  } catch {
    return { activo: false, titulo: null, mensaje: null, eta: null };
  }
}

/** En mantenimiento se pregunta seguido, para reabrir apenas se apague. */
const POLL_CERRADA_MS = 60 * 1000;
/** Abierta, alcanza con mirar de vez en cuando. */
const POLL_ABIERTA_MS = 5 * 60 * 1000;

/** Hook: estado de mantenimiento, con reintento periódico. */
export function useMantenimiento(): TiendaMantenimiento | null {
  const [estado, setEstado] = useState<TiendaMantenimiento | null>(null);

  useEffect(() => {
    let alive = true;
    let timer: number | undefined;

    const tick = async () => {
      const data = await fetchMantenimiento();
      if (!alive) return;

      setEstado(data);
      timer = window.setTimeout(
        () => void tick(),
        data.activo ? POLL_CERRADA_MS : POLL_ABIERTA_MS,
      );
    };

    void tick();

    return () => {
      alive = false;
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  return estado;
}

/** Hook: feature flags de la tienda (todo-prendido mientras carga). */
export function useTiendaFeatures(): TiendaFeatures {
  const [features, setFeatures] = useState<TiendaFeatures>(
    cache ?? DEFAULT_FEATURES,
  );
  useEffect(() => {
    let alive = true;
    fetchTiendaFeatures().then((f) => {
      if (alive) setFeatures(f);
    });
    return () => {
      alive = false;
    };
  }, []);
  return features;
}

// ─────────────────────────── Redes sociales de la tienda ───────────────────────────

/**
 * Una red publicada de esta tienda. Viaja en `GET /config` con `plataforma` y `url` y
 * nada más: `dispo` y `orden` son controles del panel y el backend no los publica.
 */
export interface RedSocial {
  plataforma: string;
  url: string;
}

let cacheRedes: RedSocial[] | null = null;
let inflightRedes: Promise<RedSocial[]> | null = null;

/**
 * Las redes de la tienda. Cacheado a nivel módulo, igual que las features: una sola
 * llamada por carga, la compartan los componentes que la compartan.
 *
 * 🔴 **Falla a `[]`**, nunca lanza. Dos casos, y los dos terminan igual: si `/config` no
 * responde, el footer se dibuja sin redes; y si el backend todavía es viejo y no manda el
 * campo, lo mismo. Así la web nueva contra el backend viejo se ve como hoy en vez de
 * romperse.
 */
export function fetchRedes(): Promise<RedSocial[]> {
  if (cacheRedes) return Promise.resolve(cacheRedes);
  if (inflightRedes) return inflightRedes;
  inflightRedes = publicClient
    .get("/config")
    .then((res) => {
      const body = res.data as any;
      const data = body?.data ?? body;
      const redes: RedSocial[] = Array.isArray(data?.redes) ? data.redes : [];
      cacheRedes = redes;
      return redes;
    })
    .catch(() => []);
  return inflightRedes;
}

/** Hook: las redes de la tienda (vacío mientras carga, y vacío si no hay). */
export function useRedes(): RedSocial[] {
  const [redes, setRedes] = useState<RedSocial[]>(cacheRedes ?? []);
  useEffect(() => {
    let alive = true;
    fetchRedes().then((r) => {
      if (alive) setRedes(r);
    });
    return () => {
      alive = false;
    };
  }, []);
  return redes;
}

/**
 * El WhatsApp de la tienda, o `null`.
 *
 * 🔴 Es la UNICA fuente del WhatsApp de la web: el footer, los 2 enlaces del navbar y el
 * botón flotante salen de acá. Antes cada uno tenía el número escrito a mano —y era un
 * número de relleno—, así que cambiarlo exigía tocar código y desplegar.
 *
 * ⚠️ `WHATSAPP` (el chat) y no `CANAL_WA` (el canal de difusión): son dos plataformas
 * distintas del catálogo y solo la primera es un chat al que escribirle.
 */
export function useWhatsapp(): string | null {
  const redes = useRedes();
  return redes.find((r) => r.plataforma === "WHATSAPP")?.url ?? null;
}

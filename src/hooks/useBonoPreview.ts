// src/hooks/useBonoPreview.ts
//
// "¿Cuánto bono me tocaría si recargo este monto?", mientras el cliente teclea.
//
// ⚠️ **No es autoridad.** El bono se recalcula en el servidor al acreditar, bajo el lock
// del saldo. Esto es lo que se le MUESTRA, y sale de la misma función que acredita para que
// no pueda prometer un número y entregar otro.
//
// ⚠️ Debounce + `AbortController`: sin el abort, una respuesta vieja pisa a la nueva y la
// pantalla promete un bono que no corresponde al monto que está escrito.
//
// ⚠️ Falla EN SILENCIO: si la consulta no responde, no hay bono que mostrar y la recarga
// sigue funcionando igual. Un toast de error por una previa informativa, disparado por
// cada tecla, sería peor que no mostrarla.

import { useEffect, useState } from "react";

import { previewBono, type PreviaBono } from "../lib/tokenRecharges";

const DEBOUNCE_MS = 350;

export function useBonoPreview(monto: string, habilitado = true) {
  const [previa, setPrevia] = useState<PreviaBono | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const n = Number(monto);
    if (!habilitado || !Number.isFinite(n) || n <= 0) {
      setPrevia(null);
      setCargando(false);
      return;
    }

    const ac = new AbortController();
    setCargando(true);

    const t = setTimeout(() => {
      previewBono(monto, { signal: ac.signal })
        .then((p) => {
          if (!ac.signal.aborted) setPrevia(p);
        })
        .catch(() => {
          // Sin bono que mostrar. Ver el comentario de la cabecera.
          if (!ac.signal.aborted) setPrevia(null);
        })
        .finally(() => {
          if (!ac.signal.aborted) setCargando(false);
        });
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(t);
      ac.abort();
    };
  }, [monto, habilitado]);

  return { previa, cargando };
}

export default useBonoPreview;

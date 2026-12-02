// src/hooks/useIdVerification.ts
//
// Verificación del ID del jugador antes de comprar una recarga directa.
//
// 🔴 Para qué sirve de verdad: pagando con saldo, el backend descuenta ANTES de hablar
// con el proveedor, y si la recarga no se completa **el reintegro es manual**. Un ID mal
// escrito cuesta dinero y trabajo. Verificar antes es barato; equivocarse, no.
//
// ⚠️ Quien decide si la compra se corta es el BACKEND (el switch de la tienda). Esto es
// la cara visible: avisa, muestra el nick y bloquea el botón para no mandar algo que el
// backend va a rechazar.

import { useCallback, useEffect, useRef, useState } from "react";

import {
  verificarCuenta,
  type VerificacionCuenta,
} from "../lib/directRecharges";
import { getApiError } from "../lib/http";

export interface EstadoVerificacion {
  /** El ID que se verificó. Si el escrito cambia, esta verificación ya no vale. */
  idVerificado: string | null;
  resultado: VerificacionCuenta | null;
  verificando: boolean;
  error: string | null;
}

const VACIO: EstadoVerificacion = {
  idVerificado: null,
  resultado: null,
  verificando: false,
  error: null,
};

export function useIdVerification(productoId: string | null) {
  const [estado, setEstado] = useState<EstadoVerificacion>(VACIO);
  const ctrlRef = useRef<AbortController | null>(null);

  // Cambiar de producto invalida todo: el mismo ID puede existir en un juego y no en
  // otro.
  useEffect(() => {
    ctrlRef.current?.abort();
    setEstado(VACIO);
  }, [productoId]);

  const verificar = useCallback(
    async (playerId: string) => {
      const id = playerId.trim();
      if (!productoId || !id) return;

      ctrlRef.current?.abort();
      const ctrl = new AbortController();
      ctrlRef.current = ctrl;

      setEstado({
        idVerificado: null,
        resultado: null,
        verificando: true,
        error: null,
      });

      try {
        const res = await verificarCuenta(productoId, id, {
          signal: ctrl.signal,
        });
        if (ctrl.signal.aborted) return;

        setEstado({
          idVerificado: id,
          resultado: res,
          verificando: false,
          error: null,
        });
      } catch (err) {
        if (ctrl.signal.aborted) return;

        setEstado({
          idVerificado: null,
          resultado: null,
          verificando: false,
          error:
            getApiError(err).message || "No se pudo verificar el ID ahora.",
        });
      }
    },
    [productoId],
  );

  /**
   * ⚠️ Al cambiar el ID escrito se DESCARTA la verificación anterior. Sin esto queda un
   * nick viejo pegado a un ID nuevo, que es peor que no verificar: dice que está bien
   * una cuenta que nadie comprobó.
   */
  const olvidarSiCambio = useCallback((idActual: string) => {
    setEstado((prev) =>
      prev.idVerificado && prev.idVerificado !== idActual.trim() ? VACIO : prev,
    );
  }, []);

  useEffect(() => () => ctrlRef.current?.abort(), []);

  return { ...estado, verificar, olvidarSiCambio };
}

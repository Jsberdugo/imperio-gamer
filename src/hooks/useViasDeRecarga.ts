// src/hooks/useViasDeRecarga.ts
//
// ¿Hay ALGUNA vía aceptada para recargar saldo? Lo usan el navbar, el home y el perfil
// para decidir si ofrecen «Recargar saldo».
//
// Mira las TRES vías (Binance, pago reportado y WhatsApp), igual que `useRecargaSaldo`:
// ofrecer el acceso mirando solo una dejaría vías inalcanzables, o un botón que rebota.
//
// - Solo se pregunta con sesión: las dos configs son rutas de cliente y darían 401.
// - Cada config falla CERRADO: sin saber si una vía está abierta no se cuenta como vía.
// - Se vuelve a pedir al entrar o salir (`auth:changed`) y al vencer la sesión.
import { useEffect, useState } from "react";

import { AUTH_EXPIRED_EVENT } from "../lib/authEvents";
import { getPagoReportadoConfig } from "../lib/pagosReportados";
import { viasDeRecarga, type ViasDeRecarga } from "../lib/recargaSaldo";
import { isAuthenticated } from "../lib/session";
import { useTiendaFeatures } from "../lib/tienda";
import {
  getTokenRechargeConfig,
  type TokenRechargeConfig,
} from "../lib/tokenRecharges";

interface Configs {
  binance: TokenRechargeConfig | null;
  reportado: boolean | null;
}

const TTL_MS = 60_000;

let cache: { at: number; configs: Configs } | null = null;
let enCurso: Promise<Configs> | null = null;

function cargarConfigs(): Promise<Configs> {
  if (cache && Date.now() - cache.at < TTL_MS) return Promise.resolve(cache.configs);
  if (enCurso) return enCurso;

  enCurso = Promise.all([
    // Falla CERRADO: una config que no llegó no abre ninguna vía.
    getTokenRechargeConfig().catch(() => ({ dispo: false }) as TokenRechargeConfig),
    getPagoReportadoConfig()
      .then((c) => !!c?.dispo)
      .catch(() => false),
  ])
    .then(([binance, reportado]) => {
      const configs = { binance, reportado };
      cache = { at: Date.now(), configs };
      return configs;
    })
    .finally(() => {
      enCurso = null;
    });

  return enCurso;
}

const SIN_VIAS = viasDeRecarga(null, false, false, false);

export function useViasDeRecarga(): ViasDeRecarga {
  const features = useTiendaFeatures();
  const [conSesion, setConSesion] = useState(isAuthenticated);
  const [configs, setConfigs] = useState<Configs | null>(null);
  // Cambia con cada entrada o salida: obliga a pedir de nuevo.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const alCambiar = () => {
      cache = null;
      setConfigs(null);
      setConSesion(isAuthenticated());
      setVersion((v) => v + 1);
    };
    window.addEventListener("auth:changed", alCambiar);
    window.addEventListener(AUTH_EXPIRED_EVENT, alCambiar);
    return () => {
      window.removeEventListener("auth:changed", alCambiar);
      window.removeEventListener(AUTH_EXPIRED_EVENT, alCambiar);
    };
  }, []);

  useEffect(() => {
    if (!conSesion) return;
    let vivo = true;
    void cargarConfigs().then((c) => {
      if (vivo) setConfigs(c);
    });
    return () => {
      vivo = false;
    };
  }, [conSesion, version]);

  if (!conSesion) return SIN_VIAS;
  return viasDeRecarga(
    configs?.binance ?? null,
    configs?.reportado ?? false,
    features.recargaSaldoEnabled,
    features.binancePayEnabled,
  );
}

// src/components/MaintenanceGate.tsx
import type { ReactNode } from "react";
import MaintenanceNotice from "./MaintenanceNotice";
import { useMantenimiento } from "../lib/tienda";

/**
 * Tapa la tienda entera cuando el admin la pone en mantenimiento.
 *
 * Ojo con la diferencia: el `MaintenanceNotice` que sale del `catch` de la carga de
 * productos es un fallback de ERROR (el backend no respondió). Éste es el
 * mantenimiento de verdad, y por eso muestra el texto que escribió el admin.
 *
 * Mientras no se sabe, se muestra la tienda: bloquear cada visita esperando una
 * consulta extra sale caro para el caso normal, y en mantenimiento lo único que pasa
 * es que la tienda se ve medio segundo antes de que llegue la respuesta — sus propias
 * peticiones ya vienen con 503 de todas formas.
 */
export default function MaintenanceGate({ children }: { children: ReactNode }) {
  const estado = useMantenimiento();

  if (!estado?.activo) return <>{children}</>;

  return (
    <MaintenanceNotice
      title={estado.titulo ?? undefined}
      description={estado.mensaje ?? undefined}
      etaText={estado.eta ?? undefined}
    />
  );
}

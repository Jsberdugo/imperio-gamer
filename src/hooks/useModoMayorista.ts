// src/hooks/useModoMayorista.ts
//
// 🔌 PENDIENTE DE BACKEND. Solo la parte visual del interruptor: NO cambia ningún precio
// (el precio de cada cliente lo manda el backend).
import { useSyncExternalStore } from "react";

type Estado = { activo: boolean; transicion: "activating" | "deactivating" | null };

let estado: Estado = { activo: false, transicion: null };
const oyentes = new Set<() => void>();

function cambiar(e: Estado) {
  estado = e;
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  oyentes.add(f);
  return () => {
    oyentes.delete(f);
  };
}

/** Reemplazar por el dato real del cliente. En producción sale bloqueado ("Postularse"). */
const ES_MAYORISTA = import.meta.env.DEV;

function alternar() {
  if (!ES_MAYORISTA || estado.transicion) return;
  cambiar({ ...estado, transicion: estado.activo ? "deactivating" : "activating" });
}

function terminar() {
  if (!estado.transicion) return;
  cambiar({ activo: estado.transicion === "activating", transicion: null });
}

export function useModoMayorista() {
  const e = useSyncExternalStore(suscribir, () => estado);
  return { ...e, esMayorista: ES_MAYORISTA, alternar, terminar };
}

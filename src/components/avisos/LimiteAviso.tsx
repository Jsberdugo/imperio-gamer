// src/components/avisos/LimiteAviso.tsx
//
// C4: avisarle al cliente que ya llego a su limite ANTES de que llene el formulario.
//
// 🔴 Sin esto el cliente elige el paquete, acepta los terminos, toca Comprar y recien ahi se
// come un error — y como el mensaje no lleva cifras, no sabe si fue algo suyo o de la
// tienda. El backend igual lo rechaza: esto no es la proteccion, es la cortesia.
//
// ⚠️ **El aviso NO dice el tope, ni lo consumido, ni lo que falta**, porque el backend no
// se lo manda a la tienda: el cliente no tiene por que conocer su limite. No "mejorar" esto
// mostrando cifras — habria que cambiar el backend, y la decision fue que no.
//
// ⚠️ Solo se muestra cuando el backend dijo explicitamente que NO puede. Si la consulta
// falla, los hooks devuelven "puede" y aca no se pinta nada: un hipo de red no puede
// convertirse en "no podes comprar".

import { AlertTriangle } from "lucide-react";

type Motivo = "compra" | "recarga";

const TEXTOS: Record<Motivo, { titulo: string; cuerpo: string }> = {
  compra: {
    titulo: "Alcanzaste tu límite por hoy",
    cuerpo:
      "No vas a poder completar esta compra. El límite se renueva solo; si necesitás más, escribinos por soporte.",
  },
  recarga: {
    titulo: "Alcanzaste tu límite de saldo",
    cuerpo:
      "No vas a poder acreditar más saldo por ahora. Usá el que tenés o escribinos por soporte.",
  },
};

export function LimiteAviso({ motivo, puede }: { motivo: Motivo; puede: boolean }) {
  if (puede) return null;

  const t = TEXTOS[motivo];

  return (
    <div
      role="alert"
      className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div className="min-w-0">
          <p className="font-semibold text-amber-200">{t.titulo}</p>
          <p className="mt-1 text-sm text-amber-100/80">{t.cuerpo}</p>
        </div>
      </div>
    </div>
  );
}

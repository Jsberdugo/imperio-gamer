// El cliente elige a cuál cuenta de Binance le va a transferir.
//
// 🔴 **La elección va SELLADA en el pedido**: la verificación busca su pago en ESA cuenta
// y en ninguna otra. Si se manda la equivocada —o ninguna habiendo varias—, el dinero
// llega a una cuenta donde nadie lo va a buscar.
//
// ⚠️ **Con UNA sola cuenta no se muestra el selector y se elige sola.** Obligar a elegir
// entre una es un clic que no elige nada. El backend hace lo mismo: con una, la usa.
//
// ⚠️ **Con VARIAS y sin elegir, el backend responde 400** ("Elegí a qué cuenta vas a
// transferir"), así que el botón de pagar queda deshabilitado hasta que haya una elegida —
// con el motivo escrito, no solo gris.
//
// ⚠️ Si la lista viene VACÍA no se renderiza nada: este portal no puede cobrar por pago
// directo, y el aviso de eso lo da la pantalla que lo contiene (que también tiene que
// esconder el botón de pagar por Binance).
import { useEffect, useState } from "react";
import { getCuentasBinance, type CuentaBinance } from "../../lib/binanceCuentas";

type Props = {
  /** La cuenta elegida, o `null`. La pantalla la manda al crear el pedido. */
  value: string | null;
  onChange: (cuentaId: string | null) => void;
  /** Avisa cuántas cuentas hay: la pantalla esconde Binance cuando no hay ninguna. */
  onCuentas?: (cuentas: CuentaBinance[]) => void;
  disabled?: boolean;
};

export default function SelectorCuentaBinance({
  value,
  onChange,
  onCuentas,
  disabled,
}: Props) {
  const [cuentas, setCuentas] = useState<CuentaBinance[] | null>(null);

  useEffect(() => {
    let vivo = true;
    void getCuentasBinance().then((lista) => {
      if (!vivo) return;
      setCuentas(lista);
      onCuentas?.(lista);
      // Con una sola, se elige sola: así el cliente no tiene que tocar nada y la
      // pantalla puede habilitar el botón de pagar.
      if (lista.length === 1) onChange(lista[0].id);
    });
    return () => {
      vivo = false;
    };
    // `onChange`/`onCuentas` quedan fuera a propósito: con ellas en las dependencias, un
    // padre que las redefina en cada render volvería a pedir la lista en bucle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (cuentas === null) {
    return (
      <p className="text-sm text-muted-foreground">Cargando cuentas de pago…</p>
    );
  }
  // Ninguna, o una sola (que ya quedó elegida): no hay nada que preguntar.
  if (cuentas.length <= 1) return null;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">¿A qué cuenta vas a transferir?</p>
      <div className="grid gap-2">
        {cuentas.map((c) => {
          const elegida = value === c.id;
          return (
            <button
              key={c.id}
              type="button"
              disabled={disabled}
              aria-pressed={elegida}
              onClick={() => onChange(c.id)}
              className={[
                "w-full rounded-lg border p-3 text-left transition",
                elegida
                  ? "border-primary bg-primary/10"
                  : "border-border hover:border-primary/60",
                disabled ? "cursor-not-allowed opacity-60" : "",
              ].join(" ")}
            >
              <span className="block font-medium">{c.alias}</span>
              {c.payId && (
                <span className="block text-sm text-muted-foreground">
                  Pay ID {c.payId}
                </span>
              )}
              {c.nombreTitular && (
                <span className="block truncate text-xs text-muted-foreground">
                  {c.nombreTitular}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {!value && (
        <p className="text-sm text-amber-500">
          Elegí una cuenta para continuar: tu pago se busca en la cuenta que elijas.
        </p>
      )}
    </div>
  );
}

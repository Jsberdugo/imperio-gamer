// El detalle del pago elegido: con saldo, cuánto queda; con Binance, el total con comisión.

const fmt2 = (n: number) => (Number.isFinite(n) ? n.toFixed(2) : "0.00");

function Fila({
  label,
  value,
  fuerte,
}: {
  label: string;
  value: string;
  fuerte?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-[#f0ede6]/60">{label}</span>
      <span className={`font-mono ${fuerte ? "font-black text-[#d4a843]" : "text-white"}`}>
        {value}
      </span>
    </div>
  );
}

export default function PaymentInfo({
  paymentMethod,
  totalUsd,
  currentCxcBalance,
}: {
  paymentMethod: "cxc" | "binance";
  totalUsd: number;
  currentCxcBalance: number;
}) {
  const base = Number.isFinite(totalUsd) ? totalUsd : 0;
  const saldo = Number.isFinite(currentCxcBalance) ? currentCxcBalance : 0;
  const caja = "space-y-2 rounded-2xl border border-[#d4a843]/15 bg-[#090b0f]/70 p-4";

  if (paymentMethod === "binance") {
    const fee = Math.round((base * 0.01 + Number.EPSILON) * 100) / 100;
    return (
      <div className={caja}>
        <Fila label="Monto base" value={`${fmt2(base)} USDT`} />
        <Fila label="Comisión (1%)" value={`+ ${fmt2(fee)} USDT`} />
        <Fila label="Total a pagar" value={`${fmt2(base + fee)} USDT`} fuerte />
        <p className="text-xs text-[#f0ede6]/60">
          El monto exacto a pagar te lo muestra el siguiente paso.
        </p>
      </div>
    );
  }

  return (
    <div className={caja}>
      <Fila label="Saldo actual" value={`${fmt2(saldo)} USD`} />
      <Fila label="Vas a gastar" value={`${fmt2(base)} USD`} />
      {saldo + 1e-9 >= base ? (
        <Fila label="Te quedará" value={`${fmt2(Math.max(0, saldo - base))} USD`} fuerte />
      ) : (
        <Fila label="Te faltan" value={`${fmt2(base - saldo)} USD`} fuerte />
      )}
    </div>
  );
}

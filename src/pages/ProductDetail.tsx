import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { ofertaViva, offerAvisoTope } from "../lib/offers";
import { OfertaBadge, OfertaDetalles } from "../components/ofertas/OfertaUI";
import SelectorCuentaBinance from "../components/pagos/SelectorCuentaBinance";
import { SoloSaldoAviso } from "../components/avisos/SoloSaldoAviso";
import { LimiteAviso } from "../components/avisos/LimiteAviso";
import PaymentInfo from "../components/purchase/PaymentInfo";
import TermsModal from "../components/TermsModal";
import { CompraDirectaPanel } from "../components/pagos/CompraDirectaPanel";
import { CheckoutForm } from "../features/checkout/components/CheckoutForm";
import { useCompraPines } from "../hooks/useCompraPines";
import { useSesion } from "../hooks/useSesion";

const usd = (v: number | string) => {
  const n = Number(v);
  return Number.isFinite(n) ? `$${n.toFixed(2)}` : String(v);
};

function Mensaje({ children }: { children: ReactNode }) {
  return <div className="p-10 text-center text-[#E2E8F0]/70">{children}</div>;
}

export const ProductDetail = () => {
  const c = useCompraPines();
  const { logueado } = useSesion();
  const { pathname } = useLocation();
  const { directa, features, navigate } = c;

  if (!c.slug) return <Mensaje>Ruta inválida.</Mensaje>;
  if (c.loadingGroup) return <Mensaje>Cargando...</Mensaje>;
  if (!c.group) return <Mensaje>Juego no encontrado.</Mensaje>;

  const alcanza = c.balance + 1e-9 >= c.total;
  const conBinance = c.paymentMethod === "binance";

  const motivo = (() => {
    if (!logueado) return "Inicia sesión para comprar.";
    if (c.loadingProducts) return "Cargando los paquetes...";
    if (!c.selectedProduct) return "No hay paquetes disponibles.";
    if (c.sinMetodoUsable) return "No hay un método de pago que puedas usar ahora.";
    if (!conBinance && !alcanza) return "Tu saldo no alcanza para esta compra.";
    if (c.faltaElegirCuenta) return "Elige a qué cuenta de Binance vas a transferir.";
    if (!c.termsAccepted) return "Acepta los términos y condiciones.";
    return "Cargando tu cuenta...";
  })();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <TermsModal open={c.termsOpen} onClose={c.closeTerms} />

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#E2E8F0]/80 hover:text-[#FFD700]">
        <ArrowLeft className="h-4 w-4" />
        Volver
      </button>

      {/* El pedido por Binance directo que quedó a medias va primero: es lo que el cliente
          tiene que resolver. El formulario sigue sirviendo para comprar con saldo. */}
      {directa.pedido && (
        <div className="mb-6">
          <CompraDirectaPanel
            estado={directa}
            onCerrado={(p) => {
              // Cancelado = pagó de menos: su dinero ya está en el saldo y lo que quiere es
              // volver a comprar. Y el pedido puede ser del OTRO tipo.
              if (p.estado === "CANCELADA") void directa.recargar();
              else navigate(p.tipo === "recarga" ? "/recargas" : "/history");
            }}
          />
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-[#FFD700]/30 bg-gradient-to-b from-[#2B070C] via-[#220409] to-[#1A0407] shadow-xl">
        <CheckoutForm
          product={{
            id: c.group.id,
            name: c.group.nombre,
            category: "pins",
            iconUrl: c.group.logoUrl,
            denominations: c.products.map((p) => {
              // El precio con descuento lo manda el backend; en las de monto por venta no
              // hay uno por unidad y el descuento se ve en el total.
              const o = ofertaViva(p.oferta ?? null, c.ahora);
              const final = o?.precioFinalUnidad;
              return {
                id: p.id,
                name: p.nombre,
                price: usd(final ?? p.precio),
                listPrice: final ? usd(p.precio) : undefined,
                offerLabel: o ? "Oferta" : undefined,
              };
            }),
          }}
          selectedDenominationId={c.selectedProductId}
          onSelectDenomination={c.elegirPaquete}
          quantity={c.selectedProduct ? c.quantity : undefined}
          onQuantityChange={(n) => c.setQuantity(c.clampQty(n))}
          minQuantity={c.minQty}
          maxQuantity={c.maxQty}
          payment={{
            selected: conBinance ? "binance" : "balance",
            onSelect: (m) => c.setPaymentMethod(m === "binance" ? "binance" : "cxc"),
            showBalance: features.saldoEnabled,
            balanceLabel: logueado ? usd(c.balance) : undefined,
            hasSufficientBalance: !logueado || alcanza,
            onOpenDeposit: directa.recargaDisponible
              ? () => navigate("/recharge")
              : undefined,
            showBinance: c.binanceOfrecido,
          }}
          paymentExtras={
            // Solo con Binance elegido: pagando con saldo no hay cuenta a la que transferir.
            conBinance && c.binanceOfrecido && logueado ? (
              <SelectorCuentaBinance
                value={c.cuentaBinanceId}
                onChange={c.setCuentaBinanceId}
                onCuentas={(lista) => c.setCuentasBinance(lista.length)}
              />
            ) : null
          }
          notices={
            <div className="space-y-4">
              {/* ⚠️ `errorCarga` y NO `binanceBloqueado`: ese también es true mientras la
                  consulta está en vuelo. */}
              {features.binancePayEnabled && directa.errorCarga && (
                <p className="text-xs text-white/60">
                  No pudimos comprobar si tienes un pago por Binance en curso. Por ahora
                  puedes pagar con tu saldo.
                </p>
              )}

              {c.selectedProduct?.oferta && (
                <div className="flex flex-wrap items-center gap-2">
                  <OfertaBadge oferta={c.selectedProduct.oferta} nowMs={c.ahora} />
                  <OfertaDetalles oferta={c.selectedProduct.oferta} nowMs={c.ahora} />
                </div>
              )}
              {c.ahorro > 0 && (
                <p className="text-sm text-emerald-300">
                  <span className="mr-2 text-white/40 line-through">
                    {usd(c.conOferta.bruto)}
                  </span>
                  Te ahorras {usd(c.ahorro)}
                </p>
              )}
              {offerAvisoTope(c.ofertaViva_) && (
                <p className="text-xs text-white/50">
                  Si ya usaste esta oferta, se cobra el precio normal.
                </p>
              )}

              {logueado && c.selectedProduct && !c.sinMetodoUsable && (
                <PaymentInfo
                  paymentMethod={c.paymentMethod}
                  totalUsd={c.total}
                  currentCxcBalance={c.balance}
                />
              )}

              <LimiteAviso motivo="compra" puede={c.limites.puedeComprar} />

              {logueado && c.sinMetodoUsable && directa.pedido && (
                <p className="text-sm text-yellow-300">
                  Tienes un pago por Binance en curso y esta tienda no acepta saldo:
                  resuelve ese pedido antes de hacer otra compra.
                </p>
              )}

              {/* ⚠️ Pregunta si LA TIENDA acepta Binance, no si se puede usar ahora. */}
              {logueado && (
                <SoloSaldoAviso
                  binanceDisponible={
                    features.binancePayEnabled && directa.binanceEnCompras
                  }
                  saldoEnabled={features.saldoEnabled}
                  recargaDisponible={directa.recargaDisponible}
                  saldo={c.balance}
                  total={c.total}
                />
              )}

              <div className="flex items-center gap-2 text-sm text-white">
                <input
                  id="acepto-terminos"
                  type="checkbox"
                  checked={c.termsAccepted}
                  onChange={(e) => c.setTermsAccepted(e.target.checked)}
                  className="h-4 w-4 accent-[#FFD700]"
                />
                <label htmlFor="acepto-terminos">Acepto los</label>
                <button
                  type="button"
                  onClick={c.openTerms}
                  className="text-[#FFD700] underline">
                  términos y condiciones
                </button>
              </div>

              {!logueado && (
                <Link
                  to={"/login?returnTo=" + encodeURIComponent(pathname)}
                  className="block rounded-xl border border-[#FFD700]/50 py-3 text-center text-sm font-bold text-[#FFD700] hover:bg-[#FFD700]/10">
                  Iniciar sesión
                </Link>
              )}
            </div>
          }
          totalLabel={usd(conBinance ? c.totalBinance : c.total)}
          detailLabel={
            c.selectedProduct
              ? `${c.quantity} unidad${c.quantity === 1 ? "" : "es"}`
              : undefined
          }
          onConfirm={() => void c.doBuy()}
          isSubmitting={c.buying}
          confirmDisabled={c.disabledBuy}
          confirmDisabledReason={motivo}
          confirmLabel="Comprar ahora"
        />
      </div>
    </div>
  );
};

import { useState } from "react";
import { AlertTriangle, ArrowLeft } from "lucide-react";

import SelectorCuentaBinance from "../components/pagos/SelectorCuentaBinance";
import { SoloSaldoAviso } from "../components/avisos/SoloSaldoAviso";
import { OfertaBadge, OfertaDetalles } from "../components/ofertas/OfertaUI";
import PaymentInfo from "../components/purchase/PaymentInfo";
import { CompraDirectaPanel } from "../components/pagos/CompraDirectaPanel";
import { HistorialRecargas } from "../components/recargas/HistorialRecargas";
import { CheckoutForm } from "../features/checkout/components/CheckoutForm";
import { DirectCatalogView } from "../features/catalog/DirectCatalogView";
import { ofertaViva } from "../lib/offers";
import type { GrupoRecargas } from "../lib/recargasDisplay";
import type { Denomination } from "../types";
import { useCompraRecarga, precioCorto } from "../hooks/useCompraRecarga";

const claveDe = (g: GrupoRecargas) => g.juego || "__sin_juego__";

function Panel({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="rounded-3xl border border-white/10 bg-[#220409] p-8 text-center">
        <h2 className="mb-2 text-xl font-bold text-white">{titulo}</h2>
        <p className="text-sm text-[#E2E8F0]/70">{texto}</p>
      </div>
    </div>
  );
}

export const RecargasDirectas = () => {
  const c = useCompraRecarga();
  const { directa, features, navigate, verif, elegido } = c;
  const [juego, setJuego] = useState<string | null>(null);

  if (!c.logueado) return null;

  const paquetes = (g: GrupoRecargas): Denomination[] =>
    g.paquetes.map((p) => {
      const o = ofertaViva(p.oferta ?? null, c.ahora);
      const final = o?.precioFinalUnidad;
      return {
        id: p.id,
        name: p.nombre,
        price: precioCorto(final ?? p.precio, p.currency),
        listPrice: final ? precioCorto(p.precio, p.currency) : undefined,
        offerLabel: o ? "Oferta" : undefined,
      };
    });

  const vista = (g: GrupoRecargas) => ({
    id: claveDe(g),
    name: g.juego || "Otros paquetes",
    category: "direct" as const,
    denominations: paquetes(g),
  });

  // El juego abierto sale de TODO el catálogo: si saliera de lo filtrado, una búsqueda
  // vieja escondería paquetes.
  const abierto = juego ? (c.grupos.find((g) => claveDe(g) === juego) ?? null) : null;

  const catalogo = c.cargando ? (
    <p className="py-16 text-center text-white/60">Cargando catálogo...</p>
  ) : c.errorCatalogo ? (
    <Panel titulo="No se pudo cargar" texto={c.errorCatalogo} />
  ) : c.disponible === false ? (
    <Panel
      titulo="No disponible por ahora"
      texto="Las recargas directas están desactivadas en este momento."
    />
  ) : c.catalogo.length === 0 ? (
    // ⚠️ El catálogo vacío NO es un error: el backend lo esconde cuando el proveedor se
    // queda sin saldo, para no cobrar una recarga que no puede entregar.
    <Panel titulo="Sin recargas disponibles" texto="Vuelve a intentar en un rato." />
  ) : !abierto ? (
    <DirectCatalogView
      products={c.visibles.map((g) => vista(g))}
      searchQuery={c.busqueda}
      onSearchChange={c.setBusqueda}
      onSelectProduct={(p) => {
        c.setElegido(null);
        setJuego(p.id);
        window.scrollTo(0, 0);
      }}
      onBackToHome={() => navigate("/")}
    />
  ) : (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => {
          c.setElegido(null);
          setJuego(null);
        }}
        className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#E2E8F0]/80 hover:text-[#FFD700]">
        <ArrowLeft className="h-4 w-4" />
        Elegir otro juego
      </button>

      <div className="overflow-hidden rounded-3xl border border-[#FFD700]/30 bg-gradient-to-b from-[#2B070C] via-[#220409] to-[#1A0407] shadow-xl">
        <CheckoutForm
          product={vista(abierto)}
          selectedDenominationId={elegido?.id ?? null}
          onSelectDenomination={(id) =>
            c.setElegido(abierto.paquetes.find((p) => p.id === id) ?? null)
          }
          // Los campos los dice el BACKEND por paquete: sin uno elegido no hay formulario.
          playerFields={
            elegido && !c.cargandoCampos && c.visiblesDelForm.length
              ? c.visiblesDelForm
              : undefined
          }
          playerValues={c.valores}
          onPlayerValueChange={(k, v) => c.setValores((x) => ({ ...x, [k]: v }))}
          playerVerification={
            c.sePuedeVerificar && c.campoId
              ? {
                  canVerify: !!c.idEscrito,
                  isVerifying: verif.verificando,
                  verifiedLabel: c.idVerificado
                    ? (verif.resultado?.nickname ?? "Cuenta verificada")
                    : null,
                  onVerify: () => void verif.verificar(c.idEscrito),
                }
              : undefined
          }
          payment={{
            selected: c.metodo === "BINANCE" ? "binance" : "balance",
            onSelect: (m) => c.setMetodo(m === "binance" ? "BINANCE" : "CXC"),
            showBalance: c.metodosDisponibles.includes("CXC"),
            balanceLabel: precioCorto(String(c.saldo), "USD"),
            hasSufficientBalance: !elegido || c.saldoAlcanza,
            onOpenDeposit: directa.recargaDisponible
              ? () => navigate("/recharge")
              : undefined,
            showBinance: c.metodosDisponibles.includes("BINANCE"),
          }}
          paymentExtras={
            // 🔴 También cuando Binance es la ÚNICA vía: antes el selector solo aparecía con
            // dos métodos, y con la tienda sin saldo no había cómo elegir la cuenta.
            c.metodo === "BINANCE" && c.metodosDisponibles.includes("BINANCE") ? (
              <SelectorCuentaBinance
                value={c.cuentaBinanceId}
                onChange={c.setCuentaBinanceId}
                onCuentas={(lista) => c.setCuentasBinance(lista.length)}
              />
            ) : null
          }
          notices={
            <div className="space-y-3">
              {elegido && (
                <div className="flex gap-2 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
                  <p className="text-sm text-yellow-200">
                    Revisa bien los datos: la recarga se envía a la cuenta que escribas y no
                    se puede deshacer.
                  </p>
                </div>
              )}
              {verif.resultado?.status === "NOT_FOUND" && (
                <p className="text-sm text-red-400">
                  No encontramos ese ID. Revísalo antes de pagar.
                </p>
              )}
              {/* ⚠️ "No se pudo verificar" NO es "no existe": se dice así. */}
              {verif.resultado?.status === "UNAVAILABLE" && (
                <p className="text-sm text-yellow-300">
                  No pudimos verificar el ID ahora.
                  {c.verificacionObligatoria
                    ? " Prueba de nuevo en unos minutos."
                    : " Revisa que esté bien escrito antes de pagar."}
                </p>
              )}
              {verif.error && <p className="text-sm text-red-400">{verif.error}</p>}
              {elegido?.oferta && (
                <div className="flex flex-wrap items-center gap-2">
                  <OfertaBadge oferta={elegido.oferta} nowMs={c.ahora} />
                  <OfertaDetalles oferta={elegido.oferta} nowMs={c.ahora} />
                  {c.ahorroRecarga > 0 && (
                    <span className="text-sm text-emerald-300">
                      Te ahorras ${c.ahorroRecarga.toFixed(2)}
                    </span>
                  )}
                </div>
              )}
              {elegido && c.metodosDisponibles.length > 0 && (
                <PaymentInfo
                  paymentMethod={c.metodo === "BINANCE" ? "binance" : "cxc"}
                  totalUsd={c.precio}
                  currentCxcBalance={c.saldo}
                />
              )}
              {elegido && (
                <SoloSaldoAviso
                  binanceDisponible={
                    features.binancePayEnabled && directa.binanceEnCompras
                  }
                  saldoEnabled={features.saldoEnabled}
                  recargaDisponible={directa.recargaDisponible}
                  saldo={c.saldo}
                  total={c.precio}
                />
              )}
            </div>
          }
          totalLabel={elegido ? precioCorto(
                  String(c.metodo === "BINANCE" ? c.totalBinance : c.precio),
                  elegido.currency,
                ) : "—"}
          onConfirm={() => void c.comprar()}
          isSubmitting={c.comprando}
          confirmDisabled={!elegido || !!c.motivoBloqueo}
          confirmDisabledReason={
            elegido ? (c.motivoBloqueo ?? undefined) : "Elige un paquete."
          }
          confirmLabel="Recargar"
        />
      </div>
    </div>
  );

  return (
    <div>
      {directa.pedido && (
        <div className="mx-auto max-w-3xl px-4 pt-8">
          <CompraDirectaPanel
            estado={directa}
            onCerrado={(p) => {
              // El pedido puede ser del OTRO tipo: una venta de pines entregada se ve en su
              // historial, no acá.
              if (p.tipo === "venta" && p.estado !== "CANCELADA") {
                navigate("/history");
                return;
              }
              void directa.recargar();
              c.setVersionHistorial((v) => v + 1);
              void c.recargarSaldo();
            }}
          />
        </div>
      )}

      {features.binancePayEnabled && directa.errorCarga && (
        <p className="mx-auto max-w-3xl px-4 pt-6 text-xs text-white/60">
          No pudimos comprobar si tienes un pago por Binance en curso. Por ahora puedes pagar
          con tu saldo.
        </p>
      )}

      {catalogo}

      {c.disponible !== false && (
        <div className="mx-auto max-w-5xl px-4 pb-10">
          <HistorialRecargas version={c.versionHistorial} />
        </div>
      )}
    </div>
  );
};

export default RecargasDirectas;

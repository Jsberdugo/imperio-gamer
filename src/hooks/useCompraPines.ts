// src/hooks/useCompraPines.ts
// Logica de pages/ProductDetail.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { toSlug } from "../lib/utils";
import { computeOfferTotals, ofertaViva } from "../lib/offers";
import { useAhora } from "../components/ofertas/OfertaUI";
import { getProductGroups, type ProductGroup } from "../lib/productGroups";
import { getProductsByGroup, type Product } from "../lib/products";
import { getClientMe, type ClientPublic } from "../lib/users";
import { isAuthenticated } from "../lib/session";
import { esMantenimiento, getApiError } from "../lib/http";
import { createSale, getSaleById, type UserSale, isBinanceCreateSaleResponse, type BinanceCheckout } from "../lib/sales";
import { useMisLimites } from "./useMisLimites";
import { useTiendaFeatures } from "../lib/tienda";
import { useCompraDirecta } from "./useCompraDirecta";
import { esAltaDirecta } from "../lib/compraDirecta";


/* =========================================================
   BINANCE STORAGE KEYS
========================================================= */

const LAST_BINANCE_SALE_KEY = "last_binance_sale_id";
const LAST_BINANCE_DRAFT_KEY = "last_binance_order_draft_v2";
const LAST_BINANCE_MTN_KEY = "last_binance_merchant_trade_no";
const LAST_BINANCE_PREPAY_KEY = "last_binance_prepay_id";

/* =========================================================
   TYPES
========================================================= */

type UiPaymentMethod = "cxc" | "binance";

type BinanceDraft = {
  saleId: number;
  productName: string;
  productGroup: string;
  quantity: number;

  unitPriceUSD?: string;

  paymentMethodLabel?: string;

  merchantTradeNo?: string;
  prepayId?: string;

  expectedSubtotalUSD?: string;
  expectedTotalWithFeeUSD?: string;

  createdAtMs?: number;
};

/* =========================================================
   HELPERS
========================================================= */

function isMobileDevice() {
  if (typeof navigator === "undefined") return false;

  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function pickBinanceRedirectUrl(binance: {
  checkoutUrl: string;
  deeplink?: string;
  universalUrl?: string;
}) {
  if (isMobileDevice()) {
    return binance.deeplink || binance.universalUrl || binance.checkoutUrl;
  }

  return binance.checkoutUrl;
}

function openBinanceWithFallback(binance: {
  checkoutUrl: string;
  deeplink?: string;
  universalUrl?: string;
}) {
  const primary = pickBinanceRedirectUrl(binance);

  if (primary === binance.checkoutUrl) {
    window.location.assign(binance.checkoutUrl);
    return;
  }

  window.location.href = primary;

  window.setTimeout(() => {
    window.location.assign(binance.checkoutUrl);
  }, 1200);
}

function toNumber(v: number | string): number {
  const n =
    typeof v === "number"
      ? v
      : Number(
          String(v)
            .replace(",", ".")
            .replace(/[^\d.]/g, ""),
        );

  return Number.isFinite(n) ? n : 0;
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function useCompraPines() {
  const { slug } = useParams();

  const location = useLocation();

  const navigate = useNavigate();

  const stateGroup = (location.state as any)?.productGroup as
    | ProductGroup
    | undefined;

  // El catalogo manda el paquete elegido en el acordeon. Si llega y sigue disponible,
  // la carga de productos lo respeta (su setter conserva `prev` cuando existe); si no
  // llega o ya no esta, cae al primero como siempre.
  const stateProductoId = (location.state as any)?.productoId as
    | string
    | undefined;

  /* =========================================================
     STATES
  ========================================================= */

  const [group, setGroup] = useState<ProductGroup | null>(null);

  const [loadingGroup, setLoadingGroup] = useState(true);

  const [products, setProducts] = useState<Product[]>([]);

  const [loadingProducts, setLoadingProducts] = useState(true);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    stateProductoId ?? null,
  );

  // La preseleccion va en un ref y no solo en el estado inicial: el efecto de productos
  // corre una primera vez con `group` todavia en null y ahi resetea `selectedProductId`
  // a null, asi que para cuando llegan los paquetes la intencion ya se habia perdido y
  // siempre quedaba elegido el primero. Se CONSUME al aplicarla, para no volver a
  // imponerla si despues el cliente elige otro paquete a mano.
  const preseleccionRef = useRef<string | undefined>(stateProductoId);

  const [quantity, setQuantity] = useState(1);

  const [client, setClient] = useState<ClientPublic | null>(null);

  const [loadingClient, setLoadingClient] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState<UiPaymentMethod>("cxc");
  /**
   * La cuenta de Binance elegida para el pago directo.
   *
   * 🔴 El pedido la SELLA: la verificación busca el pago en ESA cuenta. Con una sola
   * disponible el selector la elige solo; con varias, hasta que el cliente toque una
   * el botón queda bloqueado (el backend responde 400 y adivinar sería mandarle el
   * dinero a una cuenta que no vio).
   */
  const [cuentaBinanceId, setCuentaBinanceId] = useState<string | null>(null);
  /** Cuántas cuentas ofrece este portal. `null` = todavía no se sabe. */
  const [cuentasBinance, setCuentasBinance] = useState<number | null>(null);
  const faltaElegirCuenta =
    paymentMethod === "binance" && (cuentasBinance ?? 0) > 1 && !cuentaBinanceId;

  const [buying, setBuying] = useState(false);

  // Feature flags de la tienda (controlados desde el admin).
  const features = useTiendaFeatures();

  // 🔴 `/comprar/:slug` es PUBLICA: un visitante sin sesion puede abrirla. Las
  // consultas del pedido directo son `@Roles('cliente')`, asi que sin token dan 401
  // y el hook lo leeria como "no se pudo saber" → Binance escondido y avisos de
  // saldo a alguien que ni inicio sesion. Mismo patron que `useMisLimites`.
  //
  // ⚠️ `isAuthenticated()` y no `hasSession`: ese se calcula mas abajo (sale de
  // `client`) y usarlo aca seria una referencia antes de inicializar.
  const haySesionDirecta = isAuthenticated();

  // C2 f2: el pedido de compra pagado por Binance directo.
  //
  // 🔴 Consulta el pendiente de los DOS tipos (pines y recargas directas) porque el
  // backend permite UNO solo por cliente, compartido entre los dos. Sin eso, quien
  // dejó a medias un pedido de recargas vería el formulario acá, tocaría comprar y se
  // comería un 409 que se lee como un error de la tienda.
  const directa = useCompraDirecta(features.binancePayEnabled && haySesionDirecta);

  // Binance se ofrece solo si la tienda lo tiene prendido Y no hay un pedido directo
  // vivo. El saldo NO se toca: con un pedido abierto se sigue comprando con saldo.
  // 🔴 Tres condiciones, y son tres cosas distintas: que la tienda acepte Binance (el
  // flag viejo), que lo acepte PARA COMPRAR (el interruptor del operador) y que no haya
  // un pedido vivo (temporal). Con solo la primera, apagar las compras desde el panel
  // dejaba a la tienda ofreciendo Binance y al cliente comiéndose un 400.
  const binanceOfrecido =
    features.binancePayEnabled && directa.binanceEnCompras && !directa.binanceBloqueado;

  // Si el método elegido no está disponible en la tienda, cae al que sí esté.
  useEffect(() => {
    if (!features.saldoEnabled && paymentMethod === "cxc") {
      setPaymentMethod("binance");
    } else if (paymentMethod === "binance" && !binanceOfrecido) {
      // ⚠️ Solo se cae al saldo si el saldo EXISTE como método: con la tienda sin
      // saldo y un pedido directo vivo no hay a dónde caer, y mandarlo igual dejaría
      // el selector en un método que no se ofrece.
      if (features.saldoEnabled) setPaymentMethod("cxc");
    }
  }, [features.saldoEnabled, binanceOfrecido, paymentMethod]);

  const [termsAccepted, setTermsAccepted] = useState(false);

  const [termsOpen, setTermsOpen] = useState(false);

  /* =========================================================
     TERMS
  ========================================================= */

  const openTerms = () => setTermsOpen(true);

  const closeTerms = () => setTermsOpen(false);

  /* =========================================================
     CLIENT
  ========================================================= */

  const loadClient = async () => {
    try {
      setLoadingClient(true);

      const me = await getClientMe();

      setClient(me);
    } catch {
      setClient(null);
    } finally {
      setLoadingClient(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (cancelled) return;

      await loadClient();
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  /* =========================================================
     LOAD GROUP
  ========================================================= */

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        setLoadingGroup(true);

        if (stateGroup && slug && toSlug(stateGroup.nombre) === slug) {
          if (!mounted) return;

          setGroup(stateGroup);

          return;
        }

        const groups = await getProductGroups();

        const found =
          groups.find((g) => slug && toSlug(g.nombre) === slug) || null;

        if (!mounted) return;

        setGroup(found);

        if (!found) {
          toast.error("Grupo no encontrado.", {
            duration: 5000,
            position: "bottom-center",
          });
        }
      } catch (err: any) {
        if (!mounted) return;

        setGroup(null);

        if (!esMantenimiento(err)) {
          toast.error(getApiError(err).message || "No se pudo cargar el grupo.", {
            duration: 5000,
            position: "bottom-center",
          });
        }
      } finally {
        if (mounted) {
          setLoadingGroup(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [slug, stateGroup]);

  /* =========================================================
     LOAD PRODUCTS
  ========================================================= */

  useEffect(() => {
    let mounted = true;

    (async () => {
      if (!group) {
        setProducts([]);
        setSelectedProductId(null);
        setLoadingProducts(false);
        return;
      }

      try {
        setLoadingProducts(true);

        const data = await getProductsByGroup(group.nombre);

        if (!mounted) return;

        const available = (data ?? []).filter((p) => !!p.disponible);

        setProducts(available);

        if (available.length > 0) {
          const first = available[0];

          setSelectedProductId((prev) => {
            // El ref NO se consume aca: en StrictMode este efecto corre dos veces y, si
            // la primera lo vaciaba, la segunda se encontraba `prev` en null y volvia a
            // elegir el primer paquete (medido). Se limpia solo cuando el cliente elige
            // otro a mano, mas abajo.
            const pre = preseleccionRef.current;
            if (pre && available.some((p) => p.id === pre)) {
              return pre;
            }

            const stillExists = prev
              ? available.some((p) => p.id === prev)
              : false;

            return prev && stillExists ? prev : first.id;
          });

          const min = first.minimoCompra ?? 1;

          setQuantity((q) => Math.max(min, q));
        } else {
          setSelectedProductId(null);
        }
      } catch (err: any) {
        if (!mounted) return;

        setProducts([]);

        setSelectedProductId(null);

        if (!esMantenimiento(err)) {
          toast.error(
            getApiError(err).message || "No se pudieron cargar los productos.",
            { duration: 5000, position: "bottom-center" },
          );
        }
      } finally {
        if (mounted) {
          setLoadingProducts(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [group]);

  /* =========================================================
     MEMOS
  ========================================================= */

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId],
  );

  const minQty = selectedProduct?.minimoCompra ?? 1;

  const hardMax = 50;

  const maxQty = Math.max(
    minQty,
    Math.min(hardMax, selectedProduct?.limiteCompra ?? hardMax),
  );

  // 💸 OFERTA del producto elegido. Se apaga sola al vencer: la pestaña puede quedar
  // abierta y a partir de ahí el backend cobra el precio normal.
  const ahora = useAhora();
  const ofertaViva_ = ofertaViva(selectedProduct?.oferta ?? null, ahora);

  const precioLista = selectedProduct ? toNumber(selectedProduct.precio) : 0;

  // ⚠️ `computeOfferTotals` es la MISMA aritmética del backend (3 decimales, efectivo
  // nunca < 0, y en monto fijo por venta el descuento se reparte por unidad para que
  // total === unitario × cantidad). No calcular esto a mano.
  const conOferta = computeOfferTotals(precioLista, quantity, ofertaViva_);

  const unitPrice = conOferta.unit;

  // El total que se cobra ya trae el descuento. `round2` se conserva para no cambiar el
  // formato del resto de la pantalla.
  const total = round2(conOferta.total);
  const ahorro = round2(conOferta.descuento);

  // Binance fee logic queda ACTIVA
  // aunque no se use visualmente todavía
  const binanceFee = round2(total * 0.01);

  const totalBinance = round2(total + binanceFee);

  const balance = round2(client?.token ?? 0);

  const hasSession = !!client;

  // C4: si el cliente ya llego a su tope de consumo del dia, avisarselo ANTES de que
  // llene el formulario. ⚠️ Esto NO es la proteccion: el backend rechaza igual con un
  // 400. Y falla ABIERTO — si la consulta no responde, se lo deja intentar.
  const { limites } = useMisLimites(hasSession);

  const hasEnoughForCxc = hasSession ? balance + 1e-9 >= total : false;

  /* =========================================================
     QTY
  ========================================================= */

  const clampQty = (value: number) => {
    if (!selectedProduct) return 1;

    return Math.min(Math.max(value, minQty), maxQty);
  };

  useEffect(() => {
    if (!selectedProduct) return;

    setQuantity((q) => clampQty(q));
  }, [selectedProduct, maxQty]);

  useEffect(() => {
    if (!selectedProduct) return;

    const newMin = selectedProduct.minimoCompra ?? 1;

    const newMax = Math.max(
      newMin,
      Math.min(50, selectedProduct.limiteCompra ?? 50),
    );

    setQuantity((q) => Math.min(newMax, Math.max(newMin, q)));
  }, [selectedProductId, selectedProduct]);

  /* =========================================================
     DISABLED
  ========================================================= */

  const disabledBase =
    buying ||
    loadingClient ||
    !selectedProductId ||
    !selectedProduct ||
    !client;

  // 🔴 Con la tienda SIN saldo y un pedido directo vivo no queda ningun metodo
  // utilizable: el selector no renderiza nada, `paymentMethod` se queda en
  // "binance" (no hay a donde caer) y sin esto el boton se habilitaba para pegarse
  // un 409 del backend. `RecargasDirectas` ya cortaba este caso.
  const sinMetodoUsable = !features.saldoEnabled && !binanceOfrecido;

  const disabledBuy =
    sinMetodoUsable ||
    // Con varias cuentas de Binance y ninguna elegida, el backend responde 400: el
    // selector ya dice el motivo, así que acá solo se bloquea.
    faltaElegirCuenta ||
    (paymentMethod === "cxc"
      ? disabledBase || !hasEnoughForCxc || !termsAccepted
      : disabledBase || !termsAccepted);

  /* =========================================================
     SALES
  ========================================================= */

  // UNA venta, por su id. Antes se bajaban hasta 10 paginas de 250 ventas para leer una.
  //
  // 🔴 No lanza: a esta altura la compra YA SE COBRO. Si falla la lectura y se dejara
  // escapar el error, el cliente veria "No se pudo completar la compra" y volveria a
  // comprar. El recibo se arregla con lo que contesto el alta.
  const findSaleById = (saleId: number): Promise<UserSale | null> =>
    getSaleById(saleId).catch(() => null);

  /* =========================================================
     BUY
  ========================================================= */

  // 🔴 Candado SINCRONO contra el doble toque: el estado recien se ve en el proximo
  // render, y dos toques seguidos crearian dos pedidos.
  const enCurso = useRef(false);

  const doBuy = async () => {
    if (enCurso.current) return;

    if (!selectedProductId || !selectedProduct) {
      toast.error("Selecciona un producto.");

      return;
    }

    if (!client) {
      toast.error("Debes iniciar sesión.");

      navigate("/login");

      return;
    }

    if (!selectedProduct.disponible) {
      toast.error("Producto no disponible.");

      return;
    }

    if (paymentMethod === "cxc" && !hasEnoughForCxc) {
      toast.error("Saldo insuficiente.");

      return;
    }

    try {
      enCurso.current = true;
      setBuying(true);

      // IMPORTANTE:
      // Binance sigue soportado internamente
      // aunque no esté habilitado visualmente.
      const pm = paymentMethod === "binance" ? "BINANCE" : "CXC";

      const created = await createSale({
        // Solo viaja cuando se paga por Binance directo; en CXC el backend la ignora.
        binanceCuentaId: cuentaBinanceId ?? undefined,
        userId: client.id,
        productoId: selectedProductId,
        currencyCode: "USD",
        cantidad: quantity,
        paymentMethod: pm,
        referencia: null,
        mensaje: null,
      });

      /* =========================================
         BINANCE DIRECTO (C2 f2): no hay checkout
      ========================================= */

      // ⚠️ Va ANTES del checkout del Merchant: la tienda no decide el modo de cobro,
      // lo contesta el backend. Con DIRECTO la respuesta trae `pedido` + `directo` y
      // `binance: null`, así que `isBinanceCreateSaleResponse` la descarta y el flujo
      // de saldo terminaba tirando "No se pudo obtener el ID de venta".
      if (esAltaDirecta(created)) {
        directa.adoptar(created.pedido, created.directo);
        toast.success("Pedido creado: transferí el monto exacto y pegá el ID del pago.");
        return;
      }

      /* =========================================
         BINANCE FLOW (checkout del Merchant)
      ========================================= */

      if (isBinanceCreateSaleResponse(created)) {
        const saleId = created.sale?.id;

        const binance = created.binance as BinanceCheckout;

        if (typeof saleId === "number" && Number.isFinite(saleId)) {
          const draft: BinanceDraft = {
            saleId,

            productName: selectedProduct.nombre ?? "Producto",

            productGroup: group?.nombre ?? selectedProduct.grupo ?? "—",

            quantity,

            unitPriceUSD: String(unitPrice.toFixed(2)),

            paymentMethodLabel: "Binance Pay (USDT)",

            merchantTradeNo: binance.merchantTradeNo,

            prepayId: binance.prepayId,

            expectedSubtotalUSD: String(total.toFixed(2)),

            expectedTotalWithFeeUSD: String(totalBinance.toFixed(2)),

            createdAtMs: Date.now(),
          };

          localStorage.setItem(LAST_BINANCE_SALE_KEY, String(saleId));

          localStorage.setItem(LAST_BINANCE_DRAFT_KEY, JSON.stringify(draft));

          if (binance.merchantTradeNo) {
            localStorage.setItem(
              LAST_BINANCE_MTN_KEY,
              String(binance.merchantTradeNo),
            );
          }

          if (binance.prepayId) {
            localStorage.setItem(
              LAST_BINANCE_PREPAY_KEY,
              String(binance.prepayId),
            );
          }
        }

        toast.success("Redirigiendo a Binance Pay...");

        openBinanceWithFallback({
          checkoutUrl: binance.checkoutUrl,

          deeplink: binance.deeplink,

          universalUrl: binance.universalUrl,
        });

        return;
      }

      /* =========================================
         CXC FLOW
      ========================================= */

      const saleId =
        typeof (created as any)?.id === "number" ? (created as any).id : null;

      if (!saleId) {
        throw new Error("No se pudo obtener el ID de venta.");
      }

      const found = await findSaleById(saleId);

      await loadClient();

      window.dispatchEvent(new Event("balance:refresh"));

      toast.success("Compra realizada.");

      // El recibo (/receipt) muestra estado, pines y hace polling si la venta
      // queda EN_PROCESO. Le pasamos la venta ya recuperada para pintarla al instante.
      navigate("/receipt", { state: { sale: found ?? created } });
    } catch (err: any) {
      // Acá sí hay que contestarle algo: el cliente tocó "Comprar". getApiError saca el
      // mensaje del backend (el guard de mantenimiento manda el suyo) en lugar del
      // "Request failed with status code 503" que trae el Error de axios.
      const msg = getApiError(err).message || "No se pudo completar la compra.";

      toast.error(msg);

      await loadClient();

      window.dispatchEvent(new Event("balance:refresh"));
    } finally {
      enCurso.current = false;
      setBuying(false);
    }
  };

  /** El cliente elige otro paquete a mano: la preseleccion ya no se impone. */
  const elegirPaquete = (id: string) => {
    preseleccionRef.current = undefined;
    setSelectedProductId(id);
  };

  return {
    faltaElegirCuenta,
    elegirPaquete,
    slug,
    navigate,
    group,
    loadingGroup,
    products,
    loadingProducts,
    selectedProductId,
    quantity,
    setQuantity,
    paymentMethod,
    setPaymentMethod,
    cuentaBinanceId,
    setCuentaBinanceId,
    setCuentasBinance,
    buying,
    features,
    directa,
    binanceOfrecido,
    termsAccepted,
    setTermsAccepted,
    termsOpen,
    openTerms,
    closeTerms,
    selectedProduct,
    minQty,
    maxQty,
    ahora,
    ofertaViva_,
    conOferta,
    total,
    ahorro,
    totalBinance,
    balance,
    limites,
    clampQty,
    sinMetodoUsable,
    disabledBuy,
    doBuy,
  };
}

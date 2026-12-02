// src/hooks/useCompraRecarga.ts
// Logica de pages/RecargasDirectas.tsx, sin pintar nada. Movida tal cual: la comparten los disenos.
//
// La tienda vende recargas directas: top-ups que ejecuta el proveedor contra la cuenta
// del jugador, sin pasar por el inventario de pines.
//
// ⚠️ EL DINERO SE MUEVE ANTES DE QUE EL PROVEEDOR CONFIRME. Pagando con saldo, el backend
// descuenta y recién después habla con el proveedor; si falla, el reintegro es MANUAL. Por
// eso esta pantalla no adivina nada: los campos que hay que pedirle al jugador los dice el
// backend (`account-fields`) y el precio sale del catálogo, nunca del navegador.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { isAuthenticated } from "../lib/session";
import { computeOfferTotals, ofertaViva } from "../lib/offers";
import { useAhora } from "../components/ofertas/OfertaUI";
import { getClientMe, type ClientPublic } from "../lib/users";
import { useTiendaFeatures } from "../lib/tienda";
import { esMantenimiento, getApiError } from "../lib/http";
import { crearRecargaDirecta, getAccountFieldsConBanderas, getCatalogoRecargas, getRecargasConfig, recargaDeRespuesta, urlDeCheckout, type AccountField, type RecargaProductoPublico } from "../lib/directRecharges";
import { agruparRecargas, filtrarGrupos } from "../lib/recargasDisplay";
import { useIdVerification } from "./useIdVerification";
import { useCompraDirecta } from "./useCompraDirecta";
import { esAltaDirecta } from "../lib/compraDirecta";


type Metodo = "CXC" | "BINANCE";

export function precioCorto(precio: string, currency: string): string {
  const n = Number(precio);
  if (!Number.isFinite(n)) return `${precio} ${currency}`;

  return `$${n.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function useCompraRecarga() {
  const navigate = useNavigate();
  const logueado = isAuthenticated();
  const features = useTiendaFeatures();

  // C2 f2: el pedido de compra pagado por Binance directo.
  //
  // 🔴 Consulta el pendiente de los DOS tipos (pines y recargas) porque el backend
  // permite UNO solo por cliente, compartido entre los dos: con un pedido de pines a
  // medias, crear una recarga por Binance responde 409.
  // ⚠️ Solo con sesion: las consultas son `@Roles('cliente')` y sin token dan 401.
  // El `return null` de no-logueado llega despues de los hooks.
  const directa = useCompraDirecta(features.binancePayEnabled && logueado);

  // Binance se ofrece solo si la tienda lo tiene prendido Y no hay un pedido directo
  // vivo. El saldo NO se toca: con un pedido abierto se sigue recargando con saldo.
  // 🔴 Tres condiciones distintas: que la tienda acepte Binance (el flag viejo), que lo
  // acepte PARA COMPRAR (el interruptor del operador) y que no haya un pedido vivo
  // (temporal). Ver el gemelo de `ProductDetail`.
  const binanceOfrecido =
    features.binancePayEnabled && directa.binanceEnCompras && !directa.binanceBloqueado;

  const [disponible, setDisponible] = useState<boolean | null>(null);
  const [catalogo, setCatalogo] = useState<RecargaProductoPublico[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCatalogo, setErrorCatalogo] = useState<string | null>(null);

  const [cliente, setCliente] = useState<ClientPublic | null>(null);

  const [busqueda, setBusqueda] = useState("");
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({});

  const [elegido, setElegido] = useState<RecargaProductoPublico | null>(null);
  const [campos, setCampos] = useState<AccountField[]>([]);
  const [cargandoCampos, setCargandoCampos] = useState(false);
  const [sePuedeVerificar, setSePuedeVerificar] = useState(false);
  const [verificacionObligatoria, setVerificacionObligatoria] = useState(false);
  const [valores, setValores] = useState<Record<string, string>>({});
  const [metodo, setMetodo] = useState<Metodo>("CXC");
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
    metodo === "BINANCE" && (cuentasBinance ?? 0) > 1 && !cuentaBinanceId;
  const [comprando, setComprando] = useState(false);

  // Cambia al crear una recarga: el historial se vuelve a pedir.
  const [versionHistorial, setVersionHistorial] = useState(0);

  const verif = useIdVerification(elegido?.id ?? null);

  useEffect(() => {
    if (!logueado) navigate("/login", { replace: true });
  }, [logueado, navigate]);

  /* ---------------------------------------------------------------- carga */

  useEffect(() => {
    const ctrl = new AbortController();

    (async () => {
      try {
        setCargando(true);
        setErrorCatalogo(null);

        const config = await getRecargasConfig({ signal: ctrl.signal });
        if (ctrl.signal.aborted) return;

        setDisponible(config.dispo);
        if (!config.dispo) return;

        const productos = await getCatalogoRecargas({ signal: ctrl.signal });
        if (ctrl.signal.aborted) return;

        setCatalogo(productos);
      } catch (err) {
        if (ctrl.signal.aborted) return;
        setErrorCatalogo(
          esMantenimiento(err)
            ? "La tienda está en mantenimiento."
            : getApiError(err).message || "No se pudo cargar el catálogo.",
        );
      } finally {
        if (!ctrl.signal.aborted) setCargando(false);
      }
    })();

    return () => ctrl.abort();
  }, []);

  const recargarSaldo = useCallback(async () => {
    try {
      const me = await getClientMe();
      setCliente(me);
    } catch {
      // El saldo es informativo: si no llega, la compra la decide el backend igual.
    }
  }, []);

  useEffect(() => {
    void recargarSaldo();
  }, [recargarSaldo]);

  /* ------------------------------------------------------------- catálogo */

  const grupos = useMemo(() => agruparRecargas(catalogo), [catalogo]);

  const visibles = useMemo(
    () => filtrarGrupos(grupos, busqueda),
    [grupos, busqueda],
  );

  const buscando = busqueda.trim().length > 0;

  /* --------------------------------------------------------------- compra */

  // Los campos los dice el BACKEND. Deducirlos del nombre o del juego es lo que hacía
  // que una compra se cobrara con el formulario equivocado.
  useEffect(() => {
    if (!elegido) {
      setCampos([]);
      setValores({});
      return;
    }

    const ctrl = new AbortController();

    (async () => {
      try {
        setCargandoCampos(true);
        const spec = await getAccountFieldsConBanderas(elegido.id, {
          signal: ctrl.signal,
        });
        if (ctrl.signal.aborted) return;

        setCampos(spec.fields);
        setSePuedeVerificar(spec.requiereVerificacionId);
        setVerificacionObligatoria(spec.verificacionObligatoria);

        // Los ocultos se completan solos con su `autoValue`.
        const iniciales: Record<string, string> = {};
        for (const c of spec.fields) {
          if (c.hidden && c.autoValue) iniciales[c.key] = c.autoValue;
        }
        setValores(iniciales);
      } catch (err) {
        if (ctrl.signal.aborted) return;
        setCampos([]);
        setSePuedeVerificar(false);
        setVerificacionObligatoria(false);
        toast.error(
          getApiError(err).message ||
            "No se pudieron cargar los datos a completar.",
        );
      } finally {
        if (!ctrl.signal.aborted) setCargandoCampos(false);
      }
    })();

    return () => ctrl.abort();
  }, [elegido]);

  const visiblesDelForm = campos.filter((c) => !c.hidden);

  // Cuál campo es el ID lo dice el BACKEND (`idField`). Adivinarlo con `campos[0]` se
  // rompe en silencio el día que el ID no sea el primero.
  const campoId = campos.find((c) => c.idField) ?? null;
  const idEscrito = campoId ? String(valores[campoId.key] ?? "").trim() : "";

  // Si el ID cambió, la verificación anterior ya no vale: un nick viejo pegado a un ID
  // nuevo es peor que no verificar.
  useEffect(() => {
    verif.olvidarSiCambio(idEscrito);
  }, [idEscrito, verif]);

  const idVerificado =
    !!verif.resultado?.verified && verif.idVerificado === idEscrito;

  const faltantes = campos.filter(
    (c) => c.required && !String(valores[c.key] ?? "").trim(),
  );

  const metodosDisponibles: Metodo[] = [
    ...(features.saldoEnabled ? (["CXC"] as Metodo[]) : []),
    ...(binanceOfrecido ? (["BINANCE"] as Metodo[]) : []),
  ];

  useEffect(() => {
    if (metodosDisponibles.length && !metodosDisponibles.includes(metodo)) {
      setMetodo(metodosDisponibles[0]);
    }
  }, [metodosDisponibles, metodo]);

  const saldo = Number(cliente?.token ?? 0);
  // 💸 La oferta del producto elegido. Se apaga sola al vencer.
  const ahora = useAhora();
  const ofertaElegida = ofertaViva(elegido?.oferta ?? null, ahora);

  // Cada recarga es 1 unidad: `computeOfferTotals` da el efectivo exacto.
  const totalesRecarga = elegido
    ? computeOfferTotals(elegido.precio, 1, ofertaElegida)
    : null;
  const precio = totalesRecarga?.total ?? 0;
  // Binance suma 1 % en todo lo que se paga por ahi. Es para MOSTRAR: cobra el backend.
  const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
  const totalBinance = round2(precio + round2(precio * 0.01));
  const ahorroRecarga = totalesRecarga?.descuento ?? 0;
  const saldoAlcanza = !Number.isFinite(precio) || saldo >= precio;

  const motivoBloqueo = (() => {
    if (!elegido) return null;
    if (cargandoCampos) return "Cargando los datos a completar...";
    if (!metodosDisponibles.length)
      return "No hay métodos de pago disponibles ahora.";
    if (faltantes.length)
      return `Completá ${faltantes.map((f) => f.label).join(", ")}.`;
    if (verificacionObligatoria && sePuedeVerificar && !idVerificado)
      return "Verificá el ID del jugador antes de continuar.";
    if (faltaElegirCuenta)
      return "Elegí a qué cuenta de Binance vas a transferir.";
    if (metodo === "CXC" && !saldoAlcanza)
      return `Te falta saldo: la recarga cuesta ${precioCorto(
        // El que se cobra (con oferta), no el de lista.
        String(precio),
        elegido.currency,
      )} y tenés $${saldo.toFixed(2)}.`;
    return null;
  })();

  // 🔴 Candado SINCRONO contra el doble toque: el estado recien se ve en el proximo
  // render, y dos toques seguidos crearian dos pedidos.
  const enCurso = useRef(false);

  const comprar = async () => {
    if (!elegido || motivoBloqueo || enCurso.current) return;

    try {
      enCurso.current = true;
      setComprando(true);

      const datosCuenta: Record<string, string> = {};
      for (const c of campos) {
        const v = String(valores[c.key] ?? "").trim();
        if (v) datosCuenta[c.key] = v;
      }

      const res = await crearRecargaDirecta({
        // Solo viaja cuando se paga por Binance directo; en CXC el backend la ignora.
        binanceCuentaId: cuentaBinanceId ?? undefined,
        recargaProductoId: elegido.id,
        paymentMethod: metodo,
        datosCuenta,
      });

      // ⚠️ Va ANTES del checkout: la tienda no decide el modo de cobro, lo contesta
      // el backend. Con DIRECTO la respuesta trae `pedido` + `directo` y ningún
      // `checkoutUrl`, así que `recargaDeRespuesta` devolvía el envoltorio entero y el
      // aviso salía como "Recarga #undefined enviada".
      if (esAltaDirecta(res)) {
        directa.adoptar(res.pedido, res.directo);
        setElegido(null);
        setValores({});
        toast.success("Pedido creado: transferí el monto exacto y pegá el ID del pago.");
        return;
      }

      const checkout = urlDeCheckout(res);
      if (metodo === "BINANCE" && checkout) {
        // El pago se completa afuera; al volver, la recarga está en el historial.
        window.location.href = checkout;
        return;
      }

      const recarga = recargaDeRespuesta(res);
      toast.success(
        `Recarga #${recarga.numero} enviada. Seguí su estado en el historial.`,
      );

      setElegido(null);
      setValores({});
      setVersionHistorial((v) => v + 1);
      void recargarSaldo();
    } catch (err) {
      toast.error(
        getApiError(err).message || "No se pudo completar la recarga.",
      );
    } finally {
      enCurso.current = false;
      setComprando(false);
    }
  };

  return {
    navigate,
    logueado,
    features,
    directa,
    disponible,
    catalogo,
    grupos,
    totalBinance,
    saldoAlcanza,
    cargando,
    errorCatalogo,
    busqueda,
    setBusqueda,
    abiertos,
    setAbiertos,
    elegido,
    setElegido,
    cargandoCampos,
    sePuedeVerificar,
    verificacionObligatoria,
    valores,
    setValores,
    metodo,
    setMetodo,
    cuentaBinanceId,
    setCuentaBinanceId,
    setCuentasBinance,
    comprando,
    versionHistorial,
    setVersionHistorial,
    verif,
    recargarSaldo,
    visibles,
    buscando,
    visiblesDelForm,
    campoId,
    idEscrito,
    idVerificado,
    metodosDisponibles,
    saldo,
    ahora,
    precio,
    ahorroRecarga,
    motivoBloqueo,
    comprar,
  };
}

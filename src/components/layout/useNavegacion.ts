// Qué ofrece la navegación según la sesión y la config de la tienda. Una sola fuente
// para el navbar, el menú móvil y el footer: así los tres dicen lo mismo.
import { useRecargasHabilitadas } from "../../hooks/useRecargasHabilitadas";
import { usePublicNews } from "../../hooks/usePublicNews";
import { useSesion } from "../../hooks/useSesion";
import { useViasDeRecarga } from "../../hooks/useViasDeRecarga";
import { useRedes, useTiendaFeatures, useWhatsapp, type RedSocial } from "../../lib/tienda";

export interface Navegacion {
  logueado: boolean;
  nombre: string;
  correo: string | null;
  /** Saldo ya formateado; `null` si la tienda no usa saldo o no hay sesión. */
  saldo: string | null;
  /** Ruta de «Recargar saldo»; `null` si no hay ninguna vía aceptada. */
  recargarSaldoTo: string | null;
  /** Historial de saldo: solo con saldo. */
  hayHistorialSaldo: boolean;
  recargasDirectas: boolean;
  novedades: boolean;
  /** Registro público abierto. */
  registro: boolean;
  /** Enlace de WhatsApp del panel; sin él no hay solicitud mayorista que enviar. */
  whatsapp: string | null;
  redes: RedSocial[];
  cerrarSesion: () => void;
}

export function useNavegacion(): Navegacion {
  const sesion = useSesion();
  const features = useTiendaFeatures();
  const whatsapp = useWhatsapp();
  const redes = useRedes();
  const vias = useViasDeRecarga();
  const recargasOn = useRecargasHabilitadas(sesion.logueado);
  const { hasNews } = usePublicNews();

  const conSaldo = sesion.logueado && features.saldoEnabled;

  return {
    logueado: sesion.logueado,
    nombre: sesion.nombre,
    correo: sesion.cliente?.correo ?? null,
    saldo: conSaldo ? (sesion.cargando ? "..." : `$${sesion.saldo.toFixed(2)}`) : null,
    recargarSaldoTo: conSaldo && vias.hay ? "/recharge" : null,
    hayHistorialSaldo: conSaldo,
    recargasDirectas: sesion.logueado && recargasOn,
    novedades: hasNews,
    registro: features.registroPublicoEnabled,
    whatsapp,
    redes,
    cerrarSesion: sesion.cerrarSesion,
  };
}

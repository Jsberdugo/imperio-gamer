// Tipos de PRESENTACION de los componentes del diseño.
//
// Son vistas: el contenedor (página/hook) las arma a partir de los tipos reales de `lib/`.
// Reglas:
//  - Todo importe de dinero llega como TEXTO ya formateado ("12.50"); estos componentes
//    no calculan ni redondean precios. El backend manda el precio.
//  - Un campo opcional que no llega simplemente no se pinta. No hay valores de relleno.

import type { ReactNode } from 'react';

export type ProductCategory = 'all' | 'direct' | 'pins';

/** Equivalencias: 'balance' = CXC (saldo de la tienda), 'binance' = BINANCE. */
export type PaymentMethod = 'balance' | 'binance';

/** Estados reales de una compra de pines o recarga directa. */
export type OrderStatus =
  | 'PENDIENTE_PAGO'
  | 'EN_PROCESO'
  | 'PENDIENTE_PROVEEDOR'
  | 'EN_REVISION'
  | 'COMPLETADO'
  | 'FALLIDO'
  | 'CANCELADA'
  | 'DEVUELTO'
  | 'DESCONOCIDO';

/** Destinos de navegación que conocen los componentes de layout. El contenedor los mapea a rutas. */
export type ActiveSubpage =
  | 'home'
  | 'direct-catalog'
  | 'pins-catalog'
  | 'wholesale-apply'
  | 'purchases'
  | 'balance';

/** Un paquete/denominación comprable. `price` es lo que el backend dice que se cobra. */
export interface Denomination {
  id: string;
  name: string;
  /** Precio unitario ya resuelto (con oferta si la hay). */
  price: string;
  /** Precio de lista, solo si hay oferta (se pinta tachado). */
  listPrice?: string;
  /** Texto de la oferta viva, p. ej. su título. */
  offerLabel?: string;
  disabled?: boolean;
}

/** Un juego o plataforma del catálogo (grupo de pines o grupo de recargas). */
export interface Product {
  id: string;
  name: string;
  category: 'direct' | 'pins';
  /** Sin imagen se pinta un ícono neutro. */
  iconUrl?: string | null;
  /** Texto "desde": el contenedor decide cuál es el precio mínimo mostrado. */
  priceFrom?: string;
  /** Precio de lista equivalente a `priceFrom`, solo si hay oferta. */
  listPriceFrom?: string;
  offerLabel?: string;
  /** Reemplazan a priceFrom/listPriceFrom/offerLabel cuando el contenedor ya arma el precio con las piezas de ofertas. */
  priceFromSlot?: ReactNode;
  offerBadgeSlot?: ReactNode;
  /** Instrucciones del grupo (ProductGroup.instrucciones), si existen. */
  instructions?: string;
  denominations: Denomination[];
}

/** Campo dinámico del formulario del jugador (espeja AccountField del backend). */
export interface PlayerField {
  key: string;
  label: string;
  required: boolean;
  /** Este campo es el ID del jugador: el verificable con el proveedor. */
  idField?: boolean;
  servers?: Array<{ id: string; name: string }>;
  hidden?: boolean;
  numeric?: boolean;
}

export interface PinCodeItem {
  code: string;
  /** Texto ya formateado; solo si el backend lo manda. */
  expires?: string | null;
  denomination?: string;
}

/** Línea etiquetada: dato de la cuenta del jugador, etc. */
export interface LabeledValue {
  label: string;
  value: string;
}

/** Una compra del historial (UserSale o MiRecargaDirecta ya mapeada). */
export interface PurchaseOrder {
  id: string;
  /** Fecha ya formateada. */
  date: string;
  productName: string;
  productIcon?: string | null;
  /** Juego (grupo) del producto comprado. */
  groupName?: string;
  quantity?: number;
  /** "Actualizado hace X min": solo dentro de la última hora. */
  updateLabel?: string | null;
  type: 'direct' | 'pins';
  paymentMethod: PaymentMethod;
  /** Monto pagado, ya formateado. */
  amountPaid: string;
  status: OrderStatus;
  /** Mensaje de estado del backend (ya saneado), si lo hay. */
  statusMessage?: string | null;
  pins?: PinCodeItem[];
  directTopUp?: {
    account: LabeledValue[];
    denomination?: string;
    reference?: string;
  };
}

export type BalanceMovementKind =
  | 'recarga'
  | 'carga-manual'
  | 'compra-pines'
  | 'recarga-directa'
  | 'reintegro';

/** Una fila de FilaSaldo. No hay saldo inicial/final ni referencia en el backend. */
export interface BalanceMovement {
  id: string;
  date: string;
  concept: string;
  kind: BalanceMovementKind;
  /** Monto sin signo, ya formateado. */
  amount: string;
  direction: 'credit' | 'debit';
  /** Estado nativo de la compra relacionada, si aplica. */
  status?: string | null;
}

/** Lo mínimo de la sesión que pintan el navbar y el menú de usuario. */
export interface SessionInfo {
  name: string;
  email?: string | null;
  /** Saldo ya formateado; ausente = no se pinta la cápsula. */
  balance?: string;
}

/** Una diapositiva del carrusel (banner de imagen activo). */
export interface BannerSlide {
  id: string;
  imageUrl?: string | null;
  title: string;
  subtitle?: string;
  /** Texto del botón; sin él no se pinta botón. */
  ctaText?: string;
}

/** Una novedad publicada. */
export interface NewsItem {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  /** Enlace ya resuelto (enlaceDeNoticia). Sin él no hay botón. */
  href?: string;
}

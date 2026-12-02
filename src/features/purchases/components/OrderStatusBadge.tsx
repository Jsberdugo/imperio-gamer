import React from 'react';
import type { OrderStatus } from '@/types';

type Tone = 'ok' | 'wait' | 'bad' | 'neutral';

const STATUS_INFO: Record<OrderStatus, { label: string; tone: Tone }> = {
  PENDIENTE_PAGO: { label: 'Pendiente de pago', tone: 'wait' },
  EN_PROCESO: { label: 'En proceso', tone: 'wait' },
  PENDIENTE_PROVEEDOR: { label: 'Pendiente del proveedor', tone: 'wait' },
  EN_REVISION: { label: 'En revisión', tone: 'wait' },
  COMPLETADO: { label: 'Completado', tone: 'ok' },
  FALLIDO: { label: 'Fallido', tone: 'bad' },
  CANCELADA: { label: 'Cancelada', tone: 'bad' },
  DEVUELTO: { label: 'Devuelto', tone: 'neutral' },
  DESCONOCIDO: { label: 'Desconocido', tone: 'neutral' }
};

const TONE_CLASS: Record<Tone, string> = {
  ok: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30',
  wait: 'bg-amber-950/60 text-amber-300 border-amber-500/30',
  bad: 'bg-rose-950/60 text-rose-300 border-rose-500/30',
  neutral: 'bg-white/10 text-[#f0ede6] border-[#d4a843]/25'
};

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ status }) => {
  const info = STATUS_INFO[status] ?? STATUS_INFO.DESCONOCIDO;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-semibold font-sans whitespace-nowrap ${TONE_CLASS[info.tone]}`}
    >
      {info.label}
    </span>
  );
};

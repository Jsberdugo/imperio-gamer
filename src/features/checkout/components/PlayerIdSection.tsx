import React from 'react';
import { UserCheck, CheckCircle2 } from 'lucide-react';
import type { PlayerField } from '@/types';

export interface PlayerVerification {
  /** Hay un campo verificable y está lleno. */
  canVerify: boolean;
  isVerifying: boolean;
  /** Texto de la cuenta verificada (p. ej. el nick), si ya se verificó. */
  verifiedLabel?: string | null;
  onVerify: () => void;
}

interface PlayerIdSectionProps {
  /** Campos dinámicos que manda el backend para este juego. */
  fields: PlayerField[];
  values: Record<string, string>;
  onValueChange: (key: string, value: string) => void;
  /** Sin esta prop no se ofrece verificar la cuenta. */
  verification?: PlayerVerification;
  step?: number;
}

export const PlayerIdSection: React.FC<PlayerIdSectionProps> = ({
  fields,
  values,
  onValueChange,
  verification,
  step
}) => {
  // Los campos `hidden` los completa la tienda; el jugador no los ve.
  const visible = fields.filter((f) => !f.hidden);

  return (
    <div className="p-4 rounded-2xl bg-[#161b26]/90 border border-[#d4a843]/15 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
          <UserCheck className="w-4 h-4 text-[#d4a843]" />
          <span>{step ? `${step}. ` : ''}Datos del jugador</span>
        </span>
        {verification?.verifiedLabel && (
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/40 truncate max-w-[60%]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{verification.verifiedLabel}</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {visible.map((field) => {
          const inputId = `player-field-${field.key}`;
          const value = values[field.key] ?? '';

          return (
            <div key={field.key}>
              <label htmlFor={inputId} className="text-[11px] text-[#f0ede6]/70 block mb-1 font-normal">
                {field.label}
                {field.required ? ' *' : ''}
              </label>

              {field.servers && field.servers.length > 0 ? (
                <select
                  id={inputId}
                  value={value}
                  onChange={(e) => onValueChange(field.key, e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#10141c] border border-[#d4a843]/20 focus:border-[#d4a843] text-white outline-none"
                >
                  <option value="">Selecciona</option>
                  {field.servers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={inputId}
                  type="text"
                  inputMode={field.numeric ? 'numeric' : undefined}
                  value={value}
                  onChange={(e) =>
                    onValueChange(
                      field.key,
                      field.numeric ? e.target.value.replace(/\D/g, '') : e.target.value
                    )
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#10141c] border border-[#d4a843]/20 focus:border-[#d4a843] text-white outline-none font-mono"
                />
              )}
            </div>
          );
        })}
      </div>

      {verification && (
        <div className="pt-1">
          <button
            type="button"
            onClick={verification.onVerify}
            disabled={verification.isVerifying || !verification.canVerify}
            className="py-1.5 px-3 rounded-xl bg-[#1E40AF] hover:bg-[#2563EB] disabled:opacity-50 text-white text-xs font-bold border border-blue-400/40 flex items-center justify-center gap-1.5 transition-all"
          >
            {verification.isVerifying ? 'Verificando...' : 'Verificar cuenta'}
          </button>
        </div>
      )}
    </div>
  );
};

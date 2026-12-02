import React, { type ReactNode } from 'react';

/**
 * Convierte las URL del texto en enlaces. Solo http(s) o `www.`: el texto lo escribe el
 * panel y no se debe poder colar otro esquema.
 */
function linkify(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const urlRe = /\b((?:https?:\/\/|www\.)[^\s<]+)\b/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = urlRe.exec(text)) !== null) {
    const rawFull = match[1];
    const start = match.index;

    if (start > lastIndex) out.push(text.slice(lastIndex, start));

    let raw = rawFull;
    let trailing = '';
    const mTrail = raw.match(/[)\].,!?;:]+$/);
    if (mTrail) {
      trailing = mTrail[0];
      raw = raw.slice(0, -trailing.length);
    }

    const href = raw.startsWith('http') ? raw : `https://${raw}`;
    out.push(
      <a
        key={`lnk-${start}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#d4a843] underline underline-offset-2 hover:opacity-90 break-all"
      >
        {raw}
      </a>
    );
    if (trailing) out.push(trailing);

    lastIndex = start + rawFull.length;
  }

  if (lastIndex < text.length) out.push(text.slice(lastIndex));
  return out;
}

interface PurchaseInstructionsProps {
  /** Instrucciones del juego (ProductGroup.instrucciones). */
  text?: string | null;
  isLoading?: boolean;
}

/** Cómo canjear los pines de este juego. Sin texto, lo dice. */
export const PurchaseInstructions: React.FC<PurchaseInstructionsProps> = ({ text, isLoading = false }) => {
  const lines = (text ?? '').split(/\r?\n/);

  return (
    <div className="p-4 rounded-2xl bg-[#090b0f] border border-[#d4a843]/30 text-xs text-[#f0ede6]/80 space-y-2">
      <p className="font-bold text-white">Instrucciones</p>
      {isLoading ? (
        <p>Cargando...</p>
      ) : text ? (
        <div className="leading-relaxed">
          {lines.map((line, i) => (
            <span key={i}>
              {linkify(line)}
              {i < lines.length - 1 ? <br /> : null}
            </span>
          ))}
        </div>
      ) : (
        <p>Sin instrucciones.</p>
      )}
    </div>
  );
};

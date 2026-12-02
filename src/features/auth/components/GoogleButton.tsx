/** Botón de Google. Va fuera del formulario: no lo envía. */
export function GoogleButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="mt-5 space-y-4">
      <div className="flex items-center gap-3 text-xs text-[#f0ede6]/50">
        <span className="h-px flex-1 bg-white/10" />o
        <span className="h-px flex-1 bg-white/10" />
      </div>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-white py-3 text-sm font-bold text-[#1f1f1f] transition-colors hover:bg-white/90">
        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.17 3.57-8.81z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z" />
          <path fill="#FBBC05" d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78z" />
          <path fill="#EA4335" d="M12 4.76c1.76 0 3.35.61 4.6 1.8l3.43-3.43A11.98 11.98 0 0 0 1.28 6.61l4 3.1C6.22 6.87 8.87 4.76 12 4.76z" />
        </svg>
        Continuar con Google
      </button>
    </div>
  );
}

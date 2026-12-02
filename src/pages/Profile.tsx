import { Link } from "react-router-dom";
import { Lock, Mail, Save, User, Wallet, MessageCircle, Plus } from "lucide-react";

import {
  errorBox,
  fieldBox,
  fieldInput,
  fieldLabel,
  submitButton,
} from "@/features/auth/components/fieldStyles";
import { usePerfil } from "../hooks/usePerfil";
import { useSesion } from "../hooks/useSesion";
import { useViasDeRecarga } from "../hooks/useViasDeRecarga";

const card = "rounded-3xl bg-[#220409] border border-white/15 shadow-2xl p-5 sm:p-6";

function Dato({
  icon,
  etiqueta,
  children,
}: {
  icon: React.ReactNode;
  etiqueta: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#1A0407] border border-white/10">
      <div className="w-11 h-11 shrink-0 rounded-xl bg-[#330A10] border border-[#FFD700]/30 flex items-center justify-center text-[#FFD700]">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase font-semibold text-[#E2E8F0]/60">{etiqueta}</p>
        {children}
      </div>
    </div>
  );
}

export function Profile() {
  // Nombre, correo y saldo salen de la sesión real (`getClientMe`), no de localStorage.
  const { cliente, cargando, saldo } = useSesion();
  const vias = useViasDeRecarga();
  const {
    features,
    whatsapp,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    error,
    success,
    loading,
    isNewPasswordValid,
    passwordsMatch,
    handleSubmit,
  } = usePerfil();

  const vacio = cargando ? "Cargando..." : "—";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="pb-4 border-b border-white/10">
        <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Mi perfil</h1>
        <p className="text-xs text-[#E2E8F0]/70 mt-0.5">
          Tus datos y la seguridad de tu cuenta.
        </p>
      </div>

      <section className={card}>
        <h2 className="text-base font-bold text-white mb-4">Información personal</h2>

        <div className="space-y-3">
          <Dato icon={<User className="w-5 h-5" />} etiqueta="Nombre">
            <p className="text-sm font-bold text-white truncate">
              {cliente?.nombre_usuario || vacio}
            </p>
          </Dato>

          <Dato icon={<Mail className="w-5 h-5" />} etiqueta="Correo electrónico">
            <p className="text-sm font-bold text-white truncate">{cliente?.correo || vacio}</p>
          </Dato>

          {features.saldoEnabled && (
            <Dato icon={<Wallet className="w-5 h-5" />} etiqueta="Saldo">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xl font-black font-mono text-[#FFD700]">
                  {cliente ? `${saldo.toFixed(2)} USD` : vacio}
                </p>
                {vias.hay && (
                  <Link
                    to="/recharge"
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#F5B041] to-[#FFD700] text-[#1A0407] text-xs font-black flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                    Recargar saldo
                  </Link>
                )}
              </div>
            </Dato>
          )}
        </div>
      </section>

      <section className={card}>
        <h2 className="text-base font-bold text-white mb-4">Cambiar contraseña</h2>

        <form onSubmit={handleSubmit} className="space-y-3.5 max-w-xl">
          <div>
            <label htmlFor="pf-old" className={fieldLabel}>
              Contraseña actual
            </label>
            <div className={fieldBox}>
              <Lock className="w-4 h-4 text-[#E2E8F0]/70 shrink-0" />
              <input
                id="pf-old"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={`${fieldInput} font-mono`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="pf-new" className={fieldLabel}>
              Nueva contraseña
            </label>
            <div className={fieldBox}>
              <Lock className="w-4 h-4 text-[#E2E8F0]/70 shrink-0" />
              <input
                id="pf-new"
                type="password"
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={`${fieldInput} font-mono`}
              />
            </div>
            <p className="text-[11px] text-[#E2E8F0]/60 mt-1">Mínimo 8 caracteres.</p>
          </div>

          <div>
            <label htmlFor="pf-confirm" className={fieldLabel}>
              Confirmar nueva contraseña
            </label>
            <div className={fieldBox}>
              <Lock className="w-4 h-4 text-[#E2E8F0]/70 shrink-0" />
              <input
                id="pf-confirm"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`${fieldInput} font-mono`}
              />
            </div>
          </div>

          {error && (
            <p role="alert" className={errorBox}>
              {error}
            </p>
          )}
          {success && (
            <p
              role="status"
              className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-xs text-emerald-300">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !currentPassword || !isNewPasswordValid || !passwordsMatch}
            className={`${submitButton} sm:w-auto sm:px-8 inline-flex items-center justify-center gap-2`}>
            <Save className="w-4 h-4" />
            <span>{loading ? "Guardando..." : "Guardar cambios"}</span>
          </button>
        </form>
      </section>

      {whatsapp && (
        <section className={card}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-white">¿Necesitas ayuda?</h2>
              <p className="text-xs text-[#E2E8F0]/70 mt-0.5">
                Escríbenos por WhatsApp y te ayudamos.
              </p>
            </div>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white text-xs font-black border border-emerald-400/40 flex items-center justify-center gap-2 shrink-0">
              <MessageCircle className="w-4 h-4" />
              Contactar soporte
            </a>
          </div>
        </section>
      )}
    </div>
  );
}

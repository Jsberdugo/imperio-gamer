import { Link } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";

import { AuthPanel } from "@/components/auth/AuthPanel";
import {
  fieldBox,
  fieldInput,
  fieldLabel,
  submitButton,
} from "@/features/auth/components/fieldStyles";
import { useRecuperarClave, MIN_PASSWORD } from "../hooks/useRecuperarClave";
import { conReturnTo, useReturnTo } from "../hooks/useReturnTo";

const secondaryButton =
  "px-4 py-2 rounded-xl bg-[#161b26] border border-[#d4a843]/30 text-xs font-bold text-[#f0ede6] hover:bg-[#1c2230] transition-colors";

/** Recuperar contraseña en tres pasos: correo, aviso y contraseña nueva (desde el enlace del correo). */
export function RecuperarClave() {
  const returnTo = useReturnTo();
  const loginTo = conReturnTo("/login", returnTo);
  const {
    paso,
    setPaso,
    email,
    setEmail,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    loading,
    onSubmit,
    titulo,
  } = useRecuperarClave();

  return (
    <AuthPanel view="forgot" titulo={paso === "revisa" ? "Solicitud recibida" : titulo} subtitulo="" loginTo={loginTo}>
      {paso === "correo" && (
        <p className="mb-4 text-xs text-[#f0ede6]/70 leading-relaxed">
          Escribe el correo de tu cuenta. Si corresponde a una cuenta registrada, recibirás un
          enlace para crear una contraseña nueva.
        </p>
      )}

      {paso === "revisa" && (
        <div className="space-y-4">
          {/* Sin afirmar que el correo salió ni que existe: el backend responde igual en los dos casos. */}
          <p className="text-sm text-[#f0ede6]/80 leading-relaxed">
            Si <span className="text-white font-semibold break-all">{email.trim()}</span>{" "}
            corresponde a una cuenta registrada, recibirás un enlace para cambiar la contraseña.
          </p>
          <p className="text-xs text-[#f0ede6]/60">
            Revisa también la carpeta de correo no deseado.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={() => setPaso("correo")} className={secondaryButton}>
              Usar otro correo
            </button>
            <Link to={loginTo} className={secondaryButton}>
              Volver al inicio de sesión
            </Link>
          </div>
        </div>
      )}

      {paso !== "revisa" && (
        <form onSubmit={onSubmit} className="space-y-3.5" noValidate>
          {paso === "correo" && (
            <div>
              <label htmlFor="rc-email" className={fieldLabel}>
                Correo electrónico
              </label>
              <div className={fieldBox}>
                <Mail className="w-4 h-4 text-[#f0ede6]/70 shrink-0" />
                <input
                  id="rc-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${fieldInput} font-mono`}
                />
              </div>
            </div>
          )}

          {paso === "nueva" && (
            <>
              <div>
                <label htmlFor="rc-new" className={fieldLabel}>
                  Nueva contraseña
                </label>
                <div className={fieldBox}>
                  <Lock className="w-4 h-4 text-[#f0ede6]/70 shrink-0" />
                  <input
                    id="rc-new"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={`Mínimo ${MIN_PASSWORD} caracteres`}
                    className={`${fieldInput} font-mono`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="text-[#f0ede6]/50 hover:text-white transition-colors">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="rc-confirm" className={fieldLabel}>
                  Repetir contraseña
                </label>
                <div className={fieldBox}>
                  <Lock className="w-4 h-4 text-[#f0ede6]/70 shrink-0" />
                  <input
                    id="rc-confirm"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`${fieldInput} font-mono`}
                  />
                </div>
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className={submitButton}>
            {loading
              ? "Enviando..."
              : paso === "correo"
                ? "Solicitar enlace"
                : "Guardar contraseña"}
          </button>

          <p className="pt-1 text-center text-xs text-[#f0ede6]/70">
            <Link to={loginTo} className="text-[#d4a843] hover:underline">
              Volver al inicio de sesión
            </Link>
          </p>
        </form>
      )}
    </AuthPanel>
  );
}

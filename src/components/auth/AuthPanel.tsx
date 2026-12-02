import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Briefcase, Crown } from "lucide-react";

export type AuthView = "login" | "register" | "forgot" | "distribuidor";

const TITULOS: Record<AuthView, { titulo: string; subtitulo: string }> = {
  login: { titulo: "Iniciar sesión", subtitulo: "Accede a tu cuenta mayorista" },
  register: { titulo: "Crear cuenta", subtitulo: "Únete a Imperio Gamer hoy" },
  forgot: { titulo: "Recuperar contraseña", subtitulo: "Te enviaremos instrucciones por correo" },
  distribuidor: {
    titulo: "Ser distribuidor",
    subtitulo: "Completa los datos de tu negocio y envía la solicitud",
  },
};

/**
 * Panel de sesión de Imperio Gamer, como PÁGINA (no modal). Es solo la carcasa y la
 * navegación entre vistas: el estado y los envíos viven en cada página (`useLogin`,
 * `useRegistro`, `useRecuperarClave`) y llegan como `children`.
 */
export function AuthPanel({
  view,
  titulo,
  subtitulo,
  children,
  loginTo = "/login",
  registerTo,
  distribuidorTo,
}: {
  view: AuthView;
  /** Reemplaza el título de la vista (p. ej. en cada paso de recuperar clave). */
  titulo?: string;
  subtitulo?: string;
  children: ReactNode;
  loginTo?: string;
  /** Sin ruta, no se ofrece "crear cuenta" (registro cerrado). */
  registerTo?: string;
  /** Sin ruta, no se ofrece "ser distribuidor". */
  distribuidorTo?: string;
}) {
  const t = TITULOS[view];
  return (
    <div className="w-full max-w-md mx-auto px-4 py-10">
      <div
        className="rounded-2xl p-6 sm:p-8 shadow-2xl"
        style={{
          background: "rgba(10,12,16,0.92)",
          backdropFilter: "blur(24px)",
          border: "1px solid rgba(212,168,67,0.25)",
        }}>
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
            style={{
              background: "linear-gradient(135deg,#d4a843,#a07020)",
              boxShadow: "0 8px 32px rgba(212,168,67,0.35)",
            }}>
            <Crown className="w-7 h-7 text-black" />
          </div>
          <p
            className="text-2xl font-bold tracking-wider uppercase font-display"
            style={{ color: "#d4a843" }}>
            Imperio Gamer
          </p>
          <p className="text-xs text-muted-foreground mt-1 tracking-widest uppercase">
            Tienda Mayorista
          </p>
        </div>

        <div className="mb-6">
          {view !== "login" && (
            <Link
              to={loginTo}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver al inicio de sesión
            </Link>
          )}
          <h1 className="text-xl font-bold font-display">{titulo ?? t.titulo}</h1>
          {(subtitulo ?? t.subtitulo) && (
            <p className="text-sm text-muted-foreground mt-1">{subtitulo ?? t.subtitulo}</p>
          )}
        </div>

        {children}

        {view === "login" && (
          <div className="pt-5 space-y-3 text-center">
            {registerTo && (
              <p className="text-sm text-muted-foreground">
                ¿No tienes cuenta?{" "}
                <Link to={registerTo} className="font-semibold" style={{ color: "#d4a843" }}>
                  Crear cuenta
                </Link>
              </p>
            )}
            {distribuidorTo && (
              <>
                <p className="text-sm text-muted-foreground">¿Quieres ser distribuidor?</p>
                <Link
                  to={distribuidorTo}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all hover:brightness-110"
                  style={{
                    color: "#d4a843",
                    border: "1px solid rgba(212,168,67,0.6)",
                    background: "rgba(212,168,67,0.06)",
                  }}>
                  <Briefcase className="w-4 h-4" />
                  Ser distribuidor
                </Link>
              </>
            )}
          </div>
        )}
        {view === "register" && (
          <p className="pt-5 text-center text-sm text-muted-foreground">
            ¿Ya tienes cuenta?{" "}
            <Link to={loginTo} className="font-semibold" style={{ color: "#d4a843" }}>
              Inicia sesión
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

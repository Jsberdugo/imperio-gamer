import { useState } from "react";
import { MessageCircle, Minus, Send, X } from "lucide-react";
import { WHATSAPP_URL } from "../../data/formOptions";

type Msg = { from: "user" | "agent"; text: string };

const INITIAL: Msg[] = [
  { from: "user", text: "¿Cómo puedo comprar?" },
  { from: "agent", text: "¡Hola! Elige un producto, dale a 'Comprar' y confirma tu pago." },
];

/* ──────────────────────────────────────────────────────────────
   CHAT DE SOPORTE (flotante) + acceso al canal de WhatsApp
────────────────────────────────────────────────────────────── */
export function SupportChat() {
  const [state, setState] = useState<"open" | "min" | "closed">("open");
  const [messages, setMessages] = useState<Msg[]>(INITIAL);
  const [text, setText] = useState("");

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setMessages((m) => [
      ...m,
      { from: "user", text: t },
      { from: "agent", text: "Gracias por escribirnos. Para atención inmediata entra a nuestro canal de WhatsApp." },
    ]);
    setText("");
  };

  if (state === "closed")
    return (
      <button
        onClick={() => setState("open")}
        aria-label="Abrir chat de soporte"
        className="fixed bottom-4 right-4 z-40 w-12 h-12 rounded-full flex items-center justify-center shadow-2xl transition-all hover:brightness-110"
        style={{ background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10" }}>
        <MessageCircle className="w-5 h-5" />
      </button>
    );

  return (
    <div
      className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-[320px] rounded-xl overflow-hidden shadow-2xl"
      style={{ background: "rgba(16,20,28,0.97)", border: "1px solid rgba(212,168,67,0.3)" }}>
      <div className="flex items-center justify-between px-3 py-2.5" style={{ borderBottom: "1px solid rgba(212,168,67,0.15)" }}>
        <span className="text-sm font-bold" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
          Imperio Soporte
        </span>
        <div className="flex items-center gap-1 text-muted-foreground">
          <button onClick={() => setState(state === "min" ? "open" : "min")} aria-label="Minimizar" className="p-1 hover:text-foreground">
            <Minus className="w-4 h-4" />
          </button>
          <button onClick={() => setState("closed")} aria-label="Cerrar" className="p-1 hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      {state === "open" && (
        <>
          <div className="px-3 py-3 space-y-2 max-h-56 overflow-y-auto">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === "agent" ? "justify-end" : "justify-start"}`}>
                <p
                  className="text-xs px-3 py-2 rounded-xl max-w-[80%]"
                  style={
                    m.from === "agent"
                      ? { background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10" }
                      : { background: "#2a2f3c", color: "#f0ede6" }
                  }>
                  {m.text}
                </p>
              </div>
            ))}
          </div>
          <form onSubmit={send} className="flex items-center gap-2 px-3 py-2" style={{ borderTop: "1px solid rgba(212,168,67,0.12)" }}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Escribe un mensaje..."
              className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button type="submit" aria-label="Enviar" className="text-muted-foreground hover:text-foreground">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      )}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 m-2 mt-0 py-2 rounded-full text-xs font-bold text-white transition-all hover:brightness-110"
        style={{ background: "#25D366" }}>
        <MessageCircle className="w-4 h-4" />
        Entra al canal de WhatsApp
      </a>
    </div>
  );
}

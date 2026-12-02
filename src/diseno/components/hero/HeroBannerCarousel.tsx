import { useState, useEffect, useCallback, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Zap,
  Sparkles,
  Shield,
  Flame,
  Wallet,
  Briefcase,
  CheckCircle2,
  Gamepad2,
  Gift,
} from "lucide-react";
import partnerImage from "../../assets/ab443425385b8548f9c312ecf7085e2a2d42586f.png";

export interface HeroBannerCarouselProps {
  onAction?: (actionKey: "freefire" | "catalog" | "saldo" | "distribuidor") => void;
  onLoginOpen?: (product: string) => void;
  onDistributorNav?: () => void;
  scrollToBinance?: () => void;
}

interface BannerSlide {
  id: "freefire" | "catalog" | "saldo" | "distribuidor";
  badge: {
    icon: React.ElementType;
    text: string;
    style: {
      color: string;
      bg: string;
      border: string;
    };
  };
  title: string;
  titleHighlight: string;
  subtitle: string;
  ctaText: string;
  ctaStyle: {
    background: string;
    color: string;
    boxShadow: string;
  };
  gradient: string;
  accentGlow: string;
  renderVisual: () => React.ReactNode;
}

export function HeroBannerCarousel({
  onAction,
  onLoginOpen,
  onDistributorNav,
  scrollToBinance,
}: HeroBannerCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    skipSnaps: false,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  const autoplayRef = useRef<NodeJS.Timeout | null>(null);

  const handleAction = useCallback(
    (actionKey: "freefire" | "catalog" | "saldo" | "distribuidor") => {
      if (onAction) {
        onAction(actionKey);
        return;
      }

      switch (actionKey) {
        case "freefire": {
          const el = document.getElementById("catalogo-mayorista");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          break;
        }
        case "catalog": {
          const el = document.getElementById("catalogo-mayorista");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          break;
        }
        case "saldo": {
          if (scrollToBinance) {
            scrollToBinance();
          }
          break;
        }
        case "distribuidor": {
          if (onDistributorNav) {
            onDistributorNav();
          }
          break;
        }
      }
    },
    [onAction, onDistributorNav, scrollToBinance]
  );

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    onSelect();
  }, [emblaApi, onSelect]);

  // Autoplay con pausa en hover
  useEffect(() => {
    if (isHovered || !emblaApi) return;

    autoplayRef.current = setInterval(() => {
      emblaApi.scrollNext();
    }, 5500);

    return () => {
      if (autoplayRef.current) clearInterval(autoplayRef.current);
    };
  }, [emblaApi, isHovered]);

  const slides: BannerSlide[] = [
    // SLIDE 1: FREE FIRE BONUS (+10% PAGOSTORE)
    {
      id: "freefire",
      badge: {
        icon: Flame,
        text: "Evento Oficial · Pagostore",
        style: {
          color: "#f59e0b",
          bg: "rgba(245, 158, 11, 0.12)",
          border: "rgba(245, 158, 11, 0.35)",
        },
      },
      title: "BONUS +10% EN DIAMANTES",
      titleHighlight: "FREE FIRE",
      subtitle:
        "¡Bonus de diamantes todos los días! Recargas directas con acreditación instantánea por ID y precios especiales para mayoristas.",
      ctaText: "Recargar Diamantes",
      ctaStyle: {
        background: "linear-gradient(135deg, #d4a843, #a07020)",
        color: "#0a0c10",
        boxShadow: "0 4px 20px rgba(212, 168, 67, 0.4)",
      },
      gradient: "from-[#080d1a] via-[#0d162b] to-[#17223c]",
      accentGlow: "rgba(212, 168, 67, 0.18)",
      renderVisual: () => (
        <div className="relative w-full h-full flex items-center justify-end select-none pointer-events-none">
          {/* Resplandor radial de fondo */}
          <div
            className="absolute -right-10 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl opacity-40 pointer-events-none"
            style={{ background: "radial-gradient(circle, #d4a843 0%, #3b82f6 60%, transparent 80%)" }}
          />

          {/* Imagen personaje recortada con fade hacia la izquierda */}
          <div className="relative h-64 sm:h-72 md:h-80 w-auto flex items-end">
            <img
              src={partnerImage}
              alt="Free Fire Hero Character"
              className="h-full w-auto object-contain object-bottom drop-shadow-[0_10px_25px_rgba(0,0,0,0.8)] filter brightness-105"
            />
          </div>

          {/* Badges flotantes al estilo de la imagen del cliente */}
          <div className="absolute right-4 sm:right-10 top-4 sm:top-8 flex flex-col items-end gap-2 z-10">
            <div
              className="px-3 py-1.5 rounded-xl border flex items-center gap-2 backdrop-blur-md animate-pulse"
              style={{
                background: "rgba(10, 15, 26, 0.85)",
                borderColor: "rgba(212, 168, 67, 0.6)",
                boxShadow: "0 0 20px rgba(212, 168, 67, 0.3)",
              }}>
              <span className="text-xl sm:text-2xl font-black text-[#d4a843]" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                +10%
              </span>
              <div className="text-right leading-none">
                <span className="text-[10px] sm:text-xs font-bold uppercase text-white tracking-wide block">
                  Bonus Diario
                </span>
                <span className="text-[9px] text-[#8a8fa0]">Todos los días</span>
              </div>
            </div>

            <div
              className="px-2.5 py-1 rounded-lg border flex items-center gap-1.5 backdrop-blur-sm"
              style={{
                background: "rgba(24, 165, 84, 0.15)",
                borderColor: "rgba(24, 165, 84, 0.4)",
              }}>
              <Sparkles className="w-3 h-3 text-[#18a554]" />
              <span className="text-[10px] sm:text-[11px] font-bold text-[#18a554] uppercase tracking-wider">
                Giro Gratis Diario
              </span>
            </div>

            <div
              className="hidden sm:inline-block px-2.5 py-0.5 rounded text-[10px] font-mono tracking-widest text-gray-400 border border-white/10 uppercase"
              style={{ background: "rgba(0,0,0,0.5)" }}>
              Solo en Pagostore
            </div>
          </div>
        </div>
      ),
    },

    // SLIDE 2: CATÁLOGO MAYORISTA & PINES DIGITALES
    {
      id: "catalog",
      badge: {
        icon: Sparkles,
        text: "Precios Exclusivos Mayoristas",
        style: {
          color: "#34d399",
          bg: "rgba(16, 185, 129, 0.12)",
          border: "rgba(16, 185, 129, 0.35)",
        },
      },
      title: "PINES DIGITALES & GIFT CARDS",
      titleHighlight: "PRECIOS VIP",
      subtitle:
        "Roblox Robux, PlayStation, Xbox, Steam, Nintendo y más con entrega instantánea de códigos para tu negocio.",
      ctaText: "Ver Catálogo Completo",
      ctaStyle: {
        background: "linear-gradient(135deg, #18a554, #0f7a3d)",
        color: "#ffffff",
        boxShadow: "0 4px 20px rgba(24, 165, 84, 0.4)",
      },
      gradient: "from-[#081511] via-[#0d221c] to-[#143229]",
      accentGlow: "rgba(24, 165, 84, 0.2)",
      renderVisual: () => (
        <div className="relative w-full h-full flex items-center justify-end select-none pointer-events-none pr-4 sm:pr-8">
          <div
            className="absolute -right-8 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl opacity-35 pointer-events-none"
            style={{ background: "radial-gradient(circle, #18a554 0%, #065f46 60%, transparent 80%)" }}
          />

          <div className="grid grid-cols-2 gap-2 sm:gap-3 max-w-[260px] sm:max-w-[300px]">
            {[
              { name: "Roblox", sub: "Robux Pines", color: "#ef4444", icon: Gamepad2 },
              { name: "PlayStation", sub: "PSN Cards", color: "#3b82f6", icon: Gift },
              { name: "Steam", sub: "Wallet Codes", color: "#06b6d4", icon: Sparkles },
              { name: "Xbox", sub: "Game Pass", color: "#22c55e", icon: Shield },
            ].map((p, i) => {
              const Icon = p.icon;
              return (
                <div
                  key={i}
                  className="p-3 sm:p-4 rounded-xl border backdrop-blur-md flex flex-col justify-between transition-transform duration-300"
                  style={{
                    background: "rgba(16, 24, 28, 0.85)",
                    borderColor: `${p.color}40`,
                    boxShadow: `0 4px 15px ${p.color}15`,
                  }}>
                  <div className="flex items-center justify-between mb-2">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: p.color }} />
                    <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                      Inmediato
                    </span>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-white leading-tight" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                      {p.name}
                    </p>
                    <p className="text-[10px] text-gray-400 leading-tight">{p.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },

    // SLIDE 3: RECARGA DE SALDO AL INSTANTE (BINANCE & PAGOS)
    {
      id: "saldo",
      badge: {
        icon: Zap,
        text: "Acreditación 24/7 en Minutos",
        style: {
          color: "#fbbf24",
          bg: "rgba(251, 191, 36, 0.12)",
          border: "rgba(251, 191, 36, 0.35)",
        },
      },
      title: "ACREDITA TU SALDO",
      titleHighlight: "SIN COMISIÓN",
      subtitle:
        "Recarga tu cuenta mayorista mediante Binance Pay y pagos locales para comprar automáticamente a cualquier hora.",
      ctaText: "Recargar Saldo Ahora",
      ctaStyle: {
        background: "linear-gradient(135deg, #f59e0b, #b45309)",
        color: "#0a0c10",
        boxShadow: "0 4px 20px rgba(245, 158, 11, 0.4)",
      },
      gradient: "from-[#171208] via-[#241a0b] to-[#36270e]",
      accentGlow: "rgba(245, 158, 11, 0.2)",
      renderVisual: () => (
        <div className="relative w-full h-full flex items-center justify-end select-none pointer-events-none pr-4 sm:pr-10">
          <div
            className="absolute -right-8 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl opacity-35 pointer-events-none"
            style={{ background: "radial-gradient(circle, #f59e0b 0%, #78350f 60%, transparent 80%)" }}
          />

          <div
            className="p-5 sm:p-6 rounded-2xl border backdrop-blur-xl flex flex-col gap-3 max-w-[280px] w-full"
            style={{
              background: "rgba(20, 16, 10, 0.88)",
              borderColor: "rgba(245, 158, 11, 0.4)",
              boxShadow: "0 8px 30px rgba(0,0,0,0.6)",
            }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Binance Pay</p>
                  <p className="text-[10px] text-gray-400">Confirmación rápida</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                0% Fee
              </span>
            </div>

            <div className="border-t border-white/10 pt-3 flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-[11px] text-gray-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Saldo disponible de inmediato</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-gray-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Historial de transacciones transparente</span>
              </div>
            </div>
          </div>
        </div>
      ),
    },

    // SLIDE 4: SER DISTRIBUIDOR OFICIAL
    {
      id: "distribuidor",
      badge: {
        icon: Briefcase,
        text: "Alianzas & Revendedores",
        style: {
          color: "#38bdf8",
          bg: "rgba(56, 189, 248, 0.12)",
          border: "rgba(56, 189, 248, 0.35)",
        },
      },
      title: "CONVIÉRTETE EN DISTRIBUIDOR",
      titleHighlight: "OFICIAL",
      subtitle:
        "Multiplica tus ingresos revendiendo pines y recargas digitales. Acceso a precios mayoristas y soporte preferencial.",
      ctaText: "Ser Distribuidor",
      ctaStyle: {
        background: "linear-gradient(135deg, #d4a843, #a07020)",
        color: "#0a0c10",
        boxShadow: "0 4px 20px rgba(212, 168, 67, 0.4)",
      },
      gradient: "from-[#08101a] via-[#0d1a2c] to-[#142640]",
      accentGlow: "rgba(56, 189, 248, 0.2)",
      renderVisual: () => (
        <div className="relative w-full h-full flex items-center justify-end select-none pointer-events-none pr-4 sm:pr-8">
          <div
            className="absolute -right-8 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl opacity-35 pointer-events-none"
            style={{ background: "radial-gradient(circle, #38bdf8 0%, #1e3a8a 60%, transparent 80%)" }}
          />

          <div
            className="p-5 sm:p-6 rounded-2xl border backdrop-blur-xl flex flex-col gap-3 max-w-[280px] w-full"
            style={{
              background: "rgba(10, 18, 28, 0.88)",
              borderColor: "rgba(56, 189, 248, 0.4)",
              boxShadow: "0 8px 30px rgba(0,0,0,0.6)",
            }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <p className="text-sm font-bold text-white uppercase tracking-wider" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                  Red de Aliados
                </p>
                <p className="text-[11px] text-cyan-300">Margen comercial VIP</p>
              </div>
            </div>

            <div className="border-t border-white/10 pt-2 flex flex-col gap-1.5">
              <span className="text-[11px] text-gray-300">✓ Panel exclusivo de revendedor</span>
              <span className="text-[11px] text-gray-300">✓ Catálogo y stock en vivo</span>
              <span className="text-[11px] text-gray-300">✓ Asistencia técnica personalizada</span>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div
      className="relative w-full mb-8 sm:mb-12 group select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}>
      {/* Contenedor del Carrusel Embla con soporte para Center-Peek */}
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-2 sm:-ml-3 py-2">
          {slides.map((slide, index) => {
            const isActive = index === selectedIndex;
            const BadgeIcon = slide.badge.icon;

            return (
              <div
                key={slide.id}
                className="flex-[0_0_92%] sm:flex-[0_0_88%] md:flex-[0_0_82%] lg:flex-[0_0_78%] min-w-0 pl-2 sm:pl-3"
                onClick={() => {
                  if (!isActive) scrollTo(index);
                }}>
                <div
                  className={`relative overflow-hidden rounded-2xl transition-all duration-500 border ${
                    isActive
                      ? "opacity-100 scale-100 border-[rgba(212,168,67,0.35)] shadow-[0_12px_45px_rgba(0,0,0,0.75)] cursor-default"
                      : "opacity-45 sm:opacity-55 scale-[0.97] hover:opacity-75 border-white/10 cursor-pointer"
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${slide.gradient})`,
                    minHeight: "280px",
                  }}>
                  {/* Iluminación decorativa */}
                  <div
                    className="absolute top-0 left-0 w-full h-[1px] opacity-70"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, rgba(212, 168, 67, 0.8), transparent)",
                    }}
                  />
                  <div
                    className="absolute bottom-0 left-0 w-full h-[1px] opacity-30"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, rgba(212, 168, 67, 0.4), transparent)",
                    }}
                  />

                  {/* Grid de contenido: Izquierda (Texto + CTA) y Derecha (Visuales) */}
                  <div className="relative z-10 grid grid-cols-1 md:grid-cols-[58%_42%] lg:grid-cols-[55%_45%] min-h-[280px] sm:min-h-[300px] md:min-h-[320px]">
                    {/* COLUMNA IZQUIERDA: Alineada a la izquierda (Título, Subtítulo y Botón de acción) */}
                    <div className="p-6 sm:p-8 md:p-10 flex flex-col justify-center items-start text-left space-y-3 sm:space-y-4">
                      {/* Badge / Tag superior */}
                      <div
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border backdrop-blur-sm"
                        style={{
                          color: slide.badge.style.color,
                          background: slide.badge.style.bg,
                          borderColor: slide.badge.style.border,
                        }}>
                        <BadgeIcon className="w-3.5 h-3.5" />
                        <span>{slide.badge.text}</span>
                      </div>

                      {/* TÍTULO alineado a la izquierda */}
                      <h2
                        className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-white leading-tight"
                        style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                        {slide.title}{" "}
                        <span
                          className="text-transparent bg-clip-text"
                          style={{
                            backgroundImage:
                              "linear-gradient(90deg, #d4a843 0%, #f5cb6c 50%, #d4a843 100%)",
                            textShadow: "0 0 30px rgba(212,168,67,0.3)",
                          }}>
                          {slide.titleHighlight}
                        </span>
                      </h2>

                      {/* SUBTÍTULO alineado a la izquierda */}
                      <p className="text-xs sm:text-sm md:text-base text-gray-300 font-normal max-w-lg leading-relaxed">
                        {slide.subtitle}
                      </p>

                      {/* BOTÓN DE ACCIÓN alineado a la izquierda */}
                      <div className="pt-2 sm:pt-3 flex justify-start">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAction(slide.id);
                          }}
                          className="group flex items-center gap-2.5 px-5 sm:px-7 py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base transition-all duration-200 hover:brightness-110 active:scale-95 cursor-pointer"
                          style={{
                            background: slide.ctaStyle.background,
                            color: slide.ctaStyle.color,
                            fontFamily: "'Rajdhani', sans-serif",
                            boxShadow: slide.ctaStyle.boxShadow,
                            letterSpacing: "0.03em",
                          }}>
                          <span>{slide.ctaText}</span>
                          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </button>
                      </div>
                    </div>

                    {/* COLUMNA DERECHA: Elementos visuales / Gráficos gamers */}
                    <div className="relative hidden md:flex items-center justify-end overflow-hidden">
                      {slide.renderVisual()}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Flechas circulares de navegación izquierda y derecha */}
      <button
        onClick={scrollPrev}
        aria-label="Banner anterior"
        className="absolute left-1 sm:left-3 md:left-6 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.6)] backdrop-blur-md"
        style={{
          background: "rgba(9, 11, 15, 0.85)",
          border: "1px solid rgba(212, 168, 67, 0.4)",
          color: "#d4a843",
        }}>
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={scrollNext}
        aria-label="Siguiente banner"
        className="absolute right-1 sm:right-3 md:right-6 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.6)] backdrop-blur-md"
        style={{
          background: "rgba(9, 11, 15, 0.85)",
          border: "1px solid rgba(212, 168, 67, 0.4)",
          color: "#d4a843",
        }}>
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Paginación con puntos / dots en la parte inferior */}
      <div className="flex items-center justify-center gap-2 mt-4 sm:mt-5">
        {scrollSnaps.map((_, idx) => (
          <button
            key={idx}
            onClick={() => scrollTo(idx)}
            aria-label={`Ir al banner ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              idx === selectedIndex
                ? "w-8 bg-gradient-to-r from-[#d4a843] to-[#f5cb6c] shadow-[0_0_12px_rgba(212,168,67,0.7)]"
                : "w-2 bg-[#8a8fa0]/30 hover:bg-[#8a8fa0]/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

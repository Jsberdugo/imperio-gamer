import { useState } from "react";
import { ChevronDown, ChevronUp, Gamepad2, Search, Star, Zap } from "lucide-react";
import { PRODUCTS } from "../../data/products";
import { getTier } from "../../utils/getTier";
import { ProductCard } from "./ProductCard";
import TierIcon from "../profile/TierIcon";

type Product = (typeof PRODUCTS)[0];
type Filter = "todos" | "pin" | "recarga";

/* ──────────────────────────────────────────────────────────────
   CATÁLOGO MAYORISTA — buscador, filtros y categorías plegables
────────────────────────────────────────────────────────────── */
export function CatalogSection({
  loggedIn,
  tier,
  lastConfirmedId,
  onLoginRequired,
  onRequestBuy,
}: {
  loggedIn: boolean;
  tier: ReturnType<typeof getTier>;
  lastConfirmedId: number | null;
  onLoginRequired: (name: string) => void;
  onRequestBuy: (product: Product) => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const q = search.trim().toLowerCase();
  const visible = PRODUCTS.filter(
    (p) =>
      (filter === "todos" || p.delivery === filter) &&
      (!q || [p.name, p.category, p.sku].some((v) => v.toLowerCase().includes(q))),
  );

  // Recargas directas primero, luego "Más pedidos", luego el resto por categoría
  const groups: { key: string; title: string; subtitle?: string; icon: React.ReactNode; items: Product[] }[] = [];
  const byCategory = (items: Product[]) => {
    const map = new Map<string, Product[]>();
    items.forEach((p) => map.set(p.category, [...(map.get(p.category) ?? []), p]));
    return map;
  };
  byCategory(visible.filter((p) => p.delivery === "recarga")).forEach((items, cat) =>
    groups.push({ key: `rec-${cat}`, title: `Categoría: ${cat}`, subtitle: "Recarga Directa", icon: <Zap className="w-4 h-4" />, items }),
  );
  const popular = visible.filter((p) => p.delivery === "pin" && p.popular);
  if (popular.length)
    groups.push({ key: "popular", title: "Más pedidos", icon: <Star className="w-4 h-4" />, items: popular });
  byCategory(visible.filter((p) => p.delivery === "pin" && !p.popular)).forEach((items, cat) =>
    groups.push({ key: `pin-${cat}`, title: `Categoría: ${cat}`, subtitle: "Pines", icon: <Gamepad2 className="w-4 h-4" />, items }),
  );

  const toggle = (k: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(k) ? next.delete(k) : next.add(k);
      return next;
    });

  const chip = (key: Filter, label: React.ReactNode) => (
    <button
      key={key}
      onClick={() => setFilter(key)}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all"
      style={
        filter === key
          ? { background: "rgba(212,168,67,0.15)", color: "#d4a843", border: "1px solid rgba(212,168,67,0.6)" }
          : { background: "#161b26", color: "#8a8fa0", border: "1px solid rgba(212,168,67,0.12)" }
      }>
      {label}
    </button>
  );

  return (
    <div id="catalogo-mayorista">
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
            Catálogo Mayorista
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {PRODUCTS.length} productos · Precios exclusivos
          </p>
          {loggedIn && tier.discount > 0 && (
            <div
              className="inline-flex items-center gap-2 px-3 py-1 mt-2 rounded-full text-xs font-semibold"
              style={{ background: tier.bg, color: tier.color, border: `1px solid ${tier.border}` }}>
              <TierIcon tier={tier} size={14} />-{tier.discount}% aplicado
            </div>
          )}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
          <div className="relative sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar productos, códigos o SKUs..."
              className="w-full pl-9 pr-3 py-2 rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              style={{ background: "#161b26", border: "1px solid rgba(212,168,67,0.18)" }}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {chip("todos", "Todos")}
            {chip("pin", <><Gamepad2 className="w-3.5 h-3.5" /> Pines</>)}
            {chip("recarga", <><Zap className="w-3.5 h-3.5" /> Recarga Directa</>)}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {groups.map((g) => {
          const open = !collapsed.has(g.key);
          return (
            <section key={g.key}>
              <button
                onClick={() => toggle(g.key)}
                aria-expanded={open}
                className="w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-lg text-left transition-all hover:brightness-110"
                style={{
                  background: "rgba(212,168,67,0.08)",
                  border: "1px solid rgba(212,168,67,0.45)",
                  color: "#d4a843",
                  fontFamily: "'Rajdhani', sans-serif",
                }}>
                <span className="flex items-center gap-2 font-bold uppercase tracking-wide text-sm sm:text-base">
                  {g.icon}
                  {g.title}
                  {g.subtitle && (
                    <span className="normal-case font-semibold text-xs sm:text-sm" style={{ color: "#c9b37a" }}>
                      ({g.subtitle})
                    </span>
                  )}
                  <span className="font-semibold">({g.items.length})</span>
                </span>
                {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {open && (
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-3">
                  {g.items.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      loggedIn={loggedIn}
                      onLoginRequired={onLoginRequired}
                      onRequestBuy={onRequestBuy}
                      tier={tier}
                      justConfirmed={lastConfirmedId === p.id}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
        {groups.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-10">
            No se encontraron productos para “{search}”.
          </p>
        )}
      </div>
    </div>
  );
}

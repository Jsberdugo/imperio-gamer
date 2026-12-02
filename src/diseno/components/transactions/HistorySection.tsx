import { useState } from "react";
import { Download, Search, ShoppingCart, Wallet } from "lucide-react";
import { Transaction } from "../../types/transaction";
import { TransactionsTable } from "./TransactionsTable";

type TypeFilter = "todos" | "recarga" | "compra";
type StatusFilter = "todos" | Transaction["status"];

const MONTHS: Record<string, number> = {
  ene: 0, jan: 0, feb: 1, mar: 2, abr: 3, apr: 3, may: 4, jun: 5,
  jul: 6, ago: 7, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dic: 11, dec: 11,
};

// "28 Jun 2026, 14:32" → timestamp (los meses pueden venir en español o inglés)
function parseTxDate(s: string): number {
  const m = s.match(/(\d{1,2})\s+([a-záéíóú.]+)\s+(\d{4}),?\s*(\d{1,2})?:?(\d{2})?/i);
  if (!m) return NaN;
  const month = MONTHS[m[2].toLowerCase().replace(".", "")];
  return new Date(+m[3], month ?? 0, +m[1], +(m[4] ?? 0), +(m[5] ?? 0)).getTime();
}

const describe = (tx: Transaction) =>
  tx.type === "recarga" ? "Recarga de saldo" : `${tx.product} (${tx.qty} unid.)`;

/* ──────────────────────────────────────────────────────────────
   HISTORIAL — buscador, rango de fechas, tipo, estado y descarga
────────────────────────────────────────────────────────────── */
export function HistorySection({ transactions }: { transactions: Transaction[] }) {
  const empty = { text: "", from: "", to: "", type: "todos" as TypeFilter, status: "todos" as StatusFilter };
  const [draft, setDraft] = useState(empty);
  const [query, setQuery] = useState(empty);

  const filtered = transactions.filter((tx) => {
    const q = query.text.trim().toLowerCase();
    if (q && ![tx.id, describe(tx), ...(tx.type === "compra" ? tx.codes : [])].some((v) => v.toLowerCase().includes(q))) return false;
    const ts = parseTxDate(tx.date);
    if (query.from && ts < new Date(query.from).getTime()) return false;
    if (query.to && ts > new Date(query.to).getTime()) return false;
    if (query.type !== "todos" && tx.type !== query.type) return false;
    if (query.status !== "todos" && tx.status !== query.status) return false;
    return true;
  });

  // Botones rápidos Saldo / Compra: aplican el filtro de tipo al instante
  const quickType = (t: TypeFilter) => {
    const type = query.type === t ? "todos" : t;
    setDraft((d) => ({ ...d, type }));
    setQuery((q) => ({ ...q, type }));
  };

  const downloadHistory = () => {
    const rows = [
      ["ID", "Tipo", "Descripción", "Fecha", "Monto", "Saldo restante", "Estado", "Códigos"],
      ...filtered.map((tx) => [
        tx.id,
        tx.type === "recarga" ? "Saldo" : "Compra",
        describe(tx),
        tx.date,
        tx.type === "recarga" ? `+${tx.amount}` : tx.amount,
        tx.balanceAfter !== undefined ? `$${tx.balanceAfter.toFixed(2)}` : "",
        tx.status,
        tx.type === "compra" ? tx.codes.join(" | ") : "",
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "historial-imperio-gamer.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const fieldStyle = { background: "#161b26", border: "1px solid rgba(212,168,67,0.18)", colorScheme: "dark" } as const;
  const fieldCls = "w-full px-3 py-2 rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none";

  return (
    <div>
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
            Historial de Transacciones
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {filtered.length} operaciones registradas
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => quickType("recarga")}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:brightness-110"
            style={{
              background: query.type === "recarga" ? "rgba(93,217,252,0.25)" : "rgba(93,217,252,0.1)",
              color: "#5DD9FC",
              border: `1px solid rgba(93,217,252,${query.type === "recarga" ? 0.7 : 0.25})`,
            }}>
            <Wallet className="w-4 h-4" /> Saldo
          </button>
          <button
            onClick={() => quickType("compra")}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:brightness-110"
            style={{
              background: query.type === "compra" ? "rgba(212,168,67,0.3)" : "rgba(212,168,67,0.12)",
              color: "#d4a843",
              border: `1px solid rgba(212,168,67,${query.type === "compra" ? 0.7 : 0.25})`,
            }}>
            <ShoppingCart className="w-4 h-4" /> Compra
          </button>
          <button
            onClick={downloadHistory}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:brightness-110"
            style={{ background: "rgba(212,168,67,0.08)", color: "#f0d58a", border: "1px solid rgba(212,168,67,0.6)" }}>
            <Download className="w-4 h-4" /> Descargar historial
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(draft);
        }}
        className="rounded-2xl p-4 mb-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1.4fr_1fr_1fr_auto] gap-3 items-end"
        style={{ background: "rgba(16,20,28,0.88)", border: "1px solid rgba(212,168,67,0.25)" }}>
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="ig-h-search" className="text-xs font-bold uppercase tracking-widest">Buscar</label>
            {JSON.stringify(query) !== JSON.stringify(empty) && (
              <button type="button" onClick={() => { setDraft(empty); setQuery(empty); }}
                className="text-xs font-semibold text-red-400 hover:text-red-300">
                Limpiar
              </button>
            )}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input id="ig-h-search" value={draft.text} onChange={(e) => setDraft((d) => ({ ...d, text: e.target.value }))}
              placeholder="Buscar por ID, transacción..." className={`${fieldCls} pl-9`} style={fieldStyle} />
          </div>
        </div>
        <div>
          <label htmlFor="ig-h-from" className="block text-xs text-muted-foreground mb-1.5">Desde</label>
          <input id="ig-h-from" type="datetime-local" value={draft.from} onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))}
            className={fieldCls} style={fieldStyle} />
        </div>
        <div>
          <label htmlFor="ig-h-to" className="block text-xs text-muted-foreground mb-1.5">Hasta</label>
          <input id="ig-h-to" type="datetime-local" value={draft.to} onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))}
            className={fieldCls} style={fieldStyle} />
        </div>
        <div>
          <label htmlFor="ig-h-type" className="block text-xs text-muted-foreground mb-1.5">Tipo:</label>
          <select id="ig-h-type" value={draft.type} onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value as TypeFilter }))}
            className={fieldCls} style={fieldStyle}>
            <option value="todos">Todos</option>
            <option value="recarga">Saldo</option>
            <option value="compra">Compra</option>
          </select>
        </div>
        <div>
          <label htmlFor="ig-h-status" className="block text-xs text-muted-foreground mb-1.5">Estado:</label>
          <select id="ig-h-status" value={draft.status} onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as StatusFilter }))}
            className={fieldCls} style={fieldStyle}>
            <option value="todos">Todos</option>
            <option value="Completado">Completado</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Cancelado">Cancelado</option>
          </select>
        </div>
        <button type="submit"
          className="flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg text-sm font-bold transition-all hover:brightness-110 active:scale-95"
          style={{ background: "linear-gradient(135deg,#d4a843,#a07020)", color: "#0a0c10" }}>
          <Search className="w-4 h-4" /> Buscar
        </button>
      </form>

      {filtered.length ? (
        <TransactionsTable transactions={filtered} />
      ) : (
        <p className="text-center text-sm text-muted-foreground py-10">
          No hay transacciones que coincidan con los filtros.
        </p>
      )}
    </div>
  );
}

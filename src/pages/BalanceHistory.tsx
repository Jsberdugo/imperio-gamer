import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { BalanceHeader } from "@/features/balance/components/BalanceHeader";
import { BalanceKpiCards } from "@/features/balance/components/BalanceKpiCards";
import { FiltroFecha } from "../components/filters/FiltroFecha";
import { MovimientosSaldo } from "../components/saldo/MovimientosSaldo";
import { useSesion } from "../hooks/useSesion";
import { useViasDeRecarga } from "../hooks/useViasDeRecarga";
import { emptyDateFilter, type DateFilterState } from "../lib/dateFilters";
import { useTiendaFeatures } from "../lib/tienda";

/** Saldo actual y lo que entró y salió de la billetera, filtrado por periodo en el backend. */
export function BalanceHistory() {
  const navigate = useNavigate();
  const features = useTiendaFeatures();
  const { cliente, saldo } = useSesion();
  const vias = useViasDeRecarga();
  const [filtro, setFiltro] = useState<DateFilterState>(emptyDateFilter);

  // Una tienda sin saldo no tiene este historial.
  if (!features.saldoEnabled) return <Navigate to="/" replace />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <BalanceHeader
        onBackToCatalog={() => navigate("/catalog")}
        rechargeTo={vias.hay ? "/recharge" : undefined}
      />

      {/* Solo cuando el saldo real ya llegó: nunca un 0.00 inventado. */}
      {cliente && <BalanceKpiCards currentBalance={`$${saldo.toFixed(2)}`} />}

      <div className="p-4 rounded-2xl bg-[#10141c] border border-[#d4a843]/20 shadow-xl">
        <FiltroFecha valor={filtro} onChange={setFiltro} />
      </div>

      <div className="p-4 sm:p-5 rounded-2xl bg-[#10141c] border border-[#d4a843]/20 shadow-xl">
        <MovimientosSaldo filtro={filtro} />
      </div>
    </div>
  );
}

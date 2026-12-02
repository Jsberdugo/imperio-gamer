import React from 'react';

interface ApiDocsPanelProps {
  webhook: string;
}

export const ApiDocsPanel: React.FC<ApiDocsPanelProps> = ({
  webhook
}) => {
  return (
    <div className="space-y-4 font-mono text-xs">
      <div className="p-3.5 rounded-xl bg-black/60 border border-white/15 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-[#E2E8F0]/60 font-sans">
          <span>1. Endpoint: Recarga Directa</span>
          <span className="text-emerald-400 font-bold">POST /v1/order/direct</span>
        </div>
        <pre className="text-blue-300 overflow-x-auto p-2 bg-[#1A0407] rounded-lg">
    {`// Request Payload
    {
      "product_id": "prod-ff",
      "denomination_id": "ff-1060",
      "player_id": "284910284",
      "quantity": 1,
      "callback_url": "${webhook}"
    }`}
        </pre>
      </div>
      <div className="p-3.5 rounded-xl bg-black/60 border border-white/15 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-[#E2E8F0]/60 font-sans">
          <span>2. Endpoint: Compra Masiva de Pines</span>
          <span className="text-[#FFD700] font-bold">POST /v1/order/pins</span>
        </div>
        <pre className="text-amber-200 overflow-x-auto p-2 bg-[#1A0407] rounded-lg">
    {`// Response Instant
    {
      "status": "completed",
      "order_id": "ORD-2025-9941",
      "pins": [
        { "code": "STM-9K2L-88XP-4410", "serial": "SN-00192", "denomination": "$10 USD" }
      ],
      "final_balance_usdt": 2850.20
    }`}
        </pre>
      </div>
    </div>
  );
};

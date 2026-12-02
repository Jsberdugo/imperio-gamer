import React from 'react';

/** Título de la pantalla de historial (estilo Imperio Gamer). */
export const PurchasesHeader: React.FC = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold font-display">Historial de Transacciones</h1>
      <p className="text-sm text-muted-foreground mt-1">Todas tus operaciones en un solo lugar.</p>
    </div>
  );
};

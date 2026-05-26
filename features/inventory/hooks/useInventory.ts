import { useApp } from '@/context/AppContext';

/**
 * Domain hook — Inventory / Stock.
 */
export const useInventory = () => {
  const ctx = useApp();
  return {
    consumeStock: ctx.consumeStock,
    assignStockToCrew: ctx.assignStockToCrew,
    removeCrewStock: ctx.removeCrewStock,
    updateCrewStockQuantity: ctx.updateCrewStockQuantity,
  };
};

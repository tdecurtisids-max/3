import { useApp } from '@/context/AppContext';

/**
 * Domain hook — Crews.
 */
export const useCrew = () => {
  const ctx = useApp();
  return {
    crews: ctx.crews,
    getCrew: ctx.getCrew,
    addCrew: ctx.addCrew,
    updateCrew: ctx.updateCrew,
    addCrewMember: ctx.addCrewMember,
    updateCrewMember: ctx.updateCrewMember,
    removeCrewMember: ctx.removeCrewMember,
    updateCrewWorkStatus: ctx.updateCrewWorkStatus,
    assignVehicleToCrew: ctx.assignVehicleToCrew,
    assignStockToCrew: ctx.assignStockToCrew,
    removeCrewStock: ctx.removeCrewStock,
    updateCrewStockQuantity: ctx.updateCrewStockQuantity,
    getCrewVehicleHistory: ctx.getCrewVehicleHistory,
  };
};

// Backwards-compat alias.
export const useCrews = useCrew;

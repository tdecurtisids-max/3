import { useApp } from "@/context/AppContext";

/**
 * ===============================
 * 🧾 WORK ORDERS (LEGACY)
 * ===============================
 */
export const useWorkOrders = () => {
  const {
    workOrders,
    addWorkOrder,
    getWorkOrder,
    getWorkOrdersForTicket,
  } = useApp();

  return {
    workOrders,
    addWorkOrder,
    getWorkOrder,
    getWorkOrdersForTicket,
  };
};

/**
 * ===============================
 * 🆕 OT MANTENIMIENTO (NUEVO SISTEMA)
 * ===============================
 */
export const useOTMantenimiento = () => {
  const {
    otMantenimientos,
    addOTMantenimiento,
    getOTMantenimiento,
    getOTMantenimientoByTicket,
  } = useApp();

  return {
    otMantenimientos,
    addOTMantenimiento,
    getOTMantenimiento,
    getOTMantenimientoByTicket,
  };
};
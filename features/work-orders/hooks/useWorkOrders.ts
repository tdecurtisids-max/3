import { useApp } from '@/context/AppContext';

/**
 * Domain hook — Work Orders (OT)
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

export default useWorkOrders;
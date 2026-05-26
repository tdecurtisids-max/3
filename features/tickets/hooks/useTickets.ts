import { useApp } from '@/context/AppContext';

/**
 * Domain hook — Tickets.
 * Selects only ticket-related state & actions from AppContext.
 */
export const useTickets = () => {
  const ctx = useApp();
  return {
    tickets: ctx.tickets,
    addTicket: ctx.addTicket,
    updateTicketStatus: ctx.updateTicketStatus,
    getTicket: ctx.getTicket,
    assignTicketToCrew: ctx.assignTicketToCrew,
    submitWorkResult: ctx.submitWorkResult,
    fetchTickets: ctx.fetchTickets,
    getCrewTickets: ctx.getCrewTickets,
  };
};

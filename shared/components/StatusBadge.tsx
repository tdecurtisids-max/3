import { TicketStatus, PriorityLevel, TICKET_STATUS_LABELS } from '@/types';

/* =========================
   STATUS
========================= */

const statusStyles: Record<TicketStatus, string> = {
  pendiente_asignacion: 'bg-red-500/15 text-red-400 border-red-500/30',
  asignado: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  en_ejecucion: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  aplazado: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  en_revision: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  cerrado: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
};

export const StatusBadge = ({ status }: { status: TicketStatus }) => {
  const safeStatus: TicketStatus = (status ?? 'pendiente_asignacion') as TicketStatus;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-mono font-medium ${
        statusStyles[safeStatus] ?? 'bg-muted text-muted-foreground border-border'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
      {TICKET_STATUS_LABELS[safeStatus] ?? safeStatus}
    </span>
  );
};

/* =========================
   PRIORITY
========================= */

const priorityStyles: Record<PriorityLevel, string> = {
  baja: 'bg-priority-low/15 text-priority-low border-priority-low/30',
  media: 'bg-priority-medium/15 text-priority-medium border-priority-medium/30',
  alta: 'bg-priority-high/15 text-priority-high border-priority-high/30',
  critica: 'bg-priority-critical/15 text-priority-critical border-priority-critical/30',
};

const priorityLabels: Record<PriorityLevel, string> = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
  critica: 'Crítica',
};

export const PriorityBadge = ({ priority }: { priority: PriorityLevel }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-mono font-medium ${
      priorityStyles[priority] ?? ''
    }`}
  >
    {priorityLabels[priority] ?? priority}
  </span>
);

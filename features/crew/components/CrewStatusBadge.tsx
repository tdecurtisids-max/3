import { CrewWorkStatus } from '@/types';

const styles: Record<CrewWorkStatus, string> = {

  asignado:
    'bg-status-open/15 text-status-open border-status-open/30',

  aplazado:
    'bg-priority-high/15 text-priority-high border-priority-high/30',

  en_ejecucion:
    'bg-status-in-progress/15 text-status-in-progress border-status-in-progress/30',

  en_revision:
    'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',

  cerrado:
    'bg-status-closed/15 text-status-closed border-status-closed/30',
};

const labels: Record<CrewWorkStatus, string> = {

  asignado:
    'Asignado',

  aplazado:
    'Aplazado',

  en_ejecucion:
    'En Ejecución',

  en_revision:
    'En Revisión',

  cerrado:
    'Cerrado',
};

export const CrewStatusBadge = ({
  status
}: {
  status: CrewWorkStatus
}) => (

  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-mono font-medium ${styles[status]}`}
  >

    <span className="h-1.5 w-1.5 rounded-full bg-current" />

    {labels[status]}

  </span>
);
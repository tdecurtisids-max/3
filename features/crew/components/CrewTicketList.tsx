import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';

import { CrewStatusBadge } from '@/components/CrewStatusBadge';
import { PriorityBadge } from '@/components/StatusBadge';

import TicketCalendarFilter from '../../tickets/pages/TicketCalendarFilter';

import {
  CrewWorkStatus,
  CREW_WORK_STATUS_LABELS,
  PriorityLevel,
  Ticket
} from '@/types';

import {
  Camera,
  Clock,
  ArrowRight
} from 'lucide-react';

interface Props {
  crewId: string;
  tickets?: Ticket[];
}

const CrewTicketList = ({ crewId, tickets }: Props) => {
  const safeTickets = tickets ?? [];

  const [statusFilter, setStatusFilter] =
    useState<CrewWorkStatus | 'all'>('all');

  const [priorityFilter, setPriorityFilter] =
    useState<PriorityLevel | 'all'>('all');

  const [selectedDates, setSelectedDates] =
    useState<string[]>([]);

  // FECHA DEL TICKET
  const formatDate = (ticket: Ticket) => {
    const raw =
      ticket.assignedDate ||
      (ticket as any).assigned_at;

    if (!raw) return null;

    return new Date(raw)
      .toISOString()
      .slice(0, 10);
  };

  const filtered = useMemo(() => {
    let t = [...safeTickets];

    // SOLO TICKETS DE LA CUADRILLA
    t = t.filter(ticket =>
      String(ticket.crewAssignment?.crewId ?? '') === String(crewId)
    );

    // FILTRO ESTADO
    if (statusFilter !== 'all') {
      t = t.filter(ticket =>
        ticket.crewAssignment?.crewWorkStatus === statusFilter
      );
    }

    // FILTRO PRIORIDAD
    if (priorityFilter !== 'all') {
      t = t.filter(ticket =>
        ticket.priority === priorityFilter
      );
    }

    // FILTRO FECHAS
    if (selectedDates.length > 0) {
      t = t.filter(ticket => {
        const date = formatDate(ticket);

        if (!date) return false;

        return selectedDates.includes(date);
      });
    }

    // ORDEN MÁS NUEVO
    t.sort((a, b) => {
      const dateA = formatDate(a);
      const dateB = formatDate(b);

      if (!dateA || !dateB) return 0;

      return (
        new Date(dateB).getTime() -
        new Date(dateA).getTime()
      );
    });

    return t;
  }, [
    safeTickets,
    crewId,
    statusFilter,
    priorityFilter,
    selectedDates
  ]);

  return (
    <>
      {/* CALENDARIO */}
      <div className="mb-4">
        <TicketCalendarFilter
          onChange={setSelectedDates}
        />
      </div>

      {/* FILTROS */}
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">

        <select
          value={statusFilter}
          onChange={e =>
            setStatusFilter(
              e.target.value as CrewWorkStatus | 'all'
            )
          }
          className="
            h-10 rounded-lg border border-border
            bg-background px-3 text-sm
            outline-none transition
            focus:border-primary
          "
        >
          <option value="all">
            Todos los estados
          </option>

          {Object.entries(
            CREW_WORK_STATUS_LABELS
          ).map(([key, value]) => (
            <option key={key} value={key}>
              {value}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={e =>
            setPriorityFilter(
              e.target.value as PriorityLevel | 'all'
            )
          }
          className="
            h-10 rounded-lg border border-border
            bg-background px-3 text-sm
            outline-none transition
            focus:border-primary
          "
        >
          <option value="all">
            Todas las prioridades
          </option>

          <option value="baja">Baja</option>
          <option value="media">Media</option>
          <option value="alta">Alta</option>
          <option value="critica">Crítica</option>
        </select>

        {(selectedDates.length > 0 ||
          statusFilter !== 'all' ||
          priorityFilter !== 'all') && (
          <button
            onClick={() => {
              setSelectedDates([]);
              setStatusFilter('all');
              setPriorityFilter('all');
            }}
            className="
              h-10 rounded-lg
              border border-red-500/30
              bg-red-500/10 px-4
              text-sm text-red-500
              transition hover:bg-red-500/20
            "
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* HEADER */}
      <div className="mb-3 flex items-center justify-between">

        <h2 className="text-sm font-medium text-foreground">
          Tickets asignados
        </h2>

        <span
          className="
            rounded-full bg-primary/10
            px-3 py-1 text-xs
            font-medium text-primary
          "
        >
          {filtered.length} tickets
        </span>

      </div>

      {/* LISTADO */}
      <div className="space-y-2">

        {filtered.length === 0 ? (
          <div
            className="
              rounded-xl border border-dashed
              border-border bg-card
              py-10 text-center
            "
          >
            <p className="text-sm text-muted-foreground">
              No hay tickets con los filtros seleccionados.
            </p>
          </div>
        ) : (
          filtered.map(ticket => {
            const status: CrewWorkStatus =
              ticket.crewAssignment?.crewWorkStatus ||
              'asignado';

            return (
              <Link
                key={ticket.id}
                to={`/cuadrillas/${crewId}/ticket/${ticket.id}`}
                className="
                  group flex items-center gap-4
                  rounded-xl border border-border
                  bg-card p-4 transition
                  hover:border-primary/40
                  hover:shadow-sm
                "
              >
                <div className="min-w-0 flex-1">

                  <div
                    className="
                      mb-1 flex flex-wrap
                      items-center gap-2
                    "
                  >
                    <span
                      className="
                        font-mono text-xs text-primary
                      "
                    >
                      {ticket.numero || ticket.id}
                    </span>

                    <CrewStatusBadge status={status} />

                    <PriorityBadge
                      priority={ticket.priority}
                    />
                  </div>

                  <p
                    className="
                      text-sm font-medium
                      text-foreground
                    "
                  >
                    {ticket.problemType}
                  </p>

                  <p
                    className="
                      truncate text-xs
                      text-muted-foreground
                    "
                  >
                    {ticket.problemDescription}
                  </p>

                  <div
                    className="
                      mt-2 flex flex-wrap
                      items-center gap-3
                      text-xs text-muted-foreground
                    "
                  >

                    <span className="flex items-center gap-1">
                      <Camera className="h-3.5 w-3.5" />

                      {ticket.camera?.codigo ||
                        ticket.camera?.domicilio ||
                        'Sin cámara'}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />

                      {formatDate(ticket)
                        ? new Date(
                            formatDate(ticket)!
                          ).toLocaleDateString('es-AR')
                        : 'Sin fecha'}
                    </span>

                  </div>
                </div>

                <ArrowRight
                  className="
                    h-4 w-4 shrink-0
                    text-muted-foreground
                    opacity-0 transition
                    group-hover:opacity-100
                  "
                />
              </Link>
            );
          })
        )}

      </div>
    </>
  );
};

export default CrewTicketList;
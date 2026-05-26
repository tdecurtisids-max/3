import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { TicketCard } from '@/components/TicketCard';
import { GlobalSearch } from '@/components/GlobalSearch';
import TicketCalendarFilter from '@/features/tickets/pages/TicketCalendarFilter';

import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Ticket as TicketIcon,
  Calendar,
  Search,
} from 'lucide-react';

import { motion } from 'framer-motion';
import { TicketStatus, TICKET_STATUS_LABELS } from '@/types';

/* =========================
   STATUS CONFIG
========================= */
const statusConfig = [
  {
    key: 'pendiente_asignacion' as TicketStatus,
    label: 'Pendientes',
    icon: TicketIcon,
    colorClass: 'text-gray-500 bg-gray-500/10 border-gray-500/20',
  },
  {
    key: 'asignado' as TicketStatus,
    label: 'Asignados',
    icon: Calendar,
    colorClass: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  },
  {
    key: 'en_ejecucion' as TicketStatus,
    label: 'En ejecución',
    icon: Clock,
    colorClass: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
  },
  {
    key: 'en_revision' as TicketStatus,
    label: 'En revisión',
    icon: Eye,
    colorClass: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
  },
  {
    key: 'cerrado' as TicketStatus,
    label: 'Cerrados',
    icon: CheckCircle,
    colorClass: 'text-green-500 bg-green-500/10 border-green-500/20',
  },
];

const Dashboard = () => {
  const { tickets } = useApp();

  const [statusFilter, setStatusFilter] =
    useState<TicketStatus | 'all'>('all');

  const [ticketSearch, setTicketSearch] =
    useState('');

  const [priorityFilter, setPriorityFilter] =
    useState<'all' | 'critica' | 'alta' | 'media' | 'baja'>('all');

  const [selectedDates, setSelectedDates] =
    useState<string[]>([]);

  /* =========================
     CONTADORES
  ========================= */
  const counts = statusConfig.map(s => ({
    ...s,
    count: tickets.filter(t => t.status === s.key).length,
  }));

  const criticalCount = tickets.filter(
    t => t.priority === 'critica' && t.status !== 'cerrado'
  ).length;

  /* =========================
     FILTROS
  ========================= */
  let filtered = tickets;

  // STATUS
  if (statusFilter !== 'all') {
    filtered = filtered.filter(t => t.status === statusFilter);
  }

  // PRIORIDAD
  if (priorityFilter !== 'all') {
    filtered = filtered.filter(t => t.priority === priorityFilter);
  }

  // FECHAS (multi-select calendario)
  if (selectedDates.length > 0) {
    filtered = filtered.filter(t => {
      const date =
        t.assignedDate ||
        t.crewAssignment?.assignedAt ||
        (t as any).assigned_date;

      if (!date) return false;

      const normalized = new Date(date)
        .toISOString()
        .slice(0, 10);

      return selectedDates.includes(normalized);
    });
  }

  // SEARCH
  if (ticketSearch.trim()) {
    const q = ticketSearch.toLowerCase();

    filtered = filtered.filter(t =>
      (t.numero || '').toLowerCase().includes(q) ||
      (t.camera?.codigo || '').toLowerCase().includes(q) ||
      (t.camera?.domicilio || '').toLowerCase().includes(q) ||
      (t.problemType || '').toLowerCase().includes(q) ||
      (t.problemDescription || '').toLowerCase().includes(q) ||
      (t.assignedCrew || '').toLowerCase().includes(q)
    );
  }

  return (
    <Layout>

      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de tickets técnicos
        </p>
      </div>

      {/* GLOBAL SEARCH */}
      <div className="mb-6">
        <GlobalSearch />
      </div>

      {/* ALERTA CRÍTICOS */}
      {criticalCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
        >
          <AlertTriangle className="h-4 w-4" />
          {criticalCount} ticket(s) críticos activos
        </motion.div>
      )}

      {/* STATUS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        {counts.map(({ key, label, icon: Icon, colorClass, count }) => (
          <button
            key={key}
            onClick={() =>
              setStatusFilter(prev => (prev === key ? 'all' : key))
            }
            className={`rounded-xl border p-4 text-left transition ${
              statusFilter === key
                ? colorClass
                : 'border-border bg-card'
            }`}
          >
            <Icon className="h-5 w-5 mb-2" />
            <p className="text-2xl font-semibold">{count}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </button>
        ))}
      </div>

      {/* FILTROS */}
      <div className="flex flex-wrap gap-3 mb-6">

        {/* PRIORIDAD */}
        <select
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value as any)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
        >
          <option value="all">Todas las prioridades</option>
          <option value="critica">Crítica</option>
          <option value="alta">Alta</option>
          <option value="media">Media</option>
          <option value="baja">Baja</option>
        </select>

      </div>

      {/* CALENDARIO */}
      <div className="mb-6">
        <TicketCalendarFilter onChange={setSelectedDates} />
      </div>

      {/* SEARCH */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" />

        <input
          type="text"
          placeholder="Buscar tickets..."
          value={ticketSearch}
          onChange={e => setTicketSearch(e.target.value)}
          className="w-full rounded-lg border border-border bg-card pl-10 pr-3 py-2 text-sm"
        />
      </div>

      {/* LISTA */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No hay tickets para mostrar.
          </p>
        ) : (
          filtered.map((ticket, i) => (
            <TicketCard key={ticket.id} ticket={ticket} index={i} />
          ))
        )}
      </div>

    </Layout>
  );
};

export default Dashboard;
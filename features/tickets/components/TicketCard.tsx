import { forwardRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  Ticket as TicketIcon,
  Camera,
  MapPin,
  AlertTriangle,
  Wrench,
  CalendarDays,
  Users,
  ClipboardList,
  Settings,
} from "lucide-react";

import {
  Ticket,
  TicketStatus,
  TICKET_STATUS_LABELS,
  WORK_TYPE_LABELS,
} from "@/types";

interface Props {
  ticket: Ticket;
  index?: number;
}

const STATUS_COLOR: Record<TicketStatus, string> = {
  pendiente_asignacion: "bg-red-500/10 text-red-400 border-red-500/20",
  asignado: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  en_ejecucion: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  aplazado: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  en_revision: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  cerrado: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

export const TicketCard = ({ ticket, index = 0 }: Props) => {
  const navigate = useNavigate();

  const statusLabel =
    TICKET_STATUS_LABELS[ticket.status] ?? ticket.status;

  const statusColor =
    STATUS_COLOR[ticket.status] ??
    "bg-muted text-muted-foreground border-border";

  const crewLabel = ticket.assignedCrew || "Sin cuadrilla";
  const isUnassigned = !ticket.assignedCrew;

  const assignedDate = ticket.assignedDate;
  const assignedAt = ticket.crewAssignment?.assignedAt;

  const priorityColor =
    ticket.priority === "critica"
      ? "text-red-400"
      : ticket.priority === "alta"
      ? "text-amber-400"
      : "text-foreground";

  const canCreateOT = ticket.status !== "cerrado";

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.02 }}
      onClick={() => navigate(`/tickets/${ticket.id}`)}
      className="
        cursor-pointer
        rounded-2xl
        border
        border-border
        bg-card
        p-4
        hover:bg-muted/30
        transition-all
      "
    >
      {/* HEADER */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TicketIcon className="h-4 w-4 text-primary" />
          <span className="font-mono text-xs text-primary">
            #{ticket.numero || "—"}
          </span>
        </div>

        <span className={`
          rounded-full border px-2.5 py-0.5 text-[10px] font-medium
          ${statusColor}
        `}>
          {statusLabel}
        </span>
      </div>

      {/* INFO */}
      <div className="space-y-2.5 text-sm">
        <InfoRow
          icon={<Camera className="h-3.5 w-3.5" />}
          label="Cámara"
          value={ticket.camera?.codigo || "Sin cámara"}
        />

        <InfoRow
          icon={<MapPin className="h-3.5 w-3.5" />}
          label="Ubicación"
          value={ticket.camera?.domicilio || "Sin ubicación"}
        />

        <InfoRow
          icon={<Wrench className="h-3.5 w-3.5" />}
          label="Tarea"
          value={
            WORK_TYPE_LABELS[ticket.workType] ||
            ticket.workType ||
            "—"
          }
        />

        <InfoRow
          icon={<AlertTriangle className="h-3.5 w-3.5" />}
          label="Problema"
          value={ticket.problemType || "—"}
        />

        <InfoRow
          label="Descripción"
          value={ticket.problemDescription || "—"}
        />

        {/* CUADRILLA */}
        <InfoRow
          icon={<Users className="h-3.5 w-3.5" />}
          label="Cuadrilla"
          value={crewLabel}
          valueClass={isUnassigned ? "text-red-400" : "text-foreground"}
        />

        {/* FECHA PLANIFICADA */}
        <InfoRow
          icon={<CalendarDays className="h-3.5 w-3.5" />}
          label="Fecha trabajo"
          value={
            assignedDate
              ? new Date(assignedDate + "T00:00:00").toLocaleDateString("es-AR")
              : "Sin fecha"
          }
        />

        {/* FECHA ASIGNACIÓN REAL */}
        <InfoRow
          icon={<CalendarDays className="h-3.5 w-3.5" />}
          label="Asignado"
          value={
            assignedAt
              ? new Date(assignedAt).toLocaleString("es-AR")
              : "Sin asignar"
          }
        />

        <InfoRow
          label="Prioridad"
          value={ticket.priority || "media"}
          valueClass={priorityColor}
        />
      </div>

      {/* BOTONES OT */}
      {canCreateOT && (
        <div className="flex gap-2 pt-4 flex-wrap">

          {/* OT MANTENIMIENTO */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/tickets/${ticket.id}/ot/mantenimiento`);
            }}
            className="
              flex items-center gap-1
              rounded-lg
              bg-blue-500/10
              text-blue-400
              border border-blue-500/20
              px-3 py-1.5 text-xs
              hover:bg-blue-500/20
              transition
            "
          >
            <Settings className="h-3.5 w-3.5" />
            OT Mantenimiento
          </button>

          {/* OT ASISTENCIA */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/tickets/${ticket.id}/ot/asistencia`);
            }}
            className="
              flex items-center gap-1
              rounded-lg
              bg-green-500/10
              text-green-400
              border border-green-500/20
              px-3 py-1.5 text-xs
              hover:bg-green-500/20
              transition
            "
          >
            <ClipboardList className="h-3.5 w-3.5" />
            OT Asistencia
          </button>

        </div>
      )}

      {/* FOOTER HINTS */}
      <div className="flex gap-2 pt-3 flex-wrap">
        {ticket.status === "pendiente_asignacion" && (
          <Hint color="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">
            Asignar cuadrilla
          </Hint>
        )}

        {ticket.status === "en_ejecucion" && (
          <Hint color="bg-blue-500/10 text-blue-400 border-blue-500/20">
            En ejecución
          </Hint>
        )}

        {ticket.status === "cerrado" && (
          <Hint color="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
            Ticket cerrado
          </Hint>
        )}
      </div>
    </motion.div>
  );
};

const Hint = forwardRef<
  HTMLSpanElement,
  { color: string; children: React.ReactNode }
>(({ color, children }, ref) => (
  <span
    ref={ref}
    className={`text-[11px] px-2 py-1 rounded border ${color}`}
  >
    {children}
  </span>
));

Hint.displayName = "Hint";

const InfoRow = ({
  icon,
  label,
  value,
  valueClass = "text-foreground",
}: {
  icon?: React.ReactNode;
  label: string;
  value: any;
  valueClass?: string;
}) => (
  <div className="flex justify-between gap-3">
    <div className="flex items-center gap-1.5 min-w-[110px]">
      {icon && <span className="text-muted-foreground">{icon}</span>}
      <span className="text-muted-foreground text-xs">{label}</span>
    </div>

    <span className={`text-xs text-right max-w-[60%] break-words ${valueClass}`}>
      {value || "—"}
    </span>
  </div>
);
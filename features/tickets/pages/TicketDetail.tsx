import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { StatusBadge, PriorityBadge } from '@/components/StatusBadge';
import { MapView } from '@/components/MapView';

import {
  ArrowLeft,
  ClipboardList,
  CheckCircle2,
  Clock,
  UserCheck
} from 'lucide-react';

import { motion } from 'framer-motion';
import { closeTicket } from "@/services/ticketService";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

import { WORK_TYPE_LABELS } from "@/types";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// =========================
// CONSTANTES
// =========================
const TASK_OPTIONS = [
  "reemplazo",
  "reinicio",
  "instalacion",
  "configuracion",
  "limpieza",
  "revision"
];

const STATUS_LABELS: Record<string, string> = {
  asignado: "Asignado",
  en_ejecucion: "En ejecución",
  en_revision: "En revisión",
  aplazado: "Aplazado",
  cerrado: "Cerrado"
};

// =========================
// COMPONENTE
// =========================
const TicketDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    getTicket,
    updateTicketStatus,
    assignTicketToCrew,
    crews,
    getWorkOrdersForTicket,
  } = useApp();

  const products: any[] = [];

  const ticket = getTicket(id || '');

  // =========================
  // STATE
  // =========================
  const [selectedCrew, setSelectedCrew] = useState('');


  const [assignedDate, setAssignedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [tasksDone, setTasksDone] = useState<string[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [notes, setNotes] = useState('');

  const [tasksHistory, setTasksHistory] = useState<string[]>([]);
  const [materialsHistory, setMaterialsHistory] = useState<any[]>([]);
  const [closure, setClosure] = useState<any>(null);
const [calendarDate, setCalendarDate] = useState(new Date());
  const workOrders = ticket ? getWorkOrdersForTicket(ticket.id) : [];

  // =========================
  // FETCH HISTORIAL
  // =========================
  useEffect(() => {
    if (!ticket) return;

    const fetchData = async () => {
      const { data: tasks } = await supabase
        .from("ticket_tasks_done")
        .select("task_name")
        .eq("ticket_id", ticket.id);

      const { data: materials } = await supabase
        .from("ticket_materials_used")
        .select(`
          quantity,
          stock_products:product_id (
            name,
            code
          )
        `)
        .eq("ticket_id", ticket.id);

      const { data: closureData } = await supabase
        .from("ticket_closures")
        .select("*")
        .eq("ticket_id", ticket.id)
        .maybeSingle();

      setTasksHistory(tasks?.map(t => t.task_name) || []);
      setMaterialsHistory(materials || []);
      setClosure(closureData);
    };

    fetchData();
  }, [ticket]);

  if (!ticket) {
    return (
      <Layout>
        <div className="flex justify-center py-20 text-muted-foreground">
          Ticket no encontrado
        </div>
      </Layout>
    );
  }
const assignedCrew = crews.find(
  c => c.id === ticket.crewAssignment?.crewId
);
  // =========================
  // HANDLERS
  // =========================
const handleAssignCrew = () => {
  if (!selectedCrew) {
    toast.error("Seleccioná una cuadrilla");
    return;
  }

  assignTicketToCrew(ticket.id, selectedCrew, {
    assignedDate,
    assigned_at: new Date().toISOString(),
  });

  toast.success("Cuadrilla asignada");
  setSelectedCrew('');
};

  const handleCloseTicket = async () => {
    if (!ticket.crewAssignment?.crewId) {
      toast.error("El ticket no tiene cuadrilla asignada");
      return;
    }

    if (tasksDone.length === 0) {
      toast.error("Seleccioná al menos una tarea");
      return;
    }

    const cleanMaterials = materials
      .filter(m => m.productId && m.quantity > 0)
      .map(m => ({
        productId: m.productId,
        quantity: Number(m.quantity)
      }));

    const ok = await closeTicket({
      ticketId: ticket.id,
      tasks: tasksDone,
      materials: cleanMaterials,
      user: "sistema",
      cameraId: ticket.camera?.id,
      notes,
      crewId: ticket.crewAssignment?.crewId
    });

    if (!ok) {
      toast.error("Error cerrando ticket");
      return;
    }

    updateTicketStatus(ticket.id, "en_revision");
    toast.success("Ticket enviado a revisión");
    navigate("/");
  };

  const handleConfirmClose = () => {
    updateTicketStatus(ticket.id, "cerrado");
    toast.success("Ticket cerrado correctamente");
  };

  // =========================
  // UI
  // =========================
  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-3xl mx-auto space-y-6"
      >

        {/* HEADER */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm"
        >
          <ArrowLeft size={16} />
          Volver
        </button>

        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">
              Ticket #{ticket.numero || ticket.id}
            </h1>

            <p className="text-sm text-muted-foreground">
              Detalle del ticket
            </p>
          </div>

          <div className="flex gap-2">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>

        {/* ESTADO */}
        <div className="border rounded-xl p-4 bg-card">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4" />
            <h2 className="text-sm font-semibold">Estado</h2>
          </div>

          <span className="text-sm font-medium">
            {STATUS_LABELS[ticket.status] || ticket.status}
          </span>
        </div>

        {/* ASIGNAR CUADRILLA */}
        {ticket.status === "pendiente_asignacion" && (
          <div className="border rounded-xl p-4 bg-card space-y-3">

            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              <h3 className="font-semibold">Asignar cuadrilla</h3>
            </div>

      <div className="space-y-4">

  {/* CUADRILLA */}
  <div className="space-y-1.5">
    <Label className="text-xs">Cuadrilla</Label>

    <Select
      value={selectedCrew}
      onValueChange={setSelectedCrew}
    >
      <SelectTrigger>
        <SelectValue placeholder="Seleccionar cuadrilla" />
      </SelectTrigger>

      <SelectContent>
        {crews.map(c => (
          <SelectItem key={c.id} value={c.id}>
            {c.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>

{/* CALENDARIO */}
<div className="space-y-2">
  <Label className="text-xs">Fecha asignada</Label>

  <div className="rounded-xl border border-border bg-card p-4">

    {/* HEADER MES */}
    <div className="flex items-center justify-between mb-4">

      <button
        type="button"
        onClick={() =>
          setCalendarDate(prev =>
            new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
          )
        }
        className="text-xs px-2 py-1 border rounded"
      >
        ←
      </button>

      <h3 className="text-sm font-semibold">
        {calendarDate.toLocaleString("es-AR", {
          month: "long",
          year: "numeric",
        })}
      </h3>

      <button
        type="button"
        onClick={() =>
          setCalendarDate(prev =>
            new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
          )
        }
        className="text-xs px-2 py-1 border rounded"
      >
        →
      </button>

    </div>

    <span className="text-[11px] text-muted-foreground block mb-3">
      Seleccioná un día
    </span>

    {/* GRID DÍAS */}
    <div className="grid grid-cols-7 gap-2">
      {Array.from({
        length: new Date(
          calendarDate.getFullYear(),
          calendarDate.getMonth() + 1,
          0
        ).getDate(),
      }).map((_, index) => {
        const day = index + 1;

        const year = calendarDate.getFullYear();
        const month = calendarDate.getMonth();

        const fullDate = new Date(year, month, day);

        const formattedDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const isToday =
          new Date().toDateString() === fullDate.toDateString();

        const isSelected = assignedDate === formattedDate;

        return (
          <button
            key={day}
            type="button"
            onClick={() => setAssignedDate(formattedDate)}
            className={`
              h-9
              rounded-lg
              text-xs
              font-medium
              transition-all
              border

              ${isSelected
                ? "bg-primary text-primary-foreground border-primary scale-105"
                : isToday
                ? "border-primary text-primary bg-primary/10"
                : "border-border hover:bg-muted"
              }
            `}
          >
            {day}
          </button>
        );
      })}
    </div>

    {/* FECHA SELECCIONADA */}
    <div className="mt-4 rounded-lg bg-muted px-3 py-2 text-xs">
      Fecha seleccionada:
      <span className="ml-1 font-semibold">
        {new Date(assignedDate + "T00:00:00").toLocaleDateString("es-AR")}
      </span>
    </div>

  </div>
</div>

</div>
            <Button
              onClick={handleAssignCrew}
              className="w-full"
            >
              Asignar cuadrilla
            </Button>

          </div>
        )}

        {/* CUADRILLA + FECHAS */}
{ticket.crewAssignment && (
  <div className="border rounded-xl p-4 bg-card space-y-3">

    <div className="flex justify-between items-center">
      <p className="font-medium">
        {assignedCrew?.name || "Sin cuadrilla"}
      </p>

      <StatusBadge status={ticket.status} />
    </div>

    <div className="flex flex-wrap gap-2 text-xs">

      {/* FECHA PLANIFICADA */}
      {ticket.assignedDate && (
        <span className="px-3 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20">
          📅 Fecha trabajo:
          {" "}
          {new Date(
            ticket.assignedDate + "T00:00:00"
          ).toLocaleDateString("es-AR")}
        </span>
      )}

    {/* FECHA REAL DE ASIGNACION */}
{ticket.assignedDate && ticket.assigned_at && (
  <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
    🕒 Asignado:
    {" "}
    {new Date(ticket.assigned_at).toLocaleString("es-AR")}
  </span>
)}

    </div>

  </div>
)}

  {/* INFO COMPLETA */}
<div className="grid md:grid-cols-2 gap-4">

  {/* CAMARA */}
  <div className="border rounded-xl p-4 bg-card space-y-3">

    <h2 className="text-sm font-semibold">
      Información de cámara
    </h2>

    <InfoRow
      label="Código"
      value={ticket.camera?.codigo || "-"}
    />

    <InfoRow
      label="Modelo"
      value={
        ticket.camera?.modelo ||
        ticket.camera?.model ||
        "-"
      }
    />

    <InfoRow
      label="IP"
      value={ticket.camera?.ip || "-"}
    />

    <InfoRow
      label="Ubicación"
      value={
        ticket.camera?.domicilio ||
        ticket.camera?.ubicacion ||
        "-"
      }
    />

  </div>

  {/* TICKET */}
  <div className="border rounded-xl p-4 bg-card space-y-3">

    <h2 className="text-sm font-semibold">
      Información del ticket
    </h2>

    <InfoRow
      label="Tipo de tarea"
      value={
        WORK_TYPE_LABELS[ticket.workType]
        || ticket.workType
        || "-"
      }
    />

    <InfoRow
      label="Tipo de problema"
      value={ticket.problemType || "-"}
    />

    <InfoRow
      label="Prioridad"
      value={ticket.priority || "-"}
      valueClass={
        ticket.priority === "critica"
          ? "text-red-400"
          : ticket.priority === "alta"
          ? "text-yellow-400"
          : "text-foreground"
      }
    />

  {/* FECHA PLANIFICADA */}
{ticket.assignedDate && (
  <InfoRow
    label="Fecha trabajo"
    value={
      new Date(
        ticket.assignedDate + "T00:00:00"
      ).toLocaleDateString("es-AR")
    }
  />
)}

{/* FECHA REAL DE ASIGNACION */}
{(ticket.assigned_at || (ticket as any).assignedAt) && (
  <InfoRow
    label="Asignado el"
    value={
      new Date(
        ticket.assigned_at ||
        (ticket as any).assignedAt
      ).toLocaleString("es-AR")
    }
    valueClass="text-emerald-400"
  />
)}

    <div className="pt-2">
      <p className="text-xs text-muted-foreground mb-1">
        Descripción
      </p>

      <div className="rounded-lg bg-muted/40 p-3 text-sm leading-relaxed">
        {ticket.problemDescription || "Sin descripción"}
      </div>
    </div>

  </div>

</div>

{/* MAPA */}
{ticket.camera?.latitud && ticket.camera?.longitud && (
  <MapView
    latitude={ticket.camera.latitud}
    longitude={ticket.camera.longitud}
    label={ticket.camera.codigo}
    className="h-80 rounded-xl"
  />
)}

{/* OTS */}
<div className="border rounded-xl p-4 bg-card">

  <div className="flex justify-between mb-3">
    <h2 className="font-semibold flex items-center gap-2">
      <ClipboardList className="h-4 w-4" />
      Órdenes de trabajo
    </h2>
  </div>

  {workOrders.length === 0 ? (

    <p className="text-sm text-muted-foreground">
      No hay OTs creadas para este ticket.
    </p>

  ) : (

    <div className="space-y-2">

      {workOrders.map(wo => (

        <Link
          key={wo.id}
          to={`/ot/${wo.id}`}
          className="flex justify-between items-center text-sm border border-border rounded-lg px-3 py-2 hover:bg-muted/50 transition-colors"
        >

          <span className="font-mono text-primary">
            {wo.code || wo.id}
          </span>

          <span className="text-xs text-muted-foreground">
            {wo.proyecto}
          </span>

        </Link>

      ))}

    </div>

  )}

</div>

{/* APLAZO */}
{(ticket.crewAssignment?.postponeReason ||
  (ticket as any).postpone_reason) && (

  <div className="border rounded-xl p-4 bg-amber-500/10 border-amber-500/30">

    <p className="text-xs uppercase font-mono text-amber-600 mb-1">
      Motivo de aplazo
    </p>

    <p className="text-sm">
      {ticket.crewAssignment?.postponeReason ||
        (ticket as any).postpone_reason}
    </p>

  </div>

)}

{/* HISTORIAL */}
{(closure ||
  tasksHistory.length > 0 ||
  materialsHistory.length > 0) && (

  <div className="border rounded-xl p-4 bg-card space-y-4">

    <h2 className="font-semibold flex items-center gap-2">
      <CheckCircle2 className="h-4 w-4" />
      Historial del trabajo
    </h2>

    {closure && (

      <div className="text-sm space-y-1">

        <p className="text-xs text-muted-foreground">
          Cierre
        </p>

        <p>
          👤 {closure.user_name || "—"}
        </p>

        <p>
          🕒 {
            closure.created_at
              ? new Date(closure.created_at)
                  .toLocaleString("es-AR")
              : "—"
          }
        </p>

        {closure.notes && (
          <p className="mt-1 p-2 rounded bg-muted text-xs whitespace-pre-wrap">
            {closure.notes}
          </p>
        )}

      </div>

    )}

    {tasksHistory.length > 0 && (

      <div>

        <p className="text-xs text-muted-foreground mb-1">
          Tareas realizadas
        </p>

        <ul className="text-sm list-disc list-inside space-y-0.5">

          {tasksHistory.map((t, i) => (
            <li key={i}>{t}</li>
          ))}

        </ul>

      </div>

    )}

    {materialsHistory.length > 0 && (

      <div>

        <p className="text-xs text-muted-foreground mb-1">
          Materiales utilizados
        </p>

        <ul className="text-sm space-y-0.5">

          {materialsHistory.map((m: any, i) => (

            <li
              key={i}
              className="flex justify-between border-b border-border/40 py-1"
            >

              <span>
                {m.stock_products?.code
                  ? `[${m.stock_products.code}] `
                  : ""}

                {m.stock_products?.name || m.product_id}
              </span>

              <span className="font-mono">
                × {m.quantity}
              </span>

            </li>

          ))}

        </ul>

      </div>

    )}

  </div>

)}

{/* FORM CIERRE */}
{(ticket.status === "en_ejecucion" ||
  ticket.status === "aplazado") && (

  <button
    onClick={handleCloseTicket}
    className="w-full bg-green-600 text-white py-3 rounded-xl"
  >
    Enviar a revisión
  </button>

)}

{/* CONFIRMAR CIERRE */}
{ticket.status === "en_revision" && (

  <button
    onClick={handleConfirmClose}
    className="w-full bg-emerald-600 text-white py-3 rounded-xl"
  >
    Confirmar cierre
  </button>

)}

</motion.div>
</Layout>
);
};

const InfoRow = ({
  label,
  value,
  valueClass = "text-foreground",
}: {
  label: string;
  value: any;
  valueClass?: string;
}) => (
  <div className="flex justify-between gap-3">
    <span className="text-xs text-muted-foreground">
      {label}
    </span>

    <span className={`text-sm text-right ${valueClass}`}>
      {value || "-"}
    </span>
  </div>
);

export default TicketDetail;
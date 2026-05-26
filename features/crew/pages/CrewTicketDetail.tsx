import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { CrewStatusBadge } from '@/components/CrewStatusBadge';
import { PriorityBadge } from '@/components/StatusBadge';
import { MapView } from '@/components/MapView';

import {
  WorkDoneType,
  WORK_TYPE_LABELS
} from '@/types';

import {
  ArrowLeft,
  Camera,
  MapPin,
  Globe,
  Clock,
  Package,
  ClipboardList
} from 'lucide-react';

import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { closeTicket } from "@/services/ticketService";

const CrewTicketDetail = () => {

  const { crewId, ticketId } = useParams<{
    crewId: string;
    ticketId: string;
  }>();

  const {
    getTicket,
    getCrew,
    updateCrewWorkStatus,
    getWorkOrdersForTicket,
    fetchTickets
  } = useApp();

  const navigate = useNavigate();

  const ticket = getTicket(ticketId || '');
  const crew = getCrew(crewId || '');
console.log("crewId param:", crewId);
console.log("ticketId param:", ticketId);
console.log("crew:", crew);
console.log("ticket:", ticket);
  const [showWorkForm, setShowWorkForm] = useState(false);

  const [observation, setObservation] = useState('');

  const [workDone, setWorkDone] =
    useState<WorkDoneType>('reparacion');

  const [files, setFiles] = useState<
    { name: string; url: string; type: string }[]
  >([]);

  const [materialsUsed, setMaterialsUsed] = useState<
    {
      itemId: string;
      itemName: string;
      quantity: number;
    }[]
  >([]);

  const [selectedMaterial, setSelectedMaterial] =
    useState('');

  const [materialQty, setMaterialQty] =
    useState(1);

  const [showPostpone, setShowPostpone] =
    useState(false);

  const [postponeReason, setPostponeReason] =
    useState('');

  const [showMap, setShowMap] =
    useState(false);

  // 🔥 STOCK REAL
  const [crewStock, setCrewStock] =
    useState<any[]>([]);

  // 🔥 NUEVO STATUS
const status =
  ticket?.status || 'asignado';

  // =========================
  // LOAD CREW STOCK
  // =========================
  const loadCrewStock = async () => {

    if (!crew?.id) return;

    const { data, error } = await supabase
      .from("crew_stock")
      .select(`
        quantity,
        product_id,

        stock_products (
          id,
          name,
          code
        )
      `)
      .eq("crew_id", crew.id);

    if (error) {

      console.error(
        "Error cargando stock cuadrilla",
        error
      );

      return;
    }

    const mapped = (data || []).map((p: any) => ({
      id: p.product_id,

      name:
        p.stock_products?.name,

      code:
        p.stock_products?.code,

      quantity:
        p.quantity ?? 0
    }));

    setCrewStock(mapped);
  };

  useEffect(() => {

    loadCrewStock();

  }, [crew?.id]);

if (!ticket || !crew) {
  console.log("DEBUG:");
  console.log("crewId:", crewId);
  console.log("ticketId:", ticketId);
  console.log("crew:", crew);
  console.log("ticket:", ticket);

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">
          Error cargando datos del ticket/cuadrilla
        </p>

        <p className="text-xs text-muted-foreground mt-2">
          crewId: {crewId || "null"} | ticketId: {ticketId || "null"}
        </p>

        <button
          onClick={() => navigate(-1)}
          className="mt-3 text-sm text-primary hover:underline"
        >
          Volver
        </button>
      </div>
    </Layout>
  );
}

  // =========================
  // STATUS
  // =========================
  const handleStatusChange = async (newStatus: string) => {

  if (newStatus === 'aplazado') {
    setShowPostpone(true);
    return;
  }

  // 🔥 Cuando va "a revisión" → abrir formulario de cierre (con/sin OT)
  if (newStatus === 'en_revision') {
    setShowWorkForm(true);
    return;
  }

  try {

    await updateCrewWorkStatus(
      ticket.id,
      newStatus as any
    );

    setShowMap(false);
    setShowPostpone(false);

  } catch (error) {
    console.error('Error actualizando estado:', error);
  }
};

  // =========================
  // POSTPONE
  // =========================
  const confirmPostpone = async () => {

    if (!postponeReason.trim()) {
      toast.error('Indicá un motivo para aplazar');
      return;
    }

    try {
      await updateCrewWorkStatus(
        ticket.id,
        'aplazado',
        postponeReason
      );

      toast.success('Ticket aplazado');
      setShowPostpone(false);
      setPostponeReason('');
    } catch (err) {
      console.error('Error aplazando ticket:', err);
      toast.error('Error al aplazar el ticket');
    }
  };

  // =========================
  // FILES
  // =========================
  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {

    const newFiles =
      Array.from(e.target.files || [])
        .slice(0, 5 - files.length);

    const mapped = newFiles.map(f => ({
      name: f.name,
      url: URL.createObjectURL(f),
      type: f.type
    }));

    setFiles(prev => [...prev, ...mapped]);
  };

  // =========================
  // ADD MATERIAL
  // =========================
  const addMaterial = () => {

    const item = crewStock.find(
      s => s.id === selectedMaterial
    );

    const qty =
      Number(materialQty);

    if (!item || !qty || qty <= 0) {
      return;
    }

    const alreadyAdded =
      materialsUsed.find(
        m => m.itemId === item.id
      )?.quantity || 0;

    const available =
      item.quantity - alreadyAdded;

    if (qty > available) {

      toast.error(
        `No hay suficiente stock. Disponible: ${available}`
      );

      return;
    }

    setMaterialsUsed(prev => {

      const existing =
        prev.find(
          m => m.itemId === item.id
        );

      if (existing) {

        return prev.map(m =>

          m.itemId === item.id

            ? {
                ...m,
                quantity:
                  m.quantity + qty
              }

            : m
        );
      }

      return [
        ...prev,
        {
          itemId: item.id,
          itemName: item.name,
          quantity: qty
        }
      ];
    });

    setSelectedMaterial('');
    setMaterialQty(1);
  };

  // =========================
  // SUBMIT WORK
  // =========================
  const handleSubmitWork = async () => {

    if (!observation.trim()) return;

    try {

      if (!crew?.id) {
        console.error("Sin cuadrilla");
        return;
      }

      const tasks = [workDone];

      const materials =
        materialsUsed
          .filter(m =>
            m.itemId &&
            m.quantity > 0
          )
          .map(m => ({
            productId: m.itemId,
            quantity: Number(m.quantity)
          }));

     const ok = await closeTicket({
  ticketId: ticket.id,

  tasks,
  materials,

  user: crew.name || "cuadrilla",

  cameraId: ticket.camera?.id,

  crewId: crew.id,

  notes: observation
});

      if (!ok) {
        console.error("Error guardando cierre");
        toast.error("Error al enviar a revisión");
        return;
      }

      // 🔥 refrescar tickets para que la UI muestre "en_revision"
      await fetchTickets();
      await loadCrewStock();

      setShowWorkForm(false);
      setObservation('');
      setFiles([]);
      setMaterialsUsed([]);
      setSelectedMaterial('');
      setMaterialQty(1);

      toast.success("Trabajo enviado a revisión");

    } catch (error) {
      console.error('Error finalizando trabajo:', error);
      toast.error('Error finalizando trabajo');
    }
  };

  // =========================
  // TRANSITIONS
  // =========================
// 🔥 La cuadrilla SOLO: iniciar, aplazar, enviar a revisión.
// El cierre final lo hace el analista desde el detalle del ticket.
const availableTransitions: {
  from: import('@/types').TicketStatus[];
  to: import('@/types').TicketStatus;
  label: string;
}[] = [
  {
    from: ['asignado'],
    to: 'en_ejecucion',
    label: 'Iniciar Trabajo',
  },
  {
    from: ['en_ejecucion'],
    to: 'en_revision',
    label: 'Enviar a Revisión',
  },
  {
    from: ['en_ejecucion'],
    to: 'aplazado',
    label: 'Aplazar',
  },
  {
    from: ['aplazado'],
    to: 'en_ejecucion',
    label: 'Reanudar',
  },
];
  const possibleActions =
    availableTransitions.filter(
      t => t.from.includes(status)
    );

  return (
    <Layout>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-3xl"
      >

        <button
          onClick={() =>
navigate(`/cuadrillas/${crew?.id || ''}`)          }
          className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {crew.name}
        </button>

       {/* Header */}
<div className="flex flex-wrap items-center gap-3 mb-6">

  <h1 className="font-mono text-xl text-primary">
    #{ticket.numero || ticket.id}
  </h1>

  <CrewStatusBadge status={status as any} />

  <PriorityBadge priority={ticket.priority} />

 {(ticket.assignedDate || ticket.assigned_at) && (
    <span className="rounded bg-primary/10 border border-primary/20 px-2 py-0.5 font-mono text-xs text-primary">
📅 Asignado: {
  new Date((ticket.assignedDate || ticket.assigned_at) + "T00:00:00")
    .toLocaleDateString("es-AR")
}    </span>
  )}

</div>

{/* INFO GENERAL */}
<div className="grid md:grid-cols-2 gap-4 mb-4">

  {/* INFORMACIÓN DEL TICKET */}
  <div className="rounded-xl border border-border bg-card p-4">

    <h2 className="text-xs font-mono text-muted-foreground uppercase mb-3">
      Información del Ticket
    </h2>

    <div className="space-y-3">

      <div>
        <p className="text-xs text-muted-foreground">
          Tipo de tarea
        </p>

        <p className="text-sm font-medium text-foreground">
          {ticket.workType || "—"}
        </p>
      </div>

      <div>
        <p className="text-xs text-muted-foreground">
          Tipo de problema
        </p>

        <p className="text-sm font-medium text-foreground">
          {ticket.problemType || "—"}
        </p>
      </div>

      <div>
        <p className="text-xs text-muted-foreground">
          Descripción
        </p>

        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
          {ticket.problemDescription || "Sin descripción"}
        </p>
      </div>

      <div>
        <p className="text-xs text-muted-foreground">
          Prioridad
        </p>

        <p className="text-sm font-medium capitalize">
          {ticket.priority || "media"}
        </p>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-1">
        <Clock className="h-3 w-3" />

        Creado:
        {" "}
        {new Date(ticket.createdAt).toLocaleString("es-AR")}
      </div>

    </div>

  </div>

  {/* INFORMACIÓN DE LA CÁMARA */}
  <div className="rounded-xl border border-border bg-card p-4">

    <h2 className="text-xs font-mono text-muted-foreground uppercase mb-3">
      Cámara Asociada
    </h2>

    <div className="space-y-3">

     <div className="flex items-center gap-2">

  <Camera className="h-4 w-4 text-primary" />

  <div>
    <p className="font-mono text-sm text-primary">
      {ticket.camera?.codigo ?? "Sin código"}
    </p>

    <p className="text-xs text-muted-foreground">
      Código de cámara
    </p>
  </div>

</div>

      <div>
        <p className="text-xs text-muted-foreground">
          Modelo
        </p>

        <p className="text-sm text-foreground">
          {ticket.camera?.modelo || "Sin modelo"}
        </p>
      </div>

      <div>
        <p className="text-xs text-muted-foreground">
          Ubicación
        </p>

        <div className="flex items-start gap-2">

          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />

          <p className="text-sm text-foreground">
            {ticket.camera?.domicilio || "Sin ubicación"}
          </p>

        </div>
      </div>

      <div>
        <p className="text-xs text-muted-foreground">
          Dirección IP
        </p>

        <div className="flex items-center gap-2">

          <Globe className="h-4 w-4 text-muted-foreground" />

          <span className="font-mono text-xs text-foreground">
            {ticket.camera?.ip || "Sin IP"}
          </span>

        </div>
      </div>

    </div>

  </div>

</div>

       {/* WORK ORDERS */}
{(() => {

  const ots = getWorkOrdersForTicket(ticket.id);

  return (

    <div className="mt-4 rounded-xl border border-border bg-card p-4">

      <div className="flex items-center justify-between mb-3">

        <div className="flex items-center gap-2">

          <ClipboardList className="h-4 w-4 text-primary" />

          <h2 className="text-xs font-mono text-muted-foreground uppercase">
            Órdenes de Trabajo
          </h2>

        </div>

        <div className="flex items-center gap-2">

          {/* ✔ CREAR OT (RUTA VÁLIDA) */}
          <Link
            to={`/cuadrillas/${crew.id}/ticket/${ticket.id}/ot`}
            className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
          >
            + Crear OT
          </Link>

        </div>

      </div>

      {/* LISTA DE OTS */}
      {ots.length === 0 ? (

        <p className="text-sm text-muted-foreground">
          No hay OTs registradas para este ticket.
        </p>

      ) : (

        <div className="space-y-2">

          {ots.map(ot => (

            <Link
              key={ot.id}
              to={`/ot/${ot.id}`}
              className="flex items-center justify-between rounded-lg border border-border px-3 py-2 hover:bg-muted/50 transition-colors"
            >

              <span className="font-mono text-sm text-primary">
                {ot.code || ot.id}
              </span>

              <span className="text-xs text-muted-foreground">
                {new Date(ot.createdAt).toLocaleString('es-AR')}
              </span>

            </Link>

          ))}

        </div>

      )}

    </div>

  );

})()}

        {/* Actions — la cuadrilla NO cierra tickets, solo el analista */}

        {possibleActions.length > 0 && (

          <div className="mt-5 rounded-xl border border-border bg-card p-4">

            <h2 className="text-xs font-mono text-muted-foreground uppercase mb-3">
              Acciones
            </h2>

            <div className="flex flex-wrap gap-2">

              {possibleActions.map(action => (

                <button
                  key={action.to}
                  onClick={() =>
                    handleStatusChange(action.to)
                  }
                  className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20"
                >
                  {action.label}
                </button>

              ))}

            </div>

          </div>

        )}

        {/* FORM */}
        {showWorkForm && (

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 overflow-y-auto"
          >

            <div className="w-full max-w-lg rounded-xl border border-border bg-card p-6 my-8">

              <h3 className="text-lg font-semibold text-foreground mb-4">
                Registro de Trabajo
              </h3>

              <textarea
                value={observation}
                onChange={e =>
                  setObservation(e.target.value)
                }
                rows={4}
                placeholder="Describí el trabajo realizado..."
                className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground mb-4"
              />

              {/* MATERIALS */}
              <label className="mb-1.5 block text-sm font-medium text-foreground">

                <Package className="inline h-3.5 w-3.5 mr-1" />

                Materiales usados

              </label>

              <div className="flex gap-2 mb-2">

                <select
                  value={selectedMaterial}
                  onChange={e =>
                    setSelectedMaterial(
                      e.target.value
                    )
                  }
                  className="flex-1 rounded-lg border border-border bg-input px-2.5 py-1.5 text-xs text-foreground"
                >

                  <option value="">
                    Seleccionar material...
                  </option>

                  {crewStock
                    .filter(s => s.quantity > 0)
                    .map(s => (

                      <option
                        key={s.id}
                        value={s.id}
                      >
                        {s.name}
                        {" "}
                        (disp: {s.quantity})
                      </option>

                    ))}

                </select>

                <input
                  type="number"
                  min={1}
                  value={materialQty}
                  onChange={e =>
                    setMaterialQty(
                      Number(e.target.value)
                    )
                  }
                  className="w-16 rounded-lg border border-border bg-input px-2 py-1.5 text-xs text-foreground text-center"
                />

                <button
                  onClick={addMaterial}
                  disabled={!selectedMaterial}
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-40"
                >
                  +
                </button>

              </div>

              {materialsUsed.length > 0 && (

                <div className="mb-4 space-y-1">

                  {materialsUsed.map(m => (

                    <div
                      key={m.itemId}
                      className="flex items-center justify-between rounded bg-muted px-2 py-1 text-xs"
                    >

                      <span className="text-foreground">
                        {m.itemName} × {m.quantity}
                      </span>

                      <button
                        onClick={() =>
                          setMaterialsUsed(prev =>
                            prev.filter(
                              x => x.itemId !== m.itemId
                            )
                          )
                        }
                        className="text-muted-foreground hover:text-destructive"
                      >
                        ×
                      </button>

                    </div>

                  ))}

                </div>

              )}

              <div className="flex gap-2 justify-end mt-4">

                <button
                  onClick={() =>
                    setShowWorkForm(false)
                  }
                  className="rounded-lg border border-border px-4 py-2 text-sm"
                >
                  Cancelar
                </button>

                <button
                  onClick={handleSubmitWork}
                  disabled={!observation.trim()}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-40"
                >
                  Enviar para cierre
                </button>

              </div>

            </div>

          </motion.div>

        )}

        {/* MODAL APLAZAR */}
        {showPostpone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
          >
            <div className="w-full max-w-md rounded-xl border border-border bg-card p-6">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Aplazar ticket
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                Indicá el motivo del aplazo (obligatorio).
              </p>
              <textarea
                value={postponeReason}
                onChange={e => setPostponeReason(e.target.value)}
                rows={4}
                placeholder="Motivo del aplazo..."
                className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground mb-4"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => { setShowPostpone(false); setPostponeReason(''); }}
                  className="rounded-lg border border-border px-4 py-2 text-sm"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmPostpone}
                  disabled={!postponeReason.trim()}
                  className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
                >
                  Confirmar aplazo
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </motion.div>

    </Layout>
  );
};

export default CrewTicketDetail;
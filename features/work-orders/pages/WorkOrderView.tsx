import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { MapView } from '@/components/MapView';
import {
  ArrowLeft,
  FileText,
  Truck,
  Wrench,
  Camera,
  Link2,
  CheckSquare,
  Package,
  MessageSquare,
  Clock,
  Shield,
  PenTool,
  Check,
  X,
  Download
} from 'lucide-react';
import { motion } from 'framer-motion';
import { generateOTPdf } from '@/lib/generateOTPdf';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
const Bool = ({ value }: { value: boolean }) =>
  value ? (
    <Check className="h-3.5 w-3.5 text-status-closed inline" />
  ) : (
    <X className="h-3.5 w-3.5 text-muted-foreground inline" />
  );

const Section = ({
  icon: Icon,
  title,
  children
}: {
  icon: any;
  title: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-xl border border-border bg-card p-5 space-y-3">
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-primary" />
      <h2 className="text-xs font-mono text-primary uppercase tracking-wider">
        {title}
      </h2>
    </div>

    {children}
  </div>
);

const Field = ({
  label,
  value
}: {
  label: string;
  value?: string | number | null;
}) => (
  <div>
    <p className="text-[10px] font-mono text-muted-foreground uppercase">
      {label}
    </p>

    <p className="text-sm text-foreground">{value || '—'}</p>
  </div>
);

const WorkOrderView = () => {
  const { otId } = useParams<{ otId: string }>();

  const { getWorkOrder, getTicket, getCrew } = useApp();

  const navigate = useNavigate();

  const workOrder = getWorkOrder(otId || '');

  const ticket = workOrder
    ? getTicket(workOrder.ticketId)
    : undefined;

  const crew = workOrder
    ? getCrew(workOrder.crewId)
    : undefined;

  if (!workOrder || !ticket || !crew) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-muted-foreground">
            Orden de trabajo no encontrada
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
  // TASKS
  // =========================

  const activeTasks = Object.keys(
    workOrder.taskChecklist || {}
  ).filter(
    task => workOrder.taskChecklist?.[task]
  );
// =========================
// MATERIALS (CUADRILLA REAL)
// =========================



type CrewMaterial = {
  name: string;
  code: string;
  quantity: number;
};

const [crewMaterials, setCrewMaterials] = useState<CrewMaterial[]>([]);

useEffect(() => {
  const loadCrewStock = async () => {
    if (!crew?.id) return;

    const { data, error } = await supabase
      .from("crew_stock")
      .select(`
        quantity,
        stock_products (
          name,
          code
        )
      `)
      .eq("crew_id", crew.id);

    if (error) {
      console.error("Error cargando crew_stock:", error);
      return;
    }

    const mapped: CrewMaterial[] = (data || []).map((m: any) => ({
      name: m.stock_products?.name ?? "Sin nombre",
      code: m.stock_products?.code ?? "",
      quantity: Number(m.quantity || 0)
    }));

    setCrewMaterials(mapped);
  };

  loadCrewStock();
}, [crew?.id]);  // =========================
  // PDF
  // =========================

  const handleDownloadPdf = () => {
    const durationText = workOrder.duracionTotal || '';

    const hMatch = durationText.match(/(\d+)\s*h/i);

    const mMatch = durationText.match(/(\d+)\s*m/i);

    const duracionMinutos =
      (hMatch ? parseInt(hMatch[1]) * 60 : 0) +
      (mMatch ? parseInt(mMatch[1]) : 0);

    const pdfData = {
      id: workOrder.id,

      proyecto: workOrder.proyecto,

      empresa: workOrder.empresa,

      fechaImpresion: new Date(
        workOrder.fechaImpresion
      ).toLocaleDateString('es-AR'),

      ticketNumero: workOrder.ticketId,

      cuadrilla: crew.name,

      camara:
        ticket.camera?.url ||
        ticket.camera?.codigo ||
        '—',

      domicilio:
        ticket.camera?.domicilio || '—',

      gps: `${ticket.camera?.latitud ?? '—'}, ${
        ticket.camera?.longitud ?? '—'
      }`,

      vehiculo: crew.vehicle || '—',

      integrantes: crew.members.map(m => ({
        name: m.name,
        role: m.role
      })),

      salidaVehicular: workOrder.salidaVehicular,

      horaSalida: workOrder.horaSalida,

      herramientaEscalera:
        workOrder.herramientaEscalera,

      activityType:
        workOrder.activity?.type === 'instalacion'
          ? 'Instalación'
          : workOrder.activity?.type === 'asistencia'
          ? 'Asistencia'
          : 'Retiro',

      activitySubItems:
        workOrder.activity?.subItems || [],

      activityObservations:
        workOrder.activity?.observations || '',

      equipmentInstalled:
        workOrder.equipmentInstalled,

      equipmentRemoved:
        workOrder.equipmentRemoved,

      linkInstalled:
        workOrder.linkInstalled,

      linkRemoved:
        workOrder.linkRemoved,

      tasksCompleted: activeTasks,

      materialsUsed: usedMaterials.map(mat => ({
        name: mat,
        qty: workOrder.materials?.[mat] || 0
      })),

      observacionesGenerales:
        workOrder.observacionesGenerales,

      fechaTarea: workOrder.fechaTarea,

      horaInicio: workOrder.horaInicio,

      duracionMinutos,

      policiaPresente:
        typeof workOrder.policiaPresente === 'string'
          ? workOrder.policiaPresente
          : workOrder.policiaPresente
          ? 'Sí'
          : '',

      firmaTecnico1:
        workOrder.firmaTecnico1,

      firmaTecnico2:
        workOrder.firmaTecnico2,

      firmaAnalista:
        workOrder.firmaAnalista,

      firmaPolicial:
        workOrder.firmaPolicial
    };

    const pdf = generateOTPdf(pdfData);

    pdf.save(`OT-${workOrder.id}.pdf`);
  };

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-3xl pb-10"
      >
        <button
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>

        <div className="mb-6 flex items-center gap-3 flex-wrap">
          <h1 className="font-mono text-xl text-primary">
            {workOrder.code ||
              `OT ${workOrder.id.slice(0, 8)}`}
          </h1>

          <span className="rounded bg-status-closed/15 px-2.5 py-0.5 text-xs font-mono text-status-closed">
            COMPLETADA
          </span>

          <span className="text-xs text-muted-foreground font-mono">
            Ticket #{ticket.numero || '—'}
          </span>

          <button
            onClick={handleDownloadPdf}
            className="ml-auto flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Descargar PDF
          </button>
        </div>

        <div className="space-y-5">

          {/* 1 */}
          <Section
            icon={FileText}
            title="1. Encabezado"
          >
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="OT Nº"
                value={
                  workOrder.code ||
                  workOrder.id.slice(0, 8)
                }
              />

              <Field
                label="Proyecto"
                value={workOrder.proyecto}
              />

              <Field
                label="Empresa"
                value={workOrder.empresa}
              />

              <Field
                label="Nº Ticket"
                value={`#${ticket.numero || '—'}`}
              />

              <Field
                label="Fecha impresión"
                value={new Date(
                  workOrder.fechaImpresion
                ).toLocaleString('es-AR')}
              />
            </div>

            <div className="mt-2 rounded-lg border border-border bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground font-mono">
                DIRECCIÓN:{' '}
                {ticket.camera?.domicilio || '—'}
              </p>

              <p className="text-xs text-muted-foreground font-mono">
                GPS:{' '}
                {ticket.camera?.latitud || '—'},
                {' '}
                {ticket.camera?.longitud || '—'}
              </p>
            </div>

            {ticket.camera?.latitud &&
              ticket.camera?.longitud && (
                <MapView
                  latitude={ticket.camera.latitud}
                  longitude={ticket.camera.longitud}
                  label={
                    ticket.camera?.domicilio ||
                    ticket.camera?.codigo
                  }
                />
              )}
          </Section>

          {/* 2 */}
          <Section
            icon={Truck}
            title="2. Datos de Salida"
          >
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Cuadrilla"
                value={crew.name}
              />

              <Field
                label="Nº Salida Vehicular"
                value={workOrder.salidaVehicular}
              />

              <Field
                label="Hora Salida"
                value={workOrder.horaSalida}
              />

              <Field
                label="Vehículo"
                value={crew.vehicle || '—'}
              />
            </div>

            <div>
              <p className="text-[10px] font-mono text-muted-foreground uppercase mb-1">
                Integrantes
              </p>

              {crew.members.map((m, i) => (
                <p
                  key={i}
                  className="text-sm text-foreground"
                >
                  Técnico {i + 1}: {m.name} ({m.role})
                </p>
              ))}
            </div>

            <p className="text-sm text-foreground">
              Escalera:{' '}
              <Bool
                value={workOrder.herramientaEscalera}
              />
            </p>
          </Section>

          {/* 3 */}
          <Section
            icon={Wrench}
            title="3. Actividad Realizada"
          >
            <p className="text-sm text-foreground font-medium capitalize">
              {workOrder.activity?.type === 'instalacion'
                ? 'Instalación'
                : workOrder.activity?.type ===
                  'asistencia'
                ? 'Asistencia'
                : 'Retiro'}
            </p>

            <div className="flex flex-wrap gap-2">
              {(workOrder.activity?.subItems || []).map(
                item => (
                  <span
                    key={item}
                    className="rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs text-primary"
                  >
                    {item}
                  </span>
                )
              )}
            </div>

            {workOrder.activity?.observations && (
              <p className="text-sm text-muted-foreground">
                {workOrder.activity.observations}
              </p>
            )}
          </Section>

          {/* 6 */}
          {activeTasks.length > 0 && (
            <Section
              icon={CheckSquare}
              title="6. Tareas Realizadas"
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {activeTasks.map(task => (
                  <span
                    key={task}
                    className="rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1.5 text-xs text-primary flex items-center gap-1.5"
                  >
                    <Check className="h-3 w-3" />
                    {task}
                  </span>
                ))}
              </div>
            </Section>
          )}
{/* 7 */}
{crewMaterials.length > 0 && (
  <Section icon={Package} title="7. Materiales Utilizados">
    {crewMaterials.map((mat) => (
      <div
        key={mat.code}
        className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
      >
        <span className="text-sm text-foreground">
          {mat.name}
        </span>

        <span className="font-mono text-sm text-primary">
          {mat.quantity}
        </span>
      </div>
    ))}
  </Section>
)}

          {/* 8 */}
          {workOrder.observacionesGenerales && (
            <Section
              icon={MessageSquare}
              title="8. Observaciones Generales"
            >
              <p className="text-sm text-foreground leading-relaxed">
                {workOrder.observacionesGenerales}
              </p>
            </Section>
          )}

          {/* 9 */}
          <Section
            icon={Clock}
            title="9. Datos de Finalización"
          >
            <div className="grid grid-cols-3 gap-3">
              <Field
                label="Fecha tarea"
                value={workOrder.fechaTarea}
              />

              <Field
                label="Hora inicio"
                value={workOrder.horaInicio}
              />

              <Field
                label="Duración total"
                value={workOrder.duracionTotal}
              />
            </div>
          </Section>

          {/* 10 */}
          <Section
            icon={Shield}
            title="10. Personal Presente"
          >
            <p className="text-sm text-foreground">
              Policía presente:{' '}
              {workOrder.policiaPresente
                ? typeof workOrder.policiaPresente ===
                  'string'
                  ? workOrder.policiaPresente
                  : 'Sí'
                : 'No'}
            </p>
          </Section>

          {/* 11 */}
          <Section
            icon={PenTool}
            title="11. Firmas"
          >
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Técnico 1"
                value={workOrder.firmaTecnico1}
              />

              <Field
                label="Técnico 2"
                value={workOrder.firmaTecnico2}
              />

              <Field
                label="Analista Responsable"
                value={workOrder.firmaAnalista}
              />

              {workOrder.policiaPresente && (
                <Field
                  label="Personal Policial"
                  value={workOrder.firmaPolicial}
                />
              )}
            </div>
          </Section>

        </div>
      </motion.div>
    </Layout>
  );
};

export default WorkOrderView;
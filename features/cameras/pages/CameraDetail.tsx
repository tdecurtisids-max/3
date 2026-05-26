import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';

import {
  Camera,
  ArrowLeft,
  Edit,
  Map,
  Ticket,
} from 'lucide-react';

import { CameraStatus } from '@/types';

import { motion } from 'framer-motion';

const CAMERA_STATUS_LABELS: Record<string, string> = {
  operativa: 'Operativa',
  caida: 'Caída',
  en_mantenimiento: 'En mantenimiento',
};

const CameraDetail = () => {
  const { id } =
    useParams<{
      id: string;
    }>();

  const {
    cameras,
    tickets,
  } = useApp();

  const navigate =
    useNavigate();

  const cam = cameras.find(
    c => c.id === id
  );

  if (!cam) {

    return (
      <Layout>

        <p className="text-muted-foreground py-10 text-center">
          Cámara no encontrada.
        </p>

      </Layout>
    );
  }

  const cameraTickets =
    tickets.filter(
      t => t.camera?.id === cam.id
    );

  const openTickets =
    cameraTickets.filter(
      t => t.status !== 'cerrado'
    );

  const statusColor =
    cam.estado === 'operativa'
      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
      : cam.estado === 'caida'
      ? 'bg-destructive/10 text-destructive border-destructive/20'
      : 'bg-amber-500/10 text-amber-400 border-amber-500/20';

  return (
    <Layout>

      <button
        onClick={() =>
          navigate(-1)
        }
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-4 transition-colors"
      >

        <ArrowLeft className="h-3.5 w-3.5" />

        Volver

      </button>

      <div className="flex items-start justify-between mb-6">

        <div>

          <div className="flex items-center gap-3 mb-1">

            <Camera className="h-5 w-5 text-primary" />

            <span className="font-mono text-sm text-primary">
              {cam.codigo || '—'}
            </span>

            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-medium ${statusColor}`}
            >

              {CAMERA_STATUS_LABELS[
                cam.estado as CameraStatus
              ] || cam.estado}

            </span>

          </div>

          <h1 className="text-2xl font-semibold text-foreground">
            {cam.domicilio ||
              'Sin domicilio'}
          </h1>

        </div>

        <div className="flex gap-2">

          <Link
            to={`/camaras/${cam.id}/editar`}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-muted/30 transition-colors"
          >

            <Edit className="h-3.5 w-3.5" />

            Editar

          </Link>

          {cam.latitud &&
            cam.longitud && (

              <Link
                to={`/mapa?cam=${cam.id}`}
                className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >

                <Map className="h-3.5 w-3.5" />

                Ver en mapa

              </Link>

            )}

        </div>

      </div>

      {/* INFO CARDS */}
      <div className="grid gap-4 md:grid-cols-2 mb-6">

        <motion.div
          initial={{
            opacity: 0,
            y: 8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="rounded-xl border border-border bg-card p-4 space-y-3"
        >

          <h2 className="text-sm font-semibold text-foreground">
            Ubicación y Conexión
          </h2>

          <div className="space-y-2 text-sm">

            <InfoRow
              label="Domicilio"
              value={cam.domicilio}
            />

            <InfoRow
              label="Coordenadas"
              value={
                cam.latitud &&
                cam.longitud
                  ? `${cam.latitud}, ${cam.longitud}`
                  : '—'
              }
            />

            <InfoRow
              label="IP"
              value={cam.ip}
            />

            <InfoRow
              label="FO"
              value={cam.fo}
            />

            <InfoRow
              label="MAC"
              value={cam.mac}
            />

            <InfoRow
              label="URL"
              value={cam.url}
            />

            <InfoRow
              label="Link CAO"
              value={cam.link_cao}
            />

          </div>

        </motion.div>

        <motion.div
          initial={{
            opacity: 0,
            y: 8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.03,
          }}
          className="rounded-xl border border-border bg-card p-4 space-y-3"
        >

          <h2 className="text-sm font-semibold text-foreground">
            Equipo
          </h2>

          <div className="space-y-2 text-sm">

            <InfoRow
              label="Tipo"
              value={cam.tipo}
            />

            <InfoRow
              label="Tecnología"
              value={
                cam.tecnologia
              }
            />

            <InfoRow
              label="Modelo"
              value={cam.modelo}
            />

            <InfoRow
              label="Modelo Cámara"
              value={
                cam.modelo_camara
              }
            />

            <InfoRow
              label="Número de Serie"
              value={
                cam.numero_serie
              }
            />

            <InfoRow
              label="Micro SD"
              value={cam.micro_sd}
            />

            <InfoRow
              label="CVV"
              value={cam.cvv}
            />

          </div>

        </motion.div>

        <motion.div
          initial={{
            opacity: 0,
            y: 8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.06,
          }}
          className="rounded-xl border border-border bg-card p-4 space-y-3"
        >

          <h2 className="text-sm font-semibold text-foreground">
            Mantenimiento
          </h2>

          <div className="space-y-2 text-sm">

            <InfoRow
              label="Motivo"
              value={cam.motivo}
            />

            <InfoRow
              label="Mantenimiento"
              value={
                cam.mantenimiento
              }
            />

            <InfoRow
              label="Fecha último mant."
              value={
                cam.fecha_ultimo_mantenimiento
              }
            />

            <InfoRow
              label="Fecha instalación"
              value={
                cam.fecha_instalacion
              }
            />

            <InfoRow
              label="Camión"
              value={cam.camion}
            />

            <InfoRow
              label="OT - Cámara"
              value={
                cam.ot_camara
              }
            />

          </div>

        </motion.div>

        <motion.div
          initial={{
            opacity: 0,
            y: 8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.09,
          }}
          className="rounded-xl border border-border bg-card p-4 space-y-3"
        >

          <h2 className="text-sm font-semibold text-foreground">
            Tickets ({cameraTickets.length})
          </h2>

          <div className="space-y-2 text-sm">

            <InfoRow
              label="Tickets abiertos"
              value={
                openTickets.length
              }
            />

            <InfoRow
              label="Total tickets"
              value={
                cameraTickets.length
              }
            />

          </div>

        </motion.div>

      </div>

      {/* OBSERVACIONES */}
      {cam.observaciones && (

        <div className="rounded-xl border border-border bg-card p-4 mb-6">

          <h2 className="text-sm font-semibold text-foreground mb-2">
            Observaciones
          </h2>

          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {cam.observaciones}
          </p>

        </div>

      )}

      {/* TICKETS */}
      {cameraTickets.length >
        0 && (

        <div className="rounded-xl border border-border bg-card p-4">

          <h2 className="text-sm font-semibold text-foreground mb-3">
            Tickets asociados
          </h2>

          <div className="space-y-1">

            {cameraTickets.map(
              t => (

                <Link
                  key={t.id}
                  to={`/tickets/${t.id}`}
                  className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-muted/30 transition-colors"
                >

                  <div className="flex items-center gap-3">

                    <Ticket className="h-3.5 w-3.5 text-primary" />

                    {t.numero && (

                      <span className="font-mono text-xs text-primary">
                        #
                        {t.numero}
                      </span>

                    )}

                    <span className="text-xs text-muted-foreground">
                      {
                        t.problemType
                      }
                    </span>

                  </div>

                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                      t.status ===
                      'cerrado'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-amber-500/10 text-amber-400'
                    }`}
                  >

                    {t.status ===
                    'cerrado'
                      ? 'Cerrado'
                      : 'Activo'}

                  </span>

                </Link>

              )
            )}

          </div>

        </div>

      )}

    </Layout>
  );
};

const InfoRow = ({
  label,
  value,
}: {
  label: string;
  value: any;
}) => (

  <div className="flex justify-between items-center gap-3">

    <span className="text-muted-foreground">
      {label}
    </span>

    <span className="text-foreground text-right break-all">
      {value || '—'}
    </span>

  </div>

);

export default CameraDetail;
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useApp } from '@/context/AppContext';

import {
  Camera,
  PriorityLevel,
} from '@/types';

import { Layout } from '@/components/Layout';
import { CameraSearch } from '@/components/CameraSearch';
import { MapView } from '@/components/MapView';

import {
  Send,
  AlertTriangle,
} from 'lucide-react';

import { toast } from 'sonner';

const PROBLEM_TYPES = [
  'Sin video',
  'Cámara caída',
  'Sin energía',
  'Pixelada',
  'Desconfigurada',
  'Problema de red',
  'Movimiento incorrecto',
  'Lente dañado',
  'Problema de grabación',
  'Mantenimiento preventivo',
  'Otro',
];

const TASK_TYPES = [
  'asistencia',
  'mantenimiento',
  'instalacion',
  'reparacion',
  'inspeccion',
  'cambio_equipo',
  'configuracion',
];

const CreateTicket = () => {
  const {
    addTicket,
    cameras,
  } = useApp();

  const navigate =
    useNavigate();

  const [camera, setCamera] =
    useState<Camera | null>(null);

  const [problemType, setProblemType] =
    useState('');

  const [
    problemDescription,
    setProblemDescription,
  ] = useState('');

  const [priority, setPriority] =
    useState<PriorityLevel>('media');

  const [taskType, setTaskType] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  // =========================
  // VALIDACIÓN
  // =========================
  const canSubmit =
    !!camera &&
    !!problemType &&
    !!problemDescription &&
    !!taskType &&
    !loading;

  // =========================
  // CREAR TICKET
  // =========================
  const handleSubmit = async (
    e: React.FormEvent
  ) => {

    e.preventDefault();

    if (!camera) {

      toast.error(
        'Seleccioná una cámara'
      );

      return;

    }

    try {

      setLoading(true);

      await (addTicket as any)({

        // RELACIÓN REAL
        camera_id:
          camera.id,

        // DATOS
        problemType,

        problemDescription,

        priority,

        taskType,

        // ESTADO
        status:
          'pendiente_asignacion',

        // FECHA
        createdAt:
          new Date().toISOString(),

      });

      toast.success(
        'Ticket creado correctamente'
      );

      navigate('/');

    } catch (error) {

      console.error(
        'Error creando ticket:',
        error
      );

      toast.error(
        'Error creando ticket'
      );

    } finally {

      setLoading(false);

    }
  };

  return (
    <Layout>

      <div className="max-w-2xl">

        {/* HEADER */}
        <div className="mb-6">

          <h1 className="text-2xl font-semibold text-foreground mb-1">
            Nuevo Ticket
          </h1>

          <p className="text-sm text-muted-foreground">
            Completá los datos para crear un ticket técnico.
          </p>

        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* CAMERA */}
          <div>

            <CameraSearch
              cameras={cameras}
              onSelect={setCamera}
              selected={camera}
            />

          </div>

          {/* MAP */}
          {camera &&
            camera.latitud &&
            camera.longitud && (

              <div>

                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Ubicación
                </label>

                <MapView
                  latitude={Number(
                    camera.latitud
                  )}
                  longitude={Number(
                    camera.longitud
                  )}
                  label={
                    camera.domicilio ||
                    camera.codigo
                  }
                />

              </div>

            )}

          {/* TASK TYPE */}
          <div>

            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Tipo de tarea
            </label>

            <select
              value={taskType}
              onChange={e =>
                setTaskType(
                  e.target.value
                )
              }
              className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >

              <option value="">
                Seleccionar...
              </option>

              {TASK_TYPES.map(t => (

                <option
                  key={t}
                  value={t}
                >
                  {t.split('_').join(' ')}
                </option>

              ))}

            </select>

          </div>

          {/* PROBLEM TYPE */}
          <div>

            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Tipo de problema
            </label>

            <select
              value={problemType}
              onChange={e =>
                setProblemType(
                  e.target.value
                )
              }
              className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >

              <option value="">
                Seleccionar...
              </option>

              {PROBLEM_TYPES.map(p => (

                <option
                  key={p}
                  value={p}
                >
                  {p}
                </option>

              ))}

            </select>

          </div>

          {/* DESCRIPTION */}
          <div>

            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Descripción del problema
            </label>

            <textarea
              value={problemDescription}
              onChange={e =>
                setProblemDescription(
                  e.target.value
                )
              }
              rows={5}
              placeholder="Detallá el problema observado..."
              className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />

          </div>

          {/* PRIORITY */}
          <div>

            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Prioridad
            </label>

            <div className="flex flex-wrap gap-2">

              {(
                [
                  'baja',
                  'media',
                  'alta',
                  'critica',
                ] as PriorityLevel[]
              ).map(p => {

                const colors:
                  Record<
                    PriorityLevel,
                    string
                  > = {

                  baja:
                    'border-priority-low text-priority-low bg-priority-low/10',

                  media:
                    'border-priority-medium text-priority-medium bg-priority-medium/10',

                  alta:
                    'border-priority-high text-priority-high bg-priority-high/10',

                  critica:
                    'border-priority-critical text-priority-critical bg-priority-critical/10',

                };

                const labels:
                  Record<
                    PriorityLevel,
                    string
                  > = {

                  baja:
                    'Baja',

                  media:
                    'Media',

                  alta:
                    'Alta',

                  critica:
                    'Crítica',

                };

                return (

                  <button
                    key={p}
                    type="button"
                    onClick={() =>
                      setPriority(p)
                    }
                    className={`rounded-lg border px-3 py-2 text-sm transition-all ${
                      priority === p
                        ? colors[p]
                        : 'border-border bg-card text-muted-foreground hover:border-primary/30'
                    }`}
                  >

                    {p ===
                      'critica' && (
                      <AlertTriangle className="inline h-3.5 w-3.5 mr-1" />
                    )}

                    {labels[p]}

                  </button>

                );

              })}

            </div>

          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed"
          >

            <Send className="h-4 w-4" />

            {loading
              ? 'Creando...'
              : 'Crear Ticket'}

          </button>

        </form>

      </div>

    </Layout>
  );
};

export default CreateTicket;
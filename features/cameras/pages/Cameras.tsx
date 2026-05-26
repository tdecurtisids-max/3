import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import {
  Camera,
  Plus,
  Search,
  ChevronRight,
} from 'lucide-react';

import { CameraStatus } from '@/types';

import { motion } from 'framer-motion';

const CAMERA_STATUS_LABELS: Record<string, string> = {
  operativa: 'Operativa',
  caida: 'Caída',
  en_mantenimiento: 'En mantenimiento',
};

const Cameras = () => {
  const { cameras, tickets } = useApp();

  const [search, setSearch] =
    useState('');

  const [
    filterStatus,
    setFilterStatus,
  ] = useState<
    '' | CameraStatus
  >('');

  const activeTicketsByCamera =
    useMemo(() => {

      const map:
        Record<string, number> =
        {};

      tickets.forEach(t => {

        if (
          t.status !== 'cerrado' &&
          t.camera?.id
        ) {

          map[t.camera.id] =
            (map[t.camera.id] || 0) + 1;

        }

      });

      return map;

    }, [tickets]);

  const filteredCameras =
    useMemo(() => {

      const q =
        search
          .toLowerCase()
          .trim();

      return cameras.filter(
        cam => {

          if (
            filterStatus &&
            cam.estado !==
              filterStatus
          ) {
            return false;
          }

          if (q) {

            const text = [
              cam.codigo,
              cam.domicilio,
              cam.ip,
              cam.modelo,
              cam.tipo,
              cam.tecnologia,
            ]
              .filter(Boolean)
              .join(' ')
              .toLowerCase();

            if (
              !text.includes(q)
            ) {
              return false;
            }

          }

          return true;

        }
      );

    }, [
      cameras,
      search,
      filterStatus,
    ]);

  const getStatusColor = (
    status: string
  ) => {

    switch (status) {

      case 'operativa':
        return 'bg-emerald-500/10 text-emerald-400';

      case 'caida':
        return 'bg-destructive/10 text-destructive';

      default:
        return 'bg-amber-500/10 text-amber-400';

    }
  };

  return (
    <Layout>

      <div className="flex items-start justify-between mb-6">

        <div>

          <h1 className="text-2xl font-semibold text-foreground mb-1">
            Cámaras
          </h1>

          <p className="text-sm text-muted-foreground">
            {cameras.length} cámaras registradas en el sistema.
          </p>

        </div>

        <Link
          to="/camaras/nueva"
          className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >

          <Plus className="h-3.5 w-3.5" />

          Nueva Cámara

        </Link>

      </div>

      <div className="flex flex-wrap gap-3 mb-5">

        <div className="relative flex-1 min-w-[220px]">

          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

          <input
            type="text"
            placeholder="Buscar por código, domicilio, IP, modelo..."
            value={search}
            onChange={e =>
              setSearch(
                e.target.value
              )
            }
            className="w-full rounded-lg border border-border bg-card pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />

        </div>

        <select
          value={filterStatus}
          onChange={e =>
            setFilterStatus(
              e.target.value as any
            )
          }
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"
        >

          <option value="">
            Todos los estados
          </option>

          <option value="operativa">
            Operativa
          </option>

          <option value="caida">
            Caída
          </option>

          <option value="en_mantenimiento">
            En Mantenimiento
          </option>

        </select>

      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">

        {filteredCameras.map(
          (cam, i) => {

            const activeTickets =
              activeTicketsByCamera[
                cam.id
              ] || 0;

            return (

              <motion.div
                key={cam.id}
                initial={{
                  opacity: 0,
                  y: 8,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay:
                    i * 0.03,
                }}
              >

                <Link
                  to={`/camaras/${cam.id}`}
                  className="group block rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-[var(--shadow-glow)]"
                >

                  <div className="flex items-center justify-between mb-2">

                    <div className="flex items-center gap-2">

                      <Camera className="h-4 w-4 text-primary" />

                      <span className="font-mono text-xs text-primary">
                        {cam.codigo ||
                          '—'}
                      </span>

                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${getStatusColor(
                          cam.estado
                        )}`}
                      >

                        {CAMERA_STATUS_LABELS[
                          cam.estado as CameraStatus
                        ] ||
                          cam.estado}

                      </span>

                    </div>

                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />

                  </div>

                  <p className="text-sm font-medium text-foreground truncate">
                    {cam.domicilio ||
                      'Sin domicilio'}
                  </p>

                  <div className="mt-2 space-y-1">

                    {cam.tipo && (

                      <div className="text-xs text-muted-foreground">
                        Tipo: {cam.tipo} ·{' '}
                        {
                          cam.tecnologia
                        }
                      </div>

                    )}

                    {cam.ip && (

                      <div className="text-xs text-muted-foreground font-mono">
                        IP: {cam.ip}
                      </div>

                    )}

                    {activeTickets >
                      0 && (

                      <p className="text-[10px] text-amber-400 font-medium">
                        {activeTickets}{' '}
                        ticket
                        {activeTickets >
                        1
                          ? 's'
                          : ''}{' '}
                        activo
                        {activeTickets >
                        1
                          ? 's'
                          : ''}
                      </p>

                    )}

                  </div>

                </Link>

              </motion.div>

            );
          }
        )}

      </div>

      {filteredCameras.length ===
        0 && (

        <p className="py-10 text-center text-sm text-muted-foreground">
          No se encontraron cámaras.
        </p>

      )}

    </Layout>
  );
};

export default Cameras;
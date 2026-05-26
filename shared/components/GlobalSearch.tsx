import { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import { Search, Ticket, Camera, Users, X } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { CameraStatus } from '@/types';

const CAMERA_STATUS_LABELS: Record<string, string> = {
  operativa: 'Operativa',
  caida: 'Caída',
  mantenimiento: 'Mantenimiento',
};

export const GlobalSearch = () => {
  const { tickets, cameras, crews } = useApp();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handler);

    return () => {
      document.removeEventListener('mousedown', handler);
    };
  }, []);

  const q = query.toLowerCase().trim();

  const results = useMemo(() => {
    if (!q) {
      return {
        tickets: [],
        cameras: [],
        crews: [],
      };
    }

    return {
      tickets: tickets
        .filter(
          t =>
            t.id.toLowerCase().includes(q) ||
            (t.camera?.codigo || '').toLowerCase().includes(q) ||
            (t.camera?.domicilio || '').toLowerCase().includes(q) ||
            t.problemType.toLowerCase().includes(q)
        )
        .slice(0, 5),

      cameras: cameras
        .filter(
          c =>
            (c.codigo || '').toLowerCase().includes(q) ||
            (c.domicilio || '').toLowerCase().includes(q) ||
            (c.ip || '').includes(q) ||
            (c.modelo || '').toLowerCase().includes(q)
        )
        .slice(0, 5),

      crews: crews
        .filter(
          c =>
            c.id.toLowerCase().includes(q) ||
            c.name.toLowerCase().includes(q) ||
            c.members.some(m =>
              m.name.toLowerCase().includes(q)
            )
        )
        .slice(0, 5),
    };
  }, [q, tickets, cameras, crews]);

  const hasResults =
    results.tickets.length +
      results.cameras.length +
      results.crews.length >
    0;

  return (
    <div ref={ref} className="relative w-full max-w-xl">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

        <input
          type="text"
          placeholder="Buscar tickets, cámaras, cuadrillas..."
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          className="w-full rounded-xl border border-border bg-card pl-10 pr-8 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
        />

        {query && (
          <button
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && q && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-border bg-card shadow-lg z-50 max-h-[420px] overflow-y-auto">
          {!hasResults && (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              Sin resultados para "{query}"
            </p>
          )}

          {results.tickets.length > 0 && (
            <div className="p-2">
              <p className="px-2 py-1 text-[10px] font-mono uppercase text-muted-foreground tracking-wider">
                Tickets
              </p>

              {results.tickets.map(t => (
                <Link
                  key={t.id}
                  to={`/tickets/${t.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted/30 transition-colors"
                >
                  <Ticket className="h-4 w-4 text-primary shrink-0" />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-primary">
                        {t.camera?.codigo || t.id}
                      </span>

                      <StatusBadge status={t.status} />
                    </div>

                    <p className="text-xs text-muted-foreground truncate">
                      {t.camera?.domicilio || 'Sin domicilio'} ·{' '}
                      {t.problemType}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {results.cameras.length > 0 && (
            <div className="p-2 border-t border-border">
              <p className="px-2 py-1 text-[10px] font-mono uppercase text-muted-foreground tracking-wider">
                Cámaras
              </p>

              {results.cameras.map(c => (
                <Link
                  key={c.id}
                  to={`/camaras/${c.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted/30 transition-colors"
                >
                  <Camera className="h-4 w-4 text-primary shrink-0" />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-primary">
                        {c.codigo || '—'}
                      </span>

                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                          c.estado === 'operativa'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : c.estado === 'caida'
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-amber-500/10 text-amber-400'
                        }`}
                      >
                        {CAMERA_STATUS_LABELS[
                          c.estado as CameraStatus
                        ] || c.estado}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground truncate">
                      {c.domicilio || '—'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {results.crews.length > 0 && (
            <div className="p-2 border-t border-border">
              <p className="px-2 py-1 text-[10px] font-mono uppercase text-muted-foreground tracking-wider">
                Cuadrillas
              </p>

              {results.crews.map(c => (
                <Link
                  key={c.id}
                  to={`/cuadrillas/${c.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted/30 transition-colors"
                >
                  <Users className="h-4 w-4 text-primary shrink-0" />

                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-foreground">
                      {c.name}
                    </span>

                    <p className="text-xs text-muted-foreground">
                      {c.members.length} integrantes ·{' '}
                      {c.status === 'activa'
                        ? 'Activa'
                        : 'Inactiva'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
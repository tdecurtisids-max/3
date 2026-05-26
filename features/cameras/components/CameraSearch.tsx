import { useState, useMemo } from 'react';
import { Camera, CameraStatus } from '@/types';
import { Search } from 'lucide-react';

const CAMERA_STATUS_LABELS: Record<string, string> = {
  operativa: 'Operativa',
  caida: 'Caída',
  mantenimiento: 'Mantenimiento',
};

interface CameraSearchProps {
  cameras: Camera[];
  onSelect: (camera: Camera) => void;
  selected?: Camera | null;
}

export const CameraSearch = ({
  cameras,
  onSelect,
  selected,
}: CameraSearchProps) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    if (!query) return cameras;

    const q = query.toLowerCase();

    return cameras.filter(
      c =>
        (c.codigo || '').toLowerCase().includes(q) ||
        (c.domicilio || '').toLowerCase().includes(q) ||
        (c.modelo || '').toLowerCase().includes(q) ||
        (c.ip || '').toLowerCase().includes(q)
    );
  }, [cameras, query]);

  return (
    <div className="relative">
      <label className="mb-1.5 block text-sm font-medium text-foreground">
        Cámara asociada
      </label>

      {selected ? (
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-xs text-primary">
                {selected.codigo}
              </span>

              <p className="text-sm font-medium text-foreground">
                {selected.domicilio || 'Sin domicilio'}
              </p>

              <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                <span>
                  Estado:{' '}
                  {CAMERA_STATUS_LABELS[
                    selected.estado as CameraStatus
                  ] || selected.estado}
                </span>

                <span>
                  Modelo: {selected.modelo || '—'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelect(null as any);
                setQuery('');
              }}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Cambiar
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <input
              type="text"
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              placeholder="Buscar por código, domicilio, modelo o IP..."
              className="w-full rounded-lg border border-border bg-input pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {open && (
            <div className="absolute z-50 mt-1 max-h-48 w-full overflow-auto rounded-lg border border-border bg-popover shadow-lg">
              {filtered.length === 0 ? (
                <p className="p-3 text-sm text-muted-foreground">
                  No se encontraron cámaras
                </p>
              ) : (
                filtered.map(cam => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => {
                      onSelect(cam);
                      setOpen(false);
                      setQuery('');
                    }}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-accent/10 transition-colors"
                  >
                    <span className="font-mono text-xs text-primary min-w-[60px]">
                      {cam.codigo}
                    </span>

                    <span className="text-sm text-foreground flex-1 truncate">
                      {cam.domicilio || 'Sin domicilio'}
                    </span>

                    <span className="text-xs text-muted-foreground">
                      {CAMERA_STATUS_LABELS[
                        cam.estado as CameraStatus
                      ] || cam.estado}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
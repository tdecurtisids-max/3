import { Link } from 'react-router-dom';
import { Edit } from 'lucide-react';
import { Crew } from '@/types';

interface Props {
  crew: Crew;
}

export const CrewHeader = ({ crew }: Props) => (
  <div className="flex items-start justify-between mb-6">
    <div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-primary">{crew.code || crew.id.slice(0, 8)}</span>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${crew.status === 'activa' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
          {crew.status === 'activa' ? 'Activa' : 'Inactiva'}
        </span>
        {crew.zone && <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-secondary-foreground">{crew.zone}</span>}
      </div>
      <h1 className="text-2xl font-semibold text-foreground">{crew.name}</h1>
      {crew.observations && <p className="text-xs text-muted-foreground mt-1">{crew.observations}</p>}
    </div>
    <Link to={`/cuadrillas/${crew.id}/editar`} className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
      <Edit className="h-3.5 w-3.5" /> Editar Cuadrilla
    </Link>
  </div>
);

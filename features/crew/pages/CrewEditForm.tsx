import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { CrewStatus } from '@/types';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const CrewEditForm = () => {
  const { id } = useParams<{ id: string }>();
  const { getCrew, updateCrew } = useApp();
  const navigate = useNavigate();
  const crew = getCrew(id || '');

  const [name, setName] = useState(crew?.name || '');
  const [status, setStatus] = useState<CrewStatus>(crew?.status || 'activa');
  const [zone, setZone] = useState(crew?.zone || '');
  const [observations, setObservations] = useState(crew?.observations || '');

  if (!crew) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-muted-foreground">Cuadrilla no encontrada</p>
          <button onClick={() => navigate('/cuadrillas')} className="mt-3 text-sm text-primary hover:underline">Volver</button>
        </div>
      </Layout>
    );
  }

  const handleSave = () => {
    updateCrew(crew.id, {
      name: name.trim() || crew.name,
      status,
      zone: zone.trim(),
      observations: observations.trim(),
    });
    toast.success('Cuadrilla actualizada.');
    navigate(`/cuadrillas/${crew.id}`);
  };

  return (
    <Layout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <button onClick={() => navigate(`/cuadrillas/${crew.id}`)} className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Volver
        </button>

        <h1 className="text-2xl font-semibold text-foreground mb-1">Editar Cuadrilla</h1>
        <p className="text-sm text-muted-foreground mb-6">{crew.id}</p>

        <div className="space-y-5 max-w-2xl">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Nombre de cuadrilla</label>
            <input value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none" />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Zona</label>
            <input value={zone} onChange={e => setZone(e.target.value)} placeholder="Ej: Zona Norte" className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none" />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Estado</label>
            <select value={status} onChange={e => setStatus(e.target.value as CrewStatus)} className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none">
              <option value="activa">Activa</option>
              <option value="inactiva">Inactiva</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Observaciones</label>
            <textarea value={observations} onChange={e => setObservations(e.target.value)} rows={3} placeholder="Notas internas..." className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none resize-none" />
          </div>

          <div className="flex gap-2 pt-2">
            <button onClick={handleSave} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">Guardar cambios</button>
            <button onClick={() => navigate(`/cuadrillas/${crew.id}`)} className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors">Cancelar</button>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
};

export default CrewEditForm;

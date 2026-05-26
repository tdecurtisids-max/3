import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { CrewStatus } from '@/types';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const CrewCreateForm = () => {
  const { addCrew } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [zone, setZone] = useState('');
  const [status, setStatus] = useState<CrewStatus>('activa');
  const [observations, setObservations] = useState('');

  const handleSave = async () => {
    if (!name.trim()) { toast.error('El nombre es obligatorio.'); return; }
    await addCrew({ name: name.trim(), zone: zone.trim(), observations: observations.trim(), status });
    toast.success('Cuadrilla creada correctamente.');
    navigate('/cuadrillas');
  };

  return (
    <Layout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <button onClick={() => navigate('/cuadrillas')} className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Cuadrillas
        </button>

        <h1 className="text-2xl font-semibold text-foreground mb-1">Nueva Cuadrilla</h1>
        <p className="text-sm text-muted-foreground mb-6">Se crea sin miembros ni stock. Podés agregarlos después.</p>

        <div className="space-y-5 max-w-2xl">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Nombre de cuadrilla *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Cuadrilla Delta" className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none" />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Zona (opcional)</label>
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
            <label className="text-xs font-medium text-muted-foreground">Observaciones (opcional)</label>
            <textarea value={observations} onChange={e => setObservations(e.target.value)} rows={3} placeholder="Notas internas sobre la cuadrilla..." className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none resize-none" />
          </div>

          <div className="flex gap-2 pt-2">
            <button onClick={handleSave} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">Crear cuadrilla</button>
            <button onClick={() => navigate('/cuadrillas')} className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors">Cancelar</button>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
};

export default CrewCreateForm;

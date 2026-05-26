import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { Vehicle, VEHICLE_STATUS_LABELS } from '@/types';
import { Truck, Plus, Search, Wrench, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const statusIcon = (estado: Vehicle['estado']) => {
  if (estado === 'activo') return <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />;
  if (estado === 'taller') return <Wrench className="h-3.5 w-3.5 text-amber-500" />;
  return <XCircle className="h-3.5 w-3.5 text-destructive" />;
};

const statusClass = (estado: Vehicle['estado']) => {
  if (estado === 'activo') return 'bg-emerald-500/10 text-emerald-400';
  if (estado === 'taller') return 'bg-amber-500/10 text-amber-400';
  return 'bg-destructive/10 text-destructive';
};

const VehicleList = () => {
  const { vehicles, addVehicle, updateVehicle } = useApp();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ interno: '', patente: '', marca: '', modelo: '', estado: 'activo' as Vehicle['estado'], kmActuales: 0, proximoService: '', equipamiento: '' });

  const filtered = vehicles.filter(v =>
    v.patente.toLowerCase().includes(search.toLowerCase()) ||
    v.marca.toLowerCase().includes(search.toLowerCase()) ||
    v.modelo.toLowerCase().includes(search.toLowerCase()) ||
    v.interno.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setForm({ interno: '', patente: '', marca: '', modelo: '', estado: 'activo', kmActuales: 0, proximoService: '', equipamiento: '' });
    setShowForm(false);
    setEditingId(null);
  };

  const handleSave = () => {
    if (!form.patente || !form.marca || !form.modelo) {
      toast.error('Completá patente, marca y modelo.');
      return;
    }
    const equipamiento = form.equipamiento.split(',').map(s => s.trim()).filter(Boolean);
    const payload = {
      interno: form.interno,
      patente: form.patente,
      marca: form.marca,
      modelo: form.modelo,
      estado: form.estado,
      km_actuales: Number(form.kmActuales) || 0,
      proximo_service: form.proximoService || null,
      equipamiento,
    };
    if (editingId) {
      updateVehicle(editingId, payload);
      toast.success('Vehículo actualizado.');
    } else {
      addVehicle(payload);
      toast.success('Vehículo registrado.');
    }
    resetForm();
  };

  const startEdit = (v: Vehicle) => {
    setForm({ interno: v.interno, patente: v.patente, marca: v.marca, modelo: v.modelo, estado: v.estado, kmActuales: v.kmActuales, proximoService: v.proximoService, equipamiento: v.equipamiento.join(', ') });
    setEditingId(v.id);
    setShowForm(true);
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-foreground">Vehículos</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
          <Plus className="h-3.5 w-3.5" /> Nuevo
        </button>
      </div>
      <p className="text-sm text-muted-foreground mb-5">{vehicles.length} vehículos registrados.</p>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por patente, marca, modelo..." className="w-full rounded-lg border border-border bg-input pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none" />
      </div>

      {/* Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6 rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium text-foreground mb-4">{editingId ? 'Editar Vehículo' : 'Nuevo Vehículo'}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="text-xs text-muted-foreground">Interno</label>
              <input value={form.interno} onChange={e => setForm(f => ({ ...f, interno: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Patente *</label>
              <input value={form.patente} onChange={e => setForm(f => ({ ...f, patente: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Marca *</label>
              <input value={form.marca} onChange={e => setForm(f => ({ ...f, marca: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Modelo *</label>
              <input value={form.modelo} onChange={e => setForm(f => ({ ...f, modelo: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Estado</label>
              <select value={form.estado} onChange={e => setForm(f => ({ ...f, estado: e.target.value as Vehicle['estado'] }))} className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none">
                <option value="activo">Activo</option>
                <option value="taller">En Taller</option>
                <option value="fuera_de_servicio">Fuera de Servicio</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Km actuales</label>
              <input type="number" value={form.kmActuales} onChange={e => setForm(f => ({ ...f, kmActuales: Number(e.target.value) }))} className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Próximo service</label>
              <input type="date" value={form.proximoService} onChange={e => setForm(f => ({ ...f, proximoService: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-muted-foreground">Equipamiento (separado por comas)</label>
              <input value={form.equipamiento} onChange={e => setForm(f => ({ ...f, equipamiento: e.target.value }))} placeholder="Escalera, Caja de herramientas..." className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none" />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={handleSave} className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors">Guardar</button>
            <button onClick={resetForm} className="rounded-lg border border-border px-4 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors">Cancelar</button>
          </div>
        </motion.div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="px-4 py-3 text-left text-xs font-mono text-muted-foreground">Interno</th>
              <th className="px-4 py-3 text-left text-xs font-mono text-muted-foreground">Patente</th>
              <th className="px-4 py-3 text-left text-xs font-mono text-muted-foreground">Marca / Modelo</th>
              <th className="px-4 py-3 text-left text-xs font-mono text-muted-foreground">Estado</th>
              <th className="px-4 py-3 text-left text-xs font-mono text-muted-foreground">Km</th>
              <th className="px-4 py-3 text-left text-xs font-mono text-muted-foreground">Próx. Service</th>
              <th className="px-4 py-3 text-left text-xs font-mono text-muted-foreground">Equipamiento</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map(v => (
              <tr key={v.id} className="border-b border-border last:border-0 hover:bg-muted/10 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-primary">{v.interno || '—'}</td>
                <td className="px-4 py-3 font-medium text-foreground">{v.patente}</td>
                <td className="px-4 py-3 text-foreground">{v.marca} {v.modelo}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${statusClass(v.estado)}`}>
                    {statusIcon(v.estado)} {VEHICLE_STATUS_LABELS[v.estado]}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{v.kmActuales.toLocaleString()}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{v.proximoService}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{v.equipamiento.join(', ') || '—'}</td>
                <td className="px-4 py-3">
                  <button onClick={() => startEdit(v)} className="text-xs text-primary hover:underline">Editar</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-sm text-muted-foreground">No se encontraron vehículos.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Service alerts */}
      {vehicles.some(v => v.proximoService && v.proximoService !== '—' && new Date(v.proximoService) <= new Date(Date.now() + 7 * 86400000)) && (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <span className="text-xs font-medium text-amber-400">Alertas de Service</span>
          </div>
          {vehicles.filter(v => v.proximoService && v.proximoService !== '—' && new Date(v.proximoService) <= new Date(Date.now() + 7 * 86400000)).map(v => (
            <p key={v.id} className="text-xs text-muted-foreground">{v.marca} {v.modelo} ({v.patente}) — service {new Date(v.proximoService) < new Date() ? 'VENCIDO' : `próximo: ${v.proximoService}`}</p>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default VehicleList;

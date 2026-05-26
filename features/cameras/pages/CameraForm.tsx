import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Save } from 'lucide-react';
import { Camera } from '@/types';

/* =========================
   HELPERS
========================= */

const cleanString = (v?: string | null) =>
  v && v.trim() !== '' ? v : null;

const cleanDate = (v?: string | null) =>
  v && v.trim() !== '' ? v : null;

const cleanNumber = (v?: number | null) =>
  typeof v === 'number' && !isNaN(v) ? v : null;

/* =========================
   COMPONENTE
========================= */

const CameraForm = () => {
  const { id } = useParams<{ id: string }>();
  const { cameras, addCamera, updateCamera } = useApp();
  const navigate = useNavigate();

  const isEdit = !!id;
  const existing = cameras.find(c => c.id === id);

  const [form, setForm] = useState<Partial<Camera>>({
    codigo: existing?.codigo || '',
    cvv: existing?.cvv || '',
    url: existing?.url || '',
    domicilio: existing?.domicilio || '',
    latitud: existing?.latitud ?? null,
    longitud: existing?.longitud ?? null,
    estado: existing?.estado || 'operativa',
    motivo: existing?.motivo || '',
    tipo: existing?.tipo || '',
    tecnologia: existing?.tecnologia || '',
    modelo: existing?.modelo || '',
    fecha_instalacion: existing?.fecha_instalacion || null,
    micro_sd: existing?.micro_sd ?? false,
    camion: existing?.camion ?? false,
    ip: existing?.ip || '',
    fo: existing?.fo ?? false,
    mac: existing?.mac || '',
    link_cao: existing?.link_cao || '',
    mantenimiento: existing?.mantenimiento ?? false,
    fecha_ultimo_mantenimiento: existing?.fecha_ultimo_mantenimiento || null,
    observaciones: existing?.observaciones || '',
    ot_camara: existing?.ot_camara || '',
    modelo_camara: existing?.modelo_camara || '',
    numero_serie: existing?.numero_serie || '',
  });

  const set = (key: string, value: any) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const codigo = form.codigo?.trim();
    if (!codigo) {
      alert('El código es obligatorio');
      return;
    }

    const payload = {
      codigo,
      cvv: cleanString(form.cvv),
      url: cleanString(form.url),
      domicilio: cleanString(form.domicilio),
      latitud: cleanNumber(form.latitud),
      longitud: cleanNumber(form.longitud),
      estado: cleanString(form.estado),
      motivo: cleanString(form.motivo),
      tipo: cleanString(form.tipo),
      tecnologia: cleanString(form.tecnologia),
      modelo: cleanString(form.modelo),
      fecha_instalacion: cleanDate(form.fecha_instalacion),
      micro_sd: !!form.micro_sd,
      camion: !!form.camion,
      ip: cleanString(form.ip),
      fo: !!form.fo,
      mac: cleanString(form.mac),
      link_cao: cleanString(form.link_cao),
      mantenimiento: !!form.mantenimiento,
      fecha_ultimo_mantenimiento: cleanDate(form.fecha_ultimo_mantenimiento),
      observaciones: cleanString(form.observaciones),
      ot_camara: cleanString(form.ot_camara),
      modelo_camara: cleanString(form.modelo_camara),
      numero_serie: cleanString(form.numero_serie),
    };

    if (isEdit && existing) {
      await updateCamera(existing.id, payload);
      navigate(`/camaras/${existing.id}`);
      return;
    }

    await addCamera(payload);
    navigate('/camaras');
  };

  return (
    <Layout>
      <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1 text-xs">
        <ArrowLeft className="h-3.5 w-3.5" /> Volver
      </button>

      <h1 className="text-2xl font-semibold mb-6">
        {isEdit ? 'Editar Cámara' : 'Nueva Cámara'}
      </h1>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">

        {/* IDENTIFICACIÓN */}
        <Section title="Identificación">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Código *">
              <Input value={form.codigo || ''} onChange={e => set('codigo', e.target.value)} />
            </Field>

            <Field label="CVV">
              <Input value={form.cvv || ''} onChange={e => set('cvv', e.target.value)} />
            </Field>
          </div>
        </Section>

        {/* UBICACIÓN */}
        <Section title="Ubicación">
          <Field label="Domicilio">
            <Input value={form.domicilio || ''} onChange={e => set('domicilio', e.target.value)} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Latitud">
              <Input
                value={form.latitud ?? ''}
                onChange={e => set('latitud', e.target.value === '' ? null : Number(e.target.value))}
              />
            </Field>

            <Field label="Longitud">
              <Input
                value={form.longitud ?? ''}
                onChange={e => set('longitud', e.target.value === '' ? null : Number(e.target.value))}
              />
            </Field>
          </div>
        </Section>

        {/* ESTADO */}
        <Section title="Estado">
          <select
            value={form.estado || ''}
            onChange={e => set('estado', e.target.value)}
            className="w-full border rounded-md px-3 py-2 text-sm"
          >
            <option value="operativa">Operativa</option>
            <option value="caida">Caída</option>
            <option value="en_mantenimiento">En Mantenimiento</option>
          </select>
        </Section>

        {/* EQUIPO */}
        <Section title="Equipo">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Tipo"><Input value={form.tipo || ''} onChange={e => set('tipo', e.target.value)} /></Field>
            <Field label="Tecnología"><Input value={form.tecnologia || ''} onChange={e => set('tecnologia', e.target.value)} /></Field>
            <Field label="Modelo"><Input value={form.modelo || ''} onChange={e => set('modelo', e.target.value)} /></Field>
            <Field label="Modelo Cámara"><Input value={form.modelo_camara || ''} onChange={e => set('modelo_camara', e.target.value)} /></Field>
            <Field label="Serie"><Input value={form.numero_serie || ''} onChange={e => set('numero_serie', e.target.value)} /></Field>

            <Field label="Micro SD">
              <input type="checkbox" checked={!!form.micro_sd} onChange={e => set('micro_sd', e.target.checked)} />
            </Field>

            <Field label="Camión">
              <input type="checkbox" checked={!!form.camion} onChange={e => set('camion', e.target.checked)} />
            </Field>
          </div>
        </Section>

        {/* CONEXIÓN */}
        <Section title="Conexión">
          <div className="grid grid-cols-2 gap-3">
            <Field label="IP"><Input value={form.ip || ''} onChange={e => set('ip', e.target.value)} /></Field>
            <Field label="MAC"><Input value={form.mac || ''} onChange={e => set('mac', e.target.value)} /></Field>

            <Field label="FO">
              <input type="checkbox" checked={!!form.fo} onChange={e => set('fo', e.target.checked)} />
            </Field>

            <Field label="Link CAO"><Input value={form.link_cao || ''} onChange={e => set('link_cao', e.target.value)} /></Field>
          </div>
        </Section>

        {/* MANTENIMIENTO */}
        <Section title="Mantenimiento">
          <Field label="Activo">
            <input type="checkbox" checked={!!form.mantenimiento} onChange={e => set('mantenimiento', e.target.checked)} />
          </Field>

          <Field label="Fecha último mantenimiento">
            <Input
              type="date"
              value={form.fecha_ultimo_mantenimiento || ''}
              onChange={e => set('fecha_ultimo_mantenimiento', e.target.value || null)}
            />
          </Field>
        </Section>

        {/* OTROS */}
        <Section title="Otros">
          <Field label="Observaciones">
            <Input value={form.observaciones || ''} onChange={e => set('observaciones', e.target.value)} />
          </Field>

          <Field label="OT Cámara">
            <Input value={form.ot_camara || ''} onChange={e => set('ot_camara', e.target.value)} />
          </Field>
        </Section>

        {/* BOTÓN */}
        <button type="submit" className="flex items-center gap-2 bg-primary px-4 py-2 rounded-lg text-white">
          <Save className="h-4 w-4" />
          {isEdit ? 'Guardar cambios' : 'Crear cámara'}
        </button>

      </form>
    </Layout>
  );
};

/* ========================= */

const Section = ({ title, children }: any) => (
  <div className="space-y-3">
    <h2 className="text-sm font-semibold border-b pb-1">{title}</h2>
    {children}
  </div>
);

const Field = ({ label, children }: any) => (
  <div className="space-y-1">
    <label className="text-xs text-muted-foreground">{label}</label>
    {children}
  </div>
);

export default CameraForm;
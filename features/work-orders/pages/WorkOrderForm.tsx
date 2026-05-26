import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { useStock } from '@/context/StockContext';
import { Layout } from '@/components/Layout';
import {
  OTActivityType,
  OTEquipmentInstalled,
  OTEquipmentRemoved,
  OTLinkInstalled,
  OTLinkRemoved,
  OTTaskChecklist,
  OTMaterials,
  OT_TASK_CHECKLIST_ITEMS,
  OT_MATERIAL_ITEMS,
} from '@/types';

import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

import { WOHeaderSection } from '@/components/workorder/WOHeaderSection';
import { WODepartureSection } from '@/components/workorder/WODepartureSection';
import { WOActivitySection } from '@/components/workorder/WOActivitySection';
import { WOEquipmentSection } from '@/components/workorder/WOEquipmentSection';
import { WOLinkSection } from '@/components/workorder/WOLinkSection';
import { WOChecklistSection } from '@/components/workorder/WOChecklistSection';
import { WOMaterialsSection } from '@/components/workorder/WOMaterialsSection';
import {
  WOObservationsSection,
  WOTimingSection,
  WOPoliceSection,
  WOSignaturesSection,
} from '@/components/workorder/WOFinalizationSection';

const GOOGLE_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxv8kbzcM0qJ3sK5II1o4zRat7GeprFX31MtsBo_L3M5afBPie0ounR7enRi7Z-cvVuUQ/exec';

const TASK_TO_SHEET: Record<string, string> = {
  'Cambio equipo RF': 'Cambio de equipo RF',
  'Patch enlace': 'Patch enlace',
  'Cambio de POE': 'Cambio de POE',
  'Cambio de IP': 'Cambio de IP',
  'Cambio transformador': 'Cambio de Transformador',
  'Patch cámara': 'Patch cámara',
  'Cambio de cámara': 'Cambio de cámara',
  'Cambio SD': 'Cambio de SD',
  'Reinicio RF': 'Reinicio de RF',
  'Reinicio cámara': 'Reinicio de Cámara',
  'Térmica baja': 'Termica baja',
  'Configuración RF': 'Configuración RF',
  'Alineación': 'Alineación',
  'Cambio SINTENAX': 'Cambio de Sintenax',
  'Cambio térmica': 'Cambio de Térmica',
  'Configuración cámara': 'Configuración cámara',
  'Vandalizada': 'Vandalizada',
  'Sin energía': 'Sin energia',
  'Poste caído': 'Poste caido',
  'Cambio de Switch': 'Cambio de Swtch',
};

const MAT_TO_SHEET: Record<string, string> = {
  'Cable UTP cámara': 'Cable UTP cámara',
  'Ficha RJ45': 'Ficha RJ 45',
  Precintos: 'Precintos',
  'Fuente 12v': 'Fuente de 12',
  'Fuente 24v': 'Fuente de 24',
  'POE 48v': 'POE de 48v',
  Fleje: 'Fleje',
  Hebilla: 'Hebilla',
  Brackets: 'Brackets',
  Zapatilla: 'Zapatilla',
  Térmica: 'Térmica',
  SINTENAX: 'Sintenax',
  'Equipo RF': 'Equipo RF',
  'Cable UTP RF': 'Cable UTP RF',
  'POE RF': 'POE RF',
};

const MAT_PRODUCT_MAP: Record<string, string> = {
  'Cable UTP cámara': 'Cable UTP cámara',
  'Ficha RJ45': 'Ficha RJ45',
  Precintos: 'Precintos',
  'Fuente 12v': 'Fuente 12v',
  'Fuente 24v': 'Fuente 24v',
  'POE 48v': 'POE 48v',
  Fleje: 'Fleje',
  Hebilla: 'Hebilla',
  Brackets: 'Brackets',
  Zapatilla: 'Zapatilla',
  Térmica: 'Térmica',
  SINTENAX: 'SINTENAX',
  'Equipo RF': 'Equipo RF',
  'Cable UTP RF': 'Cable UTP RF',
  'POE RF': 'POE RF',
};

const WorkOrderForm = () => {
  const { crewId, ticketId } = useParams<{
    crewId: string;
    ticketId: string;
  }>();

  const { getTicket, getCrew, addWorkOrder, vehicles } = useApp();
  const { products, addMovement } = useStock();

  const navigate = useNavigate();

  const ticket = getTicket(ticketId || '');
  const crew = getCrew(crewId || '');

  const cam = ticket?.camera;

  const crewVehicle = vehicles.find(
    v => v.id === crew?.currentVehicleId
  );

  // =========================
  // FORM STATE
  // =========================

  const [salidaVehicular, setSalidaVehicular] = useState('');
  const [horaSalida, setHoraSalida] = useState('');
  const [herramientaEscalera, setHerramientaEscalera] =
    useState(false);

  const [activityType, setActivityType] =
    useState<OTActivityType>('asistencia');

  const [activitySubItems, setActivitySubItems] = useState<
    string[]
  >([]);

  const [activityObs, setActivityObs] = useState('');

  const [eqInstalled, setEqInstalled] =
    useState<OTEquipmentInstalled>({
      tipo: '',
      ip: '',
      tecnologia: '',
      modelo: '',
      infrarrojo: false,
      numeroSerie: '',
    });

  const [eqRemoved, setEqRemoved] =
    useState<OTEquipmentRemoved>({
      tipo: '',
      tecnologia: '',
      mac: '',
      numeroSerie: '',
    });

  const [linkInstalled, setLinkInstalled] =
    useState<OTLinkInstalled>({
      ip: '',
      modelo: '',
      mac: '',
      panel: '',
    });

  const [linkRemoved, setLinkRemoved] =
    useState<OTLinkRemoved>({
      modelo: '',
    });

  const [taskChecklist, setTaskChecklist] =
    useState<OTTaskChecklist>(
      Object.fromEntries(
        OT_TASK_CHECKLIST_ITEMS.map(i => [i, false])
      )
    );

  const [materials, setMaterials] = useState<OTMaterials>(
    Object.fromEntries(
      OT_MATERIAL_ITEMS.map(i => [i, 0])
    )
  );

  const [observacionesGenerales, setObservacionesGenerales] =
    useState('');

  const [fechaTarea, setFechaTarea] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [horaInicio, setHoraInicio] = useState('');
  const [horaFin, setHoraFin] = useState('');

  const [duracionTotal, setDuracionTotal] = useState('');

  const [policiaPresente, setPoliciaPresente] =
    useState('');

  const [firmaTecnico1, setFirmaTecnico1] =
    useState('');

  const [firmaTecnico2, setFirmaTecnico2] =
    useState('');

  const [firmaAnalista, setFirmaAnalista] =
    useState('');

  const [firmaPolicial, setFirmaPolicial] =
    useState('');

  const [submitting, setSubmitting] =
    useState(false);

  const [validationErrors, setValidationErrors] =
    useState<string[]>([]);

  // =========================
  // AUTOLOAD CAMERA DATA
  // =========================

  useEffect(() => {
    if (!cam) return;

    setEqInstalled(prev => ({
      ...prev,
      tipo:
        cam.tipo === 'Domo' || cam.tipo === 'PTZ'
          ? 'PTZ'
          : cam.tipo === 'Fija'
          ? 'Fija'
          : prev.tipo,

      ip: cam.ip || prev.ip,
      tecnologia: cam.tecnologia || prev.tecnologia,
      modelo: cam.modelo_camara || prev.modelo,
      infrarrojo: cam.tecnologia === 'Infrarrojo',
      numeroSerie:
        cam.numero_serie || prev.numeroSerie,
    }));

    setLinkInstalled(prev => ({
      ...prev,
      ip: cam.ip || prev.ip,
      mac: cam.mac || prev.mac,
      modelo: cam.modelo || prev.modelo,
    }));
  }, [cam]);

  // =========================
  // AUTOFIRMAS
  // =========================

  useEffect(() => {
    if (!crew?.members?.length) return;

    setFirmaTecnico1(crew.members[0]?.name || '');

    if (crew.members.length > 1) {
      setFirmaTecnico2(
        crew.members[1]?.name || ''
      );
    }
  }, [crew]);

  // =========================
  // NOT FOUND
  // =========================

  if (!ticket || !crew) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-muted-foreground">
            Ticket o cuadrilla no encontrado
          </p>

          <button
            onClick={() => navigate(-1)}
            className="mt-3 text-sm text-primary hover:underline"
          >
            Volver
          </button>
        </div>
      </Layout>
    );
  }

  // =========================
  // HELPERS
  // =========================

  const calcDuration = () => {
    if (!horaInicio || !horaFin) return '';

    const [h1, m1] = horaInicio
      .split(':')
      .map(Number);

    const [h2, m2] = horaFin
      .split(':')
      .map(Number);

    const diffMin =
      h2 * 60 +
      m2 -
      (h1 * 60 + m1);

    if (diffMin <= 0) return '';

    return `${Math.floor(diffMin / 60)}h ${
      diffMin % 60
    }m`;
  };

  const calcDurationMinutes = () => {
    if (duracionTotal) {
      const hMatch =
        duracionTotal.match(/(\d+)\s*h/i);

      const mMatch =
        duracionTotal.match(/(\d+)\s*m/i);

      return (
        (hMatch
          ? parseInt(hMatch[1]) * 60
          : 0) +
        (mMatch
          ? parseInt(mMatch[1])
          : 0)
      );
    }

    if (!horaInicio || !horaFin) return 0;

    const [h1, m1] = horaInicio
      .split(':')
      .map(Number);

    const [h2, m2] = horaFin
      .split(':')
      .map(Number);

    const diff =
      h2 * 60 +
      m2 -
      (h1 * 60 + m1);

    return diff > 0 ? diff : 0;
  };

  const validate = () => {
    const errors: string[] = [];

    if (!horaInicio) {
      errors.push(
        'Hora de inicio es obligatoria'
      );
    }

    if (!firmaTecnico1) {
      errors.push(
        'Firma del técnico 1 es obligatoria'
      );
    }

    return errors;
  };
const handleSubmitMantenimiento = async () => {
  try {
    // acá podrías setear un tipo distinto si lo necesitás
    // ejemplo: activityType = 'mantenimiento'

    await handleSubmit();
  } catch (e) {
    console.error(e);
    toast.error('Error generando OT de mantenimiento');
  }
};
  // =========================
  // SUBMIT
  // =========================

  const handleSubmit = async () => {
    if (submitting) return;

    const errors = validate();

    if (errors.length > 0) {
      setValidationErrors(errors);

      errors.forEach(e => toast.error(e));

      return;
    }

    setSubmitting(true);

    try {
      // =========================
      // VEHICULO
      // =========================

      const vehicleLabel = crewVehicle
        ? `${crewVehicle.marca} ${crewVehicle.modelo} (${crewVehicle.patente})`
        : crew.vehicle || '—';

      // =========================
      // NUMERO OT
      // =========================

      const { count } = await supabase
        .from('work_orders')
        .select('id', {
          count: 'exact',
          head: true,
        });

      const otNum = (count || 0) + 1;

      // =========================
      // CODIGO CAMARA
      // =========================

      const rawCode = cam?.codigo || '';

      const cameraCode =
        rawCode.match(/\d+-\d+/)?.[0] ||
        'SIN-CAM';

      // =========================
      // CODIGO OT
      // =========================

      const otCode = `OT-${String(
        otNum
      ).padStart(4, '0')} - ${
        crew.name
      } - ${cameraCode}`;

      // =========================
      // DURACION
      // =========================

      const durationMinutes =
        calcDurationMinutes();

      const hours = Math.floor(
        durationMinutes / 60
      );

      const mins =
        durationMinutes % 60;

      const duracionDB = `${String(
        hours
      ).padStart(2, '0')}:${String(
        mins
      ).padStart(2, '0')}:00`;

      // =========================
      // INSERT SUPABASE
      // =========================

      const {
        data: insertedOT,
        error,
      } = await supabase
        .from('work_orders')
        .insert([
          {
            code: otCode,
            ticket_id: ticket.id,
            crew_id: crew.id,
            vehicle: vehicleLabel,
            proyecto: '500 CAMARAS',
            ubicacion:
              cam?.domicilio || '',
            codigo_camara:
              cameraCode,

            fecha_trabajo:
              fechaTarea,

            hora_inicio:
              horaInicio,

            duracion:
              duracionDB,

            escalera:
              herramientaEscalera,

            observaciones:
              observacionesGenerales,

            policia_presente:
              policiaPresente || '',

            firma_tecnico1:
              firmaTecnico1,

            firma_tecnico2:
              firmaTecnico2,

            firma_analista:
              firmaAnalista,

            firma_policial:
              firmaPolicial,

            tipo_actividad:
              activityType,
          },
        ])
        .select()
        .single();

      if (error || !insertedOT) {
        console.error(error);

        toast.error(
          'Error guardando OT'
        );

        setSubmitting(false);

        return;
      }

      // =========================
      // UUID REAL
      // =========================

      const otId = insertedOT.id;

      // =========================
      // LOCAL STATE
      // =========================

      addWorkOrder({
        id: otId,
        code: otCode,

        ticketId: ticket.id,
        crewId: crew.id,

        proyecto: '500 CAMARAS',
        empresa: 'Nubicom S.R.L.',

        fechaImpresion:
          new Date().toISOString(),

        salidaVehicular,
        horaSalida,
        herramientaEscalera,

        activity: {
          type: activityType,
          subItems: activitySubItems,
          observations: activityObs,
        },

        equipmentInstalled:
          eqInstalled,

        equipmentRemoved:
          eqRemoved,

        linkInstalled,
        linkRemoved,

        taskChecklist,
        materials,

        observacionesGenerales,

        fechaTarea,

        horaInicio,

        duracionTotal:
          duracionTotal ||
          calcDuration(),

        policiaPresente:
          !!policiaPresente,

        firmaTecnico1,
        firmaTecnico2,
        firmaAnalista,
        firmaPolicial,

        createdAt:
          insertedOT.created_at ||
          new Date().toISOString(),

        vehicle: vehicleLabel,
      });

      // =========================
      // UPDATE CAMARA
      // =========================

      if (cam?.id) {
        await supabase
          .from('cameras')
          .update({
            ot_camara: otCode,
          })
          .eq('id', cam.id);
      }

      // =========================
      // GOOGLE SHEETS PAYLOAD
      // =========================

      const payload = {
        ot: otCode,

        proyecto: '500 CAMARAS',

        cuadrilla: crew.name,

        direccion:
          cam?.domicilio || '',

        fecha_impresion:
          new Date().toLocaleString(),

        ticket:
          ticket.numero || '',

        ubicacion:
          cam?.domicilio || '',

        codigo_camara:
          cameraCode,

        salidaVehicular,

        integrantes:
          crew.members.map(
            m => m.name
          ),

        camion: !!crewVehicle,

        escalera:
          herramientaEscalera,

        instalacion:
          activityType ===
          'instalacion',

        asistencia:
          activityType ===
          'asistencia',

        retiro:
          activityType ===
          'retiro',

        obsInstalacion:
          activityType ===
          'instalacion'
            ? activityObs
            : '',

        obsAsistencia:
          activityType ===
          'asistencia'
            ? activityObs
            : '',

        obsRetiro:
          activityType ===
          'retiro'
            ? activityObs
            : '',

        camara_instalada:
          eqInstalled,

        camara_retirada:
          eqRemoved,

        enlace_instalado:
          linkInstalled,

        enlace_retirado:
          linkRemoved,

        tareas:
          Object.fromEntries(
            Object.entries(
              taskChecklist
            )
              .filter(
                ([_, v]) => v
              )
              .map(([k]) => [
                TASK_TO_SHEET[
                  k
                ] || k,
                true,
              ])
          ),

        materiales:
          Object.fromEntries(
            Object.entries(
              materials
            )
              .filter(
                ([_, v]) =>
                  v > 0
              )
              .map(([k, v]) => [
                MAT_TO_SHEET[
                  k
                ] || k,
                v,
              ])
          ),

        observaciones:
          observacionesGenerales,

        fecha: fechaTarea,

        horaInicio,

        duracion:
          duracionTotal ||
          calcDuration(),

        personalPolicial:
          policiaPresente || '',

        firma1:
          firmaTecnico1,

        firma2:
          firmaTecnico2,

        analista:
          firmaAnalista,

        firmaPolicial,
      };

      // =========================
      // DESCONTAR STOCK
      // =========================

      for (const [
        materialName,
        qty,
      ] of Object.entries(materials)) {
        if (qty <= 0) continue;

        const realProductName =
          MAT_PRODUCT_MAP[
            materialName
          ];

        if (!realProductName) {
          console.warn(
            'Material sin mapping:',
            materialName
          );

          continue;
        }

        const product =
          products.find(
            p =>
              p.name
                .trim()
                .toLowerCase() ===
              realProductName
                .trim()
                .toLowerCase()
          );

        if (!product) {
          console.warn(
            'Producto no encontrado:',
            realProductName
          );

          continue;
        }

        const ok =
          await addMovement(
            product.id,
            'salida',
            Number(qty),

            String(
              ticket.numero || ''
            ),

            'sistema',

            otId,

            crew.id,

            otCode,

            String(
              ticket.numero || ''
            )
          );

        if (!ok) {
          console.error(
            'Error moviendo stock:',
            materialName
          );
        }
      }

      // =========================
      // GOOGLE APPS SCRIPT
      // =========================

      await fetch(
        GOOGLE_APPS_SCRIPT_URL,
        {
          method: 'POST',
          body: JSON.stringify(
            payload
          ),
        }
      );

      toast.success(
        `${otCode} creada correctamente`
      );

      navigate(
        `/cuadrillas/${crew.id}/ticket/${ticket.id}`
      );
    } catch (err) {
      console.error(err);

      toast.error(
        'Error general'
      );
    }

    setSubmitting(false);
  };

  // =========================
  // RENDER
  // =========================

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-3xl pb-10"
      >
        <button
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>

        <div className="mb-6">
          <h1 className="font-mono text-xl text-primary">
            Nueva Orden de Trabajo
          </h1>

          <p className="text-sm text-muted-foreground mt-1">
            Ticket #
            {ticket.numero || '—'} ·{' '}
            {crew.name}
          </p>
        </div>

        {validationErrors.length >
          0 && (
          <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 p-3">
            <p className="text-sm font-medium text-destructive mb-1">
              Corregí los siguientes
              errores:
            </p>

            <ul className="list-disc list-inside text-sm text-destructive/80">
              {validationErrors.map(
                (e, i) => (
                  <li key={i}>
                    {e}
                  </li>
                )
              )}
            </ul>
          </div>
        )}

        <div className="space-y-5">
          <WOHeaderSection
            ticket={ticket}
            crew={crew}
            cam={cam}
          />

          <WODepartureSection
            crew={crew}
            crewVehicle={
              crewVehicle
            }
            salidaVehicular={
              salidaVehicular
            }
            setSalidaVehicular={
              setSalidaVehicular
            }
            horaSalida={
              horaSalida
            }
            setHoraSalida={
              setHoraSalida
            }
            herramientaEscalera={
              herramientaEscalera
            }
            setHerramientaEscalera={
              setHerramientaEscalera
            }
          />

          <WOActivitySection
            activityType={
              activityType
            }
            setActivityType={
              setActivityType
            }
            activitySubItems={
              activitySubItems
            }
            setActivitySubItems={
              setActivitySubItems
            }
            activityObs={
              activityObs
            }
            setActivityObs={
              setActivityObs
            }
          />

          <WOEquipmentSection
            cam={cam}
            eqInstalled={
              eqInstalled
            }
            setEqInstalled={
              setEqInstalled
            }
            eqRemoved={
              eqRemoved
            }
            setEqRemoved={
              setEqRemoved
            }
          />

          <WOLinkSection
            linkInstalled={
              linkInstalled
            }
            setLinkInstalled={
              setLinkInstalled
            }
            linkRemoved={
              linkRemoved
            }
            setLinkRemoved={
              setLinkRemoved
            }
          />

          <WOChecklistSection
            taskChecklist={
              taskChecklist
            }
            setTaskChecklist={
              setTaskChecklist
            }
          />

          <WOMaterialsSection
            materials={
              materials
            }
            setMaterials={
              setMaterials
            }
            products={
              products || []
            }
          />

          <WOObservationsSection
            observacionesGenerales={
              observacionesGenerales
            }
            setObservacionesGenerales={
              setObservacionesGenerales
            }
          />

          <WOTimingSection
            fechaTarea={
              fechaTarea
            }
            horaInicio={
              horaInicio
            }
            setHoraInicio={
              setHoraInicio
            }
            duracionTotal={
              duracionTotal
            }
            setDuracionTotal={
              setDuracionTotal
            }
            calcDuration={
              calcDuration
            }
          />

          <WOPoliceSection
            policiaPresente={
              policiaPresente
            }
            setPoliciaPresente={
              setPoliciaPresente
            }
          />

          <WOSignaturesSection
            firmaTecnico1={
              firmaTecnico1
            }
            setFirmaTecnico1={
              setFirmaTecnico1
            }
            firmaTecnico2={
              firmaTecnico2
            }
            setFirmaTecnico2={
              setFirmaTecnico2
            }
            firmaAnalista={
              firmaAnalista
            }
            setFirmaAnalista={
              setFirmaAnalista
            }
            firmaPolicial={
              firmaPolicial
            }
            setFirmaPolicial={
              setFirmaPolicial
            }
            policiaPresente={
              policiaPresente
            }
          />

         <div className="flex gap-3 justify-end pt-4">

  <button
    onClick={() => navigate(-1)}
    className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
  >
    Cancelar
  </button>

  {/* 🔥 NUEVO BOTÓN OT MANTENIMIENTO */}
  <button
    onClick={() => handleSubmitMantenimiento()}
    disabled={submitting}
    className="rounded-lg bg-amber-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-amber-600 transition-colors disabled:opacity-50"
  >
    {submitting
      ? 'Generando...'
      : 'Generar OT de Mantenimiento'}
  </button>

  <button
    onClick={handleSubmit}
    disabled={submitting}
    className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
  >
    {submitting
      ? 'Guardando...'
      : 'Guardar Orden de Trabajo'}
  </button>

</div>
        </div>
      </motion.div>
    </Layout>
  );
};

export default WorkOrderForm;
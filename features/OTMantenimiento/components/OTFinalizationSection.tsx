import { Clock, Shield, PenTool, MessageSquare } from 'lucide-react';
import { Section, Label, TextInput, AutoField } from './OTMantenimiento';

interface Props {
  observacionesGenerales: string;
  setObservacionesGenerales: (v: string) => void;

  fechaTarea: string;
  horaInicio: string;
  setHoraInicio: (v: string) => void;

  duracionTotal: string;
  setDuracionTotal: (v: string) => void;

  calcDuration: () => string;

  policiaPresente: string;
  setPoliciaPresente: (v: string) => void;

  firmaTecnico1: string;
  setFirmaTecnico1: (v: string) => void;

  firmaTecnico2: string;
  setFirmaTecnico2: (v: string) => void;

  firmaAnalista: string;
  setFirmaAnalista: (v: string) => void;

  firmaPolicial: string;
  setFirmaPolicial: (v: string) => void;
}

//
// 🧾 OBSERVACIONES
//
export const OTObservationsSection = ({
  observacionesGenerales,
  setObservacionesGenerales,
}: Pick<Props, 'observacionesGenerales' | 'setObservacionesGenerales'>) => (
  <Section icon={MessageSquare} title="Observaciones Generales">

    <textarea
      value={observacionesGenerales}
      onChange={e => setObservacionesGenerales(e.target.value)}
      rows={4}
      placeholder="Observaciones del trabajo realizado..."
      className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm"
    />

  </Section>
);

//
// ⏱ TIEMPOS
//
export const OTTimingSection = ({
  fechaTarea,
  horaInicio,
  setHoraInicio,
  duracionTotal,
  setDuracionTotal,
  calcDuration,
}: Pick<Props,
  'fechaTarea' |
  'horaInicio' |
  'setHoraInicio' |
  'duracionTotal' |
  'setDuracionTotal' |
  'calcDuration'
>) => (
  <Section icon={Clock} title="Finalización">

    <div className="grid grid-cols-3 gap-3">

      <AutoField label="Fecha tarea" value={fechaTarea} />

      <div>
        <Label>Hora inicio</Label>
        <input
          type="time"
          value={horaInicio}
          onChange={e => setHoraInicio(e.target.value)}
          className="w-full border rounded px-2 py-1"
        />
      </div>

      <div>
        <Label>Duración</Label>
        <TextInput
          value={duracionTotal}
          onChange={setDuracionTotal}
          placeholder={calcDuration() || 'Ej: 2h 30m'}
        />
      </div>

    </div>

  </Section>
);

//
// 👮 POLICÍA
//
export const OTPoliceSection = ({
  policiaPresente,
  setPoliciaPresente,
}: Pick<Props, 'policiaPresente' | 'setPoliciaPresente'>) => (
  <Section icon={Shield} title="Personal Presente">

    <Label>Personal policial</Label>

    <TextInput
      value={policiaPresente}
      onChange={setPoliciaPresente}
      placeholder="Nombre (si aplica)"
    />

  </Section>
);

//
// ✍️ FIRMAS
//
export const OTSignaturesSection = ({
  firmaTecnico1,
  setFirmaTecnico1,
  firmaTecnico2,
  setFirmaTecnico2,
  firmaAnalista,
  setFirmaAnalista,
  firmaPolicial,
  setFirmaPolicial,
  policiaPresente,
}: Pick<Props,
  'firmaTecnico1' |
  'setFirmaTecnico1' |
  'firmaTecnico2' |
  'setFirmaTecnico2' |
  'firmaAnalista' |
  'setFirmaAnalista' |
  'firmaPolicial' |
  'setFirmaPolicial' |
  'policiaPresente'
>) => (
  <Section icon={PenTool} title="Firmas">

    <div className="grid grid-cols-2 gap-3">

      <TextInput
        value={firmaTecnico1}
        onChange={setFirmaTecnico1}
        placeholder="Técnico 1"
      />

      <TextInput
        value={firmaTecnico2}
        onChange={setFirmaTecnico2}
        placeholder="Técnico 2"
      />

      <TextInput
        value={firmaAnalista}
        onChange={setFirmaAnalista}
        placeholder="Analista"
      />

      {policiaPresente && (
        <TextInput
          value={firmaPolicial}
          onChange={setFirmaPolicial}
          placeholder="Firma policial"
        />
      )}

    </div>

  </Section>
);
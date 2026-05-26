import { Clock, Shield, PenTool, MessageSquare } from 'lucide-react';
import { Section, Label, TextInput, AutoField } from './WorkOrderShared';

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

export const WOObservationsSection = ({ observacionesGenerales, setObservacionesGenerales }: Pick<Props, 'observacionesGenerales' | 'setObservacionesGenerales'>) => (
  <Section icon={MessageSquare} title="8. Observaciones Generales">
    <textarea
      value={observacionesGenerales}
      onChange={e => setObservacionesGenerales(e.target.value)}
      rows={4}
      placeholder="Observaciones generales del trabajo realizado..."
      className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none resize-none"
    />
  </Section>
);

export const WOTimingSection = ({ fechaTarea, horaInicio, setHoraInicio, duracionTotal, setDuracionTotal, calcDuration }: Pick<Props, 'fechaTarea' | 'horaInicio' | 'setHoraInicio' | 'duracionTotal' | 'setDuracionTotal' | 'calcDuration'>) => (
  <Section icon={Clock} title="9. Datos de Finalización">
    <div className="grid grid-cols-3 gap-3">
      <AutoField label="Fecha tarea" value={fechaTarea} />
      <div>
        <Label>Hora inicio</Label>
        <input type="time" value={horaInicio} onChange={e => setHoraInicio(e.target.value)} className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
      </div>
      <div>
        <Label>Duración total</Label>
        <TextInput value={duracionTotal} onChange={setDuracionTotal} placeholder={calcDuration() || 'Ej: 2h 30m'} />
      </div>
    </div>
  </Section>
);

export const WOPoliceSection = ({ policiaPresente, setPoliciaPresente }: Pick<Props, 'policiaPresente' | 'setPoliciaPresente'>) => (
  <Section icon={Shield} title="10. Personal Presente">
    <div>
      <Label>Personal policial presente</Label>
      <TextInput value={policiaPresente} onChange={setPoliciaPresente} placeholder="Nombre del personal policial (dejar vacío si no aplica)" />
    </div>
  </Section>
);

export const WOSignaturesSection = ({ firmaTecnico1, setFirmaTecnico1, firmaTecnico2, setFirmaTecnico2, firmaAnalista, setFirmaAnalista, firmaPolicial, setFirmaPolicial, policiaPresente }: Pick<Props, 'firmaTecnico1' | 'setFirmaTecnico1' | 'firmaTecnico2' | 'setFirmaTecnico2' | 'firmaAnalista' | 'setFirmaAnalista' | 'firmaPolicial' | 'setFirmaPolicial' | 'policiaPresente'>) => (
  <Section icon={PenTool} title="11. Firmas">
    <div className="grid grid-cols-2 gap-3">
      <div><Label>Firma Técnico 1</Label><TextInput value={firmaTecnico1} onChange={setFirmaTecnico1} placeholder="Nombre y firma" /></div>
      <div><Label>Firma Técnico 2</Label><TextInput value={firmaTecnico2} onChange={setFirmaTecnico2} placeholder="Nombre y firma" /></div>
      <div><Label>Analista Responsable</Label><TextInput value={firmaAnalista} onChange={setFirmaAnalista} placeholder="Nombre y firma" /></div>
      {policiaPresente && <div><Label>Firma Personal Policial</Label><TextInput value={firmaPolicial} onChange={setFirmaPolicial} placeholder="Nombre, firma y aclaración" /></div>}
    </div>
  </Section>
);

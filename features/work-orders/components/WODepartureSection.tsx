import { Truck } from 'lucide-react';
import { Section, Label, TextInput, AutoField } from './WorkOrderShared';
import { Crew, Vehicle } from '@/types';

interface Props {
  crew: Crew;
  crewVehicle?: Vehicle;
  salidaVehicular: string;
  setSalidaVehicular: (v: string) => void;
  horaSalida: string;
  setHoraSalida: (v: string) => void;
  herramientaEscalera: boolean;
  setHerramientaEscalera: (v: boolean) => void;
}

export const WODepartureSection = ({
  crew, crewVehicle, salidaVehicular, setSalidaVehicular,
  horaSalida, setHoraSalida, herramientaEscalera, setHerramientaEscalera,
}: Props) => (
  <Section icon={Truck} title="2. Datos de Salida">
    <div className="grid grid-cols-2 gap-3">
      <AutoField label="Cuadrilla" value={crew.name} />
      <div>
        <Label>Nº Salida Vehicular</Label>
        <TextInput value={salidaVehicular} onChange={setSalidaVehicular} placeholder="Ej: SV-001" />
      </div>
      <div>
        <Label>Hora Salida Base</Label>
        <input type="time" value={horaSalida} onChange={(e: any) => setHoraSalida(e.target.value)} className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
      </div>
      <AutoField label="Vehículo" value={crewVehicle ? `${crewVehicle.patente} - ${crewVehicle.marca || ''} ${crewVehicle.modelo || ''}` : crew.vehicle || '—'} />
    </div>
    <div>
      <Label>Integrantes</Label>
      <div className="space-y-1">
        {crew.members.map((m, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-foreground">
            <span className="font-mono text-xs text-muted-foreground">Técnico {i + 1}:</span> {m.name} ({m.role})
          </div>
        ))}
      </div>
    </div>
    <label className="flex items-center gap-2 cursor-pointer">
      <input type="checkbox" checked={herramientaEscalera} onChange={e => setHerramientaEscalera(e.target.checked)} className="rounded border-border" />
      <span className="text-sm text-foreground">Escalera {herramientaEscalera ? '✔' : '✘'}</span>
    </label>
  </Section>
);

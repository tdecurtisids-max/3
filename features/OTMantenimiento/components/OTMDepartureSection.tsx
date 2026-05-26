import { Truck } from 'lucide-react';
import { Section, Label } from './OTMantenimiento';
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

export const OTDepartureSection = ({
  crew,
  crewVehicle,
  salidaVehicular,
  setSalidaVehicular,
  horaSalida,
  setHoraSalida,
  herramientaEscalera,
  setHerramientaEscalera,
}: Props) => (
  <Section icon={Truck} title="2. Datos de Salida">

    <div className="grid grid-cols-2 gap-3">
      <div>{crew.name}</div>

      <input
        value={salidaVehicular}
        onChange={e => setSalidaVehicular(e.target.value)}
        placeholder="Salida vehicular"
      />

      <input
        type="time"
        value={horaSalida}
        onChange={e => setHoraSalida(e.target.value)}
      />

      <div>
        {crewVehicle?.patente}
      </div>
    </div>

    <div className="mt-3">
      {crew.members.map((m, i) => (
        <div key={i}>
          Técnico {i + 1}: {m.name}
        </div>
      ))}
    </div>

    <label className="flex gap-2 mt-3">
      <input
        type="checkbox"
        checked={herramientaEscalera}
        onChange={e => setHerramientaEscalera(e.target.checked)}
      />
      Escalera
    </label>

  </Section>
);
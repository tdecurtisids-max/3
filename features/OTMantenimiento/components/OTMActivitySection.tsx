import { Wrench } from 'lucide-react';
import { Section, Label } from './OTMantenimiento';
import {
  OT_ACTIVITY_INSTALACION_ITEMS,
  OT_ACTIVITY_ASISTENCIA_ITEMS,
  OT_ACTIVITY_RETIRO_ITEMS,
  OTActivityType,
} from '@/types';

interface Props {
  activityType: OTActivityType;
  setActivityType: (v: OTActivityType) => void;
  activitySubItems: string[];
  setActivitySubItems: (v: string[] | ((prev: string[]) => string[])) => void;
  activityObs: string;
  setActivityObs: (v: string) => void;
}

const normalize = (str: string) =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s/g, "_");

const getSubItems = (type: OTActivityType) => {
  if (type === 'instalacion') return OT_ACTIVITY_INSTALACION_ITEMS;
  if (type === 'asistencia') return OT_ACTIVITY_ASISTENCIA_ITEMS;
  return OT_ACTIVITY_RETIRO_ITEMS;
};

export const OTActivitySection = ({
  activityType,
  setActivityType,
  activitySubItems,
  setActivitySubItems,
  activityObs,
  setActivityObs,
}: Props) => {

  const toggle = (item: string) => {
    const value = normalize(item);

    setActivitySubItems(prev =>
      prev.includes(value)
        ? prev.filter(i => i !== value)
        : [...prev, value]
    );
  };

  return (
    <Section icon={Wrench} title="3. Actividad Realizada">

      <div className="flex gap-2">
        {(['instalacion', 'asistencia', 'retiro'] as OTActivityType[]).map(type => (
          <button
            key={type}
            onClick={() => {
              setActivityType(type);
              setActivitySubItems([]);
            }}
            className={`px-3 py-2 rounded-lg border text-sm ${
              activityType === type
                ? 'bg-primary/10 text-primary border-primary'
                : 'text-muted-foreground'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        {getSubItems(activityType).map(item => (
          <label key={item} className="flex gap-2 items-center">
            <input
              type="checkbox"
              checked={activitySubItems.includes(normalize(item))}
              onChange={() => toggle(item)}
            />
            <span className="text-sm">{item}</span>
          </label>
        ))}
      </div>

      <div className="mt-3">
        <Label>Observaciones</Label>
        <textarea
          value={activityObs}
          onChange={e => setActivityObs(e.target.value)}
          className="w-full border rounded p-2 text-sm"
        />
      </div>

    </Section>
  );
};
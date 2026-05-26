import { Wrench } from 'lucide-react';
import { Section, Label } from './WorkOrderShared';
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

// 🔥 NORMALIZADOR (CLAVE DEL FIX)
const normalize = (str: string) =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // quita acentos
    .replace(/\s/g, "_"); // espacios → _

// 🔧 items según tipo
const getSubItemsForType = (type: OTActivityType) => {
  if (type === 'instalacion') return OT_ACTIVITY_INSTALACION_ITEMS;
  if (type === 'asistencia') return OT_ACTIVITY_ASISTENCIA_ITEMS;
  return OT_ACTIVITY_RETIRO_ITEMS;
};

export const WOActivitySection = ({
  activityType,
  setActivityType,
  activitySubItems,
  setActivitySubItems,
  activityObs,
  setActivityObs,
}: Props) => {

  const toggleSubItem = (item: string) => {
    const value = normalize(item);

    setActivitySubItems((prev: string[]) =>
      prev.includes(value)
        ? prev.filter(i => i !== value)
        : [...prev, value]
    );
  };

  return (
    <Section icon={Wrench} title="3. Actividad Realizada">
      
      {/* TIPO DE ACTIVIDAD */}
      <div className="flex gap-2">
        {(['instalacion', 'asistencia', 'retiro'] as OTActivityType[]).map(type => (
          <button
            key={type}
            onClick={() => {
              setActivityType(type);
              setActivitySubItems([]); // reset al cambiar tipo
            }}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
              activityType === type
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-muted-foreground hover:border-primary/30'
            }`}
          >
            {type === 'instalacion'
              ? 'Instalación'
              : type === 'asistencia'
              ? 'Asistencia'
              : 'Retiro'}
          </button>
        ))}
      </div>

      {/* SUB ACTIVIDADES */}
      <div className="grid grid-cols-2 gap-2">
        {getSubItemsForType(activityType).map(item => {
          const value = normalize(item);

          return (
            <label
              key={item}
              className="flex items-center gap-2 cursor-pointer rounded-lg border border-border px-3 py-2 hover:bg-muted/50 transition-colors"
            >
              <input
                type="checkbox"
                checked={activitySubItems.includes(value)}
                onChange={() => toggleSubItem(item)}
                className="rounded border-border"
              />
              <span className="text-sm text-foreground">{item}</span>
            </label>
          );
        })}
      </div>

      {/* OBSERVACIONES */}
      <div>
        <Label>Observaciones de actividad</Label>
        <textarea
          value={activityObs}
          onChange={e => setActivityObs(e.target.value)}
          rows={2}
          placeholder="Observaciones breves..."
          className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none resize-none"
        />
      </div>
    </Section>
  );
};
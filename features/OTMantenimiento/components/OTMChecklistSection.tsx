import { CheckSquare } from 'lucide-react';
import { Section } from './OTMantenimiento';
import { OTTaskChecklist, OT_TASK_CHECKLIST_ITEMS } from '@/types';

interface Props {
  taskChecklist: OTTaskChecklist;
  setTaskChecklist: (
    v: OTTaskChecklist | ((p: OTTaskChecklist) => OTTaskChecklist)
  ) => void;
}

export const OTChecklistSection = ({
  taskChecklist,
  setTaskChecklist,
}: Props) => {

  const toggle = (task: string) => {
    setTaskChecklist(prev => ({
      ...prev,
      [task]: !prev?.[task],
    }));
  };

  return (
    <Section icon={CheckSquare} title="6. Tareas del Técnico">

      <div className="grid grid-cols-2 gap-2">
        {OT_TASK_CHECKLIST_ITEMS.map(task => (
          <label
            key={task}
            className={`flex gap-2 p-2 border rounded ${
              taskChecklist?.[task]
                ? 'bg-primary/10 border-primary'
                : ''
            }`}
          >
            <input
              type="checkbox"
              checked={!!taskChecklist?.[task]}
              onChange={() => toggle(task)}
            />
            {task}
          </label>
        ))}
      </div>

    </Section>
  );
};
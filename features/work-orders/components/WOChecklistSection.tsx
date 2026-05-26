import { CheckSquare } from 'lucide-react';
import { Section } from './WorkOrderShared';
import { OTTaskChecklist, OT_TASK_CHECKLIST_ITEMS } from '@/types';

interface Props {
  taskChecklist: OTTaskChecklist;
  setTaskChecklist: (
    v: OTTaskChecklist | ((p: OTTaskChecklist) => OTTaskChecklist)
  ) => void;
}

export const WOChecklistSection = ({
  taskChecklist,
  setTaskChecklist,
}: Props) => {

  const toggleTask = (task: string) => {
    setTaskChecklist((prev: OTTaskChecklist) => ({
      ...prev,
      [task]: !prev?.[task], // 👈 evita errores si viene undefined
    }));
  };

  return (
    <Section icon={CheckSquare} title="6. Tarea Realizada por el Técnico">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">

        {OT_TASK_CHECKLIST_ITEMS.map((task) => (
          <label
            key={task}
            className={`flex items-center gap-2 cursor-pointer rounded-lg border px-3 py-2 text-sm transition-all ${
              taskChecklist?.[task]
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border text-foreground hover:bg-muted/50'
            }`}
          >
            <input
              type="checkbox"
              checked={!!taskChecklist?.[task]} // 👈 asegura boolean
              onChange={() => toggleTask(task)}
              className="rounded border-border"
            />
            {task}
          </label>
        ))}

      </div>
    </Section>
  );
};
import { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
  X
} from 'lucide-react';

interface Props {
  onChange: (dates: string[]) => void;
}

const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

const TicketCalendarFilter = ({ onChange }: Props) => {
  const today = new Date();

  const [selectedDates, setSelectedDates] =
    useState<Set<string>>(new Set());

  const [month, setMonth] =
    useState(today.getMonth());

  const [year, setYear] =
    useState(today.getFullYear());

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const firstDay = new Date(year, month, 1);

  // AJUSTE PARA QUE LUNES SEA EL PRIMER DÍA
  const offset =
    (firstDay.getDay() + 6) % 7;

  const monthLabel = useMemo(() => {
    return new Date(year, month).toLocaleDateString(
      'es-AR',
      {
        month: 'long',
        year: 'numeric'
      }
    );
  }, [month, year]);

  const toggleDate = (dateStr: string) => {
    const next = new Set(selectedDates);

    if (next.has(dateStr)) {
      next.delete(dateStr);
    } else {
      next.add(dateStr);
    }

    setSelectedDates(next);
  };

  const applyFilters = () => {
    onChange(Array.from(selectedDates));
  };

  const clearFilters = () => {
    const empty = new Set<string>();

    setSelectedDates(empty);

    onChange([]);
  };

  const previousMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(prev => prev - 1);
    } else {
      setMonth(prev => prev - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(prev => prev + 1);
    } else {
      setMonth(prev => prev + 1);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">

      {/* HEADER */}
      <div className="mb-4 flex items-center justify-between">

        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-primary" />

          <h3 className="text-sm font-semibold capitalize text-foreground">
            {monthLabel}
          </h3>
        </div>

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={previousMonth}
            className="
              rounded-lg border border-border
              p-2 transition hover:bg-muted
            "
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={nextMonth}
            className="
              rounded-lg border border-border
              p-2 transition hover:bg-muted
            "
          >
            <ChevronRight className="h-4 w-4" />
          </button>

        </div>
      </div>

      {/* DÍAS */}
      <div className="mb-2 grid grid-cols-7 gap-2">

        {weekDays.map(day => (
          <div
            key={day}
            className="
              text-center text-xs
              font-medium text-muted-foreground
            "
          >
            {day}
          </div>
        ))}

      </div>

      {/* CALENDARIO */}
      <div className="grid grid-cols-7 gap-2">

        {/* OFFSET */}
        {Array.from({ length: offset }).map((_, i) => (
          <div key={`offset-${i}`} />
        ))}

        {/* DÍAS */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;

          const dateStr =
            `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

          const isSelected =
            selectedDates.has(dateStr);

          const isToday =
            new Date().toDateString() ===
            new Date(year, month, day).toDateString();

          return (
            <button
              key={day}
              type="button"
              onClick={() => toggleDate(dateStr)}
              className={`
                h-10 rounded-xl border
                text-sm font-medium transition

                ${
                  isSelected
                    ? 'border-primary bg-primary text-white shadow-sm'
                    : isToday
                    ? 'border-primary/30 bg-primary/10 text-primary'
                    : 'border-border hover:bg-muted'
                }
              `}
            >
              {day}
            </button>
          );
        })}

      </div>

      {/* FECHAS SELECCIONADAS */}
      {selectedDates.size > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">

          {Array.from(selectedDates)
            .sort()
            .map(date => (
              <div
                key={date}
                className="
                  flex items-center gap-2
                  rounded-full bg-primary/10
                  px-3 py-1 text-xs
                  text-primary
                "
              >
                {new Date(date).toLocaleDateString('es-AR')}

                <button
                  type="button"
                  onClick={() => toggleDate(date)}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

        </div>
      )}

      {/* BOTONES */}
      <div className="mt-4 flex flex-wrap items-center gap-2">

        <button
          type="button"
          onClick={applyFilters}
          className="
            flex h-10 items-center gap-2
            rounded-lg bg-primary px-4
            text-sm font-medium text-white
            transition hover:opacity-90
          "
        >
          <Filter className="h-4 w-4" />
          Filtrar
        </button>

        {selectedDates.size > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="
              flex h-10 items-center gap-2
              rounded-lg border border-border
              px-4 text-sm transition
              hover:bg-muted
            "
          >
            <X className="h-4 w-4" />
            Limpiar
          </button>
        )}

      </div>
    </div>
  );
};

export default TicketCalendarFilter;
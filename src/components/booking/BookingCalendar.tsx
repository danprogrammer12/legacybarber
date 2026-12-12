import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isDateBlocked } from '@/lib/availability';
import { getTodayBogotaISO } from '@/lib/format';
import type { BusinessDayOff, BusinessHour } from '@/types/database';

interface BookingCalendarProps {
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  businessHours: BusinessHour[];
  daysOff: BusinessDayOff[];
}

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function toISODate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function BookingCalendar({
  selectedDate,
  onSelectDate,
  businessHours,
  daysOff,
}: BookingCalendarProps) {
  const todayISO = useMemo(() => getTodayBogotaISO(), []);
  const [todayYear, todayMonth] = useMemo(() => {
    const [y, m] = todayISO.split('-').map(Number);
    return [y, m - 1];
  }, [todayISO]);

  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth);

  const cells = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1));
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstDay.getUTCDay() + 6) % 7;

    const list: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < startOffset; i++) {
      list.push({ day: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      list.push({ day: d, iso: toISODate(viewYear, viewMonth, d) });
    }
    return list;
  }, [viewYear, viewMonth]);

  const canGoPrev = viewYear > todayYear || (viewYear === todayYear && viewMonth > todayMonth);

  const handlePrev = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNext = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="rounded-2xl border border-brand-beige bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrev}
          disabled={!canGoPrev}
          className="rounded-lg border border-brand-beige p-1.5 text-brand-carbon transition-colors hover:bg-brand-beige/40 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Mes anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <h3 className="font-serif text-base font-semibold text-brand-carbon">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </h3>

        <button
          type="button"
          onClick={handleNext}
          className="rounded-lg border border-brand-beige p-1.5 text-brand-carbon transition-colors hover:bg-brand-beige/40"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wider text-brand-silver">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1.5">
            {day}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell.day || !cell.iso) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }

          const { blocked, reason } = isDateBlocked(cell.iso, todayISO, businessHours, daysOff);
          const isSelected = selectedDate === cell.iso;
          const isToday = cell.iso === todayISO;

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={blocked}
              title={blocked ? reason : `Seleccionar ${cell.iso}`}
              onClick={() => onSelectDate(cell.iso!)}
              className={`relative flex h-9 items-center justify-center rounded-xl text-sm font-medium transition-all ${
                isSelected
                  ? 'bg-brand-sandAccent text-brand-warm shadow-sm'
                  : blocked
                    ? 'cursor-not-allowed text-brand-silver/50 line-through'
                    : 'text-brand-carbon hover:bg-brand-beige/70'
              } ${isToday && !isSelected ? 'ring-1 ring-brand-sandDark' : ''}`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-brand-beige/70 pt-3 text-[11px] text-brand-charcoal">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-sandAccent" />
          Seleccionada
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-brand-sandDark" />
          Hoy
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="text-brand-silver line-through">12</span>
          No disponible / descanso
        </span>
      </div>
    </div>
  );
}

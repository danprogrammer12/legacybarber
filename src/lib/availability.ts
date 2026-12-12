import type { AvailableSlot, BusinessDayOff, BusinessHour, BusinessSettings } from '@/types/database';

export interface ExistingAppointmentInterval {
  start_time: string; // HH:MM or HH:MM:SS
  end_time: string; // HH:MM or HH:MM:SS
  travel_buffer_minutes?: number;
  status: 'confirmed' | 'completed' | 'cancelled';
}

export interface AvailabilityInput {
  dateISO: string; // YYYY-MM-DD
  todayISO: string; // YYYY-MM-DD (America/Bogota)
  currentMinutesOfDay: number; // minutes since 00:00 (America/Bogota)
  serviceDurationMinutes: number;
  settings: Pick<
    BusinessSettings,
    'work_start_time' | 'work_end_time' | 'max_daily_appointments' | 'travel_buffer_minutes'
  >;
  businessHours: Pick<BusinessHour, 'day_of_week' | 'is_day_off' | 'start_time' | 'end_time'>[];
  daysOff: Pick<BusinessDayOff, 'off_date'>[];
  existingAppointments: ExistingAppointmentInterval[];
  stepMinutes?: number;
}

export function timeToMinutes(timeStr: string): number {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr ?? 0);
  if (Number.isNaN(h) || Number.isNaN(m)) {
    throw new Error(`Formato de hora inválido: ${timeStr}`);
  }
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getDayOfWeekFromISO(dateISO: string): number {
  const [y, m, d] = dateISO.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
}

export function isDateBlocked(
  dateISO: string,
  todayISO: string,
  businessHours: Pick<BusinessHour, 'day_of_week' | 'is_day_off'>[],
  daysOff: Pick<BusinessDayOff, 'off_date'>[],
): { blocked: boolean; reason?: string } {
  if (dateISO < todayISO) {
    return { blocked: true, reason: 'Fecha pasada' };
  }

  if (daysOff.some((d) => d.off_date === dateISO)) {
    return { blocked: true, reason: 'Fecha bloqueada o descanso especial' };
  }

  const dow = getDayOfWeekFromISO(dateISO);
  const dayRule = businessHours.find((h) => h.day_of_week === dow);
  if (dayRule?.is_day_off) {
    return { blocked: true, reason: 'Día de descanso' };
  }

  return { blocked: false };
}

/**
 * Verifica si un intervalo candidato [candidateStart, candidateEnd] entra en
 * conflicto con una cita existente, aplicando el tiempo de desplazamiento entre
 * citas consecutivas (antes y después de cada cita existente, pero nunca
 * exigiendo desplazamiento después de la última cita del día).
 */
export function hasIntervalConflict(
  candidateStart: number,
  candidateEnd: number,
  candidateTravel: number,
  existing: ExistingAppointmentInterval,
): boolean {
  if (existing.status === 'cancelled') return false;
  const existingStart = timeToMinutes(existing.start_time);
  const existingEnd = timeToMinutes(existing.end_time);
  const effectiveAfterExisting = Math.max(
    candidateTravel,
    existing.travel_buffer_minutes ?? candidateTravel,
  );

  return (
    candidateStart < existingEnd + effectiveAfterExisting &&
    candidateEnd + candidateTravel > existingStart
  );
}

/**
 * Motor determinista de disponibilidad (espejo exacto de public.get_available_slots en PostgreSQL).
 */
export function calculateAvailableSlots(input: AvailabilityInput): AvailableSlot[] {
  const {
    dateISO,
    todayISO,
    currentMinutesOfDay,
    serviceDurationMinutes,
    settings,
    businessHours,
    daysOff,
    existingAppointments,
    stepMinutes = 30,
  } = input;

  if (serviceDurationMinutes <= 0) return [];

  const blockCheck = isDateBlocked(dateISO, todayISO, businessHours, daysOff);
  if (blockCheck.blocked) return [];

  const activeAppointments = existingAppointments.filter((a) => a.status !== 'cancelled');
  if (activeAppointments.length >= settings.max_daily_appointments) {
    return [];
  }

  const dow = getDayOfWeekFromISO(dateISO);
  const dayRule = businessHours.find((h) => h.day_of_week === dow);

  const dayStart = Math.max(
    timeToMinutes(settings.work_start_time),
    dayRule ? timeToMinutes(dayRule.start_time) : timeToMinutes(settings.work_start_time),
  );
  const dayEnd = Math.min(
    timeToMinutes(settings.work_end_time),
    dayRule ? timeToMinutes(dayRule.end_time) : timeToMinutes(settings.work_end_time),
  );

  if (dayEnd <= dayStart) return [];

  const slots: AvailableSlot[] = [];

  for (
    let start = dayStart;
    start + serviceDurationMinutes <= dayEnd;
    start += stepMinutes
  ) {
    const end = start + serviceDurationMinutes;

    if (dateISO === todayISO && start <= currentMinutesOfDay) {
      continue;
    }

    const conflict = activeAppointments.some((existing) =>
      hasIntervalConflict(start, end, settings.travel_buffer_minutes, existing),
    );

    if (!conflict) {
      slots.push({
        start_time: minutesToTime(start),
        end_time: minutesToTime(end),
        travel_buffer_minutes: settings.travel_buffer_minutes,
      });
    }
  }

  return slots;
}

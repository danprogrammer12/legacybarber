import { describe, expect, it } from 'vitest';
import {
  calculateAvailableSlots,
  hasIntervalConflict,
  isDateBlocked,
  timeToMinutes,
} from '@/lib/availability';
import type { BusinessDayOff, BusinessHour } from '@/types/database';

const BASE_HOURS: Pick<BusinessHour, 'day_of_week' | 'is_day_off' | 'start_time' | 'end_time'>[] = [
  { day_of_week: 0, is_day_off: true, start_time: '09:00:00', end_time: '19:00:00' }, // Domingo descanso
  { day_of_week: 1, is_day_off: false, start_time: '09:00:00', end_time: '19:00:00' },
  { day_of_week: 2, is_day_off: false, start_time: '09:00:00', end_time: '19:00:00' },
  { day_of_week: 3, is_day_off: false, start_time: '09:00:00', end_time: '19:00:00' },
  { day_of_week: 4, is_day_off: false, start_time: '09:00:00', end_time: '19:00:00' },
  { day_of_week: 5, is_day_off: false, start_time: '09:00:00', end_time: '19:00:00' },
  { day_of_week: 6, is_day_off: false, start_time: '09:00:00', end_time: '19:00:00' },
];

const BASE_SETTINGS = {
  work_start_time: '09:00:00',
  work_end_time: '19:00:00',
  max_daily_appointments: 15,
  travel_buffer_minutes: 60 as 45 | 60,
};

describe('Motor de disponibilidad — LEGACY VISION', () => {
  it('genera horarios dentro de la jornada laboral sin exceder las 7:00 p. m. y sin exigir desplazamiento tras la última cita', () => {
    const slots = calculateAvailableSlots({
      dateISO: '2026-12-14', // Lunes
      todayISO: '2026-12-11',
      currentMinutesOfDay: 600,
      serviceDurationMinutes: 45,
      settings: BASE_SETTINGS,
      businessHours: BASE_HOURS,
      daysOff: [],
      existingAppointments: [],
    });

    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0].start_time).toBe('09:00');
    expect(slots[0].end_time).toBe('09:45');

    const last = slots[slots.length - 1];
    // Con step=30 y jornada hasta 19:00, 18:00 + 45min = 18:45 <= 19:00 (no exige +60 min después)
    expect(last.start_time).toBe('18:00');
    expect(last.end_time).toBe('18:45');
    expect(timeToMinutes(last.end_time)).toBeLessThanOrEqual(timeToMinutes('19:00'));
  });

  it('bloquea días recurrentes de descanso (domingo) y fechas especiales', () => {
    const sundaySlots = calculateAvailableSlots({
      dateISO: '2026-12-13', // Domingo
      todayISO: '2026-12-11',
      currentMinutesOfDay: 600,
      serviceDurationMinutes: 45,
      settings: BASE_SETTINGS,
      businessHours: BASE_HOURS,
      daysOff: [],
      existingAppointments: [],
    });
    expect(sundaySlots).toEqual([]);

    const specialDays: Pick<BusinessDayOff, 'off_date'>[] = [{ off_date: '2026-12-25' }];
    const holidayCheck = isDateBlocked('2026-12-25', '2026-12-11', BASE_HOURS, specialDays);
    expect(holidayCheck.blocked).toBe(true);

    const holidaySlots = calculateAvailableSlots({
      dateISO: '2026-12-25',
      todayISO: '2026-12-11',
      currentMinutesOfDay: 600,
      serviceDurationMinutes: 45,
      settings: BASE_SETTINGS,
      businessHours: BASE_HOURS,
      daysOff: specialDays,
      existingAppointments: [],
    });
    expect(holidaySlots).toEqual([]);
  });

  it('respeta la capacidad máxima diaria como límite estricto', () => {
    const slots = calculateAvailableSlots({
      dateISO: '2026-12-14',
      todayISO: '2026-12-11',
      currentMinutesOfDay: 600,
      serviceDurationMinutes: 45,
      settings: { ...BASE_SETTINGS, max_daily_appointments: 2 },
      businessHours: BASE_HOURS,
      daysOff: [],
      existingAppointments: [
        { start_time: '09:00:00', end_time: '09:45:00', status: 'confirmed' },
        { start_time: '12:00:00', end_time: '12:45:00', status: 'confirmed' },
      ],
    });

    expect(slots).toEqual([]);
  });

  it('aplica duración del servicio + tiempo de desplazamiento de 60 minutos entre citas consecutivas', () => {
    // Cita existente: 11:00 - 11:45 con desplazamiento de 60 min
    // Bloqueo posterior: hasta 11:45 + 60 = 12:45 (13:00 es el primer slot en grilla de 30 min)
    // Bloqueo anterior: para servicio de 45 min + 60 min desplazamiento = 105 min antes de 11:00 => máx inicio 09:15 (09:00 válido, 09:30 inválido)
    const slots = calculateAvailableSlots({
      dateISO: '2026-12-14',
      todayISO: '2026-12-11',
      currentMinutesOfDay: 600,
      serviceDurationMinutes: 45,
      settings: { ...BASE_SETTINGS, travel_buffer_minutes: 60 },
      businessHours: BASE_HOURS,
      daysOff: [],
      existingAppointments: [
        { start_time: '11:00:00', end_time: '11:45:00', travel_buffer_minutes: 60, status: 'confirmed' },
      ],
    });

    const startTimes = slots.map((s) => s.start_time);
    expect(startTimes).toContain('09:00');
    expect(startTimes).not.toContain('09:30');
    expect(startTimes).not.toContain('10:00');
    expect(startTimes).not.toContain('11:00');
    expect(startTimes).not.toContain('12:00');
    expect(startTimes).not.toContain('12:30');
    expect(startTimes).toContain('13:00');
  });

  it('respeta tiempo de desplazamiento configurable de 45 minutos y cambios en duración de servicio', () => {
    // Cita existente: 09:00 - 09:45, desplazamiento 45 min => disponible desde 10:30
    const slots = calculateAvailableSlots({
      dateISO: '2026-12-14',
      todayISO: '2026-12-11',
      currentMinutesOfDay: 600,
      serviceDurationMinutes: 60,
      settings: { ...BASE_SETTINGS, travel_buffer_minutes: 45 },
      businessHours: BASE_HOURS,
      daysOff: [],
      existingAppointments: [
        { start_time: '09:00:00', end_time: '09:45:00', travel_buffer_minutes: 45, status: 'confirmed' },
      ],
    });

    const startTimes = slots.map((s) => s.start_time);
    expect(startTimes).not.toContain('09:00');
    expect(startTimes).not.toContain('10:00');
    expect(startTimes).toContain('10:30');
    // Última cita de 60 min hasta las 19:00 debe iniciar máximo a las 18:00
    expect(slots[slots.length - 1].start_time).toBe('18:00');
    expect(slots[slots.length - 1].end_time).toBe('19:00');
  });

  it('ignora citas canceladas al calcular disponibilidad', () => {
    const slots = calculateAvailableSlots({
      dateISO: '2026-12-14',
      todayISO: '2026-12-11',
      currentMinutesOfDay: 600,
      serviceDurationMinutes: 45,
      settings: BASE_SETTINGS,
      businessHours: BASE_HOURS,
      daysOff: [],
      existingAppointments: [
        { start_time: '09:00:00', end_time: '09:45:00', status: 'cancelled' },
      ],
    });

    expect(slots[0].start_time).toBe('09:00');
  });

  it('impide dos reservas simultáneas o incompatibles en cualquier combinación', () => {
    const existing = {
      start_time: '14:00:00',
      end_time: '14:45:00',
      travel_buffer_minutes: 60,
      status: 'confirmed' as const,
    };

    // Exactamente el mismo horario
    expect(hasIntervalConflict(timeToMinutes('14:00'), timeToMinutes('14:45'), 60, existing)).toBe(
      true,
    );
    // Solapamiento parcial
    expect(hasIntervalConflict(timeToMinutes('14:30'), timeToMinutes('15:15'), 60, existing)).toBe(
      true,
    );
    // Violación de tiempo de desplazamiento posterior (15:30 < 14:45 + 60 = 15:45)
    expect(hasIntervalConflict(timeToMinutes('15:30'), timeToMinutes('16:15'), 60, existing)).toBe(
      true,
    );
    // Horario compatible posterior (15:45 >= 14:45 + 60)
    expect(hasIntervalConflict(timeToMinutes('15:45'), timeToMinutes('16:30'), 60, existing)).toBe(
      false,
    );
  });

  it('omite horarios que ya transcurrieron cuando se consulta la fecha de hoy', () => {
    const slots = calculateAvailableSlots({
      dateISO: '2026-12-14',
      todayISO: '2026-12-14',
      currentMinutesOfDay: timeToMinutes('15:10'),
      serviceDurationMinutes: 45,
      settings: BASE_SETTINGS,
      businessHours: BASE_HOURS,
      daysOff: [],
      existingAppointments: [],
    });

    expect(slots.every((s) => timeToMinutes(s.start_time) > timeToMinutes('15:10'))).toBe(true);
    expect(slots[0].start_time).toBe('15:30');
  });
});

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Car, Clock } from 'lucide-react';
import { BookingCalendar } from '@/components/booking/BookingCalendar';
import { isSupabaseConfigured } from '@/lib/supabase';
import { formatCOP, formatDateLongES, formatTime12h } from '@/lib/format';
import { fetchAvailableSlots } from '@/services/publicApi';
import type { AvailableSlot, BusinessDayOff, BusinessHour, Service } from '@/types/database';

interface AvailabilityCalendarSectionProps {
  services: Service[];
  hours: BusinessHour[];
  daysOff: BusinessDayOff[];
  loading: boolean;
}

export function AvailabilityCalendarSection({
  services,
  hours,
  daysOff,
  loading,
}: AvailabilityCalendarSectionProps) {
  const navigate = useNavigate();
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedServiceId && services.length > 0) {
      setSelectedServiceId(services[0].id);
    }
  }, [services, selectedServiceId]);

  useEffect(() => {
    if (!selectedDate || !selectedServiceId || !isSupabaseConfigured) {
      setSlots([]);
      return;
    }

    let active = true;
    setLoadingSlots(true);
    setSlotsError(null);

    fetchAvailableSlots(selectedDate, selectedServiceId)
      .then((data) => {
        if (active) setSlots(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setSlotsError(err instanceof Error ? err.message : 'Error consultando horarios.');
        }
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate, selectedServiceId]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? null,
    [services, selectedServiceId],
  );

  const goToBooking = (slotStart?: string) => {
    const params = new URLSearchParams();
    if (selectedServiceId) params.set('servicio', selectedServiceId);
    if (selectedDate) params.set('fecha', selectedDate);
    if (slotStart) params.set('hora', slotStart);
    navigate(`/reservar?${params.toString()}`);
  };

  if (!isSupabaseConfigured || (!loading && services.length === 0)) {
    return null;
  }

  return (
    <section
      id="disponibilidad"
      className="border-t border-brand-beige/70 bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-sandAccent">
            Disponibilidad en vivo
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-brand-carbon sm:text-4xl">
            Consulta el Calendario de Citas
          </h2>
          <p className="mt-3 text-sm text-brand-charcoal sm:text-base">
            Elige un día para ver los horarios disponibles en tiempo real y reserva tu cita a
            domicilio en segundos.
          </p>
        </div>

        <div className="lv-card mt-10 p-5 sm:p-8">
          {services.length > 1 && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-brand-beige pb-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal">
                Servicio a consultar:
              </span>
              <div className="flex flex-wrap gap-2">
                {services.map((svc) => {
                  const active = svc.id === selectedServiceId;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => setSelectedServiceId(svc.id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-brand-carbon text-brand-warm'
                          : 'border border-brand-beige bg-brand-warm text-brand-charcoal hover:border-brand-sandDark'
                      }`}
                    >
                      {svc.name} · {svc.duration_minutes} min
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Calendario interactivo */}
            <div className="lg:col-span-6">
              <BookingCalendar
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                businessHours={hours}
                daysOff={daysOff}
              />
            </div>

            {/* Horarios disponibles del día elegido */}
            <div className="lg:col-span-6">
              <div className="flex h-full flex-col rounded-2xl border border-brand-beige bg-brand-warm/50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-beige/70 pb-3.5">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-brand-carbon">
                      {selectedDate ? formatDateLongES(selectedDate) : 'Horarios disponibles'}
                    </h3>
                    {selectedService && (
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-brand-charcoal">
                        <span>{selectedService.name}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-brand-sandAccent" />
                          {selectedService.duration_minutes} min
                        </span>
                        <span>·</span>
                        <span className="font-semibold text-brand-carbon">
                          {formatCOP(selectedService.price_cop)}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                {!selectedDate ? (
                  <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-beige/70 text-brand-sandAccent">
                      <Calendar className="h-6 w-6" />
                    </div>
                    <p className="mt-3 text-sm font-medium text-brand-carbon">
                      Selecciona una fecha en el calendario
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-brand-charcoal">
                      Los días de descanso y fechas bloqueadas se muestran deshabilitados
                      automáticamente.
                    </p>
                  </div>
                ) : loadingSlots ? (
                  <div className="py-12 text-center text-xs text-brand-charcoal">
                    Consultando horarios disponibles...
                  </div>
                ) : slotsError ? (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {slotsError}
                  </div>
                ) : slots.length === 0 ? (
                  <div className="py-12 text-center text-xs text-brand-charcoal">
                    No quedan horarios disponibles para esta fecha. Selecciona otro día en el
                    calendario.
                  </div>
                ) : (
                  <>
                    <div className="mt-4 grid max-h-72 grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
                      {slots.map((slot) => (
                        <button
                          key={slot.start_time}
                          type="button"
                          onClick={() => goToBooking(slot.start_time)}
                          className="group flex flex-col items-start rounded-xl border border-brand-beige bg-white px-3 py-2.5 text-left transition-all hover:border-brand-sandAccent hover:bg-brand-sandAccent hover:text-brand-warm"
                        >
                          <span className="text-sm font-semibold">
                            {formatTime12h(slot.start_time)}
                          </span>
                          <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-brand-charcoal/70 group-hover:text-brand-warm/90">
                            <Car className="h-3 w-3" />+{slot.travel_buffer_minutes}m
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-brand-beige/70 pt-4">
                      <span className="text-xs text-brand-charcoal">
                        {slots.length} {slots.length === 1 ? 'horario disponible' : 'horarios disponibles'}
                      </span>
                      <button
                        type="button"
                        onClick={() => goToBooking()}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-sandAccent hover:text-brand-carbon"
                      >
                        Ir al formulario completo
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

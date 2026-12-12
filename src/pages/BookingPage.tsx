import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Car,
  Check,
  Clock,
  MapPin,
  Scissors,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Navbar } from '@/components/public/Navbar';
import { Footer } from '@/components/public/Footer';
import { SupabaseNotice } from '@/components/common/SupabaseNotice';
import { BookingCalendar } from '@/components/booking/BookingCalendar';
import { BookingReceipt } from '@/components/booking/BookingReceipt';
import { isSupabaseConfigured } from '@/lib/supabase';
import {
  formatCOP,
  formatDateLongES,
  formatTime12h,
  PROPERTY_TYPE_LABELS,
} from '@/lib/format';
import { validateAddressStep, validateClientStep } from '@/lib/validation';
import {
  createPublicBooking,
  fetchAvailableSlots,
  fetchPublicSiteData,
  type PublicSiteData,
} from '@/services/publicApi';
import type { AvailableSlot, BookingConfirmation, PropertyType } from '@/types/database';

const STEPS = [
  { id: 1, label: 'Servicio' },
  { id: 2, label: 'Fecha y hora' },
  { id: 3, label: 'Dirección' },
  { id: 4, label: 'Tus datos' },
  { id: 5, label: 'Confirmación' },
];

export function BookingPage() {
  const [searchParams] = useSearchParams();
  const initialServiceParam = searchParams.get('servicio') ?? '';
  const initialDateParam = searchParams.get('fecha') ?? '';
  const initialTimeParam = searchParams.get('hora') ?? '';

  const [siteData, setSiteData] = useState<PublicSiteData | null>(null);
  const [loadingSite, setLoadingSite] = useState<boolean>(isSupabaseConfigured);
  const [siteError, setSiteError] = useState<string | null>(null);

  const [step, setStep] = useState<number>(() => {
    if (initialServiceParam && initialDateParam) return 2;
    return 1;
  });

  // Step 1
  const [serviceId, setServiceId] = useState<string>(initialServiceParam);

  // Step 2
  const [selectedDate, setSelectedDate] = useState<string>(initialDateParam);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);

  // Step 3 — Dirección del servicio
  const [zoneId, setZoneId] = useState<string>('');
  const [neighborhood, setNeighborhood] = useState<string>('');
  const [fullAddress, setFullAddress] = useState<string>('');
  const [propertyType, setPropertyType] = useState<PropertyType>('house');
  const [unitDetails, setUnitDetails] = useState<string>('');
  const [arrivalReferences, setArrivalReferences] = useState<string>('');
  const [accessInstructions, setAccessInstructions] = useState<string>('');

  // Step 4 — Datos del cliente
  const [clientFullName, setClientFullName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');

  // Errors & submission
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoadingSite(false);
      return;
    }

    let active = true;
    fetchPublicSiteData()
      .then((res) => {
        if (!active) return;
        setSiteData(res);
        if (!initialServiceParam && res.services.length === 1) {
          setServiceId(res.services[0].id);
        }
        if (res.zones.length === 1) {
          setZoneId(res.zones[0].id);
        }
      })
      .catch((err: unknown) => {
        if (active) setSiteError(err instanceof Error ? err.message : 'Error al cargar datos.');
      })
      .finally(() => {
        if (active) setLoadingSite(false);
      });

    return () => {
      active = false;
    };
  }, [initialServiceParam]);

  useEffect(() => {
    if (!selectedDate || !serviceId || !isSupabaseConfigured) {
      setSlots([]);
      return;
    }

    let active = true;
    setLoadingSlots(true);
    setSlotsError(null);
    setSelectedSlot(null);

    fetchAvailableSlots(selectedDate, serviceId)
      .then((res) => {
        if (!active) return;
        setSlots(res);
        if (initialTimeParam && selectedDate === initialDateParam) {
          const match = res.find((s) => s.start_time === initialTimeParam);
          if (match) setSelectedSlot(match);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setSlotsError(err instanceof Error ? err.message : 'No se pudo consultar disponibilidad.');
        }
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate, serviceId]);

  const selectedService = useMemo(
    () => siteData?.services.find((s) => s.id === serviceId) ?? null,
    [siteData, serviceId],
  );

  const selectedZone = useMemo(
    () => siteData?.zones.find((z) => z.id === zoneId) ?? null,
    [siteData, zoneId],
  );

  const handleNext = () => {
    setFieldErrors({});
    setSubmitError(null);

    if (step === 1) {
      if (!serviceId) {
        setFieldErrors({ service_id: 'Selecciona un servicio para continuar.' });
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!selectedDate) {
        setFieldErrors({ date: 'Selecciona una fecha disponible en el calendario.' });
        return;
      }
      if (!selectedSlot) {
        setFieldErrors({ slot: 'Selecciona un horario disponible.' });
        return;
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      const errs = validateAddressStep({
        zone_id: zoneId,
        full_address: fullAddress,
        property_type: propertyType,
      });
      if (Object.keys(errs).length > 0) {
        setFieldErrors(errs);
        return;
      }
      setStep(4);
      return;
    }

    if (step === 4) {
      const errs = validateClientStep({
        client_full_name: clientFullName,
        client_phone: clientPhone,
        client_email: clientEmail,
      });
      if (Object.keys(errs).length > 0) {
        setFieldErrors(errs);
        return;
      }
      setStep(5);
    }
  };

  const handleConfirm = async () => {
    if (!selectedService || !selectedSlot || !selectedDate || !zoneId) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const receipt = await createPublicBooking({
        service_id: selectedService.id,
        appointment_date: selectedDate,
        start_time: selectedSlot.start_time,
        zone_id: zoneId,
        neighborhood,
        full_address: fullAddress,
        property_type: propertyType,
        unit_details: unitDetails,
        arrival_references: arrivalReferences,
        access_instructions: accessInstructions,
        client_full_name: clientFullName,
        client_phone: clientPhone,
        client_email: clientEmail,
      });
      setConfirmation(receipt);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'No fue posible confirmar tu reserva. Intenta seleccionar otro horario.',
      );
      // Refrescar horarios disponibles en caso de conflicto simultáneo
      if (selectedDate && selectedService.id) {
        fetchAvailableSlots(selectedDate, selectedService.id)
          .then(setSlots)
          .catch(() => undefined);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetBooking = () => {
    setConfirmation(null);
    setStep(1);
    setSelectedDate('');
    setSelectedSlot(null);
    setSlots([]);
    setNeighborhood('');
    setFullAddress('');
    setUnitDetails('');
    setArrivalReferences('');
    setAccessInstructions('');
    setSubmitError(null);
    setFieldErrors({});
  };

  return (
    <div className="min-h-screen bg-brand-warm text-brand-carbon">
      <Navbar settings={siteData?.settings} />

      <section className="border-b border-brand-beige bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-sandAccent">
            Barbería a domicilio
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-brand-carbon sm:text-4xl">
            Agenda tu corte{' '}
            <span className="italic font-medium text-brand-sandDark">a domicilio</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-charcoal">
            Selecciona el servicio, la fecha y la hora, completa tu dirección y confirma tu cita.
            Nosotros vamos hasta ti.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {!isSupabaseConfigured ? (
          <SupabaseNotice
            title="Motor de reservas conectado a Supabase"
            message="Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env y ejecuta supabase/migrations/001_initial_schema.sql para habilitar la consulta de disponibilidad en tiempo real y el registro atómico de reservas."
          />
        ) : loadingSite ? (
          <div className="lv-card p-10 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand-sand border-t-brand-carbon" />
            <p className="mt-3 text-sm text-brand-charcoal">Cargando servicios y disponibilidad...</p>
          </div>
        ) : siteError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {siteError}
          </div>
        ) : confirmation ? (
          <BookingReceipt confirmation={confirmation} onNewBooking={resetBooking} />
        ) : (
          <>
            {/* Stepper */}
            <nav aria-label="Pasos de reserva" className="mb-8">
              <ol className="grid grid-cols-5 gap-2 sm:gap-4">
                {STEPS.map((item) => {
                  const isDone = step > item.id;
                  const isActive = step === item.id;
                  return (
                    <li key={item.id} className="flex flex-col items-center text-center sm:flex-row sm:gap-2.5 sm:text-left">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-brand-sandAccent text-brand-warm shadow-sm'
                            : isDone
                              ? 'bg-brand-carbon text-brand-warm'
                              : 'border border-brand-sand bg-white text-brand-charcoal'
                        }`}
                      >
                        {isDone ? <Check className="h-4 w-4" /> : item.id}
                      </span>
                      <span
                        className={`mt-1 text-[11px] font-medium sm:mt-0 sm:text-xs ${
                          isActive ? 'font-semibold text-brand-carbon' : 'text-brand-charcoal/80'
                        }`}
                      >
                        {item.label}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </nav>

            <div className="lv-card p-5 sm:p-8">
              {/* PASO 1: SELECCIÓN DEL SERVICIO */}
              {step === 1 && (
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-brand-carbon">
                    1. Selecciona tu servicio
                  </h2>
                  <p className="mt-1 text-sm text-brand-charcoal">
                    Elige el servicio que deseas recibir en tu domicilio.
                  </p>

                  {siteData?.services.length === 0 ? (
                    <div className="mt-6 rounded-2xl border border-brand-beige bg-brand-warm p-6 text-sm text-brand-charcoal">
                      Actualmente no hay servicios activos disponibles para reserva.
                    </div>
                  ) : (
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      {siteData?.services.map((service) => {
                        const selected = service.id === serviceId;
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => {
                              setServiceId(service.id);
                              setSelectedSlot(null);
                              setFieldErrors({});
                            }}
                            className={`flex items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
                              selected
                                ? 'border-brand-sandAccent bg-brand-beige/40 ring-1 ring-brand-sandAccent'
                                : 'border-brand-beige bg-white hover:border-brand-sandDark'
                            }`}
                          >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-beige/70 text-brand-sandAccent">
                              <Scissors className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-serif text-lg font-semibold text-brand-carbon">
                                  {service.name}
                                </p>
                                {selected && (
                                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-sandAccent text-brand-warm">
                                    <Check className="h-3.5 w-3.5" />
                                  </span>
                                )}
                              </div>
                              {service.description && (
                                <p className="mt-1 text-xs leading-relaxed text-brand-charcoal">
                                  {service.description}
                                </p>
                              )}
                              <div className="mt-3 flex items-center justify-between text-xs">
                                <span className="font-bold text-brand-carbon">
                                  {formatCOP(service.price_cop)}
                                </span>
                                <span className="inline-flex items-center gap-1 text-brand-charcoal">
                                  <Clock className="h-3.5 w-3.5 text-brand-sandAccent" />
                                  {service.duration_minutes} min
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {fieldErrors.service_id && (
                    <p className="mt-3 text-xs font-medium text-red-600">
                      {fieldErrors.service_id}
                    </p>
                  )}
                </div>
              )}

              {/* PASO 2: FECHA Y HORA */}
              {step === 2 && (
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-brand-carbon">
                    2. Elige fecha y hora
                  </h2>
                  <p className="mt-1 text-sm text-brand-charcoal">
                    Horarios calculados en tiempo real según duración del servicio y desplazamiento
                    (hora Colombia · America/Bogota).
                  </p>

                  <div className="mt-6 grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                      <BookingCalendar
                        selectedDate={selectedDate}
                        onSelectDate={(iso) => {
                          setSelectedDate(iso);
                          setFieldErrors({});
                        }}
                        businessHours={siteData?.hours ?? []}
                        daysOff={siteData?.daysOff ?? []}
                      />
                      {fieldErrors.date && (
                        <p className="mt-2 text-xs font-medium text-red-600">{fieldErrors.date}</p>
                      )}
                    </div>

                    <div className="lg:col-span-6">
                      <div className="rounded-2xl border border-brand-beige bg-brand-warm/50 p-4 sm:p-5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-serif text-base font-semibold text-brand-carbon">
                            Horarios disponibles
                          </h3>
                          {selectedDate && (
                            <span className="text-xs capitalize text-brand-sandAccent">
                              {formatDateLongES(selectedDate)}
                            </span>
                          )}
                        </div>

                        {!selectedDate ? (
                          <div className="py-12 text-center text-xs text-brand-charcoal">
                            <Calendar className="mx-auto mb-2 h-7 w-7 text-brand-sandAccent opacity-70" />
                            Selecciona una fecha en el calendario para ver los horarios disponibles.
                          </div>
                        ) : loadingSlots ? (
                          <div className="py-12 text-center text-xs text-brand-charcoal">
                            Consultando disponibilidad en el servidor...
                          </div>
                        ) : slotsError ? (
                          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                            {slotsError}
                          </div>
                        ) : slots.length === 0 ? (
                          <div className="py-10 text-center text-xs text-brand-charcoal">
                            No hay horarios disponibles para esta fecha. Prueba seleccionando otro
                            día.
                          </div>
                        ) : (
                          <>
                            <div className="mt-4 grid grid-cols-2 gap-2.5">
                              {slots.map((slot) => {
                                const active = selectedSlot?.start_time === slot.start_time;
                                return (
                                  <button
                                    key={slot.start_time}
                                    type="button"
                                    onClick={() => {
                                      setSelectedSlot(slot);
                                      setFieldErrors({});
                                    }}
                                    className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                                      active
                                        ? 'border-brand-sandAccent bg-brand-sandAccent text-brand-warm shadow-sm'
                                        : 'border-brand-beige bg-white text-brand-carbon hover:border-brand-sandDark'
                                    }`}
                                  >
                                    <span className="text-sm font-semibold">
                                      {formatTime12h(slot.start_time)}
                                    </span>
                                    <span
                                      className={`mt-0.5 inline-flex items-center gap-1 text-[10px] ${
                                        active ? 'text-brand-warm/90' : 'text-brand-charcoal/70'
                                      }`}
                                    >
                                      <Car className="h-3 w-3" />+{slot.travel_buffer_minutes} min
                                      desplazamiento
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </>
                        )}
                      </div>
                      {fieldErrors.slot && (
                        <p className="mt-2 text-xs font-medium text-red-600">{fieldErrors.slot}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* PASO 3: DIRECCIÓN DEL SERVICIO */}
              {step === 3 && (
                <div>
                  <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-brand-carbon">
                    <MapPin className="h-6 w-6 text-brand-sandAccent" />
                    3. Dirección del servicio (a domicilio)
                  </h2>
                  <p className="mt-1 text-sm text-brand-charcoal">
                    Indícanos dónde debemos llegar. Solo atendemos en ciudades habilitadas; el
                    barrio es opcional y libre.
                  </p>

                  {siteData?.zones.length === 0 ? (
                    <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                      No hay zonas de cobertura activas configuradas en este momento.
                    </div>
                  ) : (
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="booking-city" className="lv-label">
                          Ciudad *
                        </label>
                        <select
                          id="booking-city"
                          value={zoneId}
                          onChange={(e) => setZoneId(e.target.value)}
                          className="lv-input"
                        >
                          <option value="">Selecciona una ciudad habilitada</option>
                          {siteData?.zones.map((zone) => (
                            <option key={zone.id} value={zone.id}>
                              {zone.city_name}
                            </option>
                          ))}
                        </select>
                        {fieldErrors.zone_id && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.zone_id}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="booking-neighborhood" className="lv-label">
                          Barrio (opcional)
                        </label>
                        <input
                          id="booking-neighborhood"
                          type="text"
                          value={neighborhood}
                          onChange={(e) => setNeighborhood(e.target.value)}
                          placeholder="Ej. El Prado, Alto Prado..."
                          className="lv-input"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="booking-address" className="lv-label">
                          Dirección completa *
                        </label>
                        <input
                          id="booking-address"
                          type="text"
                          value={fullAddress}
                          onChange={(e) => setFullAddress(e.target.value)}
                          placeholder="Ej. Calle 72 # 50 - 36"
                          className="lv-input"
                        />
                        {fieldErrors.full_address && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.full_address}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="booking-property-type" className="lv-label">
                          Tipo de vivienda *
                        </label>
                        <select
                          id="booking-property-type"
                          value={propertyType}
                          onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                          className="lv-input"
                        >
                          <option value="house">Casa</option>
                          <option value="apartment">Apartamento</option>
                          <option value="office">Oficina</option>
                          <option value="other">Otro</option>
                        </select>
                        {fieldErrors.property_type && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.property_type}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="booking-unit" className="lv-label">
                          Apartamento, torre o interior (opcional)
                        </label>
                        <input
                          id="booking-unit"
                          type="text"
                          value={unitDetails}
                          onChange={(e) => setUnitDetails(e.target.value)}
                          placeholder="Ej. Apto 201, Torre 3"
                          className="lv-input"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="booking-references" className="lv-label">
                          Referencias para llegar (opcional)
                        </label>
                        <input
                          id="booking-references"
                          type="text"
                          value={arrivalReferences}
                          onChange={(e) => setArrivalReferences(e.target.value)}
                          placeholder="Ej. Casa blanca, portón negro, diagonal al parque"
                          className="lv-input"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="booking-access" className="lv-label">
                          Indicaciones especiales de acceso (opcional)
                        </label>
                        <textarea
                          id="booking-access"
                          rows={2}
                          value={accessInstructions}
                          onChange={(e) => setAccessInstructions(e.target.value)}
                          placeholder="Ej. Anunciarse en portería, parqueadero de visitantes disponible"
                          className="lv-input"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* PASO 4: DATOS DEL CLIENTE */}
              {step === 4 && (
                <div>
                  <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-brand-carbon">
                    <User className="h-6 w-6 text-brand-sandAccent" />
                    4. Tus datos
                  </h2>
                  <p className="mt-1 text-sm text-brand-charcoal">
                    Utilizaremos tu número de teléfono para confirmar la llegada del barbero.
                  </p>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="client-name" className="lv-label">
                        Nombre completo *
                      </label>
                      <input
                        id="client-name"
                        type="text"
                        value={clientFullName}
                        onChange={(e) => setClientFullName(e.target.value)}
                        placeholder="Ej. Daniel Peñaloza"
                        className="lv-input"
                        autoComplete="name"
                      />
                      {fieldErrors.client_full_name && (
                        <p className="mt-1 text-xs text-red-600">{fieldErrors.client_full_name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="client-phone" className="lv-label">
                        Teléfono / WhatsApp *
                      </label>
                      <input
                        id="client-phone"
                        type="tel"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="Ej. +57 300 123 4567"
                        className="lv-input"
                        autoComplete="tel"
                      />
                      {fieldErrors.client_phone && (
                        <p className="mt-1 text-xs text-red-600">{fieldErrors.client_phone}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="client-email" className="lv-label">
                        Correo electrónico (opcional)
                      </label>
                      <input
                        id="client-email"
                        type="email"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="correo@ejemplo.com"
                        className="lv-input"
                        autoComplete="email"
                      />
                      {fieldErrors.client_email && (
                        <p className="mt-1 text-xs text-red-600">{fieldErrors.client_email}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-brand-beige bg-brand-warm/70 p-3.5 text-xs text-brand-charcoal">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-sandAccent" />
                    <p>
                      Tu información personal está protegida y se usa únicamente para gestionar tu
                      cita a domicilio.
                    </p>
                  </div>
                </div>
              )}

              {/* PASO 5: CONFIRMACIÓN */}
              {step === 5 && selectedService && selectedSlot && selectedZone && (
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-brand-carbon">
                    5. Resumen y confirmación
                  </h2>
                  <p className="mt-1 text-sm text-brand-charcoal">
                    Revisa cuidadosamente todos los detalles antes de confirmar tu reserva directa.
                  </p>

                  <div className="mt-6 grid gap-4 rounded-2xl border border-brand-sand/70 bg-brand-warm/70 p-5 sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-silver">
                        Servicio
                      </p>
                      <p className="mt-1 font-serif text-lg font-semibold text-brand-carbon">
                        {selectedService.name}
                      </p>
                      <p className="text-xs text-brand-charcoal">
                        Duración: {selectedService.duration_minutes} minutos · Desplazamiento:{' '}
                        {selectedSlot.travel_buffer_minutes} minutos
                      </p>
                      <p className="mt-2 text-base font-bold text-brand-carbon">
                        {formatCOP(selectedService.price_cop)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-silver">
                        Fecha y hora
                      </p>
                      <p className="mt-1 text-sm font-semibold capitalize text-brand-carbon">
                        {formatDateLongES(selectedDate)}
                      </p>
                      <p className="text-sm text-brand-charcoal">
                        {formatTime12h(selectedSlot.start_time)} –{' '}
                        {formatTime12h(selectedSlot.end_time)}
                      </p>
                    </div>

                    <div className="border-t border-brand-beige pt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-silver">
                        Cliente
                      </p>
                      <p className="mt-1 text-sm font-semibold text-brand-carbon">
                        {clientFullName}
                      </p>
                      <p className="text-xs text-brand-charcoal">{clientPhone}</p>
                      {clientEmail && <p className="text-xs text-brand-charcoal">{clientEmail}</p>}
                    </div>

                    <div className="border-t border-brand-beige pt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-silver">
                        Dirección a domicilio
                      </p>
                      <p className="mt-1 text-sm font-semibold text-brand-carbon">
                        {fullAddress}
                      </p>
                      <p className="text-xs text-brand-charcoal">
                        {selectedZone.city_name}
                        {neighborhood ? ` · ${neighborhood}` : ''} ·{' '}
                        {PROPERTY_TYPE_LABELS[propertyType]}
                        {unitDetails ? ` (${unitDetails})` : ''}
                      </p>
                      {arrivalReferences && (
                        <p className="mt-1 text-xs text-brand-charcoal">
                          Ref: {arrivalReferences}
                        </p>
                      )}
                      {accessInstructions && (
                        <p className="mt-0.5 text-xs text-brand-charcoal">
                          Acceso: {accessInstructions}
                        </p>
                      )}
                    </div>
                  </div>

                  {submitError && (
                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <p>{submitError}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Controles de navegación entre pasos */}
              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-brand-beige pt-6 sm:flex-row sm:items-center sm:justify-between">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setFieldErrors({});
                      setSubmitError(null);
                      setStep((s) => s - 1);
                    }}
                    disabled={submitting}
                    className="lv-btn-outline"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Paso anterior
                  </button>
                ) : (
                  <div />
                )}

                {step < 5 ? (
                  <button type="button" onClick={handleNext} className="lv-btn-primary">
                    Continuar
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={submitting}
                    className="lv-btn-primary px-8 py-3.5 text-sm uppercase tracking-wider"
                  >
                    <Calendar className="h-4 w-4" />
                    {submitting ? 'Confirmando reserva...' : 'CONFIRMAR RESERVA'}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      <Footer settings={siteData?.settings} />
    </div>
  );
}

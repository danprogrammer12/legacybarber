import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Building2,
  CalendarOff,
  Car,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  addBusinessDayOff,
  deleteBusinessDayOff,
  deleteServiceZone,
  fetchAdminZones,
  fetchBusinessDaysOff,
  fetchBusinessHours,
  fetchBusinessSettings,
  saveServiceZone,
  updateBusinessHour,
  updateBusinessSettings,
  uploadMediaFile,
} from '@/services/adminApi';
import { DAY_OF_WEEK_LABELS } from '@/lib/format';
import type {
  BusinessDayOff,
  BusinessHour,
  BusinessSettings,
  ServiceZone,
} from '@/types/database';

type SettingsTab = 'schedule' | 'days_off' | 'zones' | 'general';

export function AdminSettingsPage() {
  const [tab, setTab] = useState<SettingsTab>('schedule');
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [daysOff, setDaysOff] = useState<BusinessDayOff[]>([]);
  const [zones, setZones] = useState<ServiceZone[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Special date form
  const [newOffDate, setNewOffDate] = useState('');
  const [newOffReason, setNewOffReason] = useState('');
  const [newOffKind, setNewOffKind] = useState<'special' | 'vacation' | 'blocked'>('special');

  // New zone form
  const [newZoneCity, setNewZoneCity] = useState('');
  const [newZoneRegion, setNewZoneRegion] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, h, d, z] = await Promise.all([
        fetchBusinessSettings(),
        fetchBusinessHours(),
        fetchBusinessDaysOff(),
        fetchAdminZones(),
      ]);
      setSettings(s);
      setHours(h);
      setDaysOff(d);
      setZones(z);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar la configuración.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const showSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 3500);
  };

  const handleSaveSchedule = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateBusinessSettings({
        work_start_time: settings.work_start_time,
        work_end_time: settings.work_end_time,
        max_daily_appointments: settings.max_daily_appointments,
        default_service_duration_minutes: settings.default_service_duration_minutes,
        travel_buffer_minutes: settings.travel_buffer_minutes,
      });
      setSettings(updated);
      showSuccess('Horarios, capacidad y desplazamiento guardados correctamente.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al guardar horarios.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDayOff = async (hour: BusinessHour) => {
    setError(null);
    try {
      await updateBusinessHour(hour.id, { is_day_off: !hour.is_day_off });
      setHours((prev) =>
        prev.map((h) => (h.id === hour.id ? { ...h, is_day_off: !h.is_day_off } : h)),
      );
      showSuccess('Días recurrentes de descanso actualizados.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al actualizar día de descanso.');
    }
  };

  const handleAddSpecialDate = async (e: FormEvent) => {
    e.preventDefault();
    if (!newOffDate) return;
    setError(null);
    try {
      const added = await addBusinessDayOff({
        off_date: newOffDate,
        reason: newOffReason,
        kind: newOffKind,
      });
      setDaysOff((prev) => [...prev, added].sort((a, b) => a.off_date.localeCompare(b.off_date)));
      setNewOffDate('');
      setNewOffReason('');
      showSuccess('Fecha especial bloqueada en el calendario.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo bloquear la fecha.');
    }
  };

  const handleDeleteSpecialDate = async (id: string) => {
    setError(null);
    try {
      await deleteBusinessDayOff(id);
      setDaysOff((prev) => prev.filter((d) => d.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al eliminar bloqueo.');
    }
  };

  const handleAddZone = async (e: FormEvent) => {
    e.preventDefault();
    if (!newZoneCity.trim()) return;
    setError(null);
    try {
      const created = await saveServiceZone({
        city_name: newZoneCity,
        region: newZoneRegion,
        is_active: true,
      });
      setZones((prev) =>
        [...prev, created].sort((a, b) => a.city_name.localeCompare(b.city_name)),
      );
      setNewZoneCity('');
      setNewZoneRegion('');
      showSuccess('Zona de atención agregada.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo agregar la ciudad.');
    }
  };

  const handleToggleZone = async (zone: ServiceZone) => {
    setError(null);
    try {
      const updated = await saveServiceZone({
        id: zone.id,
        city_name: zone.city_name,
        region: zone.region,
        notes: zone.notes,
        is_active: !zone.is_active,
      });
      setZones((prev) => prev.map((z) => (z.id === zone.id ? updated : z)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al actualizar zona.');
    }
  };

  const handleDeleteZone = async (id: string) => {
    if (!window.confirm('¿Eliminar esta ciudad de las zonas de atención?')) return;
    setError(null);
    try {
      await deleteServiceZone(id);
      setZones((prev) => prev.filter((z) => z.id !== id));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar la zona (puede tener citas asociadas; desactívala en su lugar).',
      );
    }
  };

  const handleSaveGeneral = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateBusinessSettings({
        business_name: settings.business_name,
        tagline: settings.tagline,
        description: settings.description,
        logo_url: settings.logo_url,
        whatsapp: settings.whatsapp,
        instagram_url: settings.instagram_url,
        facebook_url: settings.facebook_url,
        tiktok_url: settings.tiktok_url,
        contact_email: settings.contact_email,
        contact_phone: settings.contact_phone,
      });
      setSettings(updated);
      showSuccess('Información general actualizada correctamente.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al guardar información general.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file || !settings) return;
    setError(null);
    try {
      const url = await uploadMediaFile('brand', file);
      setSettings({ ...settings, logo_url: url });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al subir logo.');
    }
  };

  if (loading || !settings) {
    return (
      <div className="lv-card p-10 text-center text-sm text-brand-charcoal">
        Cargando configuración del negocio...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-brand-carbon">
          Configuración del Negocio
        </h1>
        <p className="mt-1 text-sm text-brand-charcoal">
          Define tu jornada laboral, capacidad diaria, tiempo de desplazamiento, descansos, zonas y
          datos comerciales.
        </p>
      </div>

      {/* Pestañas */}
      <div className="flex flex-wrap gap-2 border-b border-brand-beige pb-3">
        {[
          { id: 'schedule' as const, label: 'Horarios y Citas', icon: Clock },
          { id: 'days_off' as const, label: 'Días de Descanso', icon: CalendarOff },
          { id: 'zones' as const, label: 'Zonas de Atención', icon: MapPin },
          { id: 'general' as const, label: 'Información General', icon: Building2 },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-brand-carbon text-brand-warm'
                  : 'border border-brand-beige bg-white text-brand-charcoal hover:bg-brand-beige/40'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {success}
        </div>
      )}

      {/* A. HORARIOS Y CITAS */}
      {tab === 'schedule' && (
        <form onSubmit={handleSaveSchedule} className="space-y-5">
          <div className="lv-card p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-brand-carbon">
              <Clock className="h-5 w-5 text-brand-sandAccent" />
              Horario de Trabajo (Zona horaria: {settings.timezone})
            </h2>
            <p className="mt-1 text-xs text-brand-charcoal">
              Define tu jornada laboral. El sistema nunca generará citas que excedan la hora de
              finalización.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="lv-label">Hora de inicio</label>
                <input
                  type="time"
                  value={settings.work_start_time.slice(0, 5)}
                  onChange={(e) =>
                    setSettings({ ...settings, work_start_time: `${e.target.value}:00` })
                  }
                  className="lv-input"
                  required
                />
              </div>
              <div>
                <label className="lv-label">Hora de finalización</label>
                <input
                  type="time"
                  value={settings.work_end_time.slice(0, 5)}
                  onChange={(e) =>
                    setSettings({ ...settings, work_end_time: `${e.target.value}:00` })
                  }
                  className="lv-input"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="lv-card p-6">
              <h3 className="font-serif text-lg font-semibold text-brand-carbon">
                Capacidad Máxima Diaria
              </h3>
              <p className="mt-1 text-xs text-brand-charcoal">
                Límite administrativo diario (máximo de citas confirmadas por día).
              </p>
              <div className="mt-4">
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={settings.max_daily_appointments}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      max_daily_appointments: Number(e.target.value),
                    })
                  }
                  className="lv-input"
                  required
                />
              </div>
            </div>

            <div className="lv-card p-6">
              <h3 className="font-serif text-lg font-semibold text-brand-carbon">
                Duración Predeterminada del Servicio
              </h3>
              <p className="mt-1 text-xs text-brand-charcoal">
                Duración base sugerida al crear nuevos servicios (minutos).
              </p>
              <div className="mt-4">
                <input
                  type="number"
                  min={15}
                  max={240}
                  step={5}
                  value={settings.default_service_duration_minutes}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      default_service_duration_minutes: Number(e.target.value),
                    })
                  }
                  className="lv-input"
                  required
                />
              </div>
            </div>
          </div>

          <div className="lv-card p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-brand-carbon">
                  <Car className="h-5 w-5 text-brand-sandAccent" />
                  Tiempo de Desplazamiento entre Citas
                </h3>
                <p className="mt-1 text-xs text-brand-charcoal">
                  Se aplica entre citas consecutivas, nunca después de la última cita del día.
                </p>
              </div>
              <select
                value={settings.travel_buffer_minutes}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    travel_buffer_minutes: Number(e.target.value) as 45 | 60,
                  })
                }
                className="lv-input sm:w-48"
              >
                <option value={45}>45 minutos</option>
                <option value={60}>60 minutos</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="lv-btn-primary px-6 py-2.5 text-xs">
              {saving ? 'Guardando...' : 'Guardar configuración de horarios'}
            </button>
          </div>
        </form>
      )}

      {/* B. DÍAS DE DESCANSO */}
      {tab === 'days_off' && (
        <div className="space-y-6">
          <div className="lv-card p-6">
            <h2 className="font-serif text-xl font-semibold text-brand-carbon">
              Días Recurrentes de Descanso
            </h2>
            <p className="mt-1 text-xs text-brand-charcoal">
              Selecciona los días de la semana en los que no recibirás citas.
            </p>

            <div className="mt-5 grid grid-cols-7 gap-2">
              {DAY_OF_WEEK_LABELS.map((day) => {
                const record = hours.find((h) => h.day_of_week === day.value);
                const isOff = record?.is_day_off ?? false;
                return (
                  <button
                    key={day.value}
                    type="button"
                    disabled={!record}
                    onClick={() => record && handleToggleDayOff(record)}
                    className={`rounded-xl border py-3 text-center text-xs font-semibold transition-all ${
                      isOff
                        ? 'border-brand-sandAccent bg-brand-sandAccent text-brand-warm shadow-sm'
                        : 'border-brand-beige bg-brand-warm text-brand-carbon hover:border-brand-sandDark'
                    }`}
                  >
                    {day.short}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-brand-beige bg-brand-beige/40 p-3.5 text-xs text-brand-charcoal">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-sandAccent" />
              <p>
                El calendario público bloqueará automáticamente los días marcados en arena junto
                con tu horario, duración de servicio ({settings.default_service_duration_minutes}{' '}
                min) y tiempo de desplazamiento ({settings.travel_buffer_minutes} min).
              </p>
            </div>
          </div>

          <div className="lv-card p-6">
            <h2 className="font-serif text-xl font-semibold text-brand-carbon">
              Fechas Especiales, Vacaciones y Bloqueos
            </h2>
            <p className="mt-1 text-xs text-brand-charcoal">
              Bloquea fechas específicas para festivos, vacaciones o compromisos personales.
            </p>

            <form onSubmit={handleAddSpecialDate} className="mt-5 grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <label className="lv-label">Fecha *</label>
                <input
                  type="date"
                  required
                  value={newOffDate}
                  onChange={(e) => setNewOffDate(e.target.value)}
                  className="lv-input"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="lv-label">Tipo</label>
                <select
                  value={newOffKind}
                  onChange={(e) =>
                    setNewOffKind(e.target.value as 'special' | 'vacation' | 'blocked')
                  }
                  className="lv-input"
                >
                  <option value="special">Fecha especial</option>
                  <option value="vacation">Vacaciones</option>
                  <option value="blocked">Bloqueo manual</option>
                </select>
              </div>
              <div className="sm:col-span-4">
                <label className="lv-label">Motivo (opcional)</label>
                <input
                  type="text"
                  value={newOffReason}
                  onChange={(e) => setNewOffReason(e.target.value)}
                  placeholder="Ej. Festivo nacional"
                  className="lv-input"
                />
              </div>
              <div className="flex items-end sm:col-span-2">
                <button type="submit" className="lv-btn-sand w-full py-2.5 text-xs">
                  <Plus className="h-4 w-4" />
                  Bloquear
                </button>
              </div>
            </form>

            <div className="mt-6 divide-y divide-brand-beige/70">
              {daysOff.length === 0 ? (
                <p className="py-6 text-center text-xs text-brand-charcoal">
                  No hay fechas especiales bloqueadas.
                </p>
              ) : (
                daysOff.map((d) => (
                  <div key={d.id} className="flex items-center justify-between py-3 text-xs">
                    <div>
                      <p className="font-semibold text-brand-carbon">{d.off_date}</p>
                      <p className="text-brand-charcoal">
                        {d.kind === 'vacation'
                          ? 'Vacaciones'
                          : d.kind === 'blocked'
                            ? 'Bloqueo manual'
                            : 'Fecha especial'}
                        {d.reason ? ` · ${d.reason}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSpecialDate(d.id)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                      title="Desbloquear fecha"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* C. ZONAS DE ATENCIÓN */}
      {tab === 'zones' && (
        <div className="space-y-6">
          <div className="lv-card p-6">
            <h2 className="font-serif text-xl font-semibold text-brand-carbon">
              Zonas de Atención (Ciudades Habilitadas)
            </h2>
            <p className="mt-1 text-xs text-brand-charcoal">
              El cliente solo podrá reservar en las ciudades activas. El barrio seguirá siendo un
              campo libre y opcional.
            </p>

            <form onSubmit={handleAddZone} className="mt-5 grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <label className="lv-label">Ciudad *</label>
                <input
                  type="text"
                  required
                  value={newZoneCity}
                  onChange={(e) => setNewZoneCity(e.target.value)}
                  placeholder="Ej. Barranquilla"
                  className="lv-input"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="lv-label">Departamento / Región (opcional)</label>
                <input
                  type="text"
                  value={newZoneRegion}
                  onChange={(e) => setNewZoneRegion(e.target.value)}
                  placeholder="Ej. Atlántico"
                  className="lv-input"
                />
              </div>
              <div className="flex items-end sm:col-span-2">
                <button type="submit" className="lv-btn-sand w-full py-2.5 text-xs">
                  <Plus className="h-4 w-4" />
                  Agregar
                </button>
              </div>
            </form>

            <div className="mt-6 space-y-2.5">
              {zones.length === 0 ? (
                <p className="py-6 text-center text-xs text-brand-charcoal">
                  Aún no hay ciudades configuradas. Agrega al menos una ciudad para habilitar
                  reservas a domicilio.
                </p>
              ) : (
                zones.map((zone) => (
                  <div
                    key={zone.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-beige bg-brand-warm/60 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-brand-sandAccent" />
                      <div>
                        <p className="text-sm font-semibold text-brand-carbon">{zone.city_name}</p>
                        {zone.region && <p className="text-xs text-brand-charcoal">{zone.region}</p>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleZone(zone)}
                        className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ${
                          zone.is_active
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                            : 'bg-neutral-100 text-neutral-600 ring-neutral-200'
                        }`}
                      >
                        {zone.is_active ? 'Activa' : 'Inactiva'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteZone(zone.id)}
                        className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        title="Eliminar ciudad"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* D. INFORMACIÓN GENERAL */}
      {tab === 'general' && (
        <form onSubmit={handleSaveGeneral} className="lv-card space-y-5 p-6">
          <h2 className="font-serif text-xl font-semibold text-brand-carbon">
            Información General y Canales de Contacto
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="lv-label">Nombre comercial *</label>
              <input
                type="text"
                required
                value={settings.business_name}
                onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
                className="lv-input"
              />
            </div>
            <div>
              <label className="lv-label">Logo personalizado (URL o subir archivo)</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={settings.logo_url ?? ''}
                  onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
                  placeholder="Dejar vacío para usar el emblema oficial"
                  className="lv-input"
                />
                <label className="inline-flex cursor-pointer items-center rounded-xl border border-brand-beige bg-white px-3 text-xs font-medium text-brand-carbon hover:bg-brand-beige/40">
                  <Upload className="h-4 w-4" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="lv-label">Descripción comercial</label>
            <textarea
              rows={3}
              value={settings.description ?? ''}
              onChange={(e) => setSettings({ ...settings, description: e.target.value })}
              className="lv-input"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="lv-label">WhatsApp (con código de país)</label>
              <input
                type="text"
                value={settings.whatsapp ?? ''}
                onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                placeholder="+573001234567"
                className="lv-input"
              />
            </div>
            <div>
              <label className="lv-label">Teléfono de contacto</label>
              <input
                type="text"
                value={settings.contact_phone ?? ''}
                onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                placeholder="+57 300 123 4567"
                className="lv-input"
              />
            </div>
            <div>
              <label className="lv-label">Correo electrónico de contacto</label>
              <input
                type="email"
                value={settings.contact_email ?? ''}
                onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                placeholder="contacto@legacyvision.co"
                className="lv-input"
              />
            </div>
            <div>
              <label className="lv-label">Instagram URL</label>
              <input
                type="url"
                value={settings.instagram_url ?? ''}
                onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                placeholder="https://instagram.com/legacyvision"
                className="lv-input"
              />
            </div>
            <div>
              <label className="lv-label">Facebook URL</label>
              <input
                type="url"
                value={settings.facebook_url ?? ''}
                onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
                placeholder="https://facebook.com/legacyvision"
                className="lv-input"
              />
            </div>
            <div>
              <label className="lv-label">TikTok URL</label>
              <input
                type="url"
                value={settings.tiktok_url ?? ''}
                onChange={(e) => setSettings({ ...settings, tiktok_url: e.target.value })}
                placeholder="https://tiktok.com/@legacyvision"
                className="lv-input"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className="lv-btn-primary px-6 py-2.5 text-xs">
              {saving ? 'Guardando...' : 'Guardar información general'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

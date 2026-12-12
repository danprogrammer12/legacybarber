import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  MapPin,
  Phone,
  X,
  XCircle,
} from 'lucide-react';
import {
  fetchAdminAppointments,
  updateAppointmentSchedule,
  updateAppointmentStatus,
} from '@/services/adminApi';
import { minutesToTime, timeToMinutes } from '@/lib/availability';
import {
  APPOINTMENT_STATUS_LABELS,
  formatCOP,
  formatTime12h,
  PROPERTY_TYPE_LABELS,
} from '@/lib/format';
import type { Appointment, AppointmentStatus } from '@/types/database';

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  completed: 'bg-brand-beige text-brand-carbon ring-brand-sand',
  cancelled: 'bg-red-50 text-red-700 ring-red-200',
};

export function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState<AppointmentStatus | 'all'>('all');

  const [selected, setSelected] = useState<Appointment | null>(null);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminAppointments({
        date: filterDate || undefined,
        status: filterStatus,
      });
      setAppointments(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar citas.');
    } finally {
      setLoading(false);
    }
  }, [filterDate, filterStatus]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    try {
      await updateAppointmentStatus(id, status);
      await loadData();
      if (selected?.id === id) {
        setSelected((prev) => (prev ? { ...prev, status } : null));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el estado.');
    }
  };

  const openEditModal = (appt: Appointment) => {
    setEditing(appt);
    setEditDate(appt.appointment_date);
    setEditStartTime(appt.start_time.slice(0, 5));
    setEditNotes(appt.notes ?? '');
  };

  const handleSaveEdit = async () => {
    if (!editing || !editDate || !editStartTime) return;
    setSaving(true);
    setError(null);
    try {
      const endMinutes =
        timeToMinutes(editStartTime) + editing.service_duration_minutes_snapshot;
      await updateAppointmentSchedule(editing.id, {
        appointment_date: editDate,
        start_time: `${editStartTime}:00`,
        end_time: `${minutesToTime(endMinutes)}:00`,
        notes: editNotes.trim() || null,
      });
      setEditing(null);
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo modificar la cita.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-brand-carbon">Citas</h1>
          <p className="mt-1 text-sm text-brand-charcoal">
            Consulta reservas, direcciones a domicilio, historial y estado de atención.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="filter-date" className="sr-only">
              Filtrar por fecha
            </label>
            <input
              id="filter-date"
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="lv-input w-auto bg-white"
            />
          </div>
          {filterDate && (
            <button
              type="button"
              onClick={() => setFilterDate('')}
              className="text-xs font-medium text-brand-sandAccent hover:underline"
            >
              Limpiar fecha
            </button>
          )}
          <select
            aria-label="Filtrar por estado"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as AppointmentStatus | 'all')}
            className="lv-input w-auto bg-white"
          >
            <option value="all">Todos los estados</option>
            <option value="confirmed">Confirmadas</option>
            <option value="completed">Completadas</option>
            <option value="cancelled">Canceladas</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="lv-card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-brand-charcoal">Cargando citas...</div>
        ) : appointments.length === 0 ? (
          <div className="p-10 text-center text-sm text-brand-charcoal">
            No se encontraron citas con los filtros seleccionados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-brand-beige bg-brand-warm/80 text-[11px] uppercase tracking-wider text-brand-charcoal">
                <tr>
                  <th className="px-4 py-3.5">Código / Fecha</th>
                  <th className="px-4 py-3.5">Cliente</th>
                  <th className="px-4 py-3.5">Servicio (Histórico)</th>
                  <th className="px-4 py-3.5">Domicilio</th>
                  <th className="px-4 py-3.5">Estado</th>
                  <th className="px-4 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-beige/60">
                {appointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-brand-warm/40">
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-semibold text-brand-carbon">
                        {appt.booking_code}
                      </p>
                      <p className="mt-0.5 text-xs text-brand-charcoal">
                        {appt.appointment_date} · {formatTime12h(appt.start_time)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-brand-carbon">
                        {appt.client?.full_name ?? '—'}
                      </p>
                      <p className="text-xs text-brand-charcoal">{appt.client?.phone ?? ''}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-brand-carbon">{appt.service_name_snapshot}</p>
                      <p className="text-xs text-brand-charcoal">
                        {formatCOP(appt.service_price_cop_snapshot)} ·{' '}
                        {appt.service_duration_minutes_snapshot} min
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-medium text-brand-carbon">
                        {appt.address?.city_name ?? '—'}
                        {appt.address?.neighborhood ? ` · ${appt.address.neighborhood}` : ''}
                      </p>
                      <p className="max-w-[200px] truncate text-xs text-brand-charcoal">
                        {appt.address?.full_address ?? ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${STATUS_BADGE[appt.status]}`}
                      >
                        {APPOINTMENT_STATUS_LABELS[appt.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelected(appt)}
                          title="Ver detalles y dirección"
                          className="rounded-lg border border-brand-beige p-1.5 text-brand-charcoal hover:bg-brand-beige/50 hover:text-brand-carbon"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(appt)}
                          title="Modificar fecha/hora"
                          className="rounded-lg border border-brand-beige p-1.5 text-brand-charcoal hover:bg-brand-beige/50 hover:text-brand-carbon"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        {appt.status === 'confirmed' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(appt.id, 'completed')}
                              title="Marcar completada"
                              className="rounded-lg border border-emerald-200 p-1.5 text-emerald-700 hover:bg-emerald-50"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(appt.id, 'cancelled')}
                              title="Cancelar cita"
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de detalle */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-carbon/50 p-4">
          <div className="lv-card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-brand-sandAccent">{selected.booking_code}</p>
                <h2 className="font-serif text-2xl font-semibold text-brand-carbon">
                  Detalle de la cita
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-brand-charcoal hover:bg-brand-beige/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div className="rounded-xl border border-brand-beige bg-brand-warm/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-silver">
                  Servicio y horario
                </p>
                <p className="mt-1 font-semibold text-brand-carbon">
                  {selected.service_name_snapshot} ·{' '}
                  {formatCOP(selected.service_price_cop_snapshot)}
                </p>
                <p className="mt-1 flex items-center gap-3 text-xs text-brand-charcoal">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {selected.appointment_date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatTime12h(selected.start_time)} – {formatTime12h(selected.end_time)}
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-brand-beige bg-brand-warm/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-silver">
                  Cliente
                </p>
                <p className="mt-1 font-semibold text-brand-carbon">
                  {selected.client?.full_name ?? '—'}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-brand-charcoal">
                  <Phone className="h-3.5 w-3.5" />
                  {selected.client?.phone ?? '—'}
                </p>
                {selected.client?.email && (
                  <p className="text-xs text-brand-charcoal">{selected.client.email}</p>
                )}
              </div>

              {selected.address && (
                <div className="rounded-xl border border-brand-beige bg-brand-warm/60 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-silver">
                    <MapPin className="h-3.5 w-3.5 text-brand-sandAccent" />
                    Dirección del servicio
                  </p>
                  <p className="mt-1 font-semibold text-brand-carbon">
                    {selected.address.full_address}
                  </p>
                  <p className="text-xs text-brand-charcoal">
                    {selected.address.city_name}
                    {selected.address.neighborhood ? ` · ${selected.address.neighborhood}` : ''} ·{' '}
                    {PROPERTY_TYPE_LABELS[selected.address.property_type]}
                  </p>
                  {selected.address.unit_details && (
                    <p className="mt-1 text-xs text-brand-charcoal">
                      Interior/Apto: {selected.address.unit_details}
                    </p>
                  )}
                  {selected.address.arrival_references && (
                    <p className="mt-1 text-xs text-brand-charcoal">
                      Referencias: {selected.address.arrival_references}
                    </p>
                  )}
                  {selected.address.access_instructions && (
                    <p className="mt-1 text-xs text-brand-charcoal">
                      Acceso: {selected.address.access_instructions}
                    </p>
                  )}
                </div>
              )}

              {selected.notes && (
                <div className="rounded-xl border border-brand-beige p-3 text-xs text-brand-charcoal">
                  <strong>Notas:</strong> {selected.notes}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de edición */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-carbon/50 p-4">
          <div className="lv-card w-full max-w-md p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-brand-carbon">Modificar cita</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-brand-charcoal hover:bg-brand-beige/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="lv-label">Fecha</label>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="lv-input"
                />
              </div>
              <div>
                <label className="lv-label">Hora de inicio</label>
                <input
                  type="time"
                  value={editStartTime}
                  onChange={(e) => setEditStartTime(e.target.value)}
                  className="lv-input"
                />
              </div>
              <div>
                <label className="lv-label">Notas administrativas</label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="lv-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="lv-btn-outline px-4 py-2 text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveEdit}
                  className="lv-btn-primary px-5 py-2 text-xs"
                >
                  {saving ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

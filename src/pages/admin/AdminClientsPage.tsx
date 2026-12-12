import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Calendar, Edit3, Plus, Search, User, X } from 'lucide-react';
import {
  fetchAdminClients,
  fetchClientAppointments,
  upsertClient,
} from '@/services/adminApi';
import { APPOINTMENT_STATUS_LABELS, formatCOP, formatTime12h } from '@/lib/format';
import type { Appointment, Client } from '@/types/database';

export function AdminClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // History modal
  const [historyClient, setHistoryClient] = useState<Client | null>(null);
  const [historyAppts, setHistoryAppts] = useState<Appointment[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const loadClients = useCallback(async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminClients(q);
      setClients(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar clientes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadClients(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, loadClients]);

  const openNew = () => {
    setEditingId(undefined);
    setFullName('');
    setPhone('');
    setEmail('');
    setNotes('');
    setFormOpen(true);
  };

  const openEdit = (client: Client) => {
    setEditingId(client.id);
    setFullName(client.full_name);
    setPhone(client.phone);
    setEmail(client.email ?? '');
    setNotes(client.notes ?? '');
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await upsertClient({
        id: editingId,
        full_name: fullName,
        phone,
        email,
        notes,
      });
      setFormOpen(false);
      await loadClients(search);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el cliente.');
    } finally {
      setSaving(false);
    }
  };

  const openHistory = async (client: Client) => {
    setHistoryClient(client);
    setLoadingHistory(true);
    try {
      const appts = await fetchClientAppointments(client.id);
      setHistoryAppts(appts);
    } catch {
      setHistoryAppts([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-brand-carbon">Clientes</h1>
          <p className="mt-1 text-sm text-brand-charcoal">
            Directorio de clientes identificados por teléfono e historial de reservas.
          </p>
        </div>

        <button type="button" onClick={openNew} className="lv-btn-sand px-5 py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          Registrar Cliente
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-silver" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre o teléfono..."
          className="lv-input bg-white pl-10"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="lv-card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-brand-charcoal">Cargando clientes...</div>
        ) : clients.length === 0 ? (
          <div className="p-10 text-center text-sm text-brand-charcoal">
            No se encontraron clientes registrados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-brand-beige bg-brand-warm/80 text-[11px] uppercase tracking-wider text-brand-charcoal">
                <tr>
                  <th className="px-4 py-3.5">Nombre</th>
                  <th className="px-4 py-3.5">Teléfono / WhatsApp</th>
                  <th className="px-4 py-3.5">Correo</th>
                  <th className="px-4 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-beige/60">
                {clients.map((client) => (
                  <tr key={client.id} className="hover:bg-brand-warm/40">
                    <td className="px-4 py-3.5 font-medium text-brand-carbon">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-beige text-brand-sandAccent">
                          <User className="h-4 w-4" />
                        </span>
                        {client.full_name}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-brand-charcoal">{client.phone}</td>
                    <td className="px-4 py-3.5 text-brand-charcoal">{client.email || '—'}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openHistory(client)}
                          className="inline-flex items-center gap-1 rounded-lg border border-brand-beige px-2.5 py-1.5 text-xs font-medium text-brand-charcoal hover:bg-brand-beige/50"
                        >
                          <Calendar className="h-3.5 w-3.5" />
                          Historial
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(client)}
                          className="rounded-lg border border-brand-beige p-1.5 text-brand-charcoal hover:bg-brand-beige/50"
                          title="Editar cliente"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal registrar/editar */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-carbon/50 p-4">
          <div className="lv-card w-full max-w-md p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-brand-carbon">
                {editingId ? 'Editar cliente' : 'Registrar cliente'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-brand-charcoal hover:bg-brand-beige/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="lv-label">Nombre completo *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="lv-input"
                />
              </div>
              <div>
                <label className="lv-label">Teléfono / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="lv-input"
                />
              </div>
              <div>
                <label className="lv-label">Correo electrónico</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="lv-input"
                />
              </div>
              <div>
                <label className="lv-label">Notas / Preferencias</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="lv-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="lv-btn-outline px-4 py-2 text-xs"
                >
                  Cancelar
                </button>
                <button type="submit" disabled={saving} className="lv-btn-primary px-5 py-2 text-xs">
                  {saving ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal historial de citas */}
      {historyClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-carbon/50 p-4">
          <div className="lv-card max-h-[85vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-brand-sandAccent">
                  Historial de citas
                </p>
                <h2 className="font-serif text-xl font-semibold text-brand-carbon">
                  {historyClient.full_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHistoryClient(null)}
                className="rounded-lg p-1.5 text-brand-charcoal hover:bg-brand-beige/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-brand-beige">
              {loadingHistory ? (
                <p className="py-8 text-center text-xs text-brand-charcoal">Cargando historial...</p>
              ) : historyAppts.length === 0 ? (
                <p className="py-8 text-center text-xs text-brand-charcoal">
                  Este cliente aún no tiene citas registradas.
                </p>
              ) : (
                historyAppts.map((appt) => (
                  <div key={appt.id} className="py-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-brand-carbon">
                        {appt.service_name_snapshot}
                      </span>
                      <span className="font-semibold text-brand-carbon">
                        {formatCOP(appt.service_price_cop_snapshot)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-brand-charcoal">
                      {appt.appointment_date} · {formatTime12h(appt.start_time)} ·{' '}
                      {APPOINTMENT_STATUS_LABELS[appt.status]}
                    </p>
                    {appt.address && (
                      <p className="mt-0.5 text-brand-silver">
                        {appt.address.full_address}, {appt.address.city_name}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Clock, Edit3, Plus, Scissors, Trash2, Upload, X } from 'lucide-react';
import {
  deleteService,
  fetchAdminServices,
  saveService,
  uploadMediaFile,
} from '@/services/adminApi';
import { formatCOP } from '@/lib/format';
import type { Service } from '@/types/database';

export function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priceCop, setPriceCop] = useState('25000');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [imageUrl, setImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminServices();
      setServices(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar servicios.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  const openNew = () => {
    setEditingId(undefined);
    setName('');
    setDescription('');
    setPriceCop('25000');
    setDurationMinutes('45');
    setImageUrl('');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditingId(service.id);
    setName(service.name);
    setDescription(service.description ?? '');
    setPriceCop(String(service.price_cop));
    setDurationMinutes(String(service.duration_minutes));
    setImageUrl(service.image_url ?? '');
    setIsActive(service.is_active);
    setModalOpen(true);
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadMediaFile('services', file);
      setImageUrl(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo subir la imagen.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await saveService({
        id: editingId,
        name,
        description,
        price_cop: Number(priceCop),
        duration_minutes: Number(durationMinutes),
        image_url: imageUrl,
        is_active: isActive,
      });
      setModalOpen(false);
      await loadServices();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el servicio.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (service: Service) => {
    try {
      await saveService({
        ...service,
        is_active: !service.is_active,
      });
      await loadServices();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cambiar estado.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Deseas eliminar este servicio? Las reservas históricas no se verán afectadas.')) {
      return;
    }
    try {
      await deleteService(id);
      await loadServices();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al eliminar servicio.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-brand-carbon">Servicios</h1>
          <p className="mt-1 text-sm text-brand-charcoal">
            Administra los servicios a domicilio. Los cambios se reflejan automáticamente en la
            página pública sin modificar reservas anteriores.
          </p>
        </div>

        <button type="button" onClick={openNew} className="lv-btn-sand px-5 py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          Agregar Servicio
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="lv-card p-10 text-center text-sm text-brand-charcoal">
          Cargando servicios...
        </div>
      ) : services.length === 0 ? (
        <div className="lv-card p-10 text-center text-sm text-brand-charcoal">
          Aún no hay servicios registrados. Crea el primero con el botón «Agregar Servicio».
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((service) => (
            <div
              key={service.id}
              className="lv-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-beige bg-brand-warm text-brand-sandAccent">
                  {service.image_url ? (
                    <img
                      src={service.image_url}
                      alt={service.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Scissors className="h-6 w-6" />
                  )}
                </div>

                <div>
                  <h2 className="font-serif text-lg font-semibold text-brand-carbon">
                    {service.name}
                  </h2>
                  {service.description && (
                    <p className="mt-0.5 text-xs text-brand-charcoal">{service.description}</p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-brand-beige/70 px-3 py-0.5 font-semibold text-brand-carbon">
                      {formatCOP(service.price_cop)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-beige/50 px-3 py-0.5 text-brand-charcoal">
                      <Clock className="h-3.5 w-3.5 text-brand-sandAccent" />
                      {service.duration_minutes} minutos
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(service)}
                      className={`rounded-full px-3 py-0.5 font-medium ring-1 ${
                        service.is_active
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                          : 'bg-neutral-100 text-neutral-600 ring-neutral-200'
                      }`}
                    >
                      {service.is_active ? 'Activo' : 'Inactivo'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => openEdit(service)}
                  className="rounded-lg border border-brand-beige p-2 text-brand-charcoal hover:bg-brand-beige/50"
                  title="Editar servicio"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(service.id)}
                  className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  title="Eliminar servicio"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal servicio */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-carbon/50 p-4">
          <div className="lv-card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-brand-carbon">
                {editingId ? 'Editar servicio' : 'Nuevo servicio'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-brand-charcoal hover:bg-brand-beige/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="lv-label">Nombre del servicio *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Corte clásico"
                  className="lv-input"
                />
              </div>

              <div>
                <label className="lv-label">Descripción</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe brevemente el servicio y sus acabados"
                  className="lv-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="lv-label">Precio (COP) *</label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    required
                    value={priceCop}
                    onChange={(e) => setPriceCop(e.target.value)}
                    className="lv-input"
                  />
                </div>
                <div>
                  <label className="lv-label">Duración (minutos) *</label>
                  <input
                    type="number"
                    min={15}
                    max={240}
                    step={5}
                    required
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="lv-input"
                  />
                </div>
              </div>

              <div>
                <label className="lv-label">Fotografía (URL o subir archivo)</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="lv-input"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-brand-beige bg-white px-3 text-xs font-medium text-brand-carbon hover:bg-brand-beige/40">
                    <Upload className="h-4 w-4" />
                    {uploading ? '...' : 'Subir'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-brand-carbon">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-brand-sand accent-brand-sandAccent"
                />
                Servicio activo (visible en la página pública y en el calendario de reservas)
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="lv-btn-outline px-4 py-2 text-xs"
                >
                  Cancelar
                </button>
                <button type="submit" disabled={saving} className="lv-btn-primary px-5 py-2 text-xs">
                  {saving ? 'Guardando...' : 'Guardar servicio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

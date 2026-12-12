import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Camera, Plus, Trash2, Upload } from 'lucide-react';
import {
  addGalleryItem,
  deleteGalleryItem,
  fetchAdminGallery,
  uploadMediaFile,
} from '@/services/adminApi';
import type { GalleryItem } from '@/types/database';

export function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminGallery();
      setItems(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar la galería.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGallery();
  }, [loadGallery]);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadMediaFile('gallery', file);
      setImageUrl(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al subir fotografía.');
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await addGalleryItem({ title, category, image_url: imageUrl });
      setTitle('');
      setCategory('');
      setImageUrl('');
      await loadGallery();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al publicar fotografía.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar esta fotografía de la galería?')) return;
    try {
      await deleteGalleryItem(id);
      await loadGallery();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al eliminar fotografía.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-brand-carbon">Galería</h1>
        <p className="mt-1 text-sm text-brand-charcoal">
          Publica fotografías de cortes y acabados realizados para mostrarlos en el sitio público.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleAdd} className="lv-card grid gap-4 p-5 sm:grid-cols-12">
        <div className="sm:col-span-3">
          <label className="lv-label">Título *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Fade clásico"
            className="lv-input"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="lv-label">Categoría</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Ej. Corte / Barba"
            className="lv-input"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="lv-label">URL o archivo *</label>
          <div className="flex gap-2">
            <input
              type="url"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="lv-input"
            />
            <label className="inline-flex cursor-pointer items-center rounded-xl border border-brand-beige bg-white px-3 text-xs font-medium text-brand-carbon hover:bg-brand-beige/40">
              <Upload className="h-4 w-4" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>
        <div className="flex items-end sm:col-span-2">
          <button
            type="submit"
            disabled={saving || uploading}
            className="lv-btn-sand w-full py-2.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            {saving ? '...' : 'Agregar'}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="lv-card p-10 text-center text-sm text-brand-charcoal">Cargando galería...</div>
      ) : items.length === 0 ? (
        <div className="lv-card p-10 text-center text-sm text-brand-charcoal">
          <Camera className="mx-auto mb-2 h-8 w-8 text-brand-sandAccent opacity-70" />
          Aún no hay fotografías en la galería.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="lv-card overflow-hidden">
              <div className="aspect-square overflow-hidden bg-brand-beige/40">
                <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center justify-between p-3.5">
                <div>
                  <p className="text-sm font-semibold text-brand-carbon">{item.title}</p>
                  {item.category && <p className="text-xs text-brand-silver">{item.category}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  title="Eliminar"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

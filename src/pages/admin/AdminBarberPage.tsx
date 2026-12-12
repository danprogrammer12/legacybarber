import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Upload, User } from 'lucide-react';
import { fetchAdminBarbers, saveBarber, uploadMediaFile } from '@/services/adminApi';

export function AdminBarberPage() {
  const [barberId, setBarberId] = useState<string | undefined>(undefined);
  const [fullName, setFullName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [bio, setBio] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [instagram, setInstagram] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState(false);

  const loadBarber = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAdminBarbers();
      const first = list[0];
      if (first) {
        setBarberId(first.id);
        setFullName(first.full_name);
        setSpecialty(first.specialty ?? '');
        setBio(first.bio ?? '');
        setExperienceYears(first.experience_years !== null ? String(first.experience_years) : '');
        setPhone(first.phone ?? '');
        setEmail(first.email ?? '');
        setInstagram(first.instagram ?? '');
        setPhotoUrl(first.photo_url ?? '');
        setIsActive(first.is_active);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar perfil del barbero.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBarber();
  }, [loadBarber]);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadMediaFile('barbers', file);
      setPhotoUrl(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al subir fotografía.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setSaving(true);
    setError(null);
    setSavedMsg(false);
    try {
      const saved = await saveBarber({
        id: barberId,
        full_name: fullName,
        specialty,
        bio,
        experience_years: experienceYears ? Number(experienceYears) : null,
        phone,
        email,
        instagram,
        photo_url: photoUrl,
        is_active: isActive,
      });
      setBarberId(saved.id);
      setSavedMsg(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el perfil.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="lv-card p-10 text-center text-sm text-brand-charcoal">
        Cargando perfil del barbero...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-brand-carbon">Barbero</h1>
        <p className="mt-1 text-sm text-brand-charcoal">
          Administra la información profesional que se muestra en la sección pública «Conoce a tu
          Barbero».
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          {error}
        </div>
      )}

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          Perfil del barbero actualizado correctamente.
        </div>
      )}

      <form onSubmit={handleSubmit} className="lv-card grid gap-6 p-6 lg:grid-cols-12">
        <div className="flex flex-col items-center gap-4 lg:col-span-4">
          <div className="aspect-[4/4.5] w-full max-w-[240px] overflow-hidden rounded-2xl border border-brand-beige bg-brand-warm">
            {photoUrl ? (
              <img src={photoUrl} alt={fullName || 'Barbero'} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-brand-sandAccent">
                <User className="h-14 w-14 opacity-60" />
              </div>
            )}
          </div>

          <label className="lv-btn-outline cursor-pointer px-4 py-2 text-xs">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? 'Subiendo...' : 'Subir fotografía'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
          </label>
        </div>

        <div className="space-y-4 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="lv-label">Nombre completo *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nombre del barbero"
                className="lv-input"
              />
            </div>
            <div>
              <label className="lv-label">Especialidad</label>
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Ej. Master Barber · Cortes de precisión"
                className="lv-input"
              />
            </div>
          </div>

          <div>
            <label className="lv-label">Descripción profesional</label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Trayectoria, estilo de trabajo y enfoque de atención a domicilio..."
              className="lv-input"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="lv-label">Años de experiencia</label>
              <input
                type="number"
                min={0}
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className="lv-input"
              />
            </div>
            <div>
              <label className="lv-label">Teléfono de contacto</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="lv-input"
              />
            </div>
            <div>
              <label className="lv-label">Instagram</label>
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="@legacyvision"
                className="lv-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
              <label className="lv-label">URL de fotografía</label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://..."
                className="lv-input"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-brand-carbon">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-brand-sandAccent"
            />
            Visible en el sitio público
          </label>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className="lv-btn-primary px-6 py-2.5 text-xs">
              {saving ? 'Guardando...' : 'Guardar perfil'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

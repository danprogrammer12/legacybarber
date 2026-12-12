import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { SupabaseNotice } from '@/components/common/SupabaseNotice';
import { useAuth } from '@/contexts/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase';

export function AdminLoginPage() {
  const { isAuthorizedStaff, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthorizedStaff) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    setSubmitting(true);
    const identifier = email.trim().includes('@')
      ? email.trim()
      : `${email.trim().toLowerCase()}@legacyvision.co`;
    const res = await signIn(identifier, password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    navigate(from, { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-warm px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-charcoal transition-colors hover:text-brand-carbon"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al sitio público
          </Link>
        </div>

        <div className="lv-card p-7 sm:p-9">
          <div className="flex flex-col items-center text-center">
            <BrandLogo variant="dark" layout="stacked" />
            <h1 className="mt-6 font-serif text-2xl font-semibold text-brand-carbon">
              Acceso al Sistema
            </h1>
            <p className="mt-1 text-xs text-brand-charcoal">
              Gestiona tus citas, clientes, servicios y configuración.
            </p>
          </div>

          {!isSupabaseConfigured ? (
            <div className="mt-6">
              <SupabaseNotice
                title="Autenticación pendiente de Supabase"
                message="Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env y crea tu usuario administrador en Supabase Auth."
              />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label htmlFor="admin-email" className="lv-label">
                  Usuario o correo electrónico
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-silver" />
                  <input
                    id="admin-email"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dilan o dilan@legacyvision.co"
                    autoComplete="username"
                    className="lv-input pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="lv-label">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-silver" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="lv-input pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-silver hover:text-brand-carbon"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="lv-btn-primary mt-2 w-full py-3"
              >
                {submitting ? 'Verificando acceso...' : 'Iniciar Sesión'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

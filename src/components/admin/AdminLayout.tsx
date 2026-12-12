import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Camera,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Scissors,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { useAuth } from '@/contexts/AuthContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/citas', label: 'Citas', icon: Calendar, end: false },
  { to: '/admin/servicios', label: 'Servicios', icon: Scissors, end: false },
  { to: '/admin/clientes', label: 'Clientes', icon: Users, end: false },
  { to: '/admin/barbero', label: 'Barbero', icon: UserCheck, end: false },
  { to: '/admin/galeria', label: 'Galería', icon: Camera, end: false },
  { to: '/admin/configuracion', label: 'Configuración', icon: Settings, end: false },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const initials = (profile?.full_name || 'LV')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-brand-carbon text-brand-warm">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <BrandLogo variant="light" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-brand-silver hover:bg-white/10 hover:text-brand-warm lg:hidden"
          aria-label="Cerrar navegación"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Menú administrativo">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-sandAccent text-brand-warm shadow-sm'
                    : 'text-brand-silver hover:bg-white/5 hover:text-brand-warm'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-brand-silver transition-colors hover:bg-white/5 hover:text-brand-warm"
        >
          <LogOut className="h-4 w-4" />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-brand-warm text-brand-carbon">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-brand-carbon/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-brand-beige bg-brand-warm/95 px-4 py-3.5 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-brand-beige bg-white p-2 text-brand-carbon lg:hidden"
              aria-label="Abrir navegación"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-sandAccent">
              Panel Administrativo
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-beige bg-white px-3.5 py-1.5 text-xs font-medium text-brand-charcoal transition-colors hover:border-brand-sandDark hover:text-brand-carbon"
            >
              Sitio público
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-brand-carbon">
                  {profile?.full_name ?? 'Administrador'}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-brand-silver">
                  {profile?.role === 'admin' ? 'Administrador' : 'Barbero'}
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-sandAccent text-xs font-bold text-brand-warm">
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

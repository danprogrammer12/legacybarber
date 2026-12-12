import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, Menu, X } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import type { BusinessSettings } from '@/types/database';

interface NavbarProps {
  settings?: BusinessSettings | null;
}

const NAV_LINKS = [
  { label: 'Inicio', href: '/#inicio' },
  { label: 'Servicios', href: '/#servicios' },
  { label: 'Barbero', href: '/#barbero' },
  { label: 'Galería', href: '/#galeria' },
  { label: 'Contacto', href: '/#contacto' },
];

export function Navbar({ settings }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isBookingPage = location.pathname === '/reservar';

  return (
    <header className="sticky top-0 z-40 border-b border-brand-beige/80 bg-brand-warm/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="focus:outline-none" aria-label="Ir al inicio de LEGACY VISION">
          <BrandLogo
            variant="dark"
            logoUrl={settings?.logo_url}
            businessName={settings?.business_name ?? 'LEGACY VISION'}
          />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navegación principal">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-brand-charcoal transition-colors hover:text-brand-carbon"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/reservar"
            className={
              isBookingPage
                ? 'lv-btn-primary px-5 py-2.5 text-xs'
                : 'lv-btn-sand px-5 py-2.5 text-xs'
            }
          >
            <Calendar className="h-4 w-4" />
            Reservar Cita
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-brand-beige p-2 text-brand-carbon transition-colors hover:bg-brand-beige/50 md:hidden"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-brand-beige bg-brand-warm px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Navegación móvil">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-brand-charcoal transition-colors hover:bg-brand-beige/50 hover:text-brand-carbon"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/reservar"
              onClick={() => setOpen(false)}
              className="lv-btn-primary mt-2 w-full justify-center"
            >
              <Calendar className="h-4 w-4" />
              Reservar Cita
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

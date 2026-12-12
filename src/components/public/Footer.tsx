import { Link } from 'react-router-dom';
import { Instagram, Lock, Mail, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import type { BusinessSettings } from '@/types/database';

interface FooterProps {
  settings?: BusinessSettings | null;
}

export function Footer({ settings }: FooterProps) {
  const year = new Date().getFullYear();
  const businessName = settings?.business_name ?? 'LEGACY VISION';

  return (
    <footer className="relative overflow-hidden bg-brand-carbon text-brand-warm">
      {/* Marca de agua geométrica del diamante en el borde derecho */}
      <svg
        aria-hidden="true"
        viewBox="0 0 64 56"
        fill="none"
        className="pointer-events-none absolute -right-8 top-4 h-56 w-56 text-white/[0.04]"
      >
        <polygon points="16,4 48,4 60,18 32,52 4,18" stroke="currentColor" strokeWidth="1.5" />
        <polyline points="4,18 60,18" stroke="currentColor" strokeWidth="1.2" />
        <polyline points="16,4 22,18 32,52 42,18 48,4" stroke="currentColor" strokeWidth="1" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="flex flex-col items-start md:col-span-4">
            <BrandLogo
              variant="light"
              layout="stacked"
              logoUrl={settings?.logo_url}
              businessName={businessName}
            />
          </div>

          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand-sand">
              Enlaces
            </h3>
            <ul className="mt-4 space-y-2 text-xs text-brand-silver">
              <li>
                <a href="/#inicio" className="transition-colors hover:text-brand-warm">
                  Inicio
                </a>
              </li>
              <li>
                <a href="/#servicios" className="transition-colors hover:text-brand-warm">
                  Servicios
                </a>
              </li>
              <li>
                <a href="/#disponibilidad" className="transition-colors hover:text-brand-warm">
                  Calendario
                </a>
              </li>
              <li>
                <a href="/#barbero" className="transition-colors hover:text-brand-warm">
                  Barbero
                </a>
              </li>
              <li>
                <a href="/#galeria" className="transition-colors hover:text-brand-warm">
                  Galería
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand-sand">
              Contacto
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-brand-silver">
              {settings?.whatsapp && (
                <li className="flex items-center gap-2">
                  <MessageCircle className="h-3.5 w-3.5 text-brand-sand" />
                  <span>{settings.whatsapp}</span>
                </li>
              )}
              {settings?.contact_phone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-brand-sand" />
                  <span>{settings.contact_phone}</span>
                </li>
              )}
              {settings?.instagram_url && (
                <li className="flex items-center gap-2">
                  <Instagram className="h-3.5 w-3.5 text-brand-sand" />
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand-warm"
                  >
                    Instagram oficial
                  </a>
                </li>
              )}
              {settings?.contact_email && (
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-brand-sand" />
                  <span>{settings.contact_email}</span>
                </li>
              )}
              <li className="pt-1">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-brand-sand transition-colors hover:text-brand-warm"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Acceso administrativo
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-brand-silver sm:flex-row">
          <p>
            © {year} {businessName}. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-5">
            <span>Términos y condiciones</span>
            <span>·</span>
            <span>Política de privacidad</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { Link } from 'react-router-dom';
import { Calendar, Instagram, Mail, MessageCircle, Phone } from 'lucide-react';
import type { BusinessSettings } from '@/types/database';

interface ContactSectionProps {
  settings?: BusinessSettings | null;
}

export function ContactSection({ settings }: ContactSectionProps) {
  const whatsappClean = settings?.whatsapp?.replace(/[^\d]/g, '') ?? '';
  const whatsappHref = whatsappClean
    ? `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
        'Hola LEGACY VISION, me gustaría recibir información sobre sus servicios a domicilio.',
      )}`
    : null;

  const hasChannels = Boolean(
    whatsappHref || settings?.instagram_url || settings?.contact_phone || settings?.contact_email,
  );

  return (
    <section id="contacto" className="bg-gradient-to-r from-[#ECE4D9] via-[#E5DACB] to-[#DDD0BC]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-brand-carbon sm:text-3xl">
              Agenda tu próxima experiencia
            </h2>
            <p className="mt-1.5 text-sm text-brand-charcoal">
              Tu estilo, en la comodidad de tu espacio.
            </p>

            {hasChannels && (
              <div className="mt-4 flex flex-wrap gap-2.5">
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-carbon/15 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-brand-carbon transition-colors hover:bg-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-brand-sandAccent" />
                    WhatsApp
                  </a>
                )}
                {settings?.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-carbon/15 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-brand-carbon transition-colors hover:bg-white"
                  >
                    <Instagram className="h-3.5 w-3.5 text-brand-sandAccent" />
                    Instagram
                  </a>
                )}
                {settings?.contact_phone && (
                  <a
                    href={`tel:${settings.contact_phone}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-carbon/15 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-brand-carbon transition-colors hover:bg-white"
                  >
                    <Phone className="h-3.5 w-3.5 text-brand-sandAccent" />
                    {settings.contact_phone}
                  </a>
                )}
                {settings?.contact_email && (
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-carbon/15 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-brand-carbon transition-colors hover:bg-white"
                  >
                    <Mail className="h-3.5 w-3.5 text-brand-sandAccent" />
                    {settings.contact_email}
                  </a>
                )}
              </div>
            )}
          </div>

          <Link
            to="/reservar"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full bg-brand-carbon px-8 py-3.5 text-sm font-medium text-brand-warm shadow-soft transition-all hover:bg-brand-charcoal"
          >
            <Calendar className="h-4 w-4 text-brand-sand" />
            Reservar Cita
          </Link>
        </div>
      </div>
    </section>
  );
}

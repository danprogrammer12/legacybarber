import { Award, Instagram, Mail, Phone, User } from 'lucide-react';
import type { Barber } from '@/types/database';

interface BarberSectionProps {
  barbers: Barber[];
  loading: boolean;
}

export function BarberSection({ barbers, loading }: BarberSectionProps) {
  return (
    <section id="barbero" className="border-y border-brand-beige/70 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-sandAccent">
            Profesional
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-brand-carbon sm:text-4xl">
            Conoce a tu Barbero
          </h2>
          <p className="mt-3 text-sm text-brand-charcoal sm:text-base">
            Precisión técnica, atención personalizada y estándar de barbería de autor en tu propio
            espacio.
          </p>
        </div>

        <div className="mt-12">
          {loading ? (
            <div className="mx-auto h-64 max-w-4xl animate-pulse rounded-3xl border border-brand-beige bg-brand-warm" />
          ) : barbers.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-brand-beige bg-brand-warm/60 p-8 text-center">
              <User className="mx-auto h-8 w-8 text-brand-sandAccent" />
              <p className="mt-3 text-sm font-medium text-brand-carbon">
                Perfil profesional administrable desde el dashboard.
              </p>
              <p className="mt-1 text-xs text-brand-charcoal">
                Configura el nombre, fotografía, experiencia y biografía del barbero en el panel
                administrativo.
              </p>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-1">
              {barbers.map((barber) => (
                <div
                  key={barber.id}
                  className="mx-auto grid max-w-5xl items-center gap-8 overflow-hidden rounded-3xl border border-brand-beige bg-brand-warm p-6 shadow-soft sm:p-8 lg:grid-cols-12"
                >
                  <div className="lg:col-span-5">
                    <div className="aspect-[4/4.3] overflow-hidden rounded-2xl border border-brand-beige bg-brand-beige/40">
                      {barber.photo_url ? (
                        <img
                          src={barber.photo_url}
                          alt={barber.full_name}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-brand-sandAccent">
                          <User className="h-16 w-16 opacity-60" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {barber.specialty && (
                        <span className="rounded-full bg-brand-beige px-3 py-1 text-xs font-semibold text-brand-sandAccent">
                          {barber.specialty}
                        </span>
                      )}
                      {barber.experience_years !== null && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-brand-beige bg-white px-3 py-1 text-xs font-medium text-brand-charcoal">
                          <Award className="h-3.5 w-3.5 text-brand-sandAccent" />
                          {barber.experience_years} años de experiencia
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-serif text-3xl font-semibold text-brand-carbon">
                      {barber.full_name}
                    </h3>

                    {barber.bio && (
                      <p className="mt-4 text-sm leading-relaxed text-brand-charcoal sm:text-base">
                        {barber.bio}
                      </p>
                    )}

                    <div className="mt-6 flex flex-wrap gap-3 border-t border-brand-beige pt-5">
                      {barber.phone && (
                        <a
                          href={`tel:${barber.phone}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-brand-beige bg-white px-3.5 py-2 text-xs font-medium text-brand-carbon hover:border-brand-sandDark"
                        >
                          <Phone className="h-3.5 w-3.5 text-brand-sandAccent" />
                          {barber.phone}
                        </a>
                      )}
                      {barber.email && (
                        <a
                          href={`mailto:${barber.email}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-brand-beige bg-white px-3.5 py-2 text-xs font-medium text-brand-carbon hover:border-brand-sandDark"
                        >
                          <Mail className="h-3.5 w-3.5 text-brand-sandAccent" />
                          {barber.email}
                        </a>
                      )}
                      {barber.instagram && (
                        <a
                          href={
                            barber.instagram.startsWith('http')
                              ? barber.instagram
                              : `https://instagram.com/${barber.instagram.replace(/^@/, '')}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-brand-beige bg-white px-3.5 py-2 text-xs font-medium text-brand-carbon hover:border-brand-sandDark"
                        >
                          <Instagram className="h-3.5 w-3.5 text-brand-sandAccent" />
                          {barber.instagram}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

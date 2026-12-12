import { Link } from 'react-router-dom';
import { Clock, Scissors } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';
import { SupabaseNotice } from '@/components/common/SupabaseNotice';
import type { Service } from '@/types/database';

interface ServicesSectionProps {
  services: Service[];
  loading: boolean;
  error: string | null;
}

const FALLBACK_SERVICE_IMAGE =
  'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80';

function formatPriceShort(amount: number): string {
  return (
    '$ ' +
    new Intl.NumberFormat('es-CO', {
      maximumFractionDigits: 0,
    }).format(amount)
  );
}

export function ServicesSection({ services, loading, error }: ServicesSectionProps) {
  return (
    <section id="servicios" className="bg-[#FAF9F6] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-sandAccent">
            Servicios
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-brand-carbon sm:text-4xl">
            Nuestros Servicios
          </h2>
        </div>

        <div className="mt-12">
          {!isSupabaseConfigured ? (
            <div className="mx-auto max-w-2xl">
              <SupabaseNotice title="Catálogo dinámico conectado a Supabase" />
            </div>
          ) : loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-2xl border border-brand-beige bg-white/70"
                />
              ))}
            </div>
          ) : error ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-5 text-center text-sm text-red-700">
              No fue posible cargar los servicios: {error}
            </div>
          ) : services.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-brand-beige bg-white p-8 text-center">
              <Scissors className="mx-auto h-8 w-8 text-brand-sandAccent" />
              <p className="mt-3 text-sm font-medium text-brand-carbon">
                Aún no hay servicios activos publicados.
              </p>
              <p className="mt-1 text-xs text-brand-charcoal">
                Agrega o activa servicios desde el panel administrativo para mostrarlos aquí.
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-6 ${
                services.length === 1
                  ? 'mx-auto max-w-sm grid-cols-1'
                  : services.length === 2
                    ? 'mx-auto max-w-2xl sm:grid-cols-2'
                    : services.length === 3
                      ? 'sm:grid-cols-2 lg:grid-cols-3'
                      : 'sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {services.map((service) => (
                <Link
                  key={service.id}
                  to={`/reservar?servicio=${service.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-brand-beige/90 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-sand hover:shadow-elevated"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-brand-beige/40">
                    <img
                      src={service.image_url || FALLBACK_SERVICE_IMAGE}
                      alt={service.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-serif text-lg font-semibold text-brand-carbon transition-colors group-hover:text-brand-sandAccent">
                      {service.name}
                    </h3>

                    {service.description && (
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-brand-charcoal/80">
                        {service.description}
                      </p>
                    )}

                    <div className="mt-5 flex items-center justify-between border-t border-brand-beige/70 pt-3.5">
                      <span className="text-base font-bold text-brand-carbon">
                        {formatPriceShort(service.price_cop)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-brand-charcoal/75">
                        <Clock className="h-3.5 w-3.5 text-brand-sandAccent" />
                        {service.duration_minutes} min
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

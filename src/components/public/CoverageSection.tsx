import { MapPin, Truck } from 'lucide-react';
import type { ServiceZone } from '@/types/database';

interface CoverageSectionProps {
  zones: ServiceZone[];
  loading: boolean;
}

const COVERAGE_IMAGE_URL =
  'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1300&q=85';

export function CoverageSection({ zones, loading }: CoverageSectionProps) {
  const zoneNames = zones.map((z) => z.city_name).join(', ');

  return (
    <section className="overflow-hidden border-y border-brand-beige/70 bg-white">
      <div className="mx-auto grid max-w-[1440px] items-stretch lg:grid-cols-12">
        <div className="relative min-h-[260px] sm:min-h-[340px] lg:col-span-5">
          <img
            src={COVERAGE_IMAGE_URL}
            alt="Equipo móvil de barbería premium LEGACY VISION"
            className="h-full w-full object-cover object-center"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand-carbon/20 via-transparent to-white/15" />
        </div>

        <div className="flex flex-col justify-center px-5 py-12 sm:px-10 md:py-16 lg:col-span-7 lg:px-16 xl:px-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-sandAccent">
            Cobertura
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-brand-carbon sm:text-4xl">
            Zonas de Atención
          </h2>

          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-brand-charcoal">
            <MapPin className="h-4 w-4 shrink-0 text-[#8C6F4E]" />
            <span>
              {loading
                ? 'Cargando zonas habilitadas...'
                : zones.length > 0
                  ? `${zoneNames} y área de cobertura`
                  : 'Servicio exclusivo a domicilio en zonas habilitadas'}
            </span>
          </div>

          <div className="mt-6 flex items-center gap-3.5 rounded-2xl bg-[#EFE8DF] px-5 py-4 text-xs text-brand-charcoal sm:text-sm">
            <Truck className="h-5 w-5 shrink-0 stroke-[1.6] text-[#8C6F4E]" />
            {loading ? (
              <span>Consultando cobertura disponible...</span>
            ) : zones.length > 0 ? (
              <span>
                Servicio a domicilio disponible en:{' '}
                <strong className="font-semibold text-brand-carbon">{zoneNames}</strong>. Al
                reservar puedes escribir libremente tu barrio y dirección.
              </span>
            ) : (
              <span>
                Las ciudades habilitadas se administran desde el panel administrativo en{' '}
                <strong className="font-semibold text-brand-carbon">
                  Configuración → Zonas de Atención
                </strong>
                .
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

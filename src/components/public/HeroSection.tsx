import { Link } from 'react-router-dom';
import { Award, Calendar, Clock, Home } from 'lucide-react';
import type { BusinessSettings } from '@/types/database';

interface HeroSectionProps {
  settings?: BusinessSettings | null;
}

const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1600&q=85';

export function HeroSection({ settings }: HeroSectionProps) {
  const businessName = settings?.business_name ?? 'LEGACY VISION';

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[#F4F0E9]"
    >
      {/* Fondo diagonal decorativo en escritorio */}
      <div className="relative mx-auto max-w-[1440px] lg:grid lg:min-h-[600px] lg:grid-cols-12">
        {/* Columna izquierda: tipografía y CTAs */}
        <div className="relative z-10 flex flex-col justify-center px-5 py-12 sm:px-8 md:py-16 lg:col-span-6 lg:py-20 lg:pl-16 lg:pr-8 xl:pl-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-brand-sandAccent">
            {businessName}
          </p>

          <h1 className="mt-4 font-serif text-[2.55rem] font-semibold leading-[1.06] tracking-tight text-brand-carbon sm:text-5xl lg:text-[3.5rem]">
            Barbería Premium
            <span className="mt-1 block italic font-medium text-[#8C6F4E]">
              a Domicilio
            </span>
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-brand-charcoal/90 sm:text-[17px]">
            Llevamos precisión, estilo y exclusividad hasta donde estés.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/reservar"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-brand-carbon px-7 py-3.5 text-sm font-medium text-brand-warm shadow-soft transition-all hover:bg-brand-charcoal"
            >
              <Calendar className="h-4 w-4 text-brand-sand" />
              Reservar Experiencia
            </Link>
            <a
              href="#servicios"
              className="inline-flex items-center justify-center rounded-full border border-brand-charcoal/30 bg-transparent px-7 py-3.5 text-sm font-medium text-brand-carbon transition-all hover:border-brand-carbon hover:bg-white/60"
            >
              Ver Servicios
            </a>
          </div>

          <div className="mt-11 grid max-w-md grid-cols-3 gap-4 border-t border-brand-sand/40 pt-7">
            <div className="flex items-center gap-2.5">
              <Home className="h-5 w-5 shrink-0 stroke-[1.6] text-[#8C6F4E]" />
              <span className="text-xs font-medium leading-tight text-brand-charcoal">
                Servicio
                <br />a domicilio
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Award className="h-5 w-5 shrink-0 stroke-[1.6] text-[#8C6F4E]" />
              <span className="text-xs font-medium leading-tight text-brand-charcoal">
                Calidad
                <br />
                premium
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 shrink-0 stroke-[1.6] text-[#8C6F4E]" />
              <span className="text-xs font-medium leading-tight text-brand-charcoal">
                Atención
                <br />
                personalizada
              </span>
            </div>
          </div>
        </div>

        {/* Columna derecha: retrato full-bleed con corte geométrico diagonal fiel al mockup */}
        <div className="relative min-h-[340px] sm:min-h-[420px] lg:col-span-6 lg:min-h-full">
          {/* Cinta arena diagonal decorativa */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-10 z-10 hidden w-28 bg-[#DFD2BE] lg:block"
            style={{
              clipPath: 'polygon(52% 0, 100% 0, 48% 50%, 100% 100%, 52% 100%, 0 50%)',
            }}
          />

          <div
            className="relative h-full w-full overflow-hidden lg:[clip-path:polygon(13%_0,100%_0,100%_100%,13%_100%,0%_50%)]"
          >
            <img
              src={HERO_IMAGE_URL}
              alt="Corte masculino de precisión — LEGACY VISION Barbería Premium a Domicilio"
              className="h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-carbon/20 via-transparent to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}

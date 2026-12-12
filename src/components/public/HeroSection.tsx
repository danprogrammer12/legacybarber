import { Link } from 'react-router-dom';
import { Award, Calendar, Clock, Home } from 'lucide-react';
import type { BusinessSettings } from '@/types/database';

interface HeroSectionProps {
  settings?: BusinessSettings | null;
}

const HERO_VIDEO_URL = '/videos/hero-barber.mp4';
const HERO_POSTER_URL = '/images/hero-barber-3d.jpg';

export function HeroSection({ settings }: HeroSectionProps) {
  const businessName = settings?.business_name ?? 'LEGACY VISION';

  return (
    <section id="inicio" className="relative w-full overflow-hidden bg-[#F4F0E9]">
      <div className="relative grid w-full lg:min-h-[640px] lg:grid-cols-12">
        {/* Columna izquierda: tipografía y CTAs aprovechando el ancho completo */}
        <div className="relative z-10 flex flex-col justify-center px-5 py-12 sm:px-8 md:py-16 lg:col-span-5 lg:py-20 lg:pl-14 lg:pr-6 xl:pl-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-brand-sandAccent">
            {businessName}
          </p>

          <h1 className="mt-4 font-serif text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-brand-carbon sm:text-5xl xl:text-[3.85rem]">
            Barbería Premium
            <span className="mt-1 block italic font-medium text-[#8C6F4E]">
              a Domicilio
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-brand-charcoal/90 sm:text-lg">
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

          <div className="mt-11 grid max-w-lg grid-cols-3 gap-4 border-t border-brand-sand/40 pt-7">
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

        {/* Columna derecha: video en bucle de barbero motilando de borde a borde */}
        <div className="group relative min-h-[380px] sm:min-h-[460px] lg:col-span-7 lg:min-h-full">
          {/* Cinta diagonal arena */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-9 z-10 hidden w-28 bg-[#DFD2BE] lg:block"
            style={{
              clipPath: 'polygon(52% 0, 100% 0, 48% 50%, 100% 100%, 52% 100%, 0 50%)',
            }}
          />

          <div className="relative h-full w-full overflow-hidden lg:[clip-path:polygon(10%_0,100%_0,100%_100%,10%_100%,0%_50%)]">
            <video
              src={HERO_VIDEO_URL}
              poster={HERO_POSTER_URL}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              aria-label="Barbero profesional realizando un corte de precisión — LEGACY VISION"
              className="h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-brand-carbon/20 via-transparent to-brand-sand/10" />
          </div>
        </div>
      </div>
    </section>
  );
}

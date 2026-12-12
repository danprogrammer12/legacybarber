import { Fragment } from 'react';
import { CalendarCheck2, ChevronRight, Home, MapPin, Scissors } from 'lucide-react';

const STEPS = [
  {
    number: '1',
    title: 'Selecciona tu servicio',
    description: 'Elige el servicio ideal para tu estilo.',
    icon: Scissors,
  },
  {
    number: '2',
    title: 'Agenda tu cita',
    description: 'Escoge fecha y hora disponible.',
    icon: CalendarCheck2,
  },
  {
    number: '3',
    title: 'Indica tu ubicación',
    description: 'Te visitamos en el lugar que nos indiques.',
    icon: MapPin,
  },
  {
    number: '4',
    title: 'Disfruta tu corte',
    description: 'Recibe un servicio profesional y premium.',
    icon: Home,
  },
];

export function HowItWorksSection() {
  return (
    <section className="relative overflow-hidden bg-brand-carbon py-14 text-brand-warm sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 50%, #D8C6AA 0%, transparent 45%), radial-gradient(circle at 80% 50%, #D8C6AA 0%, transparent 45%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <h2 className="font-serif text-2xl font-semibold leading-snug text-brand-warm sm:text-3xl">
              ¿Cómo funciona el servicio a domicilio?
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-9 lg:flex lg:items-center lg:justify-between lg:gap-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <Fragment key={step.number}>
                  <div className="flex flex-col items-center text-center lg:flex-1">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-brand-sand/50 bg-white/[0.04] text-brand-sand">
                      <Icon className="h-5 w-5 stroke-[1.6]" />
                    </div>
                    <h3 className="mt-3.5 text-sm font-semibold text-brand-warm">
                      {step.number}. {step.title}
                    </h3>
                    <p className="mt-1 max-w-[190px] text-xs leading-relaxed text-brand-silver">
                      {step.description}
                    </p>
                  </div>

                  {index < STEPS.length - 1 && (
                    <ChevronRight
                      aria-hidden="true"
                      className="hidden h-5 w-5 shrink-0 text-brand-sand/45 lg:block"
                    />
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

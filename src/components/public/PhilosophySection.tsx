const PHILOSOPHY_IMAGE_URL =
  'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1400&q=85';

export function PhilosophySection() {
  return (
    <section className="overflow-hidden border-y border-brand-beige/80 bg-[#FAF9F6]">
      <div className="mx-auto grid max-w-[1440px] items-stretch lg:grid-cols-12">
        <div className="relative min-h-[280px] sm:min-h-[360px] lg:col-span-5">
          <img
            src={PHILOSOPHY_IMAGE_URL}
            alt="Herramientas profesionales de barbería de precisión LEGACY VISION"
            className="h-full w-full object-cover object-center"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand-carbon/15 via-transparent to-[#FAF9F6]/20" />
        </div>

        <div className="flex flex-col justify-center px-5 py-14 sm:px-10 md:py-20 lg:col-span-7 lg:px-16 xl:px-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-sandAccent">
            Nuestra filosofía
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold leading-[1.15] text-brand-carbon sm:text-4xl lg:text-[2.6rem]">
            Más que un corte,
            <span className="mt-1 block">
              una <span className="italic font-medium text-[#8C6F4E]">experiencia</span>
            </span>
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-brand-charcoal sm:text-base">
            En <strong className="font-semibold text-brand-carbon">Legacy Vision</strong> creemos
            que el estilo es una extensión de tu identidad. Por eso, ofrecemos un servicio
            profesional, cómodo y exclusivo, diseñado para ti y realizado en la comodidad de tu
            espacio.
          </p>
          <div className="mt-7 h-px w-20 bg-brand-sand" />
        </div>
      </div>
    </section>
  );
}

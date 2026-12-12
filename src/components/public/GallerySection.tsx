import { Camera } from 'lucide-react';
import type { GalleryItem } from '@/types/database';

interface GallerySectionProps {
  items: GalleryItem[];
  loading: boolean;
}

export function GallerySection({ items, loading }: GallerySectionProps) {
  return (
    <section id="galeria" className="bg-brand-warm py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-sandAccent">
            Portafolio
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-brand-carbon sm:text-4xl">
            Galería de Trabajos
          </h2>
          <p className="mt-3 text-sm text-brand-charcoal sm:text-base">
            Acabados limpios, degradados de precisión y detalle artesanal en cada servicio.
          </p>
        </div>

        <div className="mt-12">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="aspect-square animate-pulse rounded-2xl border border-brand-beige bg-white/70"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-brand-beige bg-white p-8 text-center">
              <Camera className="mx-auto h-8 w-8 text-brand-sandAccent" />
              <p className="mt-3 text-sm font-medium text-brand-carbon">
                Aún no hay fotografías publicadas en la galería.
              </p>
              <p className="mt-1 text-xs text-brand-charcoal">
                Publica trabajos realizados desde el panel administrativo para exhibirlos en esta
                sección.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((item) => (
                <figure
                  key={item.id}
                  className="group relative overflow-hidden rounded-2xl border border-brand-beige bg-white shadow-card"
                >
                  <div className="aspect-[4/4.5] overflow-hidden">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-carbon/85 via-brand-carbon/40 to-transparent p-4 text-brand-warm">
                    {item.category && (
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-sand">
                        {item.category}
                      </p>
                    )}
                    <p className="mt-0.5 text-sm font-medium">{item.title}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

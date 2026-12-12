import { useEffect, useState } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase';
import { fetchPublicSiteData, type PublicSiteData } from '@/services/publicApi';
import { Navbar } from '@/components/public/Navbar';
import { HeroSection } from '@/components/public/HeroSection';
import { PhilosophySection } from '@/components/public/PhilosophySection';
import { ServicesSection } from '@/components/public/ServicesSection';
import { AvailabilityCalendarSection } from '@/components/public/AvailabilityCalendarSection';
import { BarberSection } from '@/components/public/BarberSection';
import { GallerySection } from '@/components/public/GallerySection';
import { HowItWorksSection } from '@/components/public/HowItWorksSection';
import { CoverageSection } from '@/components/public/CoverageSection';
import { ContactSection } from '@/components/public/ContactSection';
import { Footer } from '@/components/public/Footer';

const EMPTY_DATA: PublicSiteData = {
  settings: null,
  services: [],
  barbers: [],
  zones: [],
  gallery: [],
  hours: [],
  daysOff: [],
};

export function LandingPage() {
  const [data, setData] = useState<PublicSiteData>(EMPTY_DATA);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let active = true;
    fetchPublicSiteData()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Error al cargar los datos.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-brand-warm text-brand-carbon">
      <Navbar settings={data.settings} />
      <main>
        <HeroSection settings={data.settings} />
        <PhilosophySection />
        <ServicesSection services={data.services} loading={loading} error={error} />
        <HowItWorksSection />
        <AvailabilityCalendarSection
          services={data.services}
          hours={data.hours}
          daysOff={data.daysOff}
          loading={loading}
        />
        <CoverageSection zones={data.zones} loading={loading} />
        <BarberSection barbers={data.barbers} loading={loading} />
        <GallerySection items={data.gallery} loading={loading} />
        <ContactSection settings={data.settings} />
      </main>
      <Footer settings={data.settings} />
    </div>
  );
}

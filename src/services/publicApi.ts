import { requireSupabase } from '@/lib/supabase';
import type {
  AvailableSlot,
  Barber,
  BookingConfirmation,
  BusinessDayOff,
  BusinessHour,
  BusinessSettings,
  CreateBookingPayload,
  GalleryItem,
  Service,
  ServiceZone,
} from '@/types/database';

export interface PublicSiteData {
  settings: BusinessSettings | null;
  services: Service[];
  barbers: Barber[];
  zones: ServiceZone[];
  gallery: GalleryItem[];
  hours: BusinessHour[];
  daysOff: BusinessDayOff[];
}

export async function fetchPublicSiteData(): Promise<PublicSiteData> {
  const supabase = requireSupabase();

  const [settingsRes, servicesRes, barbersRes, zonesRes, galleryRes, hoursRes, daysOffRes] =
    await Promise.all([
      supabase.from('business_settings').select('*').eq('id', 1).maybeSingle(),
      supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true }),
      supabase
        .from('barbers')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true }),
      supabase
        .from('service_zones')
        .select('*')
        .eq('is_active', true)
        .order('city_name', { ascending: true }),
      supabase
        .from('gallery_items')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
      supabase.from('business_hours').select('*').order('day_of_week', { ascending: true }),
      supabase.from('business_days_off').select('*').order('off_date', { ascending: true }),
    ]);

  const firstError =
    settingsRes.error ??
    servicesRes.error ??
    barbersRes.error ??
    zonesRes.error ??
    galleryRes.error ??
    hoursRes.error ??
    daysOffRes.error;

  if (firstError) {
    throw new Error(firstError.message);
  }

  return {
    settings: (settingsRes.data as BusinessSettings | null) ?? null,
    services: (servicesRes.data as Service[]) ?? [],
    barbers: (barbersRes.data as Barber[]) ?? [],
    zones: (zonesRes.data as ServiceZone[]) ?? [],
    gallery: (galleryRes.data as GalleryItem[]) ?? [],
    hours: (hoursRes.data as BusinessHour[]) ?? [],
    daysOff: (daysOffRes.data as BusinessDayOff[]) ?? [],
  };
}

export async function fetchAvailableSlots(
  dateISO: string,
  serviceId: string,
): Promise<AvailableSlot[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase.rpc('get_available_slots', {
    p_date: dateISO,
    p_service_id: serviceId,
  });

  if (error) {
    throw new Error(error.message);
  }

  return (data as AvailableSlot[]) ?? [];
}

export async function createPublicBooking(
  payload: CreateBookingPayload,
): Promise<BookingConfirmation> {
  const supabase = requireSupabase();
  const { data, error } = await supabase.rpc('create_public_booking', {
    p_service_id: payload.service_id,
    p_appointment_date: payload.appointment_date,
    p_start_time: `${payload.start_time}:00`,
    p_zone_id: payload.zone_id,
    p_neighborhood: payload.neighborhood?.trim() || null,
    p_full_address: payload.full_address.trim(),
    p_property_type: payload.property_type,
    p_unit_details: payload.unit_details?.trim() || null,
    p_arrival_references: payload.arrival_references?.trim() || null,
    p_access_instructions: payload.access_instructions?.trim() || null,
    p_client_full_name: payload.client_full_name.trim(),
    p_client_phone: payload.client_phone.trim(),
    p_client_email: payload.client_email?.trim() || null,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data as BookingConfirmation;
}

import { normalizePhone } from '@/lib/format';
import { requireSupabase } from '@/lib/supabase';
import type {
  Appointment,
  AppointmentStatus,
  Barber,
  BusinessDayOff,
  BusinessHour,
  BusinessSettings,
  Client,
  GalleryItem,
  Service,
  ServiceZone,
} from '@/types/database';

// -----------------------------------------------------------------------------
// Appointments
// -----------------------------------------------------------------------------
export async function fetchAdminAppointments(filters?: {
  date?: string;
  status?: AppointmentStatus | 'all';
}): Promise<Appointment[]> {
  const supabase = requireSupabase();
  let query = supabase
    .from('appointments')
    .select(
      `
      *,
      client:clients(*),
      barber:barbers(*),
      address:appointment_addresses(*)
    `,
    )
    .order('appointment_date', { ascending: false })
    .order('start_time', { ascending: true });

  if (filters?.date) {
    query = query.eq('appointment_date', filters.date);
  }
  if (filters?.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return ((data ?? []) as Array<Appointment & { address?: Appointment['address'] | Appointment['address'][] }>).map(
    (row) => ({
      ...row,
      address: Array.isArray(row.address) ? row.address[0] : row.address,
    }),
  );
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus,
): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', appointmentId);
  if (error) throw new Error(error.message);
}

export async function updateAppointmentSchedule(
  appointmentId: string,
  updates: {
    appointment_date: string;
    start_time: string;
    end_time: string;
    notes?: string | null;
  },
): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('appointments')
    .update(updates)
    .eq('id', appointmentId);
  if (error) throw new Error(error.message);
}

// -----------------------------------------------------------------------------
// Clients
// -----------------------------------------------------------------------------
export async function fetchAdminClients(search?: string): Promise<Client[]> {
  const supabase = requireSupabase();
  let query = supabase.from('clients').select('*').order('created_at', { ascending: false });

  if (search && search.trim().length > 0) {
    const term = search.trim().replace(/[%_]/g, '');
    query = query.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as Client[]) ?? [];
}

export async function fetchClientAppointments(clientId: string): Promise<Appointment[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('appointments')
    .select('*, address:appointment_addresses(*)')
    .eq('client_id', clientId)
    .order('appointment_date', { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as Array<Appointment & { address?: Appointment['address'] | Appointment['address'][] }>).map(
    (row) => ({
      ...row,
      address: Array.isArray(row.address) ? row.address[0] : row.address,
    }),
  );
}

export async function upsertClient(
  payload: {
    id?: string;
    full_name: string;
    phone: string;
    email?: string | null;
    notes?: string | null;
  },
): Promise<Client> {
  const supabase = requireSupabase();
  const record = {
    full_name: payload.full_name.trim(),
    phone: payload.phone.trim(),
    phone_normalized: normalizePhone(payload.phone),
    email: payload.email?.trim() || null,
    notes: payload.notes?.trim() || null,
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from('clients')
      .update(record)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Client;
  }

  const { data, error } = await supabase.from('clients').insert(record).select().single();
  if (error) throw new Error(error.message);
  return data as Client;
}

// -----------------------------------------------------------------------------
// Services
// -----------------------------------------------------------------------------
export async function fetchAdminServices(): Promise<Service[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as Service[]) ?? [];
}

export async function saveService(payload: {
  id?: string;
  name: string;
  description?: string | null;
  price_cop: number;
  duration_minutes: number;
  image_url?: string | null;
  is_active: boolean;
  display_order?: number;
}): Promise<Service> {
  const supabase = requireSupabase();
  const record = {
    name: payload.name.trim(),
    description: payload.description?.trim() || null,
    price_cop: payload.price_cop,
    duration_minutes: payload.duration_minutes,
    image_url: payload.image_url?.trim() || null,
    is_active: payload.is_active,
    display_order: payload.display_order ?? 0,
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from('services')
      .update(record)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Service;
  }

  const { data, error } = await supabase.from('services').insert(record).select().single();
  if (error) throw new Error(error.message);
  return data as Service;
}

export async function deleteService(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('services').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// -----------------------------------------------------------------------------
// Barbers
// -----------------------------------------------------------------------------
export async function fetchAdminBarbers(): Promise<Barber[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('barbers')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as Barber[]) ?? [];
}

export async function saveBarber(payload: {
  id?: string;
  full_name: string;
  specialty?: string | null;
  bio?: string | null;
  experience_years?: number | null;
  phone?: string | null;
  email?: string | null;
  instagram?: string | null;
  photo_url?: string | null;
  is_active: boolean;
}): Promise<Barber> {
  const supabase = requireSupabase();
  const record = {
    full_name: payload.full_name.trim(),
    specialty: payload.specialty?.trim() || null,
    bio: payload.bio?.trim() || null,
    experience_years: payload.experience_years ?? null,
    phone: payload.phone?.trim() || null,
    email: payload.email?.trim() || null,
    instagram: payload.instagram?.trim() || null,
    photo_url: payload.photo_url?.trim() || null,
    is_active: payload.is_active,
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from('barbers')
      .update(record)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Barber;
  }

  const { data, error } = await supabase.from('barbers').insert(record).select().single();
  if (error) throw new Error(error.message);
  return data as Barber;
}

// -----------------------------------------------------------------------------
// Gallery
// -----------------------------------------------------------------------------
export async function fetchAdminGallery(): Promise<GalleryItem[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .order('display_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as GalleryItem[]) ?? [];
}

export async function addGalleryItem(payload: {
  title: string;
  category?: string | null;
  image_url: string;
}): Promise<GalleryItem> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('gallery_items')
    .insert({
      title: payload.title.trim(),
      category: payload.category?.trim() || null,
      image_url: payload.image_url.trim(),
      is_active: true,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as GalleryItem;
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('gallery_items').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// -----------------------------------------------------------------------------
// Settings, Hours, Days Off, Service Zones
// -----------------------------------------------------------------------------
export async function fetchBusinessSettings(): Promise<BusinessSettings> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('business_settings')
    .select('*')
    .eq('id', 1)
    .single();
  if (error) throw new Error(error.message);
  return data as BusinessSettings;
}

export async function updateBusinessSettings(
  updates: Partial<Omit<BusinessSettings, 'id' | 'updated_at'>>,
): Promise<BusinessSettings> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('business_settings')
    .update(updates)
    .eq('id', 1)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as BusinessSettings;
}

export async function fetchBusinessHours(): Promise<BusinessHour[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('business_hours')
    .select('*')
    .order('day_of_week', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as BusinessHour[]) ?? [];
}

export async function updateBusinessHour(
  id: string,
  updates: Partial<Pick<BusinessHour, 'is_day_off' | 'start_time' | 'end_time'>>,
): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('business_hours').update(updates).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchBusinessDaysOff(): Promise<BusinessDayOff[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('business_days_off')
    .select('*')
    .order('off_date', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as BusinessDayOff[]) ?? [];
}

export async function addBusinessDayOff(payload: {
  off_date: string;
  reason?: string | null;
  kind: 'special' | 'vacation' | 'blocked';
}): Promise<BusinessDayOff> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('business_days_off')
    .insert({
      off_date: payload.off_date,
      reason: payload.reason?.trim() || null,
      kind: payload.kind,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as BusinessDayOff;
}

export async function deleteBusinessDayOff(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('business_days_off').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchAdminZones(): Promise<ServiceZone[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('service_zones')
    .select('*')
    .order('city_name', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as ServiceZone[]) ?? [];
}

export async function saveServiceZone(payload: {
  id?: string;
  city_name: string;
  region?: string | null;
  notes?: string | null;
  is_active: boolean;
}): Promise<ServiceZone> {
  const supabase = requireSupabase();
  const record = {
    city_name: payload.city_name.trim(),
    region: payload.region?.trim() || null,
    notes: payload.notes?.trim() || null,
    is_active: payload.is_active,
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from('service_zones')
      .update(record)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ServiceZone;
  }

  const { data, error } = await supabase.from('service_zones').insert(record).select().single();
  if (error) throw new Error(error.message);
  return data as ServiceZone;
}

export async function deleteServiceZone(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('service_zones').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// -----------------------------------------------------------------------------
// Media Upload Helper (Supabase Storage)
// -----------------------------------------------------------------------------
export async function uploadMediaFile(folder: string, file: File): Promise<string> {
  const supabase = requireSupabase();
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('legacy-vision-media')
    .upload(fileName, file, { upsert: true });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage.from('legacy-vision-media').getPublicUrl(fileName);
  return data.publicUrl;
}

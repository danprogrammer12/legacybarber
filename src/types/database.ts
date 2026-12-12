export type UserRole = 'admin' | 'barber';

export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled';

export type PropertyType = 'house' | 'apartment' | 'office' | 'other';

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  full_name: string;
  phone: string;
  phone_normalized: string;
  email: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Barber {
  id: string;
  profile_id: string | null;
  full_name: string;
  specialty: string | null;
  bio: string | null;
  experience_years: number | null;
  phone: string | null;
  email: string | null;
  instagram: string | null;
  photo_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name: string;
  description: string | null;
  price_cop: number;
  duration_minutes: number;
  image_url: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServiceZone {
  id: string;
  city_name: string;
  region: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppointmentAddress {
  id: string;
  appointment_id: string;
  zone_id: string;
  city_name: string;
  neighborhood: string | null;
  full_address: string;
  property_type: PropertyType;
  unit_details: string | null;
  arrival_references: string | null;
  access_instructions: string | null;
  created_at: string;
}

export interface Appointment {
  id: string;
  booking_code: string;
  client_id: string;
  barber_id: string | null;
  service_id: string | null;
  service_name_snapshot: string;
  service_price_cop_snapshot: number;
  service_duration_minutes_snapshot: number;
  travel_buffer_minutes_snapshot: number;
  appointment_date: string; // YYYY-MM-DD (America/Bogota)
  start_time: string; // HH:MM:SS
  end_time: string; // HH:MM:SS
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  // Optional joined relations
  client?: Client;
  barber?: Barber;
  service?: Service;
  address?: AppointmentAddress;
}

export interface BusinessSettings {
  id: number;
  business_name: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  whatsapp: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  timezone: string;
  work_start_time: string; // HH:MM:SS
  work_end_time: string; // HH:MM:SS
  max_daily_appointments: number;
  default_service_duration_minutes: number;
  travel_buffer_minutes: 45 | 60;
  updated_at: string;
}

export interface BusinessHour {
  id: string;
  day_of_week: number; // 0 = Domingo ... 6 = Sábado
  is_day_off: boolean;
  start_time: string;
  end_time: string;
  updated_at: string;
}

export interface BusinessDayOff {
  id: string;
  off_date: string; // YYYY-MM-DD
  reason: string | null;
  kind: 'special' | 'vacation' | 'blocked';
  created_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string | null;
  image_url: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface AvailableSlot {
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  travel_buffer_minutes: number;
}

export interface CreateBookingPayload {
  service_id: string;
  appointment_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  zone_id: string;
  neighborhood?: string;
  full_address: string;
  property_type: PropertyType;
  unit_details?: string;
  arrival_references?: string;
  access_instructions?: string;
  client_full_name: string;
  client_phone: string;
  client_email?: string;
}

export interface BookingConfirmation {
  appointment_id: string;
  booking_code: string;
  service_name: string;
  service_price_cop: number;
  service_duration_minutes: number;
  travel_buffer_minutes: number;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  client_full_name: string;
  client_phone: string;
  city_name: string;
  neighborhood: string | null;
  full_address: string;
}

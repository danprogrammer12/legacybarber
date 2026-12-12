-- ==============================================================================
-- LEGACY VISION — Esquema Inicial de Base de Datos (PostgreSQL / Supabase)
-- ==============================================================================
-- Zona horaria operativa: America/Bogota
-- Reglas clave:
--   1. Reservas atómicas con bloqueo transaccional por fecha (pg_advisory_xact_lock).
--   2. Copia histórica inmutable de precio, duración y desplazamiento en cada cita.
--   3. Políticas RLS estrictas: los clientes públicos NO pueden consultar datos
--      privados de otros clientes ni acceder al panel administrativo.
-- ==============================================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. Función auxiliar para updated_at
-- ------------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------------------------
-- 2. Tabla: profiles (Usuarios administrativos / barberos vinculados a auth.users)
-- ------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text,
  role text not null default 'barber' check (role in ('admin', 'barber')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper RLS para verificar si el usuario autenticado es personal autorizado
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'barber')
  );
$$;

-- ------------------------------------------------------------------------------
-- 3. Tabla: business_settings (Configuración global del negocio - fila única)
-- ------------------------------------------------------------------------------
create table if not exists public.business_settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null default 'LEGACY VISION',
  tagline text default 'Barbería Premium a Domicilio',
  description text default 'Llevamos precisión, estilo y exclusividad hasta donde estés.',
  logo_url text,
  whatsapp text,
  instagram_url text,
  facebook_url text,
  tiktok_url text,
  contact_email text,
  contact_phone text,
  timezone text not null default 'America/Bogota',
  work_start_time time not null default '09:00:00',
  work_end_time time not null default '19:00:00',
  max_daily_appointments integer not null default 15 check (max_daily_appointments between 1 and 50),
  default_service_duration_minutes integer not null default 45 check (default_service_duration_minutes between 15 and 240),
  travel_buffer_minutes integer not null default 60 check (travel_buffer_minutes in (45, 60)),
  updated_at timestamptz not null default now(),
  constraint chk_business_work_hours check (work_end_time > work_start_time)
);

create trigger trg_business_settings_updated_at
  before update on public.business_settings
  for each row execute function public.set_updated_at();

insert into public.business_settings (
  id,
  business_name,
  tagline,
  description,
  timezone,
  work_start_time,
  work_end_time,
  max_daily_appointments,
  default_service_duration_minutes,
  travel_buffer_minutes
) values (
  1,
  'LEGACY VISION',
  'Barbería Premium a Domicilio',
  'Llevamos precisión, estilo y exclusividad hasta donde estés.',
  'America/Bogota',
  '09:00:00',
  '19:00:00',
  15,
  45,
  60
) on conflict (id) do nothing;

-- ------------------------------------------------------------------------------
-- 4. Tabla: business_hours (Horarios y días recurrentes de descanso)
--    day_of_week: 0 = Domingo, 1 = Lunes ... 6 = Sábado
-- ------------------------------------------------------------------------------
create table if not exists public.business_hours (
  id uuid primary key default gen_random_uuid(),
  day_of_week smallint not null unique check (day_of_week between 0 and 6),
  is_day_off boolean not null default false,
  start_time time not null default '09:00:00',
  end_time time not null default '19:00:00',
  updated_at timestamptz not null default now(),
  constraint chk_business_hours_range check (end_time > start_time)
);

create trigger trg_business_hours_updated_at
  before update on public.business_hours
  for each row execute function public.set_updated_at();

insert into public.business_hours (day_of_week, is_day_off, start_time, end_time)
values
  (0, true,  '09:00:00', '19:00:00'), -- Domingo (descanso inicial configurable)
  (1, false, '09:00:00', '19:00:00'), -- Lunes
  (2, false, '09:00:00', '19:00:00'), -- Martes
  (3, false, '09:00:00', '19:00:00'), -- Miércoles
  (4, false, '09:00:00', '19:00:00'), -- Jueves
  (5, false, '09:00:00', '19:00:00'), -- Viernes
  (6, false, '09:00:00', '19:00:00')  -- Sábado
on conflict (day_of_week) do nothing;

-- ------------------------------------------------------------------------------
-- 5. Tabla: business_days_off (Fechas especiales, vacaciones y bloqueos)
-- ------------------------------------------------------------------------------
create table if not exists public.business_days_off (
  id uuid primary key default gen_random_uuid(),
  off_date date not null unique,
  reason text,
  kind text not null default 'special' check (kind in ('special', 'vacation', 'blocked')),
  created_at timestamptz not null default now()
);

create index if not exists idx_business_days_off_date on public.business_days_off(off_date);

-- ------------------------------------------------------------------------------
-- 6. Tabla: service_zones (Ciudades / zonas habilitadas para domicilio)
-- ------------------------------------------------------------------------------
create table if not exists public.service_zones (
  id uuid primary key default gen_random_uuid(),
  city_name text not null unique,
  region text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_service_zones_updated_at
  before update on public.service_zones
  for each row execute function public.set_updated_at();

create index if not exists idx_service_zones_active on public.service_zones(is_active);

-- ------------------------------------------------------------------------------
-- 7. Tabla: barbers (Perfil profesional administrable desde el dashboard)
-- ------------------------------------------------------------------------------
create table if not exists public.barbers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  specialty text,
  bio text,
  experience_years integer check (experience_years is null or experience_years >= 0),
  phone text,
  email text,
  instagram text,
  photo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_barbers_updated_at
  before update on public.barbers
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 8. Tabla: services (Catálogo dinámico de servicios)
-- ------------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price_cop integer not null check (price_cop >= 0),
  duration_minutes integer not null default 45 check (duration_minutes between 15 and 240),
  image_url text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

create index if not exists idx_services_active_order on public.services(is_active, display_order);

-- Servicio inicial requerido por especificación del negocio
insert into public.services (name, description, price_cop, duration_minutes, is_active, display_order)
select
  'Corte clásico',
  'Corte de precisión personalizado con acabado profesional y perfilado limpio a domicilio.',
  25000,
  45,
  true,
  1
where not exists (select 1 from public.services);

-- ------------------------------------------------------------------------------
-- 9. Tabla: gallery_items (Galería administrable de trabajos realizados)
-- ------------------------------------------------------------------------------
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  image_url text not null,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 10. Tabla: clients (Identificados por teléfono normalizado para evitar duplicados)
-- ------------------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  phone_normalized text not null unique,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_clients_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

create index if not exists idx_clients_name on public.clients(full_name);

-- ------------------------------------------------------------------------------
-- 11. Tabla: appointments (Citas con snapshots históricos inmutables)
-- ------------------------------------------------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  client_id uuid not null references public.clients(id) on delete restrict,
  barber_id uuid references public.barbers(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  service_name_snapshot text not null,
  service_price_cop_snapshot integer not null check (service_price_cop_snapshot >= 0),
  service_duration_minutes_snapshot integer not null check (service_duration_minutes_snapshot > 0),
  travel_buffer_minutes_snapshot integer not null check (travel_buffer_minutes_snapshot in (45, 60)),
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'completed', 'cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_appointments_time_order check (end_time > start_time)
);

create trigger trg_appointments_updated_at
  before update on public.appointments
  for each row execute function public.set_updated_at();

create index if not exists idx_appointments_date_status
  on public.appointments(appointment_date, status);

create index if not exists idx_appointments_client_id
  on public.appointments(client_id);

-- Índice único parcial que refuerza la prevención de reservas duplicadas exactas
create unique index if not exists idx_appointments_unique_active_slot
  on public.appointments(appointment_date, start_time)
  where status <> 'cancelled';

-- ------------------------------------------------------------------------------
-- 12. Tabla: appointment_addresses (Dirección de servicio a domicilio)
-- ------------------------------------------------------------------------------
create table if not exists public.appointment_addresses (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null unique references public.appointments(id) on delete cascade,
  zone_id uuid not null references public.service_zones(id) on delete restrict,
  city_name text not null,
  neighborhood text,
  full_address text not null,
  property_type text not null check (property_type in ('house', 'apartment', 'office', 'other')),
  unit_details text,
  arrival_references text,
  access_instructions text,
  created_at timestamptz not null default now()
);

create index if not exists idx_appointment_addresses_zone_id
  on public.appointment_addresses(zone_id);

-- ==============================================================================
-- 13. ROW LEVEL SECURITY (RLS)
-- ==============================================================================
alter table public.profiles enable row level security;
alter table public.business_settings enable row level security;
alter table public.business_hours enable row level security;
alter table public.business_days_off enable row level security;
alter table public.service_zones enable row level security;
alter table public.barbers enable row level security;
alter table public.services enable row level security;
alter table public.gallery_items enable row level security;
alter table public.clients enable row level security;
alter table public.appointments enable row level security;
alter table public.appointment_addresses enable row level security;

-- Lectura pública controlada (solo recursos públicos activos)
create policy "public_read_business_settings"
  on public.business_settings for select
  using (true);

create policy "public_read_business_hours"
  on public.business_hours for select
  using (true);

create policy "public_read_business_days_off"
  on public.business_days_off for select
  using (true);

create policy "public_read_active_zones"
  on public.service_zones for select
  using (is_active = true or public.is_staff());

create policy "public_read_active_barbers"
  on public.barbers for select
  using (is_active = true or public.is_staff());

create policy "public_read_active_services"
  on public.services for select
  using (is_active = true or public.is_staff());

create policy "public_read_active_gallery"
  on public.gallery_items for select
  using (is_active = true or public.is_staff());

-- Gestión exclusiva para personal autenticado (admin / barber)
create policy "staff_read_own_or_all_profiles"
  on public.profiles for select
  using (auth.uid() = id or public.is_staff());

create policy "staff_update_own_profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_staff())
  with check (auth.uid() = id or public.is_staff());

create policy "staff_manage_business_settings"
  on public.business_settings for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "staff_manage_business_hours"
  on public.business_hours for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "staff_manage_business_days_off"
  on public.business_days_off for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "staff_manage_service_zones"
  on public.service_zones for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "staff_manage_barbers"
  on public.barbers for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "staff_manage_services"
  on public.services for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "staff_manage_gallery"
  on public.gallery_items for all
  using (public.is_staff())
  with check (public.is_staff());

-- Tablas privadas: SOLO staff (clientes públicos interactúan vía RPC seguro)
create policy "staff_manage_clients"
  on public.clients for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "staff_manage_appointments"
  on public.appointments for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "staff_manage_appointment_addresses"
  on public.appointment_addresses for all
  using (public.is_staff())
  with check (public.is_staff());

-- ==============================================================================
-- 14. RPC 1: Cálculo de disponibilidad en el servidor (America/Bogota)
-- ==============================================================================
create or replace function public.get_available_slots(
  p_date date,
  p_service_id uuid
)
returns table (
  start_time text,
  end_time text,
  travel_buffer_minutes integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_settings public.business_settings%rowtype;
  v_hours public.business_hours%rowtype;
  v_service public.services%rowtype;
  v_now_bogota timestamp;
  v_today_bogota date;
  v_time_bogota time;
  v_dow smallint;
  v_day_start time;
  v_day_end time;
  v_active_count integer;
  v_slot_start time;
  v_slot_end time;
  v_step interval := interval '30 minutes';
  v_has_conflict boolean;
begin
  select * into v_settings from public.business_settings where id = 1;
  if not found then
    return;
  end if;

  select * into v_service
  from public.services
  where id = p_service_id and is_active = true;
  if not found then
    return;
  end if;

  v_now_bogota := now() at time zone coalesce(v_settings.timezone, 'America/Bogota');
  v_today_bogota := v_now_bogota::date;
  v_time_bogota := v_now_bogota::time;

  -- No permitir fechas pasadas
  if p_date < v_today_bogota then
    return;
  end if;

  -- Verificar fecha especial / vacaciones / bloqueo
  if exists (select 1 from public.business_days_off where off_date = p_date) then
    return;
  end if;

  -- Verificar horario por día de la semana (0=Dom..6=Sab)
  v_dow := extract(dow from p_date)::smallint;
  select * into v_hours from public.business_hours where day_of_week = v_dow;

  if found and v_hours.is_day_off then
    return;
  end if;

  v_day_start := greatest(v_settings.work_start_time, coalesce(v_hours.start_time, v_settings.work_start_time));
  v_day_end := least(v_settings.work_end_time, coalesce(v_hours.end_time, v_settings.work_end_time));

  if v_day_end <= v_day_start then
    return;
  end if;

  -- Verificar capacidad máxima diaria
  select count(*) into v_active_count
  from public.appointments
  where appointment_date = p_date
    and status <> 'cancelled';

  if v_active_count >= v_settings.max_daily_appointments then
    return;
  end if;

  -- Generar horarios candidatos sin exceder la jornada laboral
  v_slot_start := v_day_start;

  while (v_slot_start + make_interval(mins => v_service.duration_minutes)) <= v_day_end loop
    v_slot_end := v_slot_start + make_interval(mins => v_service.duration_minutes);

    -- Si es hoy, omitir horarios ya pasados
    if p_date > v_today_bogota or v_slot_start > v_time_bogota then
      -- Verificar solapamiento considerando duración + desplazamiento entre citas consecutivas
      select exists (
        select 1
        from public.appointments a
        where a.appointment_date = p_date
          and a.status <> 'cancelled'
          and v_slot_start < (a.end_time + make_interval(mins => greatest(v_settings.travel_buffer_minutes, a.travel_buffer_minutes_snapshot)))
          and (v_slot_end + make_interval(mins => v_settings.travel_buffer_minutes)) > a.start_time
      ) into v_has_conflict;

      if not v_has_conflict then
        start_time := to_char(v_slot_start, 'HH24:MI');
        end_time := to_char(v_slot_end, 'HH24:MI');
        travel_buffer_minutes := v_settings.travel_buffer_minutes;
        return next;
      end if;
    end if;

    v_slot_start := v_slot_start + v_step;
  end loop;
end;
$$;

grant execute on function public.get_available_slots(date, uuid) to anon, authenticated;

-- ==============================================================================
-- 15. RPC 2: Reserva atómica con protección contra condiciones de carrera
-- ==============================================================================
create or replace function public.create_public_booking(
  p_service_id uuid,
  p_appointment_date date,
  p_start_time time,
  p_zone_id uuid,
  p_neighborhood text,
  p_full_address text,
  p_property_type text,
  p_unit_details text,
  p_arrival_references text,
  p_access_instructions text,
  p_client_full_name text,
  p_client_phone text,
  p_client_email text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_settings public.business_settings%rowtype;
  v_hours public.business_hours%rowtype;
  v_service public.services%rowtype;
  v_zone public.service_zones%rowtype;
  v_barber_id uuid;
  v_client_id uuid;
  v_appointment_id uuid;
  v_booking_code text;
  v_phone_norm text;
  v_now_bogota timestamp;
  v_today_bogota date;
  v_time_bogota time;
  v_dow smallint;
  v_day_start time;
  v_day_end time;
  v_end_time time;
  v_active_count integer;
  v_has_conflict boolean;
begin
  -- Validaciones básicas de entrada
  if nullif(trim(coalesce(p_client_full_name, '')), '') is null then
    raise exception 'El nombre completo del cliente es obligatorio.';
  end if;

  v_phone_norm := regexp_replace(trim(coalesce(p_client_phone, '')), '[^\d+]', '', 'g');
  if length(regexp_replace(v_phone_norm, '\D', '', 'g')) < 7 then
    raise exception 'Ingresa un número de teléfono o WhatsApp válido.';
  end if;

  if nullif(trim(coalesce(p_full_address, '')), '') is null then
    raise exception 'La dirección completa del servicio es obligatoria.';
  end if;

  if p_property_type not in ('house', 'apartment', 'office', 'other') then
    raise exception 'Tipo de vivienda no válido.';
  end if;

  -- BLOQUEO TRANSACCIONAL ATÓMICO POR FECHA (evita reservas simultáneas)
  perform pg_advisory_xact_lock(hashtext('legacy_vision_booking_' || p_appointment_date::text));

  select * into v_settings from public.business_settings where id = 1;
  if not found then
    raise exception 'Configuración del negocio no disponible.';
  end if;

  select * into v_service
  from public.services
  where id = p_service_id and is_active = true;
  if not found then
    raise exception 'El servicio seleccionado no está disponible.';
  end if;

  select * into v_zone
  from public.service_zones
  where id = p_zone_id and is_active = true;
  if not found then
    raise exception 'La ciudad seleccionada no está habilitada para servicio a domicilio.';
  end if;

  v_now_bogota := now() at time zone coalesce(v_settings.timezone, 'America/Bogota');
  v_today_bogota := v_now_bogota::date;
  v_time_bogota := v_now_bogota::time;

  if p_appointment_date < v_today_bogota then
    raise exception 'No es posible reservar en una fecha pasada.';
  end if;

  if exists (select 1 from public.business_days_off where off_date = p_appointment_date) then
    raise exception 'La fecha seleccionada no está disponible por descanso o bloqueo especial.';
  end if;

  v_dow := extract(dow from p_appointment_date)::smallint;
  select * into v_hours from public.business_hours where day_of_week = v_dow;
  if found and v_hours.is_day_off then
    raise exception 'El día seleccionado corresponde a un día de descanso.';
  end if;

  v_day_start := greatest(v_settings.work_start_time, coalesce(v_hours.start_time, v_settings.work_start_time));
  v_day_end := least(v_settings.work_end_time, coalesce(v_hours.end_time, v_settings.work_end_time));
  v_end_time := p_start_time + make_interval(mins => v_service.duration_minutes);

  if p_start_time < v_day_start or v_end_time > v_day_end then
    raise exception 'El horario seleccionado excede la jornada laboral habilitada.';
  end if;

  if p_appointment_date = v_today_bogota and p_start_time <= v_time_bogota then
    raise exception 'El horario seleccionado ya transcurrió.';
  end if;

  select count(*) into v_active_count
  from public.appointments
  where appointment_date = p_appointment_date
    and status <> 'cancelled';

  if v_active_count >= v_settings.max_daily_appointments then
    raise exception 'Se alcanzó la capacidad máxima diaria de citas para esta fecha.';
  end if;

  select exists (
    select 1
    from public.appointments a
    where a.appointment_date = p_appointment_date
      and a.status <> 'cancelled'
      and p_start_time < (a.end_time + make_interval(mins => greatest(v_settings.travel_buffer_minutes, a.travel_buffer_minutes_snapshot)))
      and (v_end_time + make_interval(mins => v_settings.travel_buffer_minutes)) > a.start_time
  ) into v_has_conflict;

  if v_has_conflict then
    raise exception 'El horario seleccionado ya fue reservado o interfiere con el tiempo de desplazamiento de otra cita.';
  end if;

  -- Identificar o registrar cliente por teléfono normalizado (sin exponer datos previos)
  select id into v_client_id
  from public.clients
  where phone_normalized = v_phone_norm;

  if v_client_id is null then
    insert into public.clients (full_name, phone, phone_normalized, email)
    values (
      trim(p_client_full_name),
      trim(p_client_phone),
      v_phone_norm,
      nullif(trim(coalesce(p_client_email, '')), '')
    )
    returning id into v_client_id;
  else
    update public.clients
    set
      full_name = trim(p_client_full_name),
      email = coalesce(nullif(trim(coalesce(p_client_email, '')), ''), email)
    where id = v_client_id;
  end if;

  -- Asignar barbero principal activo si existe
  select id into v_barber_id
  from public.barbers
  where is_active = true
  order by created_at asc
  limit 1;

  v_booking_code := 'LV-' || to_char(p_appointment_date, 'YYMMDD') || '-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 4));

  insert into public.appointments (
    booking_code,
    client_id,
    barber_id,
    service_id,
    service_name_snapshot,
    service_price_cop_snapshot,
    service_duration_minutes_snapshot,
    travel_buffer_minutes_snapshot,
    appointment_date,
    start_time,
    end_time,
    status
  ) values (
    v_booking_code,
    v_client_id,
    v_barber_id,
    v_service.id,
    v_service.name,
    v_service.price_cop,
    v_service.duration_minutes,
    v_settings.travel_buffer_minutes,
    p_appointment_date,
    p_start_time,
    v_end_time,
    'confirmed'
  )
  returning id into v_appointment_id;

  insert into public.appointment_addresses (
    appointment_id,
    zone_id,
    city_name,
    neighborhood,
    full_address,
    property_type,
    unit_details,
    arrival_references,
    access_instructions
  ) values (
    v_appointment_id,
    v_zone.id,
    v_zone.city_name,
    nullif(trim(coalesce(p_neighborhood, '')), ''),
    trim(p_full_address),
    p_property_type,
    nullif(trim(coalesce(p_unit_details, '')), ''),
    nullif(trim(coalesce(p_arrival_references, '')), ''),
    nullif(trim(coalesce(p_access_instructions, '')), '')
  );

  return jsonb_build_object(
    'appointment_id', v_appointment_id,
    'booking_code', v_booking_code,
    'service_name', v_service.name,
    'service_price_cop', v_service.price_cop,
    'service_duration_minutes', v_service.duration_minutes,
    'travel_buffer_minutes', v_settings.travel_buffer_minutes,
    'appointment_date', p_appointment_date::text,
    'start_time', to_char(p_start_time, 'HH24:MI'),
    'end_time', to_char(v_end_time, 'HH24:MI'),
    'status', 'confirmed',
    'client_full_name', trim(p_client_full_name),
    'client_phone', trim(p_client_phone),
    'city_name', v_zone.city_name,
    'neighborhood', nullif(trim(coalesce(p_neighborhood, '')), ''),
    'full_address', trim(p_full_address)
  );
end;
$$;

grant execute on function public.create_public_booking(
  uuid, date, time, uuid, text, text, text, text, text, text, text, text, text
) to anon, authenticated;

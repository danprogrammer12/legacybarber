-- ==============================================================================
-- LEGACY VISION — Permisos SQL (GRANT) por rol con principio de mínimo privilegio
-- ==============================================================================
-- RLS controla el acceso fila por fila; GRANT habilita el acceso a nivel de tabla
-- para los roles de PostgREST (`anon` y `authenticated`).
-- ==============================================================================

grant usage on schema public to anon, authenticated;

-- Rol anónimo: SOLO lectura en tablas públicas (nunca clients, appointments ni profiles)
grant select on
  public.business_settings,
  public.business_hours,
  public.business_days_off,
  public.service_zones,
  public.barbers,
  public.services,
  public.gallery_items
to anon;

-- Rol autenticado: operaciones controladas estrictamente por las políticas RLS (is_staff())
grant select, insert, update, delete on
  public.profiles,
  public.business_settings,
  public.business_hours,
  public.business_days_off,
  public.service_zones,
  public.barbers,
  public.services,
  public.gallery_items,
  public.clients,
  public.appointments,
  public.appointment_addresses
to authenticated;

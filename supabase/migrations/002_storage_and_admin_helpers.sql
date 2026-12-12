-- ==============================================================================
-- LEGACY VISION — Storage de Imágenes y Trigger de Perfil Administrativo
-- ==============================================================================

insert into storage.buckets (id, name, public)
values ('legacy-vision-media', 'legacy-vision-media', true)
on conflict (id) do nothing;

create policy "public_read_media_bucket"
  on storage.objects for select
  using (bucket_id = 'legacy-vision-media');

create policy "staff_upload_media_bucket"
  on storage.objects for insert
  with check (bucket_id = 'legacy-vision-media' and public.is_staff());

create policy "staff_update_media_bucket"
  on storage.objects for update
  using (bucket_id = 'legacy-vision-media' and public.is_staff())
  with check (bucket_id = 'legacy-vision-media' and public.is_staff());

create policy "staff_delete_media_bucket"
  on storage.objects for delete
  using (bucket_id = 'legacy-vision-media' and public.is_staff());

-- ==============================================================================
-- Para promover tu usuario inicial de Supabase Auth a administrador, ejecuta en
-- el SQL Editor de Supabase (reemplazando el correo):
--
-- insert into public.profiles (id, full_name, email, role)
-- select id, coalesce(raw_user_meta_data->>'full_name', 'Administrador'), email, 'admin'
-- from auth.users
-- where email = 'admin@legacyvision.co'
-- on conflict (id) do update set role = 'admin';
-- ==============================================================================

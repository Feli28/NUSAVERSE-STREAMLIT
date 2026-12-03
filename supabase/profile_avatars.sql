begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('nusaverse-avatars', 'nusaverse-avatars', false, 1048576, array['image/jpeg'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Read own NusaVerse avatar" on storage.objects;
create policy "Read own NusaVerse avatar" on storage.objects
for select to authenticated using (
  bucket_id = 'nusaverse-avatars'
  and name = (select auth.uid())::text || '/avatar.jpg'
  and (select public.is_active_user())
);

drop policy if exists "Create own NusaVerse avatar" on storage.objects;
create policy "Create own NusaVerse avatar" on storage.objects
for insert to authenticated with check (
  bucket_id = 'nusaverse-avatars'
  and name = (select auth.uid())::text || '/avatar.jpg'
  and (select public.is_active_user())
);

drop policy if exists "Replace own NusaVerse avatar" on storage.objects;
create policy "Replace own NusaVerse avatar" on storage.objects
for update to authenticated using (
  bucket_id = 'nusaverse-avatars'
  and name = (select auth.uid())::text || '/avatar.jpg'
  and (select public.is_active_user())
) with check (
  bucket_id = 'nusaverse-avatars'
  and name = (select auth.uid())::text || '/avatar.jpg'
  and (select public.is_active_user())
);

commit;

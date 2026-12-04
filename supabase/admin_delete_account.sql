begin;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as p
    where p.id = auth.uid()
      and p.role = 'admin'
      and p.is_active = true
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;


create or replace function public.admin_can_remove_avatar(p_name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_admin() and exists (
    select 1 from public.profiles p
    where p.id <> auth.uid() and p.role = 'user'
      and p_name = p.id::text || '/avatar.jpg'
  );
$$;

revoke all on function public.admin_can_remove_avatar(text) from public, anon, authenticated;
grant execute on function public.admin_can_remove_avatar(text) to authenticated;

-- The Storage API requires both SELECT and DELETE for object removal.
drop policy if exists "Admin select user avatars" on storage.objects;
create policy "Admin select user avatars" on storage.objects
for select to authenticated using (
  bucket_id = 'nusaverse-avatars' and public.admin_can_remove_avatar(name)
);
drop policy if exists "Admin delete user avatars" on storage.objects;
create policy "Admin delete user avatars" on storage.objects
for delete to authenticated using (
  bucket_id = 'nusaverse-avatars' and public.admin_can_remove_avatar(name)
);

create or replace function public.admin_delete_account(p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  target_role text;
begin
  if not public.is_admin() or p_user_id = auth.uid() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select p.role into target_role from public.profiles p
  where p.id = p_user_id for update;
  if not found then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  if target_role <> 'user' then
    raise exception 'Only user accounts can be deleted.' using errcode = '42501';
  end if;
  if exists (
    select 1 from storage.objects o
    where o.bucket_id = 'nusaverse-avatars'
      and o.name = p_user_id::text || '/avatar.jpg'
  ) then
    raise exception 'Remove the avatar before deleting the user.';
  end if;

  perform public._audit('user_deleted', p_user_id);
  delete from auth.users where id = p_user_id;
end;
$$;

revoke all on function public.admin_delete_account(uuid) from public, anon, authenticated;
grant execute on function public.admin_delete_account(uuid) to authenticated;

commit;

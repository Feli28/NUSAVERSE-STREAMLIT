begin;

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
    raise exception 'ADMIN_AVATAR_CLEANUP_REQUIRED';
  end if;

  perform public._audit('user_deleted', p_user_id);
  delete from auth.users where id = p_user_id;
  if not found then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.admin_delete_account(uuid) from public, anon, authenticated;
grant execute on function public.admin_delete_account(uuid) to authenticated;

commit;

notify pgrst, 'reload schema';

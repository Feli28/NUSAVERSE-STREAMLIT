begin;

-- Keep pending profiles for email confirmation and username reservation.

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p join auth.users u on u.id = p.id where u.email_confirmed_at is not null and p.id = auth.uid() and p.role = 'admin' and p.is_active);
$$;

create or replace function public.is_active_user()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p join auth.users u on u.id = p.id where u.email_confirmed_at is not null and p.id = auth.uid() and p.is_active);
$$;

create or replace function public.admin_stats()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v jsonb;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'overview', jsonb_build_object(
      'users',        (select count(*) from public.profiles p join auth.users u on u.id = p.id where u.email_confirmed_at is not null),
      'active_users', (select count(*) from public.profiles p join auth.users u on u.id = p.id where u.email_confirmed_at is not null and p.is_active),
      'admins',       (select count(*) from public.profiles p join auth.users u on u.id = p.id where u.email_confirmed_at is not null and p.role = 'admin'),
      'predictions',  (select count(*) from public.predictions),
      'errors',       (select count(*) from public.predictions where status = 'error'),
      'last_24h',     (select count(*) from public.predictions where created_at > now() - interval '24 hours'),
      'feedback',     (select count(*) from public.feedback)),
    'daily', coalesce((select jsonb_agg(to_jsonb(d) order by d.day desc) from (
        select (created_at at time zone 'Asia/Jakarta')::date as day, count(*) as total,
               count(*) filter (where status = 'error') as errors
        from public.predictions group by 1 order by 1 desc limit 14) d), '[]'::jsonb),
    'by_source', coalesce((select jsonb_agg(to_jsonb(t) order by t.total desc) from (
        select source, count(*) as total, count(*) filter (where status = 'error') as errors
        from public.predictions group by 1) t), '[]'::jsonb),
    'by_feature_method', coalesce((select jsonb_agg(to_jsonb(t) order by t.total desc) from (
        select feature_method, count(*) as total, count(*) filter (where status = 'error') as errors
        from public.predictions group by 1) t), '[]'::jsonb),
    'by_model', coalesce((select jsonb_agg(to_jsonb(t) order by t.total desc) from (
        select model_version, count(*) as total, count(*) filter (where status = 'error') as errors
        from public.predictions group by 1) t), '[]'::jsonb),
    'by_label', coalesce((select jsonb_agg(to_jsonb(t) order by t.total desc) from (
        select result_label, count(*) as total
        from public.predictions where status = 'ok' and result_label is not null group by 1) t), '[]'::jsonb),
    'feedback_by_model', coalesce((select jsonb_agg(to_jsonb(t) order by t.total desc) from (
        select p.model_version, count(*) as total, count(*) filter (where f.is_correct) as correct
        from public.feedback f join public.predictions p on p.id = f.prediction_id group by 1) t), '[]'::jsonb)
  ) into v;
  return v;
end;
$$;

create or replace function public.admin_list_users(p_query text default '', p_limit integer default 15, p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_q text := regexp_replace(coalesce(p_query, ''), '[^A-Za-z0-9_.]', '', 'g');
  v_total bigint;
  v_rows jsonb;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select count(*) into v_total from public.profiles p
  join auth.users u on u.id = p.id
  where u.email_confirmed_at is not null
    and (v_q = '' or p.username ilike '%' || v_q || '%');
  select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc), '[]'::jsonb) into v_rows from (
    select p.id, p.username, p.role, p.is_active, p.created_at, p.last_login_at
    from public.profiles p
    join auth.users u on u.id = p.id
    where u.email_confirmed_at is not null
      and (v_q = '' or p.username ilike '%' || v_q || '%')
    order by p.created_at desc
    limit greatest(least(p_limit, 100), 1) offset greatest(p_offset, 0)) t;
  return jsonb_build_object('total', v_total, 'rows', v_rows);
end;
$$;

create or replace function public.admin_set_active(p_user_id uuid, p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'You cannot change your own account.' using errcode = '42501';
  end if;
  if not exists (
    select 1 from auth.users u where u.id = p_user_id and u.email_confirmed_at is not null
  ) then
    raise exception 'User must verify their email first.' using errcode = '42501';
  end if;
  update public.profiles set is_active = p_active where id = p_user_id;
  if not found then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  perform public._audit(case when p_active then 'user_activated' else 'user_deactivated' end, p_user_id);
end;
$$;

create or replace function public.admin_set_role(p_user_id uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_old text;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_role not in ('user', 'admin') then
    raise exception 'invalid role' using errcode = '22023';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'You cannot change your own account.' using errcode = '42501';
  end if;
  if not exists (
    select 1 from auth.users u where u.id = p_user_id and u.email_confirmed_at is not null
  ) then
    raise exception 'User must verify their email first.' using errcode = '42501';
  end if;
  select role into v_old from public.profiles where id = p_user_id;
  if v_old is null then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  update public.profiles set role = p_role where id = p_user_id;
  perform public._audit('role_changed', p_user_id, jsonb_build_object('from', v_old, 'to', p_role));
end;
$$;

revoke execute on function
  public.is_admin(),
  public.is_active_user(),
  public.admin_stats(),
  public.admin_list_users(text, integer, integer),
  public.admin_set_active(uuid, boolean),
  public.admin_set_role(uuid, text)
from public, anon;

grant execute on function
  public.is_admin(),
  public.is_active_user(),
  public.admin_stats(),
  public.admin_list_users(text, integer, integer),
  public.admin_set_active(uuid, boolean),
  public.admin_set_role(uuid, text)
to authenticated;

commit;

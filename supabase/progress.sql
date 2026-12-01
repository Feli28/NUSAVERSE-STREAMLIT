-- Run after the existing schema.sql. This migration does not modify existing tables.
begin;

create table if not exists public.learning_progress (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  quick_ids integer[] not null default '{}',
  picture_ids integer[] not null default '{}',
  badges text[] not null default '{}',
  last_explore jsonb,
  last_challenge jsonb
);

alter table public.learning_progress enable row level security;
revoke all on table public.learning_progress from public, anon, authenticated;
grant select on table public.learning_progress to authenticated;

drop policy if exists learning_progress_select_own on public.learning_progress;
create policy learning_progress_select_own on public.learning_progress
  for select to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_active
    )
  );

create or replace function public.merge_learning_progress(
  p_quick_ids integer[] default '{}',
  p_picture_ids integer[] default '{}',
  p_badges text[] default '{}',
  p_last_explore jsonb default null,
  p_last_challenge jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_cultures text[] := array['ambon', 'batak', 'chinese', 'javanese', 'kalimantan', 'toraja', 'papuan'];
  v_result public.learning_progress;
begin
  if v_user is null or not exists (
    select 1 from public.profiles p where p.id = v_user and p.is_active
  ) then
    raise exception 'Account is not active' using errcode = '42501';
  end if;

  if p_quick_ids is null or cardinality(p_quick_ids) > 40
    or exists (select 1 from unnest(p_quick_ids) as x(id) where id is null or id not between 0 and 39)
    or p_picture_ids is null or cardinality(p_picture_ids) > 16
    or exists (select 1 from unnest(p_picture_ids) as x(id) where id is null or id not between 0 and 15)
    or p_badges is null or cardinality(p_badges) > 7
    or exists (select 1 from unnest(p_badges) as x(id) where id is null or id <> all(v_cultures)) then
    raise exception 'Invalid progress IDs' using errcode = '22023';
  end if;

  if p_last_explore is not null and not coalesce(
    jsonb_typeof(p_last_explore) = 'object'
    and p_last_explore->>'id' = any(v_cultures)
    and (p_last_explore->'topic' = 'null'::jsonb
         or (jsonb_typeof(p_last_explore->'topic') = 'string'
             and length(p_last_explore->>'topic') <= 120)), false
  ) then
    raise exception 'Invalid Explore activity' using errcode = '22023';
  end if;

  if p_last_challenge is not null and not coalesce(
    jsonb_typeof(p_last_challenge) = 'object'
    and p_last_challenge->>'mode' in ('quick', 'picture')
    and (
      p_last_challenge->'finished' = 'true'::jsonb
      or (p_last_challenge->'finished' = 'false'::jsonb
        and jsonb_typeof(p_last_challenge->'index') = 'number'
        and case when p_last_challenge->>'mode' = 'quick'
          then p_last_challenge->>'index' ~ '^([0-9]|[1-3][0-9])$'
          else p_last_challenge->>'index' ~ '^([0-9]|1[0-5])$'
        end)
    ), false
  ) then
    raise exception 'Invalid Challenge activity' using errcode = '22023';
  end if;

  insert into public.learning_progress as saved
    (user_id, quick_ids, picture_ids, badges, last_explore, last_challenge)
  values (
    v_user,
    array(select distinct id from unnest(p_quick_ids) as x(id) order by id),
    array(select distinct id from unnest(p_picture_ids) as x(id) order by id),
    array(select distinct id from unnest(p_badges) as x(id) order by id),
    case when p_last_explore is not null then jsonb_build_object('id', p_last_explore->'id', 'topic', p_last_explore->'topic') end,
    case when p_last_challenge is not null then jsonb_build_object('mode', p_last_challenge->'mode', 'index', p_last_challenge->'index', 'finished', p_last_challenge->'finished') end
  )
  on conflict (user_id) do update set
    quick_ids = array(select distinct id from unnest(saved.quick_ids || excluded.quick_ids) as x(id) order by id),
    picture_ids = array(select distinct id from unnest(saved.picture_ids || excluded.picture_ids) as x(id) order by id),
    badges = array(select distinct id from unnest(saved.badges || excluded.badges) as x(id) order by id),
    last_explore = coalesce(excluded.last_explore, saved.last_explore),
    last_challenge = coalesce(excluded.last_challenge, saved.last_challenge)
  returning * into v_result;
  return to_jsonb(v_result) - 'user_id';
end;
$$;

revoke all on function public.merge_learning_progress(integer[], integer[], text[], jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.merge_learning_progress(integer[], integer[], text[], jsonb, jsonb) to authenticated;

commit;

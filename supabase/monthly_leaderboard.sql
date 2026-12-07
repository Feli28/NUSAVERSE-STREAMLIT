-- Run after weekly_leaderboard.sql. Monthly scoring starts at installation.

begin;

create table if not exists public.monthly_challenge_scores (
  month_start date not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  points integer not null check (points > 0),
  primary key (month_start, user_id)
);

alter table public.monthly_challenge_scores enable row level security;
revoke all on public.monthly_challenge_scores from public, anon, authenticated;

create or replace function public.record_weekly_challenge_score()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  old_quick integer[] := '{}';
  old_picture integer[] := '{}';
  earned integer;
  jakarta_month date := date_trunc('month', statement_timestamp() at time zone 'Asia/Jakarta')::date;
  jakarta_week date := date_trunc('week', statement_timestamp() at time zone 'Asia/Jakarta')::date;
begin
  if tg_op = 'UPDATE' then
    old_quick := old.quick_ids;
    old_picture := old.picture_ids;
  end if;

  select 10 * (select count(distinct id) from unnest(new.quick_ids) as q(id)
                where id between 0 and 39 and not (id = any(old_quick)))
       + 25 * (select count(distinct id) from unnest(new.picture_ids) as p(id)
                where id between 0 and 15 and not (id = any(old_picture)))
  into earned;

  if earned > 0 then
    insert into public.weekly_challenge_scores as saved (week_start, user_id, points)
    values (jakarta_week, new.user_id, earned)
    on conflict (week_start, user_id) do update
      set points = saved.points + excluded.points;

    insert into public.monthly_challenge_scores as saved (month_start, user_id, points)
    values (jakarta_month, new.user_id, earned)
    on conflict (month_start, user_id) do update
      set points = saved.points + excluded.points;
  end if;
  return null;
end;
$$;

create or replace function public.monthly_leaderboard()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  viewer uuid := auth.uid();
  jakarta_month date := date_trunc('month', statement_timestamp() at time zone 'Asia/Jakarta')::date;
begin
  if not exists (
    select 1 from public.profiles p join auth.users u on u.id = p.id
    where p.id = viewer and p.is_active and u.email_confirmed_at is not null
  ) then
    raise exception 'Active, verified account required' using errcode = '42501';
  end if;

  return (
    with ranked as (
      select s.user_id, p.username, s.points,
        rank() over (order by s.points desc) as rank
      from public.monthly_challenge_scores s
      join public.profiles p on p.id = s.user_id and p.is_active
      join auth.users u on u.id = s.user_id and u.email_confirmed_at is not null
      where s.month_start = jakarta_month
    ), top_rows as (
      select rank, username, points, user_id = viewer as is_you
      from ranked
      order by rank, username, user_id
      limit 10
    )
    select jsonb_build_object(
      'month_start', jakarta_month,
      'leaders', coalesce(
        (select jsonb_agg(to_jsonb(t) order by t.rank, t.username) from top_rows t),
        '[]'::jsonb
      ),
      'me', (select jsonb_build_object('rank', rank, 'points', points)
             from ranked where user_id = viewer)
    )
  );
end;
$$;

revoke all on function public.monthly_leaderboard() from public, anon, authenticated;
grant execute on function public.monthly_leaderboard() to authenticated;

commit;
notify pgrst, 'reload schema';

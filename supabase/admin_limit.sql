begin;

-- Initialize the counter while concurrent profile writes are blocked.
lock table public.profiles in share row exclusive mode;

create table if not exists public.admin_account_count (
  singleton boolean primary key default true check (singleton),
  total bigint not null check (total >= 0)
);

alter table public.admin_account_count enable row level security;
revoke all on public.admin_account_count from public, anon, authenticated;

insert into public.admin_account_count (singleton, total)
select true, count(*) from public.profiles where role = 'admin'
on conflict (singleton) do update set total = excluded.total;

create or replace function public.enforce_admin_account_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  was_admin boolean := false;
  is_admin_now boolean := false;
begin
  if TG_OP <> 'INSERT' then
    was_admin := OLD.role = 'admin';
  end if;
  if TG_OP <> 'DELETE' then
    is_admin_now := NEW.role = 'admin';
  end if;

  if is_admin_now and not was_admin then
    -- Updating the same row serializes promotions across concurrent requests.
    update public.admin_account_count set total = total + 1
    where singleton and total < 3;
    if not found then
      raise exception 'ADMIN_ACCOUNT_LIMIT_REACHED';
    end if;
  elsif was_admin and not is_admin_now then
    update public.admin_account_count set total = total - 1 where singleton;
  end if;

  return null;
end;
$$;

revoke all on function public.enforce_admin_account_limit() from public, anon, authenticated;

drop trigger if exists enforce_admin_account_limit on public.profiles;
create trigger enforce_admin_account_limit
after insert or update of role or delete on public.profiles
for each row execute function public.enforce_admin_account_limit();

commit;

-- =====================================================================
-- NusaVerse (versi Static / Hugging Face): skema database + aturan keamanan
-- Jalankan di Supabase Dashboard > SQL Editor > New query > Run.
-- Aman dijalankan ulang (idempotent). Jika sebelumnya memakai versi Flask, jalankan ini juga.
--
-- PRINSIP: di aplikasi static, browser TIDAK dipercaya. Semua hak akses dijaga di sini:
--   * Row Level Security (RLS) pada setiap tabel
--   * fungsi SECURITY DEFINER untuk aksi yang butuh hak lebih (admin, audit log)
--   * pengguna tidak punya hak mengubah role / status akun / audit log secara langsung
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. profiles
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  username      text not null,
  role          text not null default 'user' check (role in ('user', 'admin')),
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  last_login_at timestamptz,
  constraint profiles_username_format check (username ~ '^[A-Za-z0-9_.]{3,30}$')
);
create unique index if not exists profiles_username_lower_key on public.profiles (lower(username));

-- Profil dibuat otomatis untuk setiap akun baru. Role SELALU 'user' (metadata dari klien tidak pernah dipakai untuk role).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_username text := new.raw_user_meta_data ->> 'username';
begin
  if v_username is null or v_username !~ '^[A-Za-z0-9_.]{3,30}$' then
    v_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 10);
  end if;
  insert into public.profiles (id, username) values (new.id, v_username);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 2. models  (admin mengatur model aktif; hanya satu yang boleh aktif)
-- ---------------------------------------------------------------------
create table if not exists public.models (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 100),
  version     text not null unique check (char_length(version) between 1 and 50),
  description text check (description is null or char_length(description) <= 300),
  is_active   boolean not null default false,
  created_at  timestamptz not null default now()
);
create unique index if not exists models_one_active on public.models (is_active) where is_active;

insert into public.models (name, version, description, is_active)
values ('NusaVerse SVM classifier', 'v1.0', 'Initial model (runs in the browser)', true)
on conflict (version) do nothing;

-- ---------------------------------------------------------------------
-- 3. predictions (riwayat)  -- hasil dihitung di browser, jadi dianggap "dilaporkan pengguna"
--    UBAH daftar label di bawah jika kelas model berubah.
-- ---------------------------------------------------------------------
create table if not exists public.predictions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  source          text not null check (source in ('upload', 'photo', 'live')),
  feature_method  text not null check (char_length(feature_method) <= 30),
  model_version   text not null,
  face_count      integer not null default 0 check (face_count between 0 and 50),
  result_label    text check (result_label is null or result_label in
                    ('Ambon', 'Batak', 'Chinese', 'Javanese', 'Kalimantan', 'Papuan', 'Toraja')),
  detection_score real check (detection_score is null or (detection_score >= 0 and detection_score <= 1)),
  details         jsonb,
  status          text not null default 'ok' check (status in ('ok', 'error')),
  error_message   text check (error_message is null or char_length(error_message) <= 500),
  created_at      timestamptz not null default now()
);
create index if not exists predictions_user_created_idx on public.predictions (user_id, created_at desc);
create index if not exists predictions_created_idx on public.predictions (created_at);

-- ---------------------------------------------------------------------
-- 4. feedback
-- ---------------------------------------------------------------------
create table if not exists public.feedback (
  id              uuid primary key default gen_random_uuid(),
  prediction_id   uuid not null references public.predictions (id) on delete cascade,
  user_id         uuid not null references public.profiles (id) on delete cascade,
  is_correct      boolean not null,
  corrected_label text check (corrected_label is null or corrected_label in
                    ('Ambon', 'Batak', 'Chinese', 'Javanese', 'Kalimantan', 'Papuan', 'Toraja')),
  created_at      timestamptz not null default now(),
  unique (prediction_id, user_id)
);

-- ---------------------------------------------------------------------
-- 5. audit_log  (hanya bisa ditulis lewat fungsi di bawah; hanya admin yang bisa membaca)
-- ---------------------------------------------------------------------
create table if not exists public.audit_log (
  id              bigint generated always as identity primary key,
  actor_id        uuid references public.profiles (id) on delete set null,
  actor_username  text,
  action          text not null,
  target_user_id  uuid,
  target_username text,
  ip              text,
  details         jsonb,
  created_at      timestamptz not null default now()
);
create index if not exists audit_log_created_idx on public.audit_log (created_at desc);

-- ---------------------------------------------------------------------
-- 6. Fungsi pembantu
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and p.is_active);
$$;

create or replace function public.is_active_user()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_active);
$$;

-- Catatan audit internal (tidak bisa dipanggil klien). Aktor SELALU auth.uid(), tidak bisa dipalsukan.
create or replace function public._audit(p_action text, p_target uuid default null, p_details jsonb default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_actor text;
  v_target text;
  v_ip text;
begin
  select username into v_actor from public.profiles where id = auth.uid();
  if p_target is not null then
    select username into v_target from public.profiles where id = p_target;
  end if;
  begin
    v_ip := trim(split_part(coalesce((nullif(current_setting('request.headers', true), '')::jsonb) ->> 'x-forwarded-for', ''), ',', 1));
  exception when others then
    v_ip := null;
  end;
  insert into public.audit_log (actor_id, actor_username, action, target_user_id, target_username, ip, details)
  values (auth.uid(), v_actor, p_action, p_target, v_target, nullif(v_ip, ''), p_details);
end;
$$;

-- Audit otomatis saat email diverifikasi.
create or replace function public.handle_user_confirmed()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (actor_id, actor_username, action)
  select new.id, p.username, 'email_verified' from public.profiles p where p.id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_confirmed on auth.users;
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users
  for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.handle_user_confirmed();

-- Trigger predictions: pemilik SELALU pengguna yang login, versi model SELALU dari database,
-- dan ada batas 60 catatan per menit per pengguna.
create or replace function public.predictions_before_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_recent integer;
begin
  new.user_id := auth.uid();
  if new.user_id is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  new.model_version := coalesce((select m.version from public.models m where m.is_active limit 1), 'unknown');
  new.created_at := now();
  select count(*) into v_recent from public.predictions p
    where p.user_id = new.user_id and p.created_at > now() - interval '1 minute';
  if v_recent >= 60 then
    raise exception 'rate limit exceeded' using errcode = '53400';
  end if;
  if new.details is not null and pg_column_size(new.details) > 20000 then
    raise exception 'details too large';
  end if;
  return new;
end;
$$;

drop trigger if exists predictions_before_insert on public.predictions;
create trigger predictions_before_insert before insert on public.predictions
  for each row execute function public.predictions_before_insert();

-- ---------------------------------------------------------------------
-- 7. RLS
-- ---------------------------------------------------------------------
alter table public.profiles    enable row level security;
alter table public.models      enable row level security;
alter table public.predictions enable row level security;
alter table public.feedback    enable row level security;
alter table public.audit_log   enable row level security;

-- profiles: pengguna hanya membaca profilnya sendiri. Tidak ada INSERT/UPDATE/DELETE dari klien.
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles for select to authenticated
  using (id = auth.uid());

-- models: dibaca semua pengguna aktif; ditulis hanya lewat fungsi admin.
drop policy if exists models_select on public.models;
create policy models_select on public.models for select to authenticated
  using (public.is_active_user());

-- predictions: HANYA milik sendiri. Admin sengaja TIDAK punya policy baca: admin hanya melihat agregat.
drop policy if exists predictions_select_own on public.predictions;
create policy predictions_select_own on public.predictions for select to authenticated
  using (user_id = auth.uid() and public.is_active_user());

drop policy if exists predictions_insert_own on public.predictions;
create policy predictions_insert_own on public.predictions for insert to authenticated
  with check (user_id = auth.uid() and public.is_active_user());

-- feedback: hanya milik sendiri dan hanya untuk prediksi milik sendiri.
drop policy if exists feedback_select_own on public.feedback;
create policy feedback_select_own on public.feedback for select to authenticated
  using (user_id = auth.uid() and public.is_active_user());

drop policy if exists feedback_insert_own on public.feedback;
create policy feedback_insert_own on public.feedback for insert to authenticated
  with check (
    user_id = auth.uid() and public.is_active_user()
    and exists (select 1 from public.predictions p where p.id = prediction_id and p.user_id = auth.uid())
  );

drop policy if exists feedback_update_own on public.feedback;
create policy feedback_update_own on public.feedback for update to authenticated
  using (user_id = auth.uid() and public.is_active_user())
  with check (
    user_id = auth.uid() and public.is_active_user()
    and exists (select 1 from public.predictions p where p.id = prediction_id and p.user_id = auth.uid())
  );

-- audit_log: hanya admin yang membaca. Tidak ada policy tulis (penulisan lewat fungsi SECURITY DEFINER).
drop policy if exists audit_log_select_admin on public.audit_log;
create policy audit_log_select_admin on public.audit_log for select to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------
-- 8. Fungsi RPC untuk klien
-- ---------------------------------------------------------------------
-- Cek username (boleh dipanggil sebelum login, saat mendaftar).
create or replace function public.username_available(p_username text)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(p_username));
$$;

-- Batalkan pendaftaran yang BELUM terverifikasi (mis. salah ketik email) agar username bisa dipakai lagi.
-- Butuh id yang hanya diketahui peminta (dikembalikan saat sign-up) + username yang cocok + akun < 1 jam.
create or replace function public.cancel_unconfirmed_signup(p_user_id uuid, p_username text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from auth.users u
  where u.id = p_user_id
    and u.email_confirmed_at is null
    and u.created_at > now() - interval '1 hour'
    and exists (select 1 from public.profiles p where p.id = u.id and lower(p.username) = lower(p_username));
end;
$$;

create or replace function public.touch_login()
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set last_login_at = now() where id = auth.uid() and is_active;
  if found then
    perform public._audit('login_ok');
  end if;
end;
$$;

-- Hanya dua aksi ini yang boleh dicatat dari klien.
create or replace function public.log_event(p_action text, p_details jsonb default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.is_active_user() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_action not in ('password_changed', 'password_reset_completed') then
    raise exception 'action not allowed' using errcode = '42501';
  end if;
  perform public._audit(p_action, null, null);
end;
$$;

-- Pengguna (role user) menghapus seluruh riwayatnya sendiri; feedback terkait ikut terhapus.
create or replace function public.delete_my_history()
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_count integer;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and is_active and role = 'user') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  with d as (delete from public.predictions where user_id = auth.uid() returning 1)
  select count(*) into v_count from d;
  perform public._audit('history_deleted', null, jsonb_build_object('count', v_count));
  return v_count;
end;
$$;

-- ---------------------------------------------------------------------
-- 9. Fungsi RPC khusus ADMIN (setiap fungsi memeriksa is_admin() di dalamnya)
-- ---------------------------------------------------------------------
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
      'users',        (select count(*) from public.profiles),
      'active_users', (select count(*) from public.profiles where is_active),
      'admins',       (select count(*) from public.profiles where role = 'admin'),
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
  select count(*) into v_total from public.profiles p where v_q = '' or p.username ilike '%' || v_q || '%';
  select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc), '[]'::jsonb) into v_rows from (
    select p.id, p.username, p.role, p.is_active, p.created_at, p.last_login_at
    from public.profiles p
    where v_q = '' or p.username ilike '%' || v_q || '%'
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
  select role into v_old from public.profiles where id = p_user_id;
  if v_old is null then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  update public.profiles set role = p_role where id = p_user_id;
  perform public._audit('role_changed', p_user_id, jsonb_build_object('from', v_old, 'to', p_role));
end;
$$;

-- Mengembalikan email pengguna agar admin bisa memicu email reset password. Admin tidak pernah melihat/menentukan password.
create or replace function public.admin_user_email(p_user_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_email text;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select u.email into v_email from auth.users u where u.id = p_user_id;
  if v_email is null then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  perform public._audit('password_reset_sent', p_user_id);
  return v_email;
end;
$$;

create or replace function public.admin_add_model(p_name text, p_version text, p_description text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  insert into public.models (name, version, description)
  values (trim(p_name), trim(p_version), nullif(trim(coalesce(p_description, '')), ''))
  returning id into v_id;
  perform public._audit('model_added', null, jsonb_build_object('version', trim(p_version)));
  return v_id;
end;
$$;

create or replace function public.admin_activate_model(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_version text;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select version into v_version from public.models where id = p_id;
  if v_version is null then
    raise exception 'model not found' using errcode = 'P0002';
  end if;
  update public.models set is_active = false where is_active and id <> p_id;
  update public.models set is_active = true where id = p_id;
  perform public._audit('model_activated', null, jsonb_build_object('version', v_version));
end;
$$;

-- ---------------------------------------------------------------------
-- 10. Hak akses (prinsip hak minimum)
-- ---------------------------------------------------------------------
revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

grant select on public.profiles, public.models, public.audit_log to authenticated;  -- dibatasi policy RLS di atas
grant select, insert on public.predictions to authenticated;
grant select, insert, update on public.feedback to authenticated;

-- dipakai di dalam ekspresi policy RLS (dijalankan sebagai pemanggil)
grant execute on function public.is_admin(), public.is_active_user() to authenticated;
-- sebelum login
grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.cancel_unconfirmed_signup(uuid, text) to anon, authenticated;
-- setelah login
grant execute on function public.touch_login() to authenticated;
grant execute on function public.log_event(text, jsonb) to authenticated;
grant execute on function public.delete_my_history() to authenticated;
-- admin (setiap fungsi memeriksa is_admin() di dalamnya)
grant execute on function public.admin_stats() to authenticated;
grant execute on function public.admin_list_users(text, integer, integer) to authenticated;
grant execute on function public.admin_set_active(uuid, boolean) to authenticated;
grant execute on function public.admin_set_role(uuid, text) to authenticated;
grant execute on function public.admin_user_email(uuid) to authenticated;
grant execute on function public.admin_add_model(text, text, text) to authenticated;
grant execute on function public.admin_activate_model(uuid) to authenticated;

-- fungsi baru di masa depan tidak otomatis bisa dipanggil publik
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

-- Table finder portal: database, access rules and live updates.
-- Paste the whole file into Supabase > SQL Editor and press Run. It is safe to run again.
-- BEFORE YOU RUN: change the email and name on the last lines to your own.

create schema if not exists private;

create table if not exists public.staff (
  email text primary key check (email = lower(trim(email)) and email <> ''),
  name  text not null default '',
  role  text not null default 'door' check (role in ('admin','door'))
);
create table if not exists public.villas (
  key text primary key, name text not null, table_no text not null default '', note text not null default '',
  pax int, guests jsonb not null default '[]', arr date, dep date, vip int, repeat int, coach text, agent text
);
create table if not exists public.seated (
  key text primary key references public.villas(key) on update cascade on delete cascade,
  seated boolean not null default false, at timestamptz not null default now(), by_email text
);

-- The signed-in person's role, or null if they are not on the staff list.
create or replace function private.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select s.role from public.staff s join auth.users u on lower(u.email) = s.email
  where u.id = (select auth.uid()) and u.email_confirmed_at is not null
$$;
create or replace function private.my_email() returns text
language sql stable security definer set search_path = '' as $$
  select lower(u.email) from auth.users u where u.id = (select auth.uid())
$$;
revoke all on function private.my_role(), private.my_email() from public;
grant usage on schema private to authenticated;
grant execute on function private.my_role(), private.my_email() to authenticated;

-- The database, not the phone, records who marked a villa and when.
create or replace function private.stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.seated is distinct from old.seated then
    new.at := now(); new.by_email := private.my_email();
  end if;
  return new;
end $$;
drop trigger if exists stamp on public.seated;
create trigger stamp before insert or update on public.seated for each row execute function private.stamp();

alter table public.staff  enable row level security;
alter table public.villas enable row level security;
alter table public.seated enable row level security;
revoke all on public.staff, public.villas, public.seated from anon, authenticated;
grant select, insert, update, delete on public.staff, public.villas, public.seated to authenticated;

do $$ declare p record; begin
  for p in select policyname, tablename from pg_policies where schemaname = 'public' and tablename in ('staff','villas','seated')
  loop execute format('drop policy %I on public.%I', p.policyname, p.tablename); end loop;
end $$;
-- Staff list: admins see and change it; others see only their own line. Nobody can change their own line.
create policy staff_read on public.staff for select to authenticated
  using ((select private.my_role()) = 'admin' or ((select private.my_role()) is not null and email = (select private.my_email())));
create policy staff_add on public.staff for insert to authenticated with check ((select private.my_role()) = 'admin');
create policy staff_edit on public.staff for update to authenticated
  using ((select private.my_role()) = 'admin' and email <> (select private.my_email())) with check ((select private.my_role()) = 'admin');
create policy staff_remove on public.staff for delete to authenticated
  using ((select private.my_role()) = 'admin' and email <> (select private.my_email()));
-- Villas: all staff read, admins change.
create policy villas_read on public.villas for select to authenticated using ((select private.my_role()) is not null);
create policy villas_add on public.villas for insert to authenticated with check ((select private.my_role()) = 'admin');
create policy villas_edit on public.villas for update to authenticated
  using ((select private.my_role()) = 'admin') with check ((select private.my_role()) = 'admin');
create policy villas_remove on public.villas for delete to authenticated using ((select private.my_role()) = 'admin');
-- Seated marks: all staff read, mark and undo.
create policy seated_read on public.seated for select to authenticated using ((select private.my_role()) is not null);
create policy seated_add on public.seated for insert to authenticated with check ((select private.my_role()) is not null);
create policy seated_edit on public.seated for update to authenticated
  using ((select private.my_role()) is not null) with check ((select private.my_role()) is not null);
create policy seated_remove on public.seated for delete to authenticated using ((select private.my_role()) = 'admin');

do $$ declare t text; begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then create publication supabase_realtime; end if;
  foreach t in array array['villas','seated'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t)
    then execute format('alter publication supabase_realtime add table public.%I', t); end if;
  end loop;
end $$;

-- The first admin. This must match the email you sign in with.
insert into public.staff (email, name, role) values
  (lower('your.email@example.com'), 'Your name', 'admin')
on conflict (email) do update set role = 'admin';

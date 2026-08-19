-- Fase 1B: profiles, platforms, user_platforms, vehicles, RLS e trigger de perfil.

create type public.fuel_type as enum (
  'gasoline',
  'ethanol',
  'flex',
  'diesel',
  'gnv',
  'other'
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  timezone text not null default 'America/Sao_Paulo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.platforms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.user_platforms (
  user_id uuid not null references auth.users (id) on delete cascade,
  platform_id uuid not null references public.platforms (id) on delete restrict,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (user_id, platform_id)
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  model text not null,
  year integer,
  fuel_type public.fuel_type not null,
  average_consumption numeric(8, 2),
  fuel_price numeric(12, 2),
  maintenance_cost_per_km numeric(12, 4) not null default 0,
  is_active boolean not null default true,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint vehicles_year_range check (year is null or (year >= 1980 and year <= 2100)),
  constraint vehicles_consumption_positive check (
    average_consumption is null or average_consumption > 0
  ),
  constraint vehicles_fuel_price_non_negative check (
    fuel_price is null or fuel_price >= 0
  ),
  constraint vehicles_maintenance_non_negative check (maintenance_cost_per_km >= 0)
);

create index vehicles_user_id_idx on public.vehicles (user_id);
create index vehicles_user_id_active_idx on public.vehicles (user_id, is_active);
create unique index vehicles_one_primary_per_user
  on public.vehicles (user_id)
  where is_primary;
create index user_platforms_user_id_idx on public.user_platforms (user_id);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger vehicles_set_updated_at
  before update on public.vehicles
  for each row execute function public.set_updated_at();

insert into public.platforms (id, name, slug, is_active)
values
  ('11111111-1111-4111-8111-111111111111', 'Uber', 'uber', true),
  ('22222222-2222-4222-8222-222222222222', '99', '99', true),
  ('33333333-3333-4333-8333-333333333333', 'inDrive', 'indrive', true),
  ('44444444-4444-4444-8444-444444444444', 'Particular', 'particular', true),
  ('55555555-5555-4555-8555-555555555555', 'Outros', 'outros', true);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id, full_name)
select
  users.id,
  coalesce(nullif(trim(users.raw_user_meta_data ->> 'full_name'), ''), '')
from auth.users as users
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.platforms enable row level security;
alter table public.user_platforms enable row level security;
alter table public.vehicles enable row level security;

create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()));

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy platforms_select_active
  on public.platforms
  for select
  to authenticated
  using (is_active = true);

create policy user_platforms_select_own
  on public.user_platforms
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy user_platforms_insert_own
  on public.user_platforms
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy user_platforms_update_own
  on public.user_platforms
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy vehicles_select_own
  on public.vehicles
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy vehicles_insert_own
  on public.vehicles
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy vehicles_update_own
  on public.vehicles
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on public.profiles from anon, public;
revoke all on public.platforms from anon, public;
revoke all on public.user_platforms from anon, public;
revoke all on public.vehicles from anon, public;

grant select, update on public.profiles to authenticated;
grant select on public.platforms to authenticated;
grant select, insert, update on public.user_platforms to authenticated;
grant select, insert, update on public.vehicles to authenticated;
grant usage on type public.fuel_type to authenticated;

-- Fase 1C: jornadas com múltiplas plataformas, receitas e despesas.

create table public.journeys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete restrict,
  started_at timestamptz not null,
  ended_at timestamptz,
  kilometers numeric(10, 1) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint journeys_km_non_negative check (kilometers >= 0),
  constraint journeys_end_after_start check (
    ended_at is null or ended_at >= started_at
  )
);

create unique index journeys_one_open_per_user
  on public.journeys (user_id)
  where ended_at is null;

create index journeys_user_id_idx on public.journeys (user_id);
create index journeys_user_started_idx on public.journeys (user_id, started_at desc);

create table public.journey_platforms (
  id uuid primary key default gen_random_uuid(),
  journey_id uuid not null references public.journeys (id) on delete cascade,
  platform_id uuid not null references public.platforms (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint journey_platforms_unique unique (journey_id, platform_id)
);

create index journey_platforms_journey_id_idx on public.journey_platforms (journey_id);
create index journey_platforms_platform_id_idx on public.journey_platforms (platform_id);

create table public.revenues (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  journey_id uuid references public.journeys (id) on delete set null,
  platform_id uuid not null references public.platforms (id) on delete restrict,
  amount_cents integer not null,
  occurred_at timestamptz not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint revenues_amount_positive check (amount_cents > 0)
);

create index revenues_user_id_idx on public.revenues (user_id);
create index revenues_user_occurred_idx on public.revenues (user_id, occurred_at desc);
create index revenues_platform_id_idx on public.revenues (platform_id);
create index revenues_journey_id_idx on public.revenues (journey_id);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  journey_id uuid references public.journeys (id) on delete set null,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  platform_id uuid references public.platforms (id) on delete restrict,
  category text not null,
  amount_cents integer not null,
  liters numeric(10, 3),
  price_per_liter numeric(12, 2),
  occurred_at timestamptz not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint expenses_amount_positive check (amount_cents > 0),
  constraint expenses_category_allowed check (
    category in (
      'combustivel',
      'alimentacao',
      'pedagio',
      'estacionamento',
      'lavagem',
      'manutencao',
      'aluguel',
      'outras'
    )
  ),
  constraint expenses_fuel_fields check (
    (liters is null and price_per_liter is null)
    or (liters is not null and price_per_liter is not null and liters > 0 and price_per_liter >= 0)
  )
);

create index expenses_user_id_idx on public.expenses (user_id);
create index expenses_user_occurred_idx on public.expenses (user_id, occurred_at desc);
create index expenses_journey_id_idx on public.expenses (journey_id);

create trigger journeys_set_updated_at
  before update on public.journeys
  for each row execute function public.set_updated_at();

create trigger revenues_set_updated_at
  before update on public.revenues
  for each row execute function public.set_updated_at();

create trigger expenses_set_updated_at
  before update on public.expenses
  for each row execute function public.set_updated_at();

create or replace function public.enforce_entry_matches_journey()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.journey_id is null then
    return new;
  end if;

  if not exists (
    select 1
    from public.journeys as journeys
    where journeys.id = new.journey_id
      and journeys.user_id = new.user_id
  ) then
    raise exception 'journey_user_mismatch';
  end if;

  if tg_table_name = 'revenues' then
    if not exists (
      select 1
      from public.journey_platforms as journey_platforms
      where journey_platforms.journey_id = new.journey_id
        and journey_platforms.platform_id = new.platform_id
    ) then
      raise exception 'platform_not_in_journey';
    end if;
  end if;

  if tg_table_name = 'expenses' and new.platform_id is not null then
    if not exists (
      select 1
      from public.journey_platforms as journey_platforms
      where journey_platforms.journey_id = new.journey_id
        and journey_platforms.platform_id = new.platform_id
    ) then
      raise exception 'platform_not_in_journey';
    end if;
  end if;

  return new;
end;
$$;

create trigger revenues_match_journey
  before insert or update on public.revenues
  for each row execute function public.enforce_entry_matches_journey();

create trigger expenses_match_journey
  before insert or update on public.expenses
  for each row execute function public.enforce_entry_matches_journey();

alter table public.journeys enable row level security;
alter table public.journey_platforms enable row level security;
alter table public.revenues enable row level security;
alter table public.expenses enable row level security;

create policy journeys_select_own
  on public.journeys for select to authenticated
  using (user_id = (select auth.uid()));

create policy journeys_insert_own
  on public.journeys for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy journeys_update_own
  on public.journeys for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy journey_platforms_select_own
  on public.journey_platforms for select to authenticated
  using (
    exists (
      select 1 from public.journeys as journeys
      where journeys.id = journey_id
        and journeys.user_id = (select auth.uid())
    )
  );

create policy journey_platforms_insert_own
  on public.journey_platforms for insert to authenticated
  with check (
    exists (
      select 1 from public.journeys as journeys
      where journeys.id = journey_id
        and journeys.user_id = (select auth.uid())
    )
  );

create policy journey_platforms_delete_own
  on public.journey_platforms for delete to authenticated
  using (
    exists (
      select 1 from public.journeys as journeys
      where journeys.id = journey_id
        and journeys.user_id = (select auth.uid())
    )
  );

create policy revenues_select_own
  on public.revenues for select to authenticated
  using (user_id = (select auth.uid()));

create policy revenues_insert_own
  on public.revenues for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy revenues_update_own
  on public.revenues for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy revenues_delete_own
  on public.revenues for delete to authenticated
  using (user_id = (select auth.uid()));

create policy expenses_select_own
  on public.expenses for select to authenticated
  using (user_id = (select auth.uid()));

create policy expenses_insert_own
  on public.expenses for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy expenses_update_own
  on public.expenses for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy expenses_delete_own
  on public.expenses for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.journeys from anon, public;
revoke all on public.journey_platforms from anon, public;
revoke all on public.revenues from anon, public;
revoke all on public.expenses from anon, public;

grant select, insert, update on public.journeys to authenticated;
grant select, insert, delete on public.journey_platforms to authenticated;
grant select, insert, update, delete on public.revenues to authenticated;
grant select, insert, update, delete on public.expenses to authenticated;

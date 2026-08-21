-- Fase 1M: configuração de custos estimados por veículo + snapshot na jornada.
-- Sem backfill de jornadas existentes (snapshots permanecem null).

create table if not exists public.vehicle_cost_configs (
  vehicle_id uuid primary key references public.vehicles (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  maintenance_mode text not null default 'legacy'
    check (maintenance_mode in ('legacy', 'guided', 'manual_override')),
  maintenance_cents_per_km integer not null default 0
    check (maintenance_cents_per_km >= 0),
  maintenance_manual_cents_per_km integer
    check (maintenance_manual_cents_per_km is null or maintenance_manual_cents_per_km >= 0),
  depreciation_enabled boolean not null default false,
  depreciation_current_value_cents integer
    check (depreciation_current_value_cents is null or depreciation_current_value_cents >= 0),
  depreciation_residual_value_cents integer
    check (depreciation_residual_value_cents is null or depreciation_residual_value_cents >= 0),
  depreciation_remaining_km numeric(12, 1)
    check (depreciation_remaining_km is null or depreciation_remaining_km > 0),
  depreciation_cents_per_km integer
    check (depreciation_cents_per_km is null or depreciation_cents_per_km >= 0),
  insurance_mode text not null default 'none'
    check (insurance_mode in ('none', 'estimated', 'manual')),
  insurance_monthly_cents integer
    check (insurance_monthly_cents is null or insurance_monthly_cents >= 0),
  insurance_estimated_monthly_km numeric(12, 1)
    check (insurance_estimated_monthly_km is null or insurance_estimated_monthly_km > 0),
  insurance_cents_per_km integer
    check (insurance_cents_per_km is null or insurance_cents_per_km >= 0),
  config_version integer not null default 1 check (config_version >= 1),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint vehicle_cost_configs_depreciation_fields check (
    (
      depreciation_enabled = false
      and depreciation_current_value_cents is null
      and depreciation_residual_value_cents is null
      and depreciation_remaining_km is null
      and depreciation_cents_per_km is null
    )
    or (
      depreciation_enabled = true
      and depreciation_current_value_cents is not null
      and depreciation_residual_value_cents is not null
      and depreciation_remaining_km is not null
      and depreciation_remaining_km > 0
      and depreciation_residual_value_cents <= depreciation_current_value_cents
      and depreciation_cents_per_km is not null
    )
  ),
  constraint vehicle_cost_configs_insurance_estimated check (
    (
      insurance_mode <> 'estimated'
      and insurance_monthly_cents is null
      and insurance_estimated_monthly_km is null
      and insurance_cents_per_km is null
    )
    or (
      insurance_mode = 'estimated'
      and insurance_monthly_cents is not null
      and insurance_estimated_monthly_km is not null
      and insurance_estimated_monthly_km > 0
      and insurance_cents_per_km is not null
    )
  ),
  constraint vehicle_cost_configs_manual_override check (
    maintenance_mode <> 'manual_override'
    or (
      maintenance_mode = 'manual_override'
      and maintenance_manual_cents_per_km is not null
    )
  )
);

create index if not exists vehicle_cost_configs_user_id_idx
  on public.vehicle_cost_configs (user_id);

create table if not exists public.vehicle_maintenance_items (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  category text not null
    check (category in ('pneus', 'oleo_filtros', 'revisoes', 'freios', 'outros')),
  label text not null,
  total_cost_cents integer not null check (total_cost_cents >= 0),
  life_km numeric(12, 1) not null check (life_km > 0),
  cents_per_km integer not null check (cents_per_km >= 0),
  is_active boolean not null default true,
  archived_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint vehicle_maintenance_items_label_len check (char_length(trim(label)) between 2 and 80)
);

create index if not exists vehicle_maintenance_items_vehicle_id_idx
  on public.vehicle_maintenance_items (vehicle_id);
create index if not exists vehicle_maintenance_items_user_id_idx
  on public.vehicle_maintenance_items (user_id);
create index if not exists vehicle_maintenance_items_active_idx
  on public.vehicle_maintenance_items (vehicle_id, is_active);

alter table public.journeys
  add column if not exists snap_maintenance_cents_per_km integer
    check (snap_maintenance_cents_per_km is null or snap_maintenance_cents_per_km >= 0);

alter table public.journeys
  add column if not exists snap_depreciation_cents_per_km integer
    check (snap_depreciation_cents_per_km is null or snap_depreciation_cents_per_km >= 0);

alter table public.journeys
  add column if not exists snap_insurance_cents_per_km integer
    check (snap_insurance_cents_per_km is null or snap_insurance_cents_per_km >= 0);

alter table public.journeys
  add column if not exists snap_maintenance_mode text
    check (
      snap_maintenance_mode is null
      or snap_maintenance_mode in ('legacy', 'guided', 'manual_override')
    );

alter table public.journeys
  add column if not exists snap_insurance_mode text
    check (
      snap_insurance_mode is null
      or snap_insurance_mode in ('none', 'estimated', 'manual')
    );

alter table public.journeys
  add column if not exists snap_cost_config_version integer
    check (snap_cost_config_version is null or snap_cost_config_version >= 1);

alter table public.journeys
  add column if not exists snap_cost_rates_at timestamptz;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists vehicle_cost_configs_set_updated_at on public.vehicle_cost_configs;
create trigger vehicle_cost_configs_set_updated_at
  before update on public.vehicle_cost_configs
  for each row execute function public.set_updated_at();

drop trigger if exists vehicle_maintenance_items_set_updated_at on public.vehicle_maintenance_items;
create trigger vehicle_maintenance_items_set_updated_at
  before update on public.vehicle_maintenance_items
  for each row execute function public.set_updated_at();

create or replace function public.enforce_vehicle_cost_ownership()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_owner uuid;
  v_active boolean;
begin
  select vehicles.user_id, vehicles.is_active
  into v_owner, v_active
  from public.vehicles as vehicles
  where vehicles.id = new.vehicle_id;

  if v_owner is null then
    raise exception 'vehicle_not_found';
  end if;

  if new.user_id is distinct from v_owner then
    raise exception 'vehicle_ownership_mismatch';
  end if;

  if tg_table_name = 'vehicle_cost_configs' and v_active is not true then
    raise exception 'vehicle_archived';
  end if;

  return new;
end;
$$;

drop trigger if exists vehicle_cost_configs_ownership on public.vehicle_cost_configs;
create trigger vehicle_cost_configs_ownership
  before insert or update on public.vehicle_cost_configs
  for each row execute function public.enforce_vehicle_cost_ownership();

drop trigger if exists vehicle_maintenance_items_ownership on public.vehicle_maintenance_items;
create trigger vehicle_maintenance_items_ownership
  before insert or update on public.vehicle_maintenance_items
  for each row execute function public.enforce_vehicle_cost_ownership();

create or replace function public.forbid_journey_cost_snapshot_mutation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if old.snap_cost_rates_at is not null then
    if new.snap_maintenance_cents_per_km is distinct from old.snap_maintenance_cents_per_km
      or new.snap_depreciation_cents_per_km is distinct from old.snap_depreciation_cents_per_km
      or new.snap_insurance_cents_per_km is distinct from old.snap_insurance_cents_per_km
      or new.snap_maintenance_mode is distinct from old.snap_maintenance_mode
      or new.snap_insurance_mode is distinct from old.snap_insurance_mode
      or new.snap_cost_config_version is distinct from old.snap_cost_config_version
      or new.snap_cost_rates_at is distinct from old.snap_cost_rates_at
    then
      raise exception 'cost_snapshot_immutable';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists journeys_forbid_cost_snapshot_mutation on public.journeys;
create trigger journeys_forbid_cost_snapshot_mutation
  before update on public.journeys
  for each row execute function public.forbid_journey_cost_snapshot_mutation();

alter table public.vehicle_cost_configs enable row level security;
alter table public.vehicle_maintenance_items enable row level security;

drop policy if exists vehicle_cost_configs_select_own on public.vehicle_cost_configs;
create policy vehicle_cost_configs_select_own
  on public.vehicle_cost_configs for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists vehicle_cost_configs_insert_own on public.vehicle_cost_configs;
create policy vehicle_cost_configs_insert_own
  on public.vehicle_cost_configs for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists vehicle_cost_configs_update_own on public.vehicle_cost_configs;
create policy vehicle_cost_configs_update_own
  on public.vehicle_cost_configs for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists vehicle_maintenance_items_select_own on public.vehicle_maintenance_items;
create policy vehicle_maintenance_items_select_own
  on public.vehicle_maintenance_items for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists vehicle_maintenance_items_insert_own on public.vehicle_maintenance_items;
create policy vehicle_maintenance_items_insert_own
  on public.vehicle_maintenance_items for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists vehicle_maintenance_items_update_own on public.vehicle_maintenance_items;
create policy vehicle_maintenance_items_update_own
  on public.vehicle_maintenance_items for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on public.vehicle_cost_configs from anon, public;
revoke all on public.vehicle_maintenance_items from anon, public;
grant select, insert, update on public.vehicle_cost_configs to authenticated;
grant select, insert, update on public.vehicle_maintenance_items to authenticated;

create or replace function public.save_vehicle_cost_config(
  p_vehicle_id uuid,
  p_maintenance_mode text,
  p_maintenance_manual_cents_per_km integer,
  p_depreciation_enabled boolean,
  p_depreciation_current_value_cents integer,
  p_depreciation_residual_value_cents integer,
  p_depreciation_remaining_km numeric,
  p_insurance_mode text,
  p_insurance_monthly_cents integer,
  p_insurance_estimated_monthly_km numeric,
  p_items jsonb default '[]'::jsonb
)
returns public.vehicle_cost_configs
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_vehicle public.vehicles;
  v_row public.vehicle_cost_configs;
  v_maint_cents integer := 0;
  v_dep_cents integer := null;
  v_ins_cents integer := null;
  v_item jsonb;
  v_life numeric;
  v_total integer;
  v_cents integer;
  v_sum integer := 0;
  v_version integer := 1;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  select * into v_vehicle
  from public.vehicles as vehicles
  where vehicles.id = p_vehicle_id
    and vehicles.user_id = v_user;

  if not found then
    raise exception 'vehicle_not_owned';
  end if;

  if v_vehicle.is_active is not true then
    raise exception 'vehicle_archived';
  end if;

  if p_maintenance_mode not in ('legacy', 'guided', 'manual_override') then
    raise exception 'maintenance_mode_invalid';
  end if;

  if p_insurance_mode not in ('none', 'estimated', 'manual') then
    raise exception 'insurance_mode_invalid';
  end if;

  if p_maintenance_mode = 'legacy' then
    v_maint_cents := greatest(0, round(v_vehicle.maintenance_cost_per_km * 100)::integer);
  elsif p_maintenance_mode = 'manual_override' then
    if p_maintenance_manual_cents_per_km is null or p_maintenance_manual_cents_per_km < 0 then
      raise exception 'maintenance_manual_invalid';
    end if;
    v_maint_cents := p_maintenance_manual_cents_per_km;
  else
    if p_items is null or jsonb_typeof(p_items) <> 'array' then
      raise exception 'maintenance_items_required';
    end if;
    for v_item in select * from jsonb_array_elements(p_items)
    loop
      if coalesce((v_item->>'is_active')::boolean, true) is not true then
        continue;
      end if;
      v_total := (v_item->>'total_cost_cents')::integer;
      v_life := (v_item->>'life_km')::numeric;
      if v_total is null or v_total < 0 then
        raise exception 'maintenance_item_cost_invalid';
      end if;
      if v_life is null or v_life <= 0 then
        raise exception 'maintenance_item_life_invalid';
      end if;
      v_cents := round(v_total / v_life)::integer;
      v_sum := v_sum + v_cents;
    end loop;
    v_maint_cents := greatest(0, v_sum);
  end if;

  if coalesce(p_depreciation_enabled, false) then
    if p_depreciation_current_value_cents is null
      or p_depreciation_residual_value_cents is null
      or p_depreciation_remaining_km is null
      or p_depreciation_remaining_km <= 0
    then
      raise exception 'depreciation_incomplete';
    end if;
    if p_depreciation_residual_value_cents > p_depreciation_current_value_cents then
      raise exception 'depreciation_residual_gt_current';
    end if;
    if p_depreciation_current_value_cents < 0
      or p_depreciation_residual_value_cents < 0
    then
      raise exception 'depreciation_negative';
    end if;
    v_dep_cents := round(
      (p_depreciation_current_value_cents - p_depreciation_residual_value_cents)
      / p_depreciation_remaining_km
    )::integer;
    if v_dep_cents < 0 then
      v_dep_cents := 0;
    end if;
  end if;

  if p_insurance_mode = 'estimated' then
    if p_insurance_monthly_cents is null
      or p_insurance_monthly_cents < 0
      or p_insurance_estimated_monthly_km is null
      or p_insurance_estimated_monthly_km <= 0
    then
      raise exception 'insurance_estimated_invalid';
    end if;
    v_ins_cents := round(
      p_insurance_monthly_cents / p_insurance_estimated_monthly_km
    )::integer;
    if v_ins_cents < 0 then
      v_ins_cents := 0;
    end if;
  end if;

  select configs.config_version + 1
  into v_version
  from public.vehicle_cost_configs as configs
  where configs.vehicle_id = p_vehicle_id;

  if v_version is null then
    v_version := 1;
  end if;

  insert into public.vehicle_cost_configs as configs (
    vehicle_id,
    user_id,
    maintenance_mode,
    maintenance_cents_per_km,
    maintenance_manual_cents_per_km,
    depreciation_enabled,
    depreciation_current_value_cents,
    depreciation_residual_value_cents,
    depreciation_remaining_km,
    depreciation_cents_per_km,
    insurance_mode,
    insurance_monthly_cents,
    insurance_estimated_monthly_km,
    insurance_cents_per_km,
    config_version
  )
  values (
    p_vehicle_id,
    v_user,
    p_maintenance_mode,
    v_maint_cents,
    case when p_maintenance_mode = 'manual_override' then p_maintenance_manual_cents_per_km else null end,
    coalesce(p_depreciation_enabled, false),
    case when coalesce(p_depreciation_enabled, false) then p_depreciation_current_value_cents else null end,
    case when coalesce(p_depreciation_enabled, false) then p_depreciation_residual_value_cents else null end,
    case when coalesce(p_depreciation_enabled, false) then p_depreciation_remaining_km else null end,
    v_dep_cents,
    p_insurance_mode,
    case when p_insurance_mode = 'estimated' then p_insurance_monthly_cents else null end,
    case when p_insurance_mode = 'estimated' then p_insurance_estimated_monthly_km else null end,
    v_ins_cents,
    v_version
  )
  on conflict (vehicle_id) do update set
    maintenance_mode = excluded.maintenance_mode,
    maintenance_cents_per_km = excluded.maintenance_cents_per_km,
    maintenance_manual_cents_per_km = excluded.maintenance_manual_cents_per_km,
    depreciation_enabled = excluded.depreciation_enabled,
    depreciation_current_value_cents = excluded.depreciation_current_value_cents,
    depreciation_residual_value_cents = excluded.depreciation_residual_value_cents,
    depreciation_remaining_km = excluded.depreciation_remaining_km,
    depreciation_cents_per_km = excluded.depreciation_cents_per_km,
    insurance_mode = excluded.insurance_mode,
    insurance_monthly_cents = excluded.insurance_monthly_cents,
    insurance_estimated_monthly_km = excluded.insurance_estimated_monthly_km,
    insurance_cents_per_km = excluded.insurance_cents_per_km,
    config_version = excluded.config_version,
    updated_at = timezone('utc', now())
  returning * into v_row;

  update public.vehicle_maintenance_items
  set is_active = false,
      archived_at = timezone('utc', now()),
      updated_at = timezone('utc', now())
  where vehicle_id = p_vehicle_id
    and user_id = v_user
    and is_active = true;

  if p_maintenance_mode = 'guided' and p_items is not null then
    for v_item in select * from jsonb_array_elements(p_items)
    loop
      v_total := (v_item->>'total_cost_cents')::integer;
      v_life := (v_item->>'life_km')::numeric;
      if v_total is null or v_life is null or v_life <= 0 then
        continue;
      end if;
      v_cents := round(v_total / v_life)::integer;
      insert into public.vehicle_maintenance_items (
        vehicle_id,
        user_id,
        category,
        label,
        total_cost_cents,
        life_km,
        cents_per_km,
        is_active,
        sort_order
      )
      values (
        p_vehicle_id,
        v_user,
        coalesce(v_item->>'category', 'outros'),
        trim(coalesce(v_item->>'label', 'Item')),
        v_total,
        v_life,
        greatest(0, v_cents),
        coalesce((v_item->>'is_active')::boolean, true),
        coalesce((v_item->>'sort_order')::integer, 0)
      );
    end loop;
  end if;

  if p_maintenance_mode in ('guided', 'manual_override') then
    update public.vehicles
    set maintenance_cost_per_km = (v_maint_cents::numeric / 100),
        updated_at = timezone('utc', now())
    where id = p_vehicle_id
      and user_id = v_user;
  end if;

  return v_row;
end;
$$;

revoke all on function public.save_vehicle_cost_config(
  uuid, text, integer, boolean, integer, integer, numeric, text, integer, numeric, jsonb
) from public, anon;
grant execute on function public.save_vehicle_cost_config(
  uuid, text, integer, boolean, integer, integer, numeric, text, integer, numeric, jsonb
) to authenticated;

create or replace function public.start_journey(
  p_vehicle_id uuid,
  p_platform_ids uuid[],
  p_started_at timestamptz
)
returns public.journeys
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_journey public.journeys;
  v_requested int;
  v_active int;
  v_vehicle public.vehicles;
  v_config public.vehicle_cost_configs;
  v_maint integer;
  v_dep integer;
  v_ins integer;
  v_maint_mode text;
  v_ins_mode text;
  v_version integer;
  v_has_config boolean := false;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  if p_platform_ids is null or cardinality(p_platform_ids) < 1 then
    raise exception 'platforms_required';
  end if;

  select count(*) into v_requested
  from (select distinct unnest(p_platform_ids) as platform_id) as requested;

  if v_requested < 1 then
    raise exception 'platforms_required';
  end if;

  select * into v_vehicle
  from public.vehicles as vehicles
  where vehicles.id = p_vehicle_id
    and vehicles.user_id = v_user
    and vehicles.is_active = true;

  if not found then
    raise exception 'vehicle_not_owned';
  end if;

  select count(*) into v_active
  from public.platforms as platforms
  where platforms.id in (
      select distinct unnest(p_platform_ids)
    )
    and platforms.is_active = true;

  if v_active <> v_requested then
    raise exception 'platform_invalid';
  end if;

  if exists (
    select 1
    from public.journeys as journeys
    where journeys.user_id = v_user
      and journeys.ended_at is null
  ) then
    raise exception 'open_journey_exists';
  end if;

  select * into v_config
  from public.vehicle_cost_configs as configs
  where configs.vehicle_id = p_vehicle_id
    and configs.user_id = v_user;

  v_has_config := found;

  if v_has_config then
    v_maint := v_config.maintenance_cents_per_km;
    v_maint_mode := v_config.maintenance_mode;
    v_version := v_config.config_version;
    v_ins_mode := v_config.insurance_mode;
    if v_config.depreciation_enabled then
      v_dep := v_config.depreciation_cents_per_km;
    else
      v_dep := null;
    end if;
    if v_config.insurance_mode = 'estimated' then
      v_ins := v_config.insurance_cents_per_km;
    else
      v_ins := null;
    end if;
  else
    v_maint := greatest(0, round(v_vehicle.maintenance_cost_per_km * 100)::integer);
    v_maint_mode := 'legacy';
    v_ins_mode := 'none';
    v_dep := null;
    v_ins := null;
    v_version := null;
  end if;

  insert into public.journeys (
    user_id,
    vehicle_id,
    started_at,
    kilometers,
    snap_maintenance_cents_per_km,
    snap_depreciation_cents_per_km,
    snap_insurance_cents_per_km,
    snap_maintenance_mode,
    snap_insurance_mode,
    snap_cost_config_version,
    snap_cost_rates_at
  )
  values (
    v_user,
    p_vehicle_id,
    p_started_at,
    0,
    v_maint,
    v_dep,
    v_ins,
    v_maint_mode,
    v_ins_mode,
    v_version,
    timezone('utc', now())
  )
  returning * into v_journey;

  insert into public.journey_platforms (journey_id, platform_id)
  select v_journey.id, requested.platform_id
  from (select distinct unnest(p_platform_ids) as platform_id) as requested;

  return v_journey;
end;
$$;

revoke all on function public.start_journey(uuid, uuid[], timestamptz) from public, anon;
grant execute on function public.start_journey(uuid, uuid[], timestamptz) to authenticated;

revoke all on function public.enforce_vehicle_cost_ownership() from public, anon, authenticated;
revoke all on function public.forbid_journey_cost_snapshot_mutation() from public, anon, authenticated;

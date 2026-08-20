-- Fase 1H: soft-delete financeiro + onboarding atômico.

alter table public.revenues
  add column if not exists deleted_at timestamptz;

alter table public.expenses
  add column if not exists deleted_at timestamptz;

create index if not exists revenues_user_active_occurred_idx
  on public.revenues (user_id, occurred_at desc)
  where deleted_at is null;

create index if not exists expenses_user_active_occurred_idx
  on public.expenses (user_id, occurred_at desc)
  where deleted_at is null;

create or replace function public.save_workspace(
  p_full_name text,
  p_timezone text,
  p_platform_ids uuid[],
  p_vehicle_name text,
  p_vehicle_model text,
  p_vehicle_year integer,
  p_fuel_type public.fuel_type,
  p_average_consumption numeric,
  p_fuel_price numeric,
  p_maintenance_cost_per_km numeric
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_requested int;
  v_active int;
  v_vehicle_id uuid;
  v_platform uuid;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  if p_full_name is null or length(trim(p_full_name)) < 2 then
    raise exception 'full_name_required';
  end if;

  if p_timezone is null or length(trim(p_timezone)) < 3 then
    raise exception 'timezone_required';
  end if;

  if p_platform_ids is null or cardinality(p_platform_ids) < 1 then
    raise exception 'platforms_required';
  end if;

  if p_vehicle_name is null or length(trim(p_vehicle_name)) < 2 then
    raise exception 'vehicle_name_required';
  end if;

  if p_vehicle_model is null or length(trim(p_vehicle_model)) < 2 then
    raise exception 'vehicle_model_required';
  end if;

  if p_maintenance_cost_per_km is null or p_maintenance_cost_per_km < 0 then
    raise exception 'maintenance_invalid';
  end if;

  select count(*) into v_requested
  from (select distinct unnest(p_platform_ids) as platform_id) as requested;

  if v_requested < 1 then
    raise exception 'platforms_required';
  end if;

  select count(*) into v_active
  from public.platforms as platforms
  where platforms.id in (select distinct unnest(p_platform_ids))
    and platforms.is_active = true;

  if v_active <> v_requested then
    raise exception 'platform_invalid';
  end if;

  insert into public.profiles (id, full_name, timezone)
  values (v_user, trim(p_full_name), trim(p_timezone))
  on conflict (id) do update
    set full_name = excluded.full_name,
        timezone = excluded.timezone,
        updated_at = timezone('utc', now());

  update public.user_platforms
  set is_active = false
  where user_id = v_user
    and platform_id not in (select distinct unnest(p_platform_ids));

  for v_platform in
    select distinct unnest(p_platform_ids)
  loop
    insert into public.user_platforms (user_id, platform_id, is_active)
    values (v_user, v_platform, true)
    on conflict (user_id, platform_id) do update
      set is_active = true;
  end loop;

  select vehicles.id
  into v_vehicle_id
  from public.vehicles as vehicles
  where vehicles.user_id = v_user
    and vehicles.is_active = true
  order by vehicles.created_at asc
  limit 1;

  update public.vehicles
  set is_primary = false,
      updated_at = timezone('utc', now())
  where user_id = v_user
    and (v_vehicle_id is null or id <> v_vehicle_id);

  if v_vehicle_id is null then
    insert into public.vehicles (
      user_id,
      name,
      model,
      year,
      fuel_type,
      average_consumption,
      fuel_price,
      maintenance_cost_per_km,
      is_active,
      is_primary
    )
    values (
      v_user,
      trim(p_vehicle_name),
      trim(p_vehicle_model),
      p_vehicle_year,
      p_fuel_type,
      p_average_consumption,
      p_fuel_price,
      p_maintenance_cost_per_km,
      true,
      true
    );
  else
    update public.vehicles
    set name = trim(p_vehicle_name),
        model = trim(p_vehicle_model),
        year = p_vehicle_year,
        fuel_type = p_fuel_type,
        average_consumption = p_average_consumption,
        fuel_price = p_fuel_price,
        maintenance_cost_per_km = p_maintenance_cost_per_km,
        is_active = true,
        is_primary = true,
        updated_at = timezone('utc', now())
    where id = v_vehicle_id
      and user_id = v_user;
  end if;
end;
$$;

revoke all on function public.save_workspace(
  text, text, uuid[], text, text, integer, public.fuel_type, numeric, numeric, numeric
) from public, anon;

grant execute on function public.save_workspace(
  text, text, uuid[], text, text, integer, public.fuel_type, numeric, numeric, numeric
) to authenticated;

-- Fase 1L: CRUD seguro de veículos (criar, editar, principal atômico, arquivar).
-- Sem DELETE físico. Regras de negócio garantidas no banco + RPCs SECURITY INVOKER.

-- ---------------------------------------------------------------------------
-- Constraints / índices
-- ---------------------------------------------------------------------------
alter table public.vehicles
  drop constraint if exists vehicles_primary_must_be_active;

alter table public.vehicles
  add constraint vehicles_primary_must_be_active
  check (not is_primary or is_active);

-- Índice parcial já existente: vehicles_one_primary_per_user (user_id) where is_primary
-- Garante no máximo um principal por usuário (incluindo corridas entre abas).

-- ---------------------------------------------------------------------------
-- Trigger: impede arquivar último ativo / com jornada aberta / principal inativo
-- ---------------------------------------------------------------------------
create or replace function public.enforce_vehicle_lifecycle()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_active_count int;
begin
  if tg_op <> 'UPDATE' then
    return new;
  end if;

  if new.is_primary and not new.is_active then
    raise exception 'primary_must_be_active';
  end if;

  -- Arquivamento (ativo → inativo)
  if old.is_active and not new.is_active then
    select count(*)::int
      into v_active_count
    from public.vehicles as vehicles
    where vehicles.user_id = old.user_id
      and vehicles.is_active = true
      and vehicles.id <> old.id;

    if v_active_count < 1 then
      raise exception 'last_active_vehicle';
    end if;

    if exists (
      select 1
      from public.journeys as journeys
      where journeys.vehicle_id = old.id
        and journeys.user_id = old.user_id
        and journeys.ended_at is null
    ) then
      raise exception 'vehicle_has_open_journey';
    end if;

    -- Principal arquivado deve perder o selo neste mesmo UPDATE
    if new.is_primary then
      raise exception 'archive_primary_requires_replacement';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists vehicles_enforce_lifecycle on public.vehicles;
create trigger vehicles_enforce_lifecycle
  before update on public.vehicles
  for each row
  execute function public.enforce_vehicle_lifecycle();

revoke all on function public.enforce_vehicle_lifecycle() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- save_workspace: edita o veículo principal ativo (não o mais antigo)
-- ---------------------------------------------------------------------------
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
    and vehicles.is_primary = true
  limit 1;

  if v_vehicle_id is null then
    select vehicles.id
    into v_vehicle_id
    from public.vehicles as vehicles
    where vehicles.user_id = v_user
      and vehicles.is_active = true
    order by vehicles.created_at asc
    limit 1;
  end if;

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
    set is_primary = false,
        updated_at = timezone('utc', now())
    where user_id = v_user
      and id <> v_vehicle_id
      and is_primary = true;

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

-- ---------------------------------------------------------------------------
-- create_vehicle
-- ---------------------------------------------------------------------------
create or replace function public.create_vehicle(
  p_name text,
  p_model text,
  p_year integer,
  p_fuel_type public.fuel_type,
  p_average_consumption numeric,
  p_fuel_price numeric,
  p_maintenance_cost_per_km numeric,
  p_make_primary boolean default false
)
returns public.vehicles
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_has_active boolean;
  v_row public.vehicles;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  if p_name is null or length(trim(p_name)) < 2 then
    raise exception 'vehicle_name_required';
  end if;

  if p_model is null or length(trim(p_model)) < 2 then
    raise exception 'vehicle_model_required';
  end if;

  if p_maintenance_cost_per_km is null or p_maintenance_cost_per_km < 0 then
    raise exception 'maintenance_invalid';
  end if;

  select exists (
    select 1
    from public.vehicles as vehicles
    where vehicles.user_id = v_user
      and vehicles.is_active = true
  )
  into v_has_active;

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
    trim(p_name),
    trim(p_model),
    p_year,
    p_fuel_type,
    p_average_consumption,
    p_fuel_price,
    p_maintenance_cost_per_km,
    true,
    not v_has_active
  )
  returning * into v_row;

  if p_make_primary and v_has_active then
    update public.vehicles
    set is_primary = false,
        updated_at = timezone('utc', now())
    where user_id = v_user
      and is_primary = true
      and id <> v_row.id;

    update public.vehicles
    set is_primary = true,
        updated_at = timezone('utc', now())
    where id = v_row.id
      and user_id = v_user
    returning * into v_row;
  end if;

  return v_row;
end;
$$;

-- ---------------------------------------------------------------------------
-- update_vehicle (só ativo próprio)
-- ---------------------------------------------------------------------------
create or replace function public.update_vehicle(
  p_id uuid,
  p_name text,
  p_model text,
  p_year integer,
  p_fuel_type public.fuel_type,
  p_average_consumption numeric,
  p_fuel_price numeric,
  p_maintenance_cost_per_km numeric
)
returns public.vehicles
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_row public.vehicles;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  if p_name is null or length(trim(p_name)) < 2 then
    raise exception 'vehicle_name_required';
  end if;

  if p_model is null or length(trim(p_model)) < 2 then
    raise exception 'vehicle_model_required';
  end if;

  if p_maintenance_cost_per_km is null or p_maintenance_cost_per_km < 0 then
    raise exception 'maintenance_invalid';
  end if;

  update public.vehicles
  set name = trim(p_name),
      model = trim(p_model),
      year = p_year,
      fuel_type = p_fuel_type,
      average_consumption = p_average_consumption,
      fuel_price = p_fuel_price,
      maintenance_cost_per_km = p_maintenance_cost_per_km,
      updated_at = timezone('utc', now())
  where id = p_id
    and user_id = v_user
    and is_active = true
  returning * into v_row;

  if not found then
    raise exception 'vehicle_not_found';
  end if;

  return v_row;
end;
$$;

-- ---------------------------------------------------------------------------
-- set_primary_vehicle (atômico)
-- ---------------------------------------------------------------------------
create or replace function public.set_primary_vehicle(p_id uuid)
returns public.vehicles
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_row public.vehicles;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  if not exists (
    select 1
    from public.vehicles as vehicles
    where vehicles.id = p_id
      and vehicles.user_id = v_user
      and vehicles.is_active = true
  ) then
    raise exception 'vehicle_not_found';
  end if;

  update public.vehicles
  set is_primary = false,
      updated_at = timezone('utc', now())
  where user_id = v_user
    and is_primary = true
    and id <> p_id;

  update public.vehicles
  set is_primary = true,
      updated_at = timezone('utc', now())
  where id = p_id
    and user_id = v_user
    and is_active = true
  returning * into v_row;

  if not found then
    raise exception 'vehicle_not_found';
  end if;

  return v_row;
end;
$$;

-- ---------------------------------------------------------------------------
-- archive_vehicle (com troca explícita se for o principal)
-- ---------------------------------------------------------------------------
create or replace function public.archive_vehicle(
  p_id uuid,
  p_new_primary_id uuid default null
)
returns public.vehicles
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_target public.vehicles;
  v_row public.vehicles;
  v_active_count int;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  select *
    into v_target
  from public.vehicles as vehicles
  where vehicles.id = p_id
    and vehicles.user_id = v_user
    and vehicles.is_active = true;

  if not found then
    raise exception 'vehicle_not_found';
  end if;

  select count(*)::int
    into v_active_count
  from public.vehicles as vehicles
  where vehicles.user_id = v_user
    and vehicles.is_active = true;

  if v_active_count <= 1 then
    raise exception 'last_active_vehicle';
  end if;

  if exists (
    select 1
    from public.journeys as journeys
    where journeys.vehicle_id = p_id
      and journeys.user_id = v_user
      and journeys.ended_at is null
  ) then
    raise exception 'vehicle_has_open_journey';
  end if;

  if v_target.is_primary then
    if p_new_primary_id is null or p_new_primary_id = p_id then
      raise exception 'archive_primary_requires_replacement';
    end if;

    if not exists (
      select 1
      from public.vehicles as vehicles
      where vehicles.id = p_new_primary_id
        and vehicles.user_id = v_user
        and vehicles.is_active = true
    ) then
      raise exception 'replacement_invalid';
    end if;

    update public.vehicles
    set is_primary = false,
        updated_at = timezone('utc', now())
    where user_id = v_user
      and is_primary = true;

    update public.vehicles
    set is_primary = true,
        updated_at = timezone('utc', now())
    where id = p_new_primary_id
      and user_id = v_user
      and is_active = true;
  end if;

  update public.vehicles
  set is_active = false,
      is_primary = false,
      updated_at = timezone('utc', now())
  where id = p_id
    and user_id = v_user
  returning * into v_row;

  if not found then
    raise exception 'archive_failed';
  end if;

  return v_row;
end;
$$;

revoke all on function public.create_vehicle(
  text, text, integer, public.fuel_type, numeric, numeric, numeric, boolean
) from public, anon;
revoke all on function public.update_vehicle(
  uuid, text, text, integer, public.fuel_type, numeric, numeric, numeric
) from public, anon;
revoke all on function public.set_primary_vehicle(uuid) from public, anon;
revoke all on function public.archive_vehicle(uuid, uuid) from public, anon;

grant execute on function public.create_vehicle(
  text, text, integer, public.fuel_type, numeric, numeric, numeric, boolean
) to authenticated;
grant execute on function public.update_vehicle(
  uuid, text, text, integer, public.fuel_type, numeric, numeric, numeric
) to authenticated;
grant execute on function public.set_primary_vehicle(uuid) to authenticated;
grant execute on function public.archive_vehicle(uuid, uuid) to authenticated;

-- DELETE físico continua sem grant (já revogado na fase 1B).

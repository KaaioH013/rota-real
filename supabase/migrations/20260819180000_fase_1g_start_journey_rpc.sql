-- Fase 1G: criação atômica de jornada e plataformas (RPC transacional).

create or replace function public.start_journey(
  p_vehicle_id uuid,
  p_platform_ids uuid[],
  p_started_at timestamptz
)
returns public.journeys
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_journey public.journeys;
  v_requested int;
  v_active int;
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

  if not exists (
    select 1
    from public.vehicles as vehicles
    where vehicles.id = p_vehicle_id
      and vehicles.user_id = v_user
      and vehicles.is_active = true
  ) then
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

  insert into public.journeys (
    user_id,
    vehicle_id,
    started_at,
    kilometers
  )
  values (
    v_user,
    p_vehicle_id,
    p_started_at,
    0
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

-- Fase 1P: arquivar jornada (soft-delete) + lançamentos vinculados.

alter table public.journeys
  add column if not exists deleted_at timestamptz;

create index if not exists journeys_user_active_started_idx
  on public.journeys (user_id, started_at desc)
  where deleted_at is null;

-- Uma jornada aberta por usuário: só entre não arquivadas.
drop index if exists public.journeys_one_open_per_user;
create unique index journeys_one_open_per_user
  on public.journeys (user_id)
  where ended_at is null and deleted_at is null;

drop policy if exists journeys_select_own on public.journeys;
create policy journeys_select_own
  on public.journeys for select to authenticated
  using (
    user_id = (select auth.uid())
    and deleted_at is null
  );

drop policy if exists journeys_update_own on public.journeys;
create policy journeys_update_own
  on public.journeys for update to authenticated
  using (
    user_id = (select auth.uid())
    and deleted_at is null
  )
  with check (
    user_id = (select auth.uid())
    and deleted_at is null
  );

-- SECURITY DEFINER: SELECT RLS esconde a linha após preencher deleted_at.
create or replace function public.archive_journey(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_count int;
  v_now timestamptz := timezone('utc', now());
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  update public.journeys as journeys
  set
    deleted_at = v_now,
    updated_at = v_now,
    -- Encerra jornada aberta para liberar índice único e start_journey.
    ended_at = coalesce(journeys.ended_at, v_now)
  where journeys.id = p_id
    and journeys.user_id = v_user
    and journeys.deleted_at is null;

  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'archive_failed';
  end if;

  update public.journey_pauses as pauses
  set
    ended_at = coalesce(pauses.ended_at, v_now),
    updated_at = v_now
  where pauses.journey_id = p_id
    and pauses.user_id = v_user
    and pauses.ended_at is null;

  update public.revenues as revenues
  set
    deleted_at = v_now,
    updated_at = v_now
  where revenues.journey_id = p_id
    and revenues.user_id = v_user
    and revenues.deleted_at is null;

  update public.expenses as expenses
  set
    deleted_at = v_now,
    updated_at = v_now
  where expenses.journey_id = p_id
    and expenses.user_id = v_user
    and expenses.deleted_at is null;
end;
$$;

revoke all on function public.archive_journey(uuid) from public, anon;
grant execute on function public.archive_journey(uuid) to authenticated;

-- Export: status archived em jornadas (schema_version 3).
create or replace function public.export_my_account_data()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  result jsonb;
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  select jsonb_build_object(
    'exported_at', timezone('utc', now()),
    'schema_version', 3,
    'notes', jsonb_build_object(
      'theme_preference',
      'Aparência (Sistema/Claro/Escuro) fica só neste aparelho e não é armazenada no servidor.'
    ),
    'account', jsonb_build_object(
      'user_id', uid,
      'email', (select u.email from auth.users u where u.id = uid)
    ),
    'profile', (
      select to_jsonb(p) from public.profiles p where p.id = uid
    ),
    'platforms_enabled', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'platform_id', up.platform_id,
          'platform_name', pl.name,
          'created_at', up.created_at
        )
        order by pl.name
      )
      from public.user_platforms up
      join public.platforms pl on pl.id = up.platform_id
      where up.user_id = uid
    ), '[]'::jsonb),
    'vehicles', coalesce((
      select jsonb_agg(to_jsonb(v) order by v.created_at)
      from public.vehicles v where v.user_id = uid
    ), '[]'::jsonb),
    'vehicle_cost_configs', coalesce((
      select jsonb_agg(to_jsonb(c) order by c.created_at)
      from public.vehicle_cost_configs c where c.user_id = uid
    ), '[]'::jsonb),
    'vehicle_maintenance_items', coalesce((
      select jsonb_agg(to_jsonb(i) order by i.created_at)
      from public.vehicle_maintenance_items i where i.user_id = uid
    ), '[]'::jsonb),
    'journeys', coalesce((
      select jsonb_agg(
        to_jsonb(j) || jsonb_build_object(
          'status', case when j.deleted_at is null then 'active' else 'archived' end
        )
        order by j.started_at
      )
      from public.journeys j where j.user_id = uid
    ), '[]'::jsonb),
    'journey_platforms', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', jp.id,
          'journey_id', jp.journey_id,
          'platform_id', jp.platform_id,
          'created_at', jp.created_at
        )
        order by jp.created_at
      )
      from public.journey_platforms jp
      join public.journeys j on j.id = jp.journey_id
      where j.user_id = uid
    ), '[]'::jsonb),
    'journey_pauses', coalesce((
      select jsonb_agg(to_jsonb(p) order by p.started_at)
      from public.journey_pauses p where p.user_id = uid
    ), '[]'::jsonb),
    'revenues', coalesce((
      select jsonb_agg(
        to_jsonb(r) || jsonb_build_object(
          'status', case when r.deleted_at is null then 'active' else 'archived' end
        )
        order by r.occurred_at
      )
      from public.revenues r where r.user_id = uid
    ), '[]'::jsonb),
    'expenses', coalesce((
      select jsonb_agg(
        to_jsonb(e) || jsonb_build_object(
          'status', case when e.deleted_at is null then 'active' else 'archived' end
        )
        order by e.occurred_at
      )
      from public.expenses e where e.user_id = uid
    ), '[]'::jsonb)
  )
  into result;

  return result;
end;
$$;

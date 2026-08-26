-- Fase 1O: pausas de jornada (tempo pausado não conta no tempo de turno / R$/hora).

create table public.journey_pauses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  journey_id uuid not null references public.journeys (id) on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint journey_pauses_end_after_start check (
    ended_at is null or ended_at >= started_at
  )
);

create index journey_pauses_user_journey_idx
  on public.journey_pauses (user_id, journey_id, started_at);

-- Uma pausa aberta por jornada
create unique index journey_pauses_one_open_per_journey
  on public.journey_pauses (journey_id)
  where ended_at is null;

alter table public.journey_pauses enable row level security;

create policy journey_pauses_select_own
  on public.journey_pauses for select to authenticated
  using (user_id = (select auth.uid()));

create policy journey_pauses_insert_own
  on public.journey_pauses for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy journey_pauses_update_own
  on public.journey_pauses for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on table public.journey_pauses from public, anon;
grant select, insert, update on table public.journey_pauses to authenticated;

create or replace function public.pause_journey(p_journey_id uuid)
returns public.journey_pauses
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  journey public.journeys%rowtype;
  pause_row public.journey_pauses%rowtype;
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  select * into journey
  from public.journeys
  where id = p_journey_id and user_id = uid
  for update;

  if not found then
    raise exception 'journey_not_found';
  end if;

  if journey.ended_at is not null then
    raise exception 'journey_already_ended';
  end if;

  if exists (
    select 1 from public.journey_pauses
    where journey_id = p_journey_id and ended_at is null
  ) then
    raise exception 'journey_already_paused';
  end if;

  insert into public.journey_pauses (user_id, journey_id, started_at)
  values (uid, p_journey_id, timezone('utc', now()))
  returning * into pause_row;

  return pause_row;
end;
$$;

create or replace function public.resume_journey(p_journey_id uuid)
returns public.journey_pauses
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  journey public.journeys%rowtype;
  pause_row public.journey_pauses%rowtype;
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  select * into journey
  from public.journeys
  where id = p_journey_id and user_id = uid
  for update;

  if not found then
    raise exception 'journey_not_found';
  end if;

  if journey.ended_at is not null then
    raise exception 'journey_already_ended';
  end if;

  update public.journey_pauses
  set
    ended_at = timezone('utc', now()),
    updated_at = timezone('utc', now())
  where journey_id = p_journey_id
    and user_id = uid
    and ended_at is null
  returning * into pause_row;

  if not found then
    raise exception 'journey_not_paused';
  end if;

  return pause_row;
end;
$$;

-- Ao encerrar a jornada, fecha pausa aberta no mesmo instante do fim.
create or replace function public.close_open_pause_on_journey_end()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.ended_at is null and new.ended_at is not null then
    update public.journey_pauses
    set
      ended_at = new.ended_at,
      updated_at = timezone('utc', now())
    where journey_id = new.id
      and ended_at is null;
  end if;
  return new;
end;
$$;

drop trigger if exists journeys_close_pause_on_end on public.journeys;
create trigger journeys_close_pause_on_end
  after update of ended_at on public.journeys
  for each row
  execute function public.close_open_pause_on_journey_end();

revoke all on function public.pause_journey(uuid) from public, anon;
revoke all on function public.resume_journey(uuid) from public, anon;
grant execute on function public.pause_journey(uuid) to authenticated;
grant execute on function public.resume_journey(uuid) to authenticated;

-- Inclui pausas no export da conta (se a função existir).
do $$
begin
  if to_regprocedure('public.export_my_account_data()') is not null then
    execute $fn$
      create or replace function public.export_my_account_data()
      returns jsonb
      language plpgsql
      security definer
      set search_path = ''
      as $body$
      declare
        uid uuid := auth.uid();
        result jsonb;
      begin
        if uid is null then
          raise exception 'not authenticated';
        end if;

        select jsonb_build_object(
          'exported_at', timezone('utc', now()),
          'schema_version', 2,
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
            select jsonb_agg(to_jsonb(j) order by j.started_at)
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
      $body$;
    $fn$;
  end if;
end;
$$;

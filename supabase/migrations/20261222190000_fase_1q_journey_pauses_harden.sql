-- Fase 1Q: pausas de jornada só pelas RPCs e restritas ao dono da jornada.
-- Remove a escrita direta em journey_pauses; pause_journey e o fechamento
-- automático passam a filtrar também por user_id.
-- Aplicada em produção em 2026-12-22 pelo SQL Editor. Pode ser reaplicada.

drop policy if exists journey_pauses_insert_own on public.journey_pauses;
drop policy if exists journey_pauses_update_own on public.journey_pauses;

revoke insert, update, delete, truncate
  on table public.journey_pauses
  from public, anon, authenticated;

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
    where journey_id = p_journey_id
      and user_id = uid
      and ended_at is null
  ) then
    raise exception 'journey_already_paused';
  end if;

  insert into public.journey_pauses (user_id, journey_id, started_at)
  values (uid, p_journey_id, timezone('utc', now()))
  returning * into pause_row;

  return pause_row;
end;
$$;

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
      and user_id = new.user_id
      and ended_at is null;
  end if;
  return new;
end;
$$;

revoke all on function public.pause_journey(uuid) from public, anon;
grant execute on function public.pause_journey(uuid) to authenticated;

-- Fase 1K: endurece archive_* RPCs, limites de entrada e índice de filtro.

-- ---------------------------------------------------------------------------
-- RPCs de arquivamento: search_path vazio + nomes qualificados
-- SECURITY DEFINER continua necessário (SELECT RLS bloqueia UPDATE com deleted_at).
-- ---------------------------------------------------------------------------
create or replace function public.archive_revenue(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_count int;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  update public.revenues as revenues
  set deleted_at = timezone('utc', now()),
      updated_at = timezone('utc', now())
  where revenues.id = p_id
    and revenues.user_id = v_user
    and revenues.deleted_at is null;

  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'archive_failed';
  end if;
end;
$$;

create or replace function public.archive_expense(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_count int;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  update public.expenses as expenses
  set deleted_at = timezone('utc', now()),
      updated_at = timezone('utc', now())
  where expenses.id = p_id
    and expenses.user_id = v_user
    and expenses.deleted_at is null;

  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'archive_failed';
  end if;
end;
$$;

revoke all on function public.archive_revenue(uuid) from public, anon;
revoke all on function public.archive_expense(uuid) from public, anon;
grant execute on function public.archive_revenue(uuid) to authenticated;
grant execute on function public.archive_expense(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Limites realistas (compatíveis com dados atuais do piloto)
-- ---------------------------------------------------------------------------
alter table public.revenues
  drop constraint if exists revenues_amount_cents_max;
alter table public.revenues
  add constraint revenues_amount_cents_max
  check (amount_cents <= 10000000);

alter table public.expenses
  drop constraint if exists expenses_amount_cents_max;
alter table public.expenses
  add constraint expenses_amount_cents_max
  check (amount_cents <= 10000000);

alter table public.expenses
  drop constraint if exists expenses_liters_max;
alter table public.expenses
  add constraint expenses_liters_max
  check (liters is null or liters <= 500);

alter table public.expenses
  drop constraint if exists expenses_price_per_liter_max;
alter table public.expenses
  add constraint expenses_price_per_liter_max
  check (price_per_liter is null or price_per_liter <= 100);

alter table public.journeys
  drop constraint if exists journeys_kilometers_max;
alter table public.journeys
  add constraint journeys_kilometers_max
  check (kilometers <= 2000);

alter table public.journeys
  drop constraint if exists journeys_duration_max;
alter table public.journeys
  add constraint journeys_duration_max
  check (
    ended_at is null
    or ended_at <= started_at + interval '36 hours'
  );

-- ---------------------------------------------------------------------------
-- Índice: filtro de despesas por veículo (dashboard/histórico/CSV)
-- ---------------------------------------------------------------------------
create index if not exists expenses_user_vehicle_occurred_idx
  on public.expenses (user_id, vehicle_id, occurred_at desc)
  where deleted_at is null and vehicle_id is not null;

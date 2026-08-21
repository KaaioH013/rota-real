-- Fase 1I: soft-delete obrigatório, ownership de veículo e privilégios de funções.

-- ---------------------------------------------------------------------------
-- Soft-delete: sem DELETE/TRUNCATE físico em receitas/despesas
-- ---------------------------------------------------------------------------
revoke delete, truncate on table public.revenues from authenticated;
revoke delete, truncate on table public.expenses from authenticated;

drop policy if exists revenues_delete_own on public.revenues;
drop policy if exists expenses_delete_own on public.expenses;

drop policy if exists revenues_select_own on public.revenues;
create policy revenues_select_own
  on public.revenues for select to authenticated
  using (
    user_id = (select auth.uid())
    and deleted_at is null
  );

drop policy if exists revenues_insert_own on public.revenues;
create policy revenues_insert_own
  on public.revenues for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and deleted_at is null
  );

drop policy if exists revenues_update_own on public.revenues;
create policy revenues_update_own
  on public.revenues for update to authenticated
  using (
    user_id = (select auth.uid())
    and deleted_at is null
  )
  with check (
    user_id = (select auth.uid())
  );

drop policy if exists expenses_select_own on public.expenses;
create policy expenses_select_own
  on public.expenses for select to authenticated
  using (
    user_id = (select auth.uid())
    and deleted_at is null
  );

drop policy if exists expenses_insert_own on public.expenses;
create policy expenses_insert_own
  on public.expenses for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and deleted_at is null
  );

drop policy if exists expenses_update_own on public.expenses;
create policy expenses_update_own
  on public.expenses for update to authenticated
  using (
    user_id = (select auth.uid())
    and deleted_at is null
  )
  with check (
    user_id = (select auth.uid())
  );

create or replace function public.enforce_financial_soft_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.deleted_at is not null then
      raise exception 'archived_insert_forbidden';
    end if;
    return new;
  end if;

  if old.deleted_at is not null then
    raise exception 'archived_row_immutable';
  end if;

  if new.deleted_at is not null then
    if tg_table_name = 'revenues' then
      if new.id is distinct from old.id
        or new.user_id is distinct from old.user_id
        or new.journey_id is distinct from old.journey_id
        or new.platform_id is distinct from old.platform_id
        or new.amount_cents is distinct from old.amount_cents
        or new.occurred_at is distinct from old.occurred_at
        or new.notes is distinct from old.notes
        or new.created_at is distinct from old.created_at
      then
        raise exception 'soft_delete_only';
      end if;
    elsif tg_table_name = 'expenses' then
      if new.id is distinct from old.id
        or new.user_id is distinct from old.user_id
        or new.journey_id is distinct from old.journey_id
        or new.vehicle_id is distinct from old.vehicle_id
        or new.platform_id is distinct from old.platform_id
        or new.category is distinct from old.category
        or new.amount_cents is distinct from old.amount_cents
        or new.liters is distinct from old.liters
        or new.price_per_liter is distinct from old.price_per_liter
        or new.occurred_at is distinct from old.occurred_at
        or new.notes is distinct from old.notes
        or new.created_at is distinct from old.created_at
      then
        raise exception 'soft_delete_only';
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists revenues_enforce_soft_delete on public.revenues;
create trigger revenues_enforce_soft_delete
  before insert or update on public.revenues
  for each row execute function public.enforce_financial_soft_delete();

drop trigger if exists expenses_enforce_soft_delete on public.expenses;
create trigger expenses_enforce_soft_delete
  before insert or update on public.expenses
  for each row execute function public.enforce_financial_soft_delete();

revoke all on function public.enforce_financial_soft_delete() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Ownership de veículo (journeys.vehicle_id obrigatório; expenses.vehicle_id nullable)
-- ---------------------------------------------------------------------------
create or replace function public.enforce_vehicle_ownership()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.vehicle_id is null then
    return new;
  end if;

  if not exists (
    select 1
    from public.vehicles as vehicles
    where vehicles.id = new.vehicle_id
      and vehicles.user_id = new.user_id
  ) then
    raise exception 'vehicle_user_mismatch';
  end if;

  return new;
end;
$$;

drop trigger if exists journeys_enforce_vehicle_ownership on public.journeys;
create trigger journeys_enforce_vehicle_ownership
  before insert or update on public.journeys
  for each row execute function public.enforce_vehicle_ownership();

drop trigger if exists expenses_enforce_vehicle_ownership on public.expenses;
create trigger expenses_enforce_vehicle_ownership
  before insert or update on public.expenses
  for each row execute function public.enforce_vehicle_ownership();

revoke all on function public.enforce_vehicle_ownership() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Trigger-only SECURITY DEFINER: sem EXECUTE para papéis de API
-- ---------------------------------------------------------------------------
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- rls_auto_enable existe em alguns projetos gerenciados; no stack local pode não existir.
do $$
begin
  if exists (
    select 1
    from pg_proc as proc
    join pg_namespace as nsp on nsp.oid = proc.pronamespace
    where nsp.nspname = 'public'
      and proc.proname = 'rls_auto_enable'
  ) then
    execute 'revoke all on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end
$$;

-- RPCs legítimas permanecem executáveis por authenticated (sem alteração):
-- public.start_journey(uuid, uuid[], timestamptz)
-- public.save_workspace(text, text, uuid[], text, text, integer, fuel_type, numeric, numeric, numeric)

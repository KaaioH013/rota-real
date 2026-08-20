-- Fase 1J: soft-delete via RPC (SELECT RLS bloqueava UPDATE da linha arquivada).
-- Causa: Postgres aplica a policy SELECT também à nova linha do UPDATE.
-- SELECT exige deleted_at IS NULL; ao preencher deleted_at a transição falhava.

-- UPDATE autenticado: só edição de linhas ativas (não arquivar por UPDATE direto).
drop policy if exists revenues_update_own on public.revenues;
create policy revenues_update_own
  on public.revenues for update to authenticated
  using (
    user_id = (select auth.uid())
    and deleted_at is null
  )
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
    and deleted_at is null
  );

-- Arquivar: SECURITY DEFINER necessário para contornar SELECT-as-WITH-CHECK,
-- ainda validando auth.uid() e ownership. Trigger soft-delete continua ativo.
create or replace function public.archive_revenue(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_count int;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  update public.revenues
  set deleted_at = timezone('utc', now())
  where id = p_id
    and user_id = v_user
    and deleted_at is null;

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
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_count int;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  update public.expenses
  set deleted_at = timezone('utc', now())
  where id = p_id
    and user_id = v_user
    and deleted_at is null;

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

-- SELECT permanece: só ativos (deleted_at is null).
-- DELETE/TRUNCATE continuam revogados.
-- Triggers enforce_financial_soft_delete / ownership preservados.

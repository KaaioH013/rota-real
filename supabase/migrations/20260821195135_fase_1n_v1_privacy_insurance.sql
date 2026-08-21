-- Fase 1N: categoria estruturada "seguro" + exportação autenticada da própria conta.
-- Soft-delete SELECT continua ocultando arquivados na UI; o export usa SECURITY DEFINER.

alter table public.expenses
  drop constraint if exists expenses_category_allowed;

alter table public.expenses
  add constraint expenses_category_allowed check (
    category in (
      'combustivel',
      'alimentacao',
      'pedagio',
      'estacionamento',
      'lavagem',
      'manutencao',
      'aluguel',
      'seguro',
      'outras'
    )
  );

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
    'schema_version', 1,
    'notes', jsonb_build_object(
      'theme_preference',
      'Aparência (Sistema/Claro/Escuro) fica só neste aparelho e não é armazenada no servidor.'
    ),
    'account', jsonb_build_object(
      'user_id', uid,
      'email', (select u.email from auth.users u where u.id = uid)
    ),
    'profile', (
      select to_jsonb(p)
      from public.profiles p
      where p.id = uid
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
      from public.vehicles v
      where v.user_id = uid
    ), '[]'::jsonb),
    'vehicle_cost_configs', coalesce((
      select jsonb_agg(to_jsonb(c) order by c.created_at)
      from public.vehicle_cost_configs c
      where c.user_id = uid
    ), '[]'::jsonb),
    'vehicle_maintenance_items', coalesce((
      select jsonb_agg(to_jsonb(i) order by i.created_at)
      from public.vehicle_maintenance_items i
      where i.user_id = uid
    ), '[]'::jsonb),
    'journeys', coalesce((
      select jsonb_agg(to_jsonb(j) order by j.started_at)
      from public.journeys j
      where j.user_id = uid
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
    'revenues', coalesce((
      select jsonb_agg(
        to_jsonb(r) || jsonb_build_object(
          'status', case when r.deleted_at is null then 'active' else 'archived' end
        )
        order by r.occurred_at
      )
      from public.revenues r
      where r.user_id = uid
    ), '[]'::jsonb),
    'expenses', coalesce((
      select jsonb_agg(
        to_jsonb(e) || jsonb_build_object(
          'status', case when e.deleted_at is null then 'active' else 'archived' end
        )
        order by e.occurred_at
      )
      from public.expenses e
      where e.user_id = uid
    ), '[]'::jsonb)
  )
  into result;

  return result;
end;
$$;

revoke all on function public.export_my_account_data() from public;
grant execute on function public.export_my_account_data() to authenticated;

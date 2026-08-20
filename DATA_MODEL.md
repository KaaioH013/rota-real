# Modelo de dados inicial

## users/profiles

- `id` UUID
- `full_name` text
- `email` text
- `timezone` text default `America/Sao_Paulo`
- `created_at` timestamptz
- `updated_at` timestamptz

## platforms (catálogo global)

- `id` UUID
- `name` text
- `slug` text único
- `is_active` boolean
- `created_at` timestamptz

## user_platforms

- `user_id` UUID
- `platform_id` UUID
- `is_active` boolean
- `created_at` timestamptz
- único `(user_id, platform_id)`

## vehicles

- `id` UUID
- `user_id` UUID
- `name` text
- `model` text
- `year` integer nullable
- `fuel_type` enum/text
- `average_consumption` numeric nullable
- `fuel_price` numeric nullable
- `maintenance_cost_per_km` numeric default 0
- `is_active` boolean
- `is_primary` boolean (um principal por usuário)
- `created_at` timestamptz
- `updated_at` timestamptz

## journeys

- `id` UUID
- `user_id` UUID
- `vehicle_id` UUID
- `started_at` timestamptz
- `ended_at` timestamptz nullable
- `kilometers` numeric default 0
- `notes` text nullable
- `created_at` timestamptz
- `updated_at` timestamptz
- índice único parcial: uma jornada aberta (`ended_at is null`) por usuário
- duração calculada pelos timestamps, nunca por contador local

## journey_platforms

- `id` UUID
- `journey_id` UUID
- `platform_id` UUID
- `created_at` timestamptz
- único `(journey_id, platform_id)`
- Uber e 99 podem coexistir na mesma jornada
- não usar para calcular horas por aplicativo no MVP

## revenues

- `id` UUID
- `user_id` UUID
- `journey_id` UUID nullable
- `platform_id` UUID
- `amount_cents` integer
- `occurred_at` timestamptz
- `notes` text nullable
- `created_at` timestamptz
- `updated_at` timestamptz
- `deleted_at` timestamptz nullable (soft-delete; nulo = ativo)

## expenses

- `id` UUID
- `user_id` UUID
- `journey_id` UUID nullable
- `vehicle_id` UUID nullable
- `platform_id` UUID nullable
- `category` text
- `amount_cents` integer
- `liters` numeric nullable
- `price_per_liter` numeric nullable
- `occurred_at` timestamptz
- `notes` text nullable
- `created_at` timestamptz
- `updated_at` timestamptz
- `deleted_at` timestamptz nullable (soft-delete; nulo = ativo)

Preferir arquivamento via `deleted_at` a exclusão física de receitas e despesas.

## Índices obrigatórios

- `user_id` em todas as tabelas de negócio.
- `user_id + occurred_at` em receitas e despesas.
- `user_id + started_at` em jornadas.
- `platform_id` em journey_platforms e receitas.

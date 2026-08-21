# Observabilidade mínima (V1)

Sem Sentry, PostHog, analytics pagos ou cookies de rastreamento nesta versão.

## Saúde do app

- Endpoint interno: `GET /api/health`
- Resposta JSON com `ok`, `app`, `supabaseConfigured`, `supabaseReachable` e `ref` opaco.
- Sem dados de usuário, e-mail, token ou valores financeiros.

Verificação rápida:

```bash
curl -sS https://rotareal.csaanalytics.com.br/api/health
```

## Vercel

- Painel do projeto → Deployments / Runtime Logs.
- Procure linhas JSON com `level`, `ref`, `scope` e `message` estrutural.
- Não grave PII nos logs da aplicação.

## Supabase

- Painel do projeto → Logs (API / Auth / Postgres).
- Confirme Auth e Database healthy; use Advisors de segurança quando houver mudança de schema.
- Não cole secrets (`service_role`) em chats, issues ou capturas.

## Erros no app

- Falhas inesperadas geram `ref` / digest curto na UI quando disponível.
- Ao pedir suporte em `suporte@csaanalytics.com.br`, informe só o código de referência — não senha nem dump de tela com dados sensíveis.

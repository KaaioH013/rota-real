# E2E autenticado: local primeiro, staging opcional

A suíte autenticada do Prompt 14 roda **somente** contra:

- App em `http://127.0.0.1` ou `localhost`
- Supabase local (Docker), nunca o projeto de produção

Comandos: ver `e2e/README.md` (`e2e:local:up` / `e2e:local` / `e2e:local:down`).

## Staging remoto (opcional, não habilitado)

Se no futuro existir um projeto `rota-real-staging` separado:

1. Não reutilizar produção (`rotareal.csaanalytics.com.br`, `rota-real.vercel.app`, Supabase prod).
2. Redirect URLs só da URL de staging/preview.
3. Guard atual **recusa** writes em host não local — seria preciso um modo explícito e revisão de segurança.
4. Nunca colocar secrets de produção no GitHub Actions.

O workflow `.github/workflows/e2e.yml` hoje só executa o guard (bloqueio de produção), via `workflow_dispatch`.

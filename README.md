# Rota Real

SaaS/PWA mobile-first de gestão financeira para motoristas de aplicativo.

> Nome de trabalho: validar marca, domínio, redes sociais e disponibilidade jurídica antes do lançamento.

## Começar no Cursor

1. Leia `INDEX.md`.
2. Leia `AGENTS.md` e os arquivos em `.cursor/rules/`.
3. Leia `MVP_SPEC.md`, `ARCHITECTURE.md` e `DATA_MODEL.md`.
4. Use `CURSOR_PROMPT.md` para iniciar a implementação.
5. Implemente em fatias verticais pequenas e valide cada uma antes de avançar.

## Decisão principal

O produto começa como SaaS/PWA mobile-first. O núcleo financeiro será independente de GPS, leitura de tela e aplicativo nativo. Recursos avançados entrarão depois por módulos, incluindo um possível Android Companion.

## Domínio

- CSA Analytics: `https://csaanalytics.com.br`
- Aplicação: `https://rotareal.csaanalytics.com.br`
- API futura: `https://api.rotareal.csaanalytics.com.br`
- Área administrativa futura: `https://admin.rotareal.csaanalytics.com.br`

## Desenvolvimento (Fase 0)

Requisitos: Node.js 22+.

```bash
npm install
copy .env.example .env.local
npm run dev
```

No Windows PowerShell: `Copy-Item .env.example .env.local`

Preencha no `.env.local` a URL do Supabase, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` no desenvolvimento). Na Vercel, defina `NEXT_PUBLIC_SITE_URL=https://rotareal.csaanalytics.com.br` em Production e Preview. O alias `https://rota-real.vercel.app` é só fallback técnico, não o endereço público. Não use `VERCEL_URL` como URL pública. `NEXT_PUBLIC_SUPABASE_ANON_KEY` é só fallback legado. Não coloque secret nem `service_role` em variável `NEXT_PUBLIC_`.

Comandos:

- `npm run dev` — servidor local
- `npm run lint` — ESLint
- `npm run format` — Prettier
- `npm test` — Vitest
- `npm run build` — build de produção

Rotas da Fase 1A: `/entrar`, `/cadastro`, `/recuperar-senha`, `/conta` e `/app`.

Privacidade e suporte: `/privacidade` e `suporte@csaanalytics.com.br`. Saúde: `GET /api/health` (sem PII). Observabilidade: `docs/observabilidade.md`. Em Conta, exportação JSON e solicitação de exclusão por e-mail (sem exclusão automática).

## Instalar no celular (PWA)

### Android (Chrome)

1. Abra https://rotareal.csaanalytics.com.br no Chrome.
2. Entre na conta (opcional antes de instalar).
3. No menu do Chrome, toque em **Instalar app** ou **Adicionar à tela inicial**.
4. Confirme. O atalho abre em `standalone` em `/app`.

### iPhone (Safari)

1. Abra https://rotareal.csaanalytics.com.br no Safari.
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**.
3. Confirme o nome **Rota Real**. O ícone usa o monograma oficial.

**Offline:** sem internet o app mostra uma página genérica pedindo reconexão. Lançamentos não são salvos offline (de propósito, para não mostrar dados financeiros desatualizados).

Sem `.env.local` válido, os formulários validam mas não chamam o Auth real.

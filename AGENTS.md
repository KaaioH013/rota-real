# Instruções para o agente de desenvolvimento

## Antes de alterar

Leia `INDEX.md`, `MEMORY.md`, `MVP_SPEC.md` e `ARCHITECTURE.md`. Preserve as decisões registradas nesses arquivos.

## Forma de trabalhar

- Implemente uma fatia vertical por vez.
- Antes de criar código, descreva os arquivos que serão alterados.
- Não adicione funcionalidades fora do MVP sem registrar a decisão.
- Prefira soluções simples, legíveis e fáceis de manter.
- Reutilize componentes e validações.
- Não invente dados de negócio.

## Qualidade

- TypeScript estrito.
- ESLint e formatter configurados.
- Testes para cálculos financeiros.
- Testes de autorização e isolamento de usuário.
- Estados de carregamento, vazio e erro em toda tela.
- Layout responsivo com prioridade para celular.
- Acessibilidade básica em formulários e botões.

## Segurança

- Nunca expor chaves privadas.
- Validar payload no servidor.
- Aplicar RLS em tabelas de negócio.
- Não confiar em `user_id` enviado pelo cliente.
- Registrar erros sem armazenar dados sensíveis.

## Regra de produto

O usuário deve sempre conseguir entender de onde veio cada número exibido no dashboard.


<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Rota Real

SaaS/PWA mobile-first para motoristas de aplicativo entenderem quanto realmente sobra depois de combustível, despesas, manutenção estimada e tempo trabalhado.

> Projeto demonstrativo em evolução. Os dados das capturas são sintéticos.

## O produto

O Rota Real transforma lançamentos manuais de faturamento, quilômetros e despesas em uma visão financeira por jornada e por aplicativo.

O fluxo principal é:

1. configurar aplicativos e veículo;
2. iniciar uma jornada com uma ou mais plataformas;
3. registrar faturamento e despesas;
4. encerrar a jornada com os quilômetros rodados;
5. consultar lucro líquido, histórico, relatório e CSV.

## O que este projeto demonstra

- Produto mobile-first com onboarding e PWA instalável.
- Autenticação e recuperação de senha com Supabase Auth.
- Isolamento de dados por usuário com RLS.
- Regras financeiras testáveis, com valores monetários em centavos.
- Jornadas com múltiplos aplicativos, pausas e arquivamento seguro.
- Veículos, custos estimados, dashboard, histórico e relatório.
- Exportação de dados, privacidade e página offline sem cache financeiro.
- CI com lint, testes unitários, build e guardas contra E2E em produção.

## Prévia

As telas foram capturadas em ambiente E2E local com dados sintéticos. Elas não representam faturamento ou resultados reais.

![Landing page](docs/manual-usuario/imagens/00-landing.png)

![Jornada em andamento](docs/manual-usuario/imagens/09-jornada-andamento.png)

![Dashboard com resultado](docs/manual-usuario/imagens/13b-dashboard-desktop.png)

![Relatório](docs/manual-usuario/imagens/16-relatorio.png)

[Leia o case study completo →](docs/portfolio/CASE_STUDY.md)

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS · Supabase Auth/Postgres · Zod · Vitest · Playwright · Vercel.

## Executar localmente

Requisitos: Node.js 22+, npm e um projeto Supabase local ou remoto de desenvolvimento.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Preencha `.env.local` com a URL e a chave pública do Supabase. Nunca use `service_role` ou uma chave secreta em variável `NEXT_PUBLIC_*`.

Comandos principais:

```bash
npm run lint
npm test
npm run build
```

Para a suíte autenticada, use somente o ambiente local documentado em [e2e/README.md](e2e/README.md). O guard recusa produção.

## Escopo e limites

O MVP não lê a tela da Uber, 99 ou inDrive, não usa GPS em segundo plano, não salva lançamentos offline e não promete tempo online real. O núcleo financeiro é manual e verificável; integrações futuras ficam fora desta versão.

## Documentação técnica

- [Case study de portfólio](docs/portfolio/CASE_STUDY.md)
- [Produto](PRODUCT.md)
- [Especificação do MVP](MVP_SPEC.md)
- [Arquitetura](ARCHITECTURE.md)
- [Modelo de dados](DATA_MODEL.md)
- [Manual do usuário](docs/manual-usuario.md)

## Status

Aplicação publicada em [rotareal.csaanalytics.com.br](https://rotareal.csaanalytics.com.br/) e em evolução.

## Licença

Todos os direitos reservados. O código é público só para consulta e avaliação profissional: não pode ser copiado, modificado, distribuído nem usado em outro produto sem autorização por escrito. Veja [LICENSE](LICENSE).

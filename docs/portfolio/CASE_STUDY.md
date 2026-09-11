# Case study — Rota Real

## Visão

O Rota Real é um SaaS/PWA mobile-first para motoristas de aplicativo acompanharem o resultado real de cada jornada.

A proposta é simples: transformar faturamento bruto em uma visão clara de despesas, manutenção estimada, lucro líquido, custo por quilômetro e ganho por hora.

## Problema

O motorista costuma controlar Uber, 99, combustível e outras despesas em lugares diferentes. Isso dificulta responder perguntas básicas:

- Quanto sobrou de verdade no dia?
- Qual foi o custo para trabalhar?
- Quanto rendeu cada jornada?
- Como comparar períodos sem depender de planilhas?

## Solução

O produto organiza o fluxo em uma jornada de trabalho:

1. configurar aplicativos e veículo;
2. iniciar um turno com uma ou mais plataformas;
3. registrar faturamento e despesas;
4. encerrar a jornada com os quilômetros rodados;
5. consultar lucro líquido, histórico, relatório e CSV.

O tempo pausado é descontado do tempo ativo. Custos estimados por quilômetro ficam separados dos valores lançados e são congelados no início da jornada.

## O que o projeto demonstra

- Produto mobile-first com fluxo completo de onboarding.
- Autenticação e recuperação de senha com Supabase Auth.
- Isolamento de dados por usuário com RLS.
- Regras financeiras em funções testáveis, com valores monetários em centavos.
- Jornadas com múltiplos aplicativos, pausas e arquivamento seguro.
- Veículos, custos estimados, dashboard, histórico e relatório.
- PWA instalável, tema claro/escuro e página offline sem cache financeiro.
- Exportação de dados e rota de privacidade.
- CI com lint, testes unitários, build e guardas para impedir E2E contra produção.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS · Supabase Auth/Postgres · Zod · Vitest · Playwright · Vercel.

## Evidências visuais

As telas abaixo foram capturadas em ambiente E2E local com dados sintéticos. Elas não representam faturamento, clientes ou resultados reais.

![Landing page](../manual-usuario/imagens/00-landing.png)

![Jornada em andamento](../manual-usuario/imagens/09-jornada-andamento.png)

![Dashboard com resultado](../manual-usuario/imagens/13b-dashboard-desktop.png)

![Relatório](../manual-usuario/imagens/16-relatorio.png)

## Limites assumidos

O MVP não lê a tela da Uber, 99 ou inDrive, não usa GPS em segundo plano, não salva lançamentos offline e não promete tempo online real. Essas decisões mantêm o núcleo financeiro verificável e deixam integrações futuras isoladas.

## Documentação técnica

- [Produto](../../PRODUCT.md)
- [Especificação do MVP](../../MVP_SPEC.md)
- [Arquitetura](../../ARCHITECTURE.md)
- [Modelo de dados](../../DATA_MODEL.md)
- [Manual do usuário](../manual-usuario.md)

## Status da demonstração

O código está em evolução e o repositório-fonte permanece privado enquanto a configuração do ambiente de produção é revisada. A última build da Vercel está saudável; a indisponibilidade atual está concentrada na conexão do runtime com o projeto Supabase.

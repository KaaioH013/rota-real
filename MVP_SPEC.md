# Especificação do MVP

## Objetivo

Permitir que um motorista registre suas jornadas, faturamento, quilômetros e despesas, veja o lucro líquido total e o faturamento por aplicativo.

## Escopo obrigatório

### Autenticação

- Cadastro com nome, e-mail e senha.
- Login e logout.
- Recuperação de senha.
- Usuário só acessa os próprios dados.

### Onboarding

- Nome.
- Aplicativos utilizados.
- Veículo principal.
- Consumo médio.
- Preço médio do combustível.
- Custo estimado de manutenção por km.

### Veículos

- Criar, editar, arquivar e selecionar veículo.
- Modelo, ano, combustível, consumo e custo de manutenção.

### Aplicativos

- Uber, 99, inDrive, Particular e Outros.
- Usuário pode ativar ou desativar plataformas.

### Jornadas

- Iniciar jornada selecionando um ou mais aplicativos e um veículo.
- Uma jornada pode ter Uber, 99 e outros ao mesmo tempo.
- Exibir cronômetro visual enquanto a jornada estiver aberta.
- Encerrar jornada.
- Permitir correção manual de início e fim.
- Permitir várias jornadas no mesmo dia.
- Impedir duas jornadas abertas simultaneamente no MVP.
- Calcular duração a partir de timestamps, não de contador no navegador.
- Horas e ganho líquido por hora apenas da jornada total.

### Receitas

- Valor faturado.
- Aplicativo.
- Jornada opcional.
- Data.
- Observação.

### Despesas

Categorias iniciais: combustível, alimentação, pedágio, estacionamento, lavagem, manutenção, aluguel e outras.

- Valor.
- Categoria.
- Data.
- Veículo.
- Jornada opcional.
- Aplicativo opcional.
- Observação.

### Indicadores

- Faturamento bruto.
- Despesas de caixa.
- Manutenção estimada.
- Lucro líquido estimado.
- Km rodados.
- Custo por km.
- Lucro por km.
- Ganho líquido por hora.
- Resultado por aplicativo.

## Regras de cálculo

```text
combustível = litros × preço_por_litro
manutenção_estimada = km × custo_de_manutencao_por_km
despesas_totais = despesas_de_caixa + manutenção_estimada
lucro_liquido = faturamento - despesas_totais
custo_por_km = despesas_totais / km
ganho_liquido_por_hora = lucro_liquido / horas_da_jornada
```

Divisões por zero devem retornar `null` e não `Infinity`. Indicadores sem dados devem exibir “—”.

## Telas

1. Landing page.
2. Cadastro/login.
3. Onboarding.
4. Dashboard.
5. Iniciar jornada.
6. Jornada em andamento.
7. Encerrar jornada.
8. Novo lançamento.
9. Histórico.
10. Detalhe do dia.
11. Relatórios.
12. Veículos e configurações.

## Critérios de aceite

- Usuário consegue criar conta e entrar novamente.
- Usuário consegue cadastrar veículo e aplicativo.
- Usuário consegue iniciar e encerrar uma jornada com uma ou mais plataformas.
- Duração é calculada corretamente pelos timestamps.
- Usuário consegue registrar faturamento, km e despesas.
- Dashboard calcula os indicadores corretamente.
- Filtros por período e aplicativo funcionam.
- Usuário não consegue acessar dados de outro usuário.
- Dados persistem após fechar o navegador.
- Layout funciona em telas de celular.
- Exportação CSV funciona para histórico filtrado.

## Fora do MVP

GPS em segundo plano, leitura de tela, integração com Uber/99, Street View, radar, fórum, IA, pagamentos, aplicativo nativo e gestão de frotas.


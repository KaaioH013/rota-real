# Manual do usuário — Rota Real

Este guia é para o motorista de aplicativo que quer saber **quanto sobrou de verdade** depois das despesas. Os dados são lançados por você. O Rota Real **não** lê a tela da Uber ou da 99 e **não** usa GPS.

Os prints abaixo foram feitos no celular. No computador a mesma informação aparece um pouco mais larga.

---

## Como criar sua conta

1. Abra o Rota Real e toque em **Criar cadastro**.
2. Informe seu nome, e-mail e uma senha (mínimo 8 caracteres).
3. Toque em **Criar conta**.
4. Você deve receber um e-mail para confirmar o cadastro. Abra o e-mail e confirme.
5. Volte ao app e entre em **Entrar**.

Se a mensagem disser que o cadastro foi enviado, o login só funciona depois da confirmação do e-mail.

![Tela de cadastro](manual-usuario/imagens/02-cadastro.png)

![Tela de login](manual-usuario/imagens/01-login.png)

---

## Primeiro acesso: configurar a conta

Na primeira vez, o app pede três coisas: **seu nome**, **os aplicativos que você usa** e **um veículo**. Sem isso, o painel não abre.

Os mesmos campos ficam depois em **Conta**, para você editar.

### Seus dados

- Nome (como você quer ser chamado).
- Fuso horário (em geral `America/Sao_Paulo`).

![Dados pessoais](manual-usuario/imagens/03-onboarding-dados.png)

### Aplicativos

Marque todos os que você usa no dia a dia: Uber, 99, inDrive, particular ou outros. Você pode marcar **mais de um**.

![Seleção de aplicativos](manual-usuario/imagens/05-onboarding-aplicativos.png)

### Veículo

Informe um apelido (ex.: “Onix do dia”), o modelo e, se quiser:

- consumo médio;
- preço médio do combustível;
- **manutenção estimada por km** (usada no lucro, explicada mais abaixo).

Toque em **Concluir** (primeira vez) ou **Salvar** (quando já estiver na conta).

![Cadastro de veículo](manual-usuario/imagens/04-onboarding-veiculo.png)

---

## O que é uma jornada

**Jornada** é o período em que você está trabalhando, do início ao fim.

Uma jornada pode ter **Uber e 99 ao mesmo tempo**. Não é uma jornada da Uber e outra da 99. O relógio e o ganho por hora são **da jornada inteira**.

O cronômetro na tela é só visual. O tempo oficial vem dos horários de início e fim que você informa.

---

## Início: painel vazio

Se ainda não houver lançamentos no período, o início mostra um aviso para começar uma jornada.

![Dashboard vazio](manual-usuario/imagens/06-dashboard-vazio.png)

Use os filtros **Hoje**, **Últimos 7 dias**, **Mês atual** ou datas personalizadas. Também dá para filtrar por aplicativo e por veículo.

---

## Como iniciar uma jornada com Uber e 99

1. Toque em **Jornada** (ou **Iniciar jornada** no início).
2. Confira o veículo.
3. Marque **Uber** e **99** (e outros, se estiver online neles).
4. Ajuste o horário de início, se precisar.
5. Toque em **Iniciar jornada**.

Só pode existir **uma jornada aberta** por vez. Para começar outra, encerre a atual.

![Iniciar jornada](manual-usuario/imagens/07-iniciar-jornada.png)

![Uber e 99 na mesma jornada](manual-usuario/imagens/08-selecao-plataformas.png)

Na tela em andamento você vê horário de início, aplicativos, veículo e o tempo de jornada.

![Jornada em andamento](manual-usuario/imagens/09-jornada-andamento.png)

---

## Como lançar faturamento

O faturamento é **sempre de um aplicativo**. Se você rodou Uber e 99, lance **dois valores** (um de cada).

1. Abra **Lançar**.
2. Em **Faturamento**, informe o valor.
3. Escolha o aplicativo (Uber ou 99).
4. Deixe ligado à jornada aberta, ou escolha uma jornada anterior, ou “sem jornada” se for um acerto depois.
5. Toque em **Salvar faturamento**.

![Lançar faturamento](manual-usuario/imagens/10-faturamento.png)

---

## Como lançar combustível e outras despesas

Despesa **sem aplicativo** é custo **geral** da jornada (ex.: combustível do dia). O app **não divide** esse custo entre Uber e 99.

Despesa **com aplicativo** é custo direto daquele app (ex.: pedágio só de uma plataforma, se você quiser marcar assim).

### Combustível

1. Em **Lançar**, use o bloco **Combustível**.
2. Informe litros e preço por litro. O valor deve bater com litros × preço.
3. Deixe o aplicativo em **Custo geral (não ratear)**, se o combustível for do dia todo.
4. Salve.

![Lançar combustível](manual-usuario/imagens/11-combustivel.png)

### Outras despesas

No bloco **Outras despesas** escolha alimentação, pedágio, estacionamento, lavagem, manutenção (paga), aluguel ou outras. Informe o valor e a data.

Você pode lançar uma despesa **depois**, sem jornada, pela mesma tela.

---

## Como encerrar a jornada

1. Volte em **Jornada**.
2. Informe o **fim** (pode corrigir na mão).
3. Informe os **quilômetros** rodados.
4. Se quiser, escreva uma observação.
5. Toque em **Encerrar jornada**.

Depois de encerrada, a jornada continua editável no detalhe (horários, km e notas).

![Encerrar jornada](manual-usuario/imagens/12-encerrar-jornada.png)

---

## Como ler o painel (início)

![Dashboard com resultado](manual-usuario/imagens/13-dashboard-resultado.png)

No computador a mesma tela fica mais espaçada:

![Dashboard no computador](manual-usuario/imagens/13b-dashboard-desktop.png)

| O que aparece | O que significa |
| --- | --- |
| **Faturamento** | Soma do que você lançou como receita no período. |
| **Despesas de caixa** | Dinheiro que saiu (combustível, comida, pedágio etc.). |
| **Manutenção estimada** | Km da jornada × custo de manutenção por km do veículo. **Não é uma conta que você pagou na hora.** |
| **Lucro líquido total** | Faturamento − (despesas de caixa + manutenção estimada). |
| **Km rodados** | Soma dos km informados nas jornadas do período. |
| **Custo por km** | Despesas totais ÷ km. Se não houver km, aparece **—**. |
| **Ganho líquido por hora** | Lucro líquido ÷ tempo **total da jornada**. Não existe “ganho por hora da Uber” ou “da 99” quando os dois estão juntos: o relógio é o mesmo. |
| **Faturamento por aplicativo** | Quanto entrou em cada app. Se houver despesa geral, o app **não** mostra lucro líquido por aplicativo, para não inventar rateio. |

Nunca aparece `Infinity` ou `NaN`. Sem base para calcular, o valor é **—**.

---

## Histórico e detalhe

Em **Histórico** você vê as jornadas do período, com aplicativos, veículo, tempo e lucro.

![Histórico](manual-usuario/imagens/14-historico.png)

Toque em **Ver detalhe** para receitas, despesas e para editar a jornada encerrada.

![Detalhe da jornada](manual-usuario/imagens/15-detalhe-jornada.png)

---

## Relatório e CSV

Em **Histórico**, abra **Abrir relatório e CSV**, ou vá ao relatório pelo período filtrado.

O relatório resume lucro, horas, km, faturamento por app e despesas por categoria.

![Relatório](manual-usuario/imagens/16-relatorio.png)

Toque em **Exportar CSV**. O arquivo traz os lançamentos do **mesmo filtro** (período, aplicativo, veículo). Valores de dinheiro saem em **centavos** (ex.: 15000 = R$ 150,00).

![Exportar CSV](manual-usuario/imagens/17-exportar-csv.png)

---

## Conta, veículo e sair

Em **Conta** você edita nome, fuso, aplicativos e o veículo principal.

O MVP trabalha com o **veículo principal**. Dá para ter mais de um cadastro no futuro; hoje o fluxo é um principal por conta.

![Conta](manual-usuario/imagens/18-conta.png)

Para sair, toque em **Sair**. Sem login, o início, o histórico e o relatório pedem de novo a tela **Entrar**.

![Sair da conta](manual-usuario/imagens/19-logout.png)

---

## Limitações atuais

- Lançamento **manual**. Não há integração automática com Uber, 99 ou inDrive.
- **Não** há GPS nem leitura de tela.
- Tempo registrado é **tempo de jornada**, não “tempo online real” do aplicativo.
- Não há pagamento, plano, fórum, radar nem aplicativo nativo neste MVP.
- O ganho por hora de uma jornada muito curta fica alto: o cálculo é lucro ÷ horas. Jornadas de poucos minutos distorcem esse número.

---

## Dúvidas frequentes

**Posso usar Uber e 99 ao mesmo tempo?**  
Sim. Marque os dois na mesma jornada. O relógio é um só.

**O sistema lê minhas corridas automaticamente?**  
Não. Você lança o faturamento que aparece no seu aplicativo.

**O sistema usa GPS?**  
Não neste MVP.

**Posso registrar uma despesa depois?**  
Sim. Em **Lançar**, escolha a jornada anterior ou deixe sem jornada.

**Por que meu lucro pode ser diferente do dinheiro disponível?**  
O lucro líquido desconta a **manutenção estimada**, que você provavelmente não pagou naquele dia. O dinheiro no bolso fica mais perto do faturamento menos as **despesas de caixa**.

**O que é manutenção estimada?**  
É uma reserva por km (pneu, revisão, desgaste). Você define o valor por km no veículo. Exemplo: 100 km × R$ 0,10 = R$ 10,00 estimados.

**Posso usar mais de um veículo?**  
No MVP você configura o veículo principal em **Conta** e escolhe esse veículo ao iniciar a jornada.

**Como meus dados são protegidos?**  
Cada conta só vê os próprios lançamentos. O acesso é por e-mail e senha. Não compartilhe sua senha.

---

## Onde está este manual

Arquivo: `docs/manual-usuario.md`  
Imagens: `docs/manual-usuario/imagens/`

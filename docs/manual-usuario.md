# Manual do usuário — Rota Real

Este guia é para o motorista de aplicativo que quer saber **quanto sobrou de verdade** depois das despesas. Os dados são lançados por você. O Rota Real **não** lê a tela da Uber, da 99 ou do inDrive e **não** usa GPS.

Endereço oficial do app: https://rotareal.csaanalytics.com.br

Você pode instalar o Rota Real na tela inicial do celular (como um aplicativo). Mesmo instalado, é preciso estar conectado à internet para cadastrar, alterar e consultar seus dados financeiros. Lançamentos offline **não** são salvos.

Os prints foram feitos no celular (cerca de 390×844). No computador a mesma informação aparece um pouco mais larga.

---

## 1. Visão geral

O Rota Real ajuda você a acompanhar o dia de trabalho em um só lugar. Use o endereço oficial https://rotareal.csaanalytics.com.br ou o ícone instalado na tela inicial (capítulo 19).

- iniciar e encerrar **jornadas**;
- lançar **faturamento** de cada aplicativo;
- lançar **combustível** e outras despesas;
- ver **lucro líquido**, **R$/km** e **R$/hora**.

Depois do login, a barra inferior do celular tem cinco destinos: **Início**, **Jornada**, **Lançar**, **Histórico** e **Relatório**. A **Conta** fica no canto superior direito do cabeçalho.

Uma jornada pode ter **mais de um aplicativo ao mesmo tempo**. O relógio é único: o ganho por hora é da jornada inteira, não de cada app.

O cronômetro na tela é só visual. O tempo que entra no cálculo é o horário de início e de fim que você informa.

Mesmo com o app instalado no celular, cadastros e consultas financeiras exigem internet.

![Tela inicial](manual-usuario/imagens/00-landing.png)

---

## 2. Como criar conta

1. Abra https://rotareal.csaanalytics.com.br (ou o ícone instalado na tela inicial).
2. Toque em **Criar conta** (na primeira tela) ou em **Criar cadastro** na tela de login.
3. Informe seu nome, um e-mail e uma senha (mínimo 8 caracteres).
4. Toque em **Criar conta**.

Se aparecer que o cadastro foi enviado, o próximo passo é **confirmar o e-mail**. Sem essa confirmação, o login ainda não funciona.

![Tela de cadastro](manual-usuario/imagens/02-cadastro.png)

---

## 3. Como confirmar o e-mail

1. Abra a caixa de entrada do e-mail que você usou no cadastro. Se não achar, olhe o spam.
2. Abra a mensagem do Rota Real e toque no link de confirmação.
3. O navegador deve abrir o app e, se tudo estiver certo, você entra na conta (ou volta para **Entrar**).

Se o link não funcionar, peça um novo cadastro só se a conta ainda não existir. Se a conta já existir, use **Entrar** depois da confirmação.

A confirmação de e-mail **fica ligada** neste MVP. Isso protege sua conta.

---

## 4. Como fazer login

1. Abra **Entrar**.
2. Informe o mesmo e-mail e a senha.
3. Toque em **Entrar**.

Se esquecer a senha, use **Esqueci a senha** / **Recuperar senha** na mesma tela. Você recebe um e-mail com link. Depois de abrir o link, defina uma senha nova.

![Tela de login](manual-usuario/imagens/01-login.png)

---

## 5. Como concluir o onboarding

Na primeira vez, o app pede três blocos **numerados** antes de abrir o painel:

1. **Seus dados** (nome e fuso horário);
2. **Aplicativos que você usa**;
3. **Veículo principal**.

Sem concluir isso, o início, o histórico e o relatório não abrem. Depois, os mesmos campos ficam em **Conta** (pelo cabeçalho), para editar.

### Seus dados

- Nome (como você quer ser chamado).
- Fuso horário (em geral `America/Sao_Paulo`).

Toque em **Concluir e ir ao painel** na primeira vez, ou **Salvar alterações** quando já estiver na conta.

![Dados pessoais](manual-usuario/imagens/03-onboarding-dados.png)

---

## 6. Como cadastrar veículo

Informe:

- um apelido (ex.: “Onix do dia”);
- o modelo;
- se quiser: consumo médio, preço médio do combustível e **manutenção estimada por km**.

A manutenção por km entra no lucro. Ela **não** é uma conta paga na hora; é uma reserva para desgaste (pneu, revisão etc.).

O MVP usa o **veículo principal**. Ao iniciar a jornada, você escolhe esse veículo.

![Cadastro de veículo](manual-usuario/imagens/04-onboarding-veiculo.png)

---

## 7. Como escolher Uber, 99, inDrive e outros

Marque **todos** os aplicativos que você usa no dia a dia: Uber, 99, inDrive, particular ou outros. Dá para marcar **mais de um**.

Isso não liga o Rota Real à Uber ou à 99. Só informa quais opções aparecem na jornada e no lançamento de faturamento.

![Seleção de aplicativos](manual-usuario/imagens/05-onboarding-aplicativos.png)

---

## 8. O que é uma jornada

**Jornada** é o período em que você está trabalhando, do início ao fim.

Não é “uma jornada da Uber” e “outra da 99”. É o seu turno. Você pode estar online nos dois (ou em mais) **ao mesmo tempo**.

Só pode existir **uma jornada aberta** por vez. Para começar outra, encerre a atual.

---

## 9. Como iniciar uma jornada com Uber e 99 ao mesmo tempo

Se o período filtrado ainda não tiver lançamentos, o início mostra um aviso para começar.

![Dashboard vazio](manual-usuario/imagens/06-dashboard-vazio.png)

Use os filtros **Hoje**, **Últimos 7 dias**, **Mês atual** ou datas personalizadas. Também dá para filtrar por aplicativo e por veículo.

Para iniciar:

1. Toque em **Jornada** (ou **Iniciar jornada** no início).
2. Confira o veículo.
3. Marque **Uber** e **99** (e outros, se estiver online neles).
4. Ajuste o horário de início, se precisar.
5. Toque em **Iniciar jornada**.

![Iniciar jornada](manual-usuario/imagens/07-iniciar-jornada.png)

![Uber e 99 na mesma jornada](manual-usuario/imagens/08-selecao-plataformas.png)

Na tela em andamento você vê o **cronômetro** em destaque, as plataformas ativas, o veículo e o atalho **Lançar faturamento ou despesa**.

![Jornada em andamento](manual-usuario/imagens/09-jornada-andamento.png)

---

## 10. Como lançar faturamento por aplicativo

O faturamento é **sempre de um aplicativo**. Se você rodou Uber e 99, lance **dois valores** (um de cada), olhando o total no app da Uber e o total no app da 99.

1. Abra **Lançar** (barra inferior) ou o atalho na jornada aberta.
2. No bloco **Faturamento**, informe o valor.
3. Escolha o aplicativo (Uber ou 99).
4. Deixe ligado à jornada aberta. Se for um acerto depois, escolha uma jornada anterior ou “sem jornada”.
5. Toque em **Salvar faturamento**.

Repita para o outro aplicativo.

![Lançar faturamento](manual-usuario/imagens/10-faturamento.png)

---

## 11. Como lançar combustível e outras despesas

Despesa **sem aplicativo** é custo **geral** da jornada (ex.: combustível do dia). O app **não divide** esse custo entre Uber e 99.

Despesa **com aplicativo** é custo direto daquele app (ex.: uma taxa só de uma plataforma), se você quiser marcar assim.

### Combustível

1. Em **Lançar**, use o bloco **Combustível**.
2. Informe litros e preço por litro. O valor deve bater com litros × preço.
3. Deixe o aplicativo em **Custo geral (não ratear)** se o combustível for do dia todo.
4. Salve.

![Lançar combustível](manual-usuario/imagens/11-combustivel.png)

### Outras despesas

No bloco **Outras despesas** escolha alimentação, pedágio, estacionamento, lavagem, manutenção (paga), aluguel ou outras. Informe o valor e a data.

Você pode lançar uma despesa **depois**, sem jornada, pela mesma tela.

---

## 12. Como encerrar jornada

1. Volte em **Jornada**.
2. Informe o **fim** (pode corrigir na mão).
3. Informe os **quilômetros** rodados.
4. Se quiser, escreva uma observação.
5. Toque em **Encerrar jornada**.

Depois de encerrada, a jornada continua editável no detalhe (horários, km e notas).

![Encerrar jornada](manual-usuario/imagens/12-encerrar-jornada.png)

---

## 13. Como interpretar os números

No início, o **lucro líquido** aparece em destaque. As outras métricas (faturamento, custos, km, R$/km, R$/hora e quantidade de jornadas) ficam abaixo.

![Dashboard com resultado](manual-usuario/imagens/13-dashboard-resultado.png)

No computador a mesma tela fica mais espaçada:

![Dashboard no computador](manual-usuario/imagens/13b-dashboard-desktop.png)

**Faturamento**  
Soma do que você lançou como receita no período (cada valor veio de um aplicativo).

**Custos**  
Soma das **despesas de caixa** com a **manutenção estimada**.

**Despesas de caixa**  
Dinheiro que saiu de fato: combustível, comida, pedágio, estacionamento etc.

**Manutenção estimada**  
Quilômetros da jornada × custo de manutenção por km do veículo. **Não é uma conta paga naquele instante.**

**Lucro líquido**  
Faturamento − (despesas de caixa + manutenção estimada).

**R$/km (custo por km)**  
Despesas totais (caixa + manutenção estimada) ÷ km informados. Se não houver km, aparece **—**.

**R$/hora (ganho líquido por hora)**  
Lucro líquido ÷ tempo **total da jornada** (início até o fim). Não existe “ganho por hora da Uber” ou “da 99” quando os dois estão juntos: o relógio é o mesmo.

**Faturamento por aplicativo**  
Quanto entrou em cada app. Se houver despesa geral, o app **não** mostra lucro líquido por aplicativo, para não inventar divisão de custo.

Nunca aparece `Infinity` ou `NaN`. Sem base para calcular, o valor é **—**.

Jornadas de poucos minutos deixam o ganho por hora alto: o cálculo é lucro ÷ horas.

---

## 14. Como consultar o histórico

Em **Histórico** você vê as jornadas do período, com status, aplicativos, veículo, tempo e lucro. O período segue o mesmo filtro do início (hoje, 7 dias, mês ou datas).

![Histórico](manual-usuario/imagens/14-historico.png)

---

## 15. Como abrir o detalhe de uma jornada

Toque em **Ver detalhe**. Lá estão o lucro da jornada, receitas, despesas e a edição da jornada encerrada (horários, km e notas).

Para remover um lançamento dos totais, toque em **Arquivar**. O app pede confirmação em dois toques. O lançamento **deixa de contar** no dashboard, no histórico, no relatório e no CSV. Não é exclusão física dos dados.

![Detalhe da jornada](manual-usuario/imagens/15-detalhe-jornada.png)

![Confirmar arquivamento](manual-usuario/imagens/15b-arquivar-confirmacao.png)

---

## 16. Como gerar e interpretar o CSV

Abra **Relatório** na barra inferior (ou **Abrir relatório e CSV** no histórico).

O relatório resume lucro, tempo de jornada, km, faturamento por app e despesas por categoria.

![Relatório](manual-usuario/imagens/16-relatorio.png)

No bloco **Exportar**, toque em **Baixar CSV**. O arquivo traz os lançamentos do **mesmo filtro** (período, aplicativo, veículo). Lançamentos arquivados **não** entram no CSV.

Colunas principais:

- `tipo`: receita, despesa ou jornada;
- `valor_centavos`: dinheiro em **centavos inteiros** (15000 = R$ 150,00);
- `plataforma`: nome do app ou `geral` nas despesas sem app;
- `ocorrido_em`: data e hora do lançamento.

Abra o CSV no celular ou no computador. Se o Excel juntar tudo em uma coluna, use “dados a partir de texto” e escolha vírgula ou o separador do arquivo.

![Exportar CSV](manual-usuario/imagens/17-exportar-csv.png)

---

## 17. Como editar conta, veículos e aplicativos

Toque em **Conta** no cabeçalho. Ali você edita nome, fuso horário, aplicativos e o veículo principal.

O MVP trabalha com o **veículo principal**. Dá para evoluir para vários veículos depois; hoje o fluxo é um principal por conta.

![Conta](manual-usuario/imagens/18-conta.png)

Para sair, role até o bloco **Sessão** e toque em **Sair da conta**. Sem login, o início, o histórico e o relatório voltam para a tela **Entrar**.

![Sair da conta](manual-usuario/imagens/19-logout.png)

---

## 18. Perguntas frequentes

**Posso usar Uber e 99 ao mesmo tempo?**  
Sim. Marque os dois na mesma jornada. O relógio é um só.

**O sistema lê minhas corridas automaticamente?**  
Não. Você lança o faturamento que aparece no seu aplicativo.

**O sistema usa GPS?**  
Não neste MVP.

**Posso registrar uma despesa depois?**  
Sim. Em **Lançar**, escolha a jornada anterior ou deixe sem jornada.

**O que acontece quando eu arquivo um lançamento?**  
Ele deixa de aparecer nos totais e no CSV. A ação pede confirmação antes de concluir.

**Por que meu lucro pode ser diferente do dinheiro disponível?**  
O lucro líquido desconta a **manutenção estimada**, que você provavelmente não pagou naquele dia. O dinheiro no bolso fica mais perto do faturamento menos as **despesas de caixa**.

**O que é manutenção estimada?**  
É uma reserva por km (pneu, revisão, desgaste). Você define o valor por km no veículo. Exemplo: 100 km × R$ 0,10 = R$ 10,00 estimados.

**Posso usar mais de um veículo?**  
No MVP você configura o veículo principal em **Conta** e escolhe esse veículo ao iniciar a jornada.

**Como meus dados são protegidos?**  
Cada conta só vê os próprios lançamentos. O acesso é por e-mail e senha. Não compartilhe sua senha.

**Onde fica Relatório e Conta?**  
**Relatório** está na barra inferior. **Conta** fica no cabeçalho.

**Posso instalar o Rota Real no celular?**  
Sim. Veja o capítulo **19. Instalar o Rota Real no celular**. Os dados ficam na nuvem e exigem internet.

---

## 19. Instalar o Rota Real no celular

Você pode instalar o Rota Real na tela inicial e abri-lo como um aplicativo (PWA). O endereço oficial é https://rotareal.csaanalytics.com.br.

Importante:

- depois de instalado, o ícone abre o app normalmente;
- para cadastrar, alterar ou consultar jornadas, receitas e despesas, **é necessário internet**;
- o Rota Real **não** salva lançamentos sem conexão;
- o nome da opção no menu pode variar conforme a versão do Chrome, do Safari ou do celular.

Não incluímos capturas da instalação neste capítulo: o fluxo depende do aparelho e do navegador.

### Android (Chrome)

1. Abra https://rotareal.csaanalytics.com.br no **Chrome**.
2. Toque no menu do Chrome (em geral os três pontinhos no canto superior).
3. Escolha **Instalar app** ou **Adicionar à tela inicial** (o texto pode variar).
4. Confirme a instalação.
5. Abra o Rota Real pelo novo ícone na tela inicial.

### iPhone (Safari)

1. Abra https://rotareal.csaanalytics.com.br no **Safari** (use o Safari para este fluxo).
2. Toque no botão **Compartilhar**.
3. Escolha **Adicionar à Tela de Início**.
4. Confirme o nome **Rota Real** e toque em **Adicionar**.
5. Abra o Rota Real pelo novo ícone na tela inicial.

Se ficar sem internet, o app mostra um aviso para reconectar — sem números financeiros antigos na tela.

---

## 20. Limitações atuais

- Lançamentos são **manuais**.
- **Não** há GPS.
- **Não** há leitura automática de corridas nem leitura de tela.
- **Não** há integração direta com Uber, 99 ou inDrive.
- O tempo registrado é **tempo de jornada**, não “tempo online real” do aplicativo.
- Não há pagamento, plano pago, fórum, radar nem aplicativo nativo neste MVP.
- O ganho por hora de uma jornada muito curta fica alto, porque o cálculo é lucro ÷ horas.
- **Não** há lançamentos offline; a instalação na tela inicial prioriza dados atualizados na nuvem.

---

## Onde está este manual

Arquivo: `docs/manual-usuario.md`  
Imagens: `docs/manual-usuario/imagens/`  
PDF: `docs/manual-usuario.pdf`

# Manual do usuário — Rota Real

Este guia é para o motorista de aplicativo que quer saber **quanto sobrou de verdade** depois das despesas. Os dados são lançados por você. O Rota Real **não** lê a tela da Uber, da 99 ou do inDrive e **não** usa GPS.

Endereço oficial do app: https://rotareal.csaanalytics.com.br

Você pode instalar o Rota Real na tela inicial do celular (como um aplicativo). Mesmo instalado, é preciso estar conectado à internet para cadastrar, alterar e consultar seus dados financeiros. Lançamentos offline **não** são salvos.

Os prints foram feitos no celular (cerca de 390×844), no tema **Claro**. Há uma seção curta de Aparência com uma evidência do tema Escuro. No computador a mesma informação aparece um pouco mais larga.

**Segurança:** use o app só com o veículo parado. Não digite valores nem encerre jornada enquanto dirige.

---

## 1. Visão geral

O Rota Real ajuda você a acompanhar o dia de trabalho em um só lugar. Use o endereço oficial https://rotareal.csaanalytics.com.br ou o ícone instalado na tela inicial (capítulo 19).

- iniciar e encerrar **jornadas** (com um ou mais aplicativos);
- lançar **faturamento** e **despesas**;
- ver **lucro líquido** em destaque e, se configurado, métricas **estimadas por km**;
- gerenciar **veículos** e **custos estimados**;
- escolher aparência **Sistema / Claro / Escuro** neste aparelho.

Depois do login, a barra inferior do celular tem cinco destinos: **Início**, **Jornada**, **Lançar**, **Histórico** e **Relatório**. A **Conta** fica no canto superior direito do cabeçalho. A lista de veículos também está em **Conta** e em **/app/veiculos**.

Uma jornada pode ter **mais de um aplicativo ao mesmo tempo**. O relógio é único: o ganho por hora é da jornada inteira, não de cada app.

O cronômetro na tela é só visual. O tempo que entra no cálculo é o horário de início e de fim que você informa.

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

Sem concluir isso, o início, o histórico e o relatório não abrem. Depois, os mesmos campos ficam em **Conta**, e a frota em **Veículos**.

### Seus dados

- Nome (como você quer ser chamado).
- Fuso horário (em geral `America/Sao_Paulo`).

Toque em **Concluir e ir ao painel** na primeira vez, ou **Salvar alterações** quando já estiver na conta.

![Dados pessoais](manual-usuario/imagens/03-onboarding-dados.png)

---

## 6. Como cadastrar o primeiro veículo

No onboarding (e depois em **Veículos**), informe:

- um apelido (ex.: “Onix do dia”);
- o modelo;
- se quiser: consumo médio, preço médio do combustível e **manutenção estimada por km** (legado simples).

A manutenção por km **entra no lucro líquido** do MVP (junto com as despesas de caixa). Ela **não** é uma conta paga na hora; é uma reserva para desgaste.

Depois você pode refinar a manutenção e outros custos em **Custos estimados** (capítulo 15). Esses valores por km **estimados** não substituem o lucro líquido lançado — veja a diferença **Lançado × Estimado** no capítulo 13.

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

No **Início**, use os filtros compactos **Hoje**, **7 dias**, **Mês** ou **Datas**. Em **Mais filtros** você escolhe veículo e aplicativo.

Para iniciar:

1. Toque em **Jornada** (ou **Iniciar jornada** no início).
2. Confira o veículo (só veículos **ativos** entram em novas jornadas).
3. Marque **Uber** e **99** (e outros, se estiver online neles).
4. Ajuste o horário de início, se precisar.
5. Toque em **Iniciar jornada**.

![Iniciar jornada](manual-usuario/imagens/07-iniciar-jornada.png)

![Uber e 99 na mesma jornada](manual-usuario/imagens/08-selecao-plataformas.png)

Na tela em andamento você vê a **faixa compacta** da jornada (cronômetro, plataformas, veículo e totais até agora) e, na parte inferior, as ações **sticky** **Lançar**, **Pausar/Retomar** e **Encerrar**.

Use **Pausar** no almoço ou em outras paradas: o tempo pausado **não conta** no tempo de turno nem no ganho por hora. Toque em **Retomar** para continuar. Dá para pausar mais de uma vez na mesma jornada.

![Jornada em andamento](manual-usuario/imagens/09-jornada-andamento.png)

---

## 10. Como lançar faturamento por aplicativo

O faturamento é **sempre de um aplicativo**. Se você rodou Uber e 99, lance **dois valores** (um de cada), olhando o total no app da Uber e o total no app da 99.

1. Abra **Lançar** (barra inferior) ou o botão sticky **Lançar** na jornada aberta.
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

## 12. Como pausar e encerrar jornada

### Pausar / retomar

1. Na jornada aberta, toque em **Pausar** (barra sticky).
2. O status muda para **Pausada** e o cronômetro de tempo ativo para.
3. Quando voltar a trabalhar, toque em **Retomar**.

O tempo em pausa **não entra** no tempo de turno nem no R$/hora. Você ainda pode **Lançar** receitas/despesas enquanto a jornada está pausada.

### Encerrar

1. Informe o **fim** (pode corrigir na mão).
2. Informe os **quilômetros** rodados.
3. Se quiser, escreva uma observação.
4. Toque em **Encerrar** (botão sticky) ou **Encerrar jornada** no formulário.

Se houver uma pausa aberta, ela é fechada automaticamente no horário de fim.

Depois de encerrada, a jornada continua editável no detalhe (horários, km e notas).

![Encerrar jornada](manual-usuario/imagens/12-encerrar-jornada.png)

---

## 13. Como interpretar os números (Lançado × Estimado)

No **Início**, o **lucro líquido** é a métrica principal do primeiro fold. Toque no card para abrir o **drill-down** (composição e fórmula). Os demais cards (faturamento, despesas, manutenção, km, R$/km, R$/hora etc.) também são clicáveis quando há detalhe.

Filtros compactos (**Hoje / 7 dias / Mês / Datas**) e **Mais filtros** (veículo e app) mudam o período e o recorte dos totais.

![Dashboard com resultado](manual-usuario/imagens/13-dashboard-resultado.png)

No computador a mesma tela fica mais espaçada:

![Dashboard no computador](manual-usuario/imagens/13b-dashboard-desktop.png)

### O que é Lançado

**Faturamento**  
Soma do que você lançou como receita no período.

**Despesas de caixa**  
Dinheiro que saiu de fato: combustível, comida, pedágio, estacionamento etc.

**Manutenção estimada (no lucro líquido)**  
Quilômetros da jornada × custo de manutenção por km do veículo (configurado no veículo). **Não é uma conta paga naquele instante**, mas **entra** no lucro líquido do MVP.

**Lucro líquido**  
Faturamento − (despesas de caixa + manutenção estimada).

**R$/km e R$/hora**  
Usam os totais lançados acima. Sem km ou sem tempo válido, aparece **—**. Nunca aparece `Infinity` ou `NaN`.

### O que é Estimado (bloco operacional)

Abaixo do lucro, o bloco **Operacional estimado** mostra **custo estimado/km** e **lucro estimado/km**.

- **Lançado:** o que você informou (receitas e despesas).
- **Estimado:** reserva calculada a partir da configuração de custos do veículo **no início da jornada** (snapshot). **Não altera o lucro líquido** acima.

Isso **não** é “custo real” do dia. É uma estimativa para planejar. Se a jornada for antiga e não tiver snapshot de custos, as métricas estimadas podem mostrar **—**.

---

## 14. Como consultar o histórico e arquivar lançamentos

Em **Histórico** você vê as jornadas do período, com status, aplicativos, veículo, tempo e lucro. O período segue o mesmo filtro do início.

![Histórico](manual-usuario/imagens/14-historico.png)

Toque em **Ver detalhe**. Lá estão o lucro da jornada, receitas, despesas e a edição da jornada encerrada.

Para remover um lançamento dos totais, toque em **Arquivar** (não há “Excluir” no fluxo do motorista). O app pede confirmação. O lançamento **deixa de contar** no dashboard, no histórico, no relatório e no CSV. Não é exclusão física dos dados.

Para remover a jornada inteira (ex.: teste), no detalhe toque em **Arquivar jornada**. Confirme: a jornada some do histórico e os lançamentos vinculados saem dos totais e do CSV.

![Detalhe da jornada](manual-usuario/imagens/15-detalhe-jornada.png)

![Confirmar arquivamento](manual-usuario/imagens/15b-arquivar-confirmacao.png)

---

## 15. Veículos e custos estimados

### Veículos

Em **Conta** ou **Veículos** você pode:

- **adicionar** um veículo;
- **editar** apelido, modelo e dados básicos;
- **tornar principal**;
- **arquivar** (some da lista de **novas** jornadas).

Só veículos **ativos** entram em novas jornadas. Veículos arquivados **permanecem no histórico** das jornadas antigas.

![Lista de veículos](manual-usuario/imagens/21-veiculos.png)

### Custos estimados por veículo

Em cada veículo, abra **Custos estimados**. Ali você configura:

- **manutenção** em modo **guiado** (itens com valor e vida útil em km) ou **manual** (valor por km);
- **depreciação** e **seguro** como opções **opt-in** (só entram se você ativar);
- preferência de **seguro manual** versus **estimado**, com aviso de possível **duplicidade** se você também lançar uma despesa com categoria **Seguro** (não basta escrever “seguro” nas notas).

Esses valores alimentam o bloco **Operacional estimado** nas jornadas que **já tiverem snapshot**. Alterar a configuração **não reescreve** jornadas antigas sem snapshot.

![Custos estimados](manual-usuario/imagens/22-custos-estimados.png)

Não trate esses números como “custo real” do dia — são estimativas para decisão.

---

## 16. Relatório e CSV

Abra **Relatório** na barra inferior.

O relatório resume lucro, tempo de jornada, km, faturamento por app e despesas por categoria.

![Relatório](manual-usuario/imagens/16-relatorio.png)

No bloco **Exportar**, toque em **Baixar CSV**. O arquivo traz os lançamentos do **mesmo filtro**. Lançamentos arquivados **não** entram.

Colunas principais:

- `tipo`: receita, despesa ou jornada;
- `valor_centavos`: dinheiro em **centavos inteiros** (15000 = R$ 150,00);
- `plataforma`: nome do app ou `geral` nas despesas sem app;
- `ocorrido_em`: data e hora do lançamento.

O CSV transacional **ainda não inclui** as métricas estimadas por km do bloco operacional.

![Exportar CSV](manual-usuario/imagens/17-exportar-csv.png)

---

## 17. Conta, aparência, dados e privacidade

Toque em **Conta** no cabeçalho. Ali você edita nome, fuso horário, aplicativos e acessa os veículos.

### Aparência

Escolha **Sistema**, **Claro** ou **Escuro**.

- A preferência fica **somente neste aparelho** (não sincroniza entre celulares).
- Instalado como PWA, a barra de status / tema acompanha a aparência escolhida.

![Conta](manual-usuario/imagens/18-conta.png)

![Aparência Sistema / Claro / Escuro](manual-usuario/imagens/18b-aparencia.png)

Evidência do tema Escuro (landing):

![Landing em tema Escuro](manual-usuario/imagens/20-landing-escuro.png)

Evidência do tema Escuro (início):

![Dashboard em tema Escuro](manual-usuario/imagens/20b-dashboard-escuro.png)

### Seus dados e privacidade

Na mesma tela **Conta**:

- **Baixar meus dados (JSON)** — gera um arquivo com o perfil, veículos (inclusive arquivados), custos, jornadas, receitas e despesas (ativas e arquivadas, com status). O download exige login e só traz **os seus** dados. Não enviamos o arquivo por e-mail.
- **Solicitar exclusão da conta** — abre o e-mail oficial `suporte@csaanalytics.com.br` já pré-preenchido. Envie a mensagem a partir do **mesmo e-mail cadastrado**. Nesta versão do piloto a exclusão **não** é automática pelo app. Recomendamos exportar antes.
- Detalhes públicos em https://rotareal.csaanalytics.com.br/privacidade

Canal único de suporte e privacidade: **suporte@csaanalytics.com.br**.

Para sair, role até **Sessão** e toque em **Sair da conta**.

![Sair da conta](manual-usuario/imagens/19-logout.png)

---

## 18. Perguntas frequentes

**Posso usar Uber e 99 ao mesmo tempo?**  
Sim. Marque os dois na mesma jornada. O relógio é um só.

**O sistema lê minhas corridas automaticamente?**  
Não. Você lança o faturamento que aparece no seu aplicativo.

**O sistema usa GPS?**  
Não neste MVP.

**O que acontece quando eu arquivo um lançamento?**  
Ele deixa de aparecer nos totais e no CSV. A ação pede confirmação. Não é “excluir” definitivo.

**Por que meu lucro pode ser diferente do dinheiro disponível?**  
O lucro líquido desconta a **manutenção estimada**, que você provavelmente não pagou naquele dia. O dinheiro no bolso fica mais perto do faturamento menos as **despesas de caixa**.

**O que é o bloco “Operacional estimado”?**  
São métricas secundárias por km a partir da configuração do veículo. **Não** mudam o lucro líquido. Sem snapshot (jornadas antigas), pode aparecer **—**.

**Posso usar mais de um veículo?**  
Sim. Cadastre, edite, torne principal ou arquive em **Veículos**. Só ativos iniciam jornadas novas.

**A aparência Escuro vale em todos os celulares?**  
Não. A escolha fica só no aparelho onde você marcou.

**Posso instalar o Rota Real no celular?**  
Sim. Veja o capítulo **19**. Os dados ficam na nuvem e exigem internet.

---

## 19. Instalar o Rota Real no celular (PWA)

Você pode instalar o Rota Real na tela inicial e abri-lo como um aplicativo (PWA). O endereço oficial é https://rotareal.csaanalytics.com.br.

Importante:

- depois de instalado, o ícone abre o app normalmente;
- para cadastrar, alterar ou consultar jornadas, receitas e despesas, **é necessário internet**;
- o Rota Real **não** salva lançamentos sem conexão;
- o tema / barra de status acompanha a aparência (Sistema / Claro / Escuro);
- o nome da opção no menu pode variar conforme a versão do Chrome, do Safari ou do celular.

Não incluímos capturas da instalação nativa Android/iPhone neste capítulo: o fluxo depende do aparelho e do navegador, e não houve teste físico documentado nesta revisão.

### Android (Chrome)

1. Abra https://rotareal.csaanalytics.com.br no **Chrome**.
2. Toque no menu do Chrome (em geral os três pontinhos).
3. Escolha **Instalar app** ou **Adicionar à tela inicial**.
4. Confirme e abra pelo ícone na tela inicial.

### iPhone (Safari)

1. Abra https://rotareal.csaanalytics.com.br no **Safari**.
2. Toque em **Compartilhar**.
3. Escolha **Adicionar à Tela de Início**.
4. Confirme o nome **Rota Real** e toque em **Adicionar**.

Se ficar sem internet, o app mostra um aviso para reconectar — sem números financeiros antigos na tela.

![Aviso offline](manual-usuario/imagens/19b-offline.png)

---

## 20. Limitações atuais

- Lançamentos são **manuais**.
- **Não** há GPS nem leitura de tela.
- **Não** há integração automática com Uber, 99 ou inDrive.
- O tempo registrado é **tempo de jornada**, não “tempo online real” do aplicativo.
- **Não** há pagamentos, plano pago nem aplicativo nativo neste MVP.
- **Não** há modo offline financeiro (sem lançamentos offline).
- Métricas **estimadas** não são “custo real”; jornadas sem snapshot podem mostrar **—**.
- O CSV transacional **ainda não inclui** estimativas por km.
- Exclusão de conta no piloto é **manual via suporte** (não automática no app).
- O ganho por hora de uma jornada muito curta fica alto, porque o cálculo é lucro ÷ horas.

---

## Onde está este manual

Arquivo: `docs/manual-usuario.md`  
Imagens: `docs/manual-usuario/imagens/`  
PDF: `docs/manual-usuario.pdf`  
Checklist do piloto: `docs/checklist-piloto.md`

Para regenerar o PDF (Windows, fontes Arial): `python scripts/generate-manual-pdf.py`

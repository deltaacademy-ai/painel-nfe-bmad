---
title: "PRD: Painel de acompanhamento e consulta de NF-e emitida"
status: final
created: 2026-12-02
updated: 2026-12-02
---

# PRD: Painel de acompanhamento e consulta de NF-e emitida

## 0. Propósito do documento

Este PRD descreve a V1 do painel de NF-e de saída do Grupo Skill. Serve ao time que vai desenhar a experiência (`bmad-ux`), a arquitetura (`bmad-architecture`) e os épicos (`bmad-create-epics-and-stories`), e ao PO do Grupo Skill, que aprova o escopo.

Ele parte do brief (`_bmad-output/planning-artifacts/briefs/brief-painel-nfe-bmad-2026-12-02/`), que ainda aguarda a aprovação do PO. Por isso a convenção do brief continua valendo:

- Texto sem rótulo vem do caso enviado pelo cliente (`docs/contexto/caso-painel-nfe.md`).
- Texto marcado **[SUPOSIÇÃO]** foi inferido no brainstorm ou no brief e precisa de confirmação.
- Texto marcado **[CONFIRMADO]** era suposição e foi retirado por evidência. A seção 11.1 diz como.

O vocabulário segue o glossário da seção 3. Os requisitos funcionais (FR) estão agrupados por funcionalidade e numerados de forma contínua. Detalhes técnicos, evidências dos testes e alternativas descartadas ficam no `addendum.md`.

## 1. Visão

O Grupo Skill emite NF-e por vários CNPJs. Hoje, saber como estão as emissões exige olhar empresa por empresa [SUPOSIÇÃO: no emissor ou no portal da SEFAZ; o cliente não descreveu o processo atual]. O painel junta numa tela só as notas de saída de todas as empresas que cada pessoa acompanha. Mostra a situação de cada nota, destaca as rejeições que ainda pedem atenção e permite achar qualquer nota em segundos, mesmo quando quem pede a segunda via não sabe o número.

O painel só consulta. Emitir, corrigir, reenviar e cancelar continuam no emissor, e a interface deixa isso claro. O valor está em três coisas: o fiscal termina o dia sabendo que não ficou rejeição para trás, o atendimento resolve a segunda via sem depender do fiscal, e o responsável vê em quais empresas houve ocorrência sem abrir cada uma.

Tudo depende de confiança no número. Se um total do painel não bater com a lista uma única vez, o fiscal volta para o emissor. Por isso a V1 prefere mostrar menos com certeza a mostrar mais com estimativa, e sinaliza explicitamente o que é estimado.

## 2. Usuários

### 2.1 Trabalhos a fazer

- **Fiscal que acompanha vários CNPJs:** ver numa tela as notas de todas as empresas que acompanha e saber, antes de fechar o dia, quais rejeições ainda não foram reenviadas. Sensação a evitar: a ansiedade de terminar o dia sem saber se ficou pendência.
- **Atendimento:** achar uma nota a partir do que o cliente sabe (nome, CNPJ, CPF, chave ou número) e entregar a segunda via, ou confirmar se a nota foi cancelada.
- **Responsável pelas emissões:** revisar as emissões do dia e ver em quais empresas houve ocorrência.
- **Administrador:** decidir quem entra no painel e quais empresas cada pessoa vê. [SUPOSIÇÃO: o caso diz só que o painel é multiusuário e que cada usuário vê os CNPJs a que tem acesso; quem administra isso é pergunta P4.]

### 2.2 Quem não usa na V1

- O cliente final do Grupo Skill, que recebe a nota. O portal do cliente fica fora.
- O contador ou auditor externo [SUPOSIÇÃO: fora da V1; pergunta P3 ao PO].
- Quem precisa emitir, corrigir ou cancelar nota. Essa pessoa continua no emissor.

### 2.3 Jornadas principais

Os nomes são fictícios.

- **UJ-1. Renata zera a fila antes de ir embora.**
  Renata é fiscal e acompanha cinco empresas do grupo. Às 17h ela abre o painel, já autenticada, e cai na fila de atenção [SUPOSIÇÃO: tela inicial única para todos; pergunta P1]. A fila mostra duas rejeições em aberto. A mais antiga, de uma empresa de Sergipe, aparece primeiro, com idade de 3 horas, série, número, código e motivo da rejeição. Ela copia a chave, corrige e reenvia no emissor. No dia seguinte, a rejeição reenviada já não está na fila: aparece como resolvida, com link para a nota autorizada. Quando as duas somem, a fila mostra "dia limpo". **Caso de borda:** se a API não informar o vínculo de reenvio, a rejeição desce para o bloco "aguardando confirmação" no fim da fila, com link para o provável reenvio. Renata confirma olhando as duas.

- **UJ-2. Caio entrega a segunda via sem saber o número da nota.**
  Caio é do atendimento. Um cliente liga pedindo a segunda via de uma nota de outubro e só sabe o nome da empresa dele. Caio digita o nome no campo de busca, sem acento. O painel procura em todas as empresas que Caio acompanha e lista as notas daquele destinatário, da emissão mais recente para a mais antiga, com valor e empresa emitente. Ele reconhece a nota pelo valor, abre a ficha e baixa o DANFE. **Caso de borda:** a nota é denegada e não tem DANFE. O botão aparece desabilitado com o motivo, e o XML continua disponível.

- **UJ-3. Caio confirma um cancelamento.**
  O financeiro pergunta se uma nota foi mesmo cancelada. Caio cola a chave, com os pontos e espaços que vieram no e-mail. O painel encontra a nota e mostra a situação "cancelada" e, na linha do tempo, o evento de cancelamento com data e hora [SUPOSIÇÃO: e protocolo, se a API real trouxer; pergunta A13]. Caio manda o link permanente da nota ao financeiro, que abre a mesma ficha depois de entrar.

- **UJ-4. Sônia revisa o dia.**
  Sônia é responsável pelas emissões. No fim da tarde abre o resumo, que já vem com "hoje" e com todas as empresas dela. Vê os totais por situação e a quebra por empresa: uma empresa teve três rejeições, duas já resolvidas. Clica no total de rejeitadas em aberto e a lista que abre tem exatamente uma nota. O resumo mostra "consultado às 17:42". Ela clica em atualizar antes de encerrar.

- **UJ-5. Paulo libera o acesso de uma pessoa nova.** [SUPOSIÇÃO: convite, papéis e apelido não estão no caso; ver FR-1, FR-2 e FR-5.]
  Paulo administra o painel. Convida por e-mail uma fiscal recém-contratada, vincula a ela três empresas e dá a cada uma um apelido curto. A fiscal recebe o convite, define a senha e, ao entrar, só enxerga notas dessas três empresas.

## 3. Glossário

Os demais documentos usam estes termos exatamente assim.

- **Painel:** o produto descrito neste PRD. Só consulta; não emite, corrige, reenvia nem cancela.
- **Empresa:** um CNPJ emitente do Grupo Skill. Tem razão social, UF e **apelido**.
- **Apelido:** nome curto da empresa definido pelo administrador, usado nas linhas de lista e na fila.
- **Raiz:** os 8 primeiros caracteres do CNPJ, comuns à matriz e às filiais.
- **Nota:** uma NF-e modelo 55 emitida por uma empresa (nota de saída).
- **Chave:** a chave de acesso da nota, com 44 posições. Dela saem UF do emitente, ano e mês de emissão, CNPJ do emitente, modelo, série e número.
- **Situação:** o estado atual de uma nota: autorizada, rejeitada, cancelada, denegada ou em processamento.
- **Evento:** um registro datado na vida da nota (envio, rejeição, autorização, cancelamento), com protocolo quando houver.
- **Linha do tempo:** a lista de eventos da nota em ordem cronológica.
- **Reenvio:** a nota emitida para substituir uma nota rejeitada.
- **Rejeição em aberto:** nota rejeitada sem reenvio autorizado conhecido.
- **Rejeição resolvida:** nota rejeitada cujo reenvio foi autorizado, segundo o vínculo de reenvio informado pela API.
- **Provável reenvio:** nota que o painel estima ser o reenvio de uma rejeição, quando a API não informa o vínculo de reenvio. Nunca conta como rejeição resolvida.
- **Ocorrência:** rejeição, cancelamento ou nota em processamento por mais tempo que o limite (ver A12).
- **Fila de atenção:** a lista de rejeições em aberto e notas em processamento acima do limite, sem filtro de período.
- **Resumo:** os totais de notas por situação, para as empresas e o período escolhidos.
- **Período:** intervalo de datas de emissão usado no resumo e nas listas.
- **Arquivo:** o XML ou o DANFE de uma nota.
- **Estado do arquivo:** disponível, indisponível ou não se aplica.
- **Vínculo:** a ligação entre um usuário e uma empresa que ele pode ver. Não confundir com vínculo de reenvio.
- **Vínculo de reenvio:** a ligação, informada pela API, entre uma nota rejeitada e a nota que a reenviou.
- **Ficha:** a tela de uma nota, com dados principais, situação, linha do tempo, reenvios ligados e arquivos.
- **Pendência:** item da fila de atenção, isto é, uma rejeição em aberto ou uma nota em processamento acima do limite.
- **Link permanente:** o endereço fixo da ficha de uma nota, baseado na chave.
- **Convite:** a única forma de um usuário entrar no painel.
- **Admin** e **leitor:** os dois papéis de sistema. O admin gerencia usuários, vínculos e apelidos. O leitor consulta.
- **Papel de negócio:** fiscal, atendimento ou responsável. Descreve o que a pessoa faz no dia a dia e orienta as jornadas, mas o painel não registra papel de negócio na V1 (ver P1).

## 4. Funcionalidades

### 4.1 Acesso e vínculos

**Descrição:** cada usuário só vê notas das empresas a que está vinculado; isso vem do caso ("multiusuário", "CNPJs aos quais tem acesso"). A API não controla quem vê o quê; ela devolve notas de qualquer CNPJ pedido. O painel aplica o vínculo no servidor em toda consulta. O isolamento (FR-3) é inegociável na V1 e vem antes de qualquer outra tela. A forma de administrar o acesso (convite, papéis, apelido, desativação) é [SUPOSIÇÃO] do brief, pergunta P4. Realiza UJ-5 e sustenta todas as demais.

#### FR-1: Entrada só por convite [SUPOSIÇÃO]

O admin convida uma pessoa por e-mail, com papel admin ou leitor. A pessoa define a senha pelo link do convite. Realiza UJ-5.

**Consequências (testáveis):**
- A tela de entrada não oferece cadastro.
- Uma tentativa de criar conta sem convite válido falha.
- Um convite usado ou expirado não abre conta nova.

#### FR-2: Vínculo usuário e empresa

O admin vincula e desvincula usuários a empresas. [SUPOSIÇÃO: o admin pode vincular todas as empresas de uma raiz de uma vez.] Realiza UJ-5.

**Consequências (testáveis):**
- Um usuário sem vínculo entra e vê um aviso de que ainda não tem empresas liberadas, sem nenhuma nota.
- Desvincular uma empresa tira o acesso a ela na próxima consulta do usuário.

#### FR-3: Isolamento entre empresas

Toda consulta do painel, seja resumo, lista, busca, ficha, link permanente ou download, devolve só notas de empresas vinculadas ao usuário.

**Consequências (testáveis):**
- Um teste automatizado prova que um usuário vinculado à empresa A não obtém nota da empresa B por nenhum caminho: filtro, busca por chave, link permanente ou download direto.
- Pedir a ficha de uma nota de empresa não vinculada dá a mesma resposta de nota inexistente, sem revelar que ela existe.
- A API de notas é chamada só pelo servidor do painel; o navegador nunca fala com ela.
- O painel nunca chama a API sem lista de CNPJs. Usuário sem vínculo não gera chamada. (Na API simulada, filtro de CNPJ vazio devolve notas de todas as empresas; ver addendum B.)

#### FR-4: Desativar usuário [SUPOSIÇÃO]

O admin desativa um usuário. O usuário desativado perde o acesso na próxima requisição, sem esperar a sessão expirar.

**Consequências (testáveis):**
- Uma requisição de usuário desativado é recusada mesmo com sessão ativa.

#### FR-5: Apelido da empresa [SUPOSIÇÃO]

O admin define um apelido curto para cada empresa. Listas e fila mostram o apelido; a ficha mostra a razão social.

**Consequências (testáveis):**
- Empresa sem apelido aparece com a razão social, sem célula vazia.

### 4.2 Resumo por situação

**Descrição:** o responsável escolhe empresas e período e vê quantas notas há em cada situação, no total e por empresa. Cada número é clicável e abre a lista correspondente. Não há gráficos na V1: números clicáveis bastam. Realiza UJ-4.

#### FR-6: Escolher empresas e período

O usuário escolhe quais das suas empresas entram no resumo e o período de emissão.

**Consequências (testáveis):**
- O padrão é todas as empresas do usuário e o período "hoje".
- Há atalhos para ontem, últimos 7 dias e mês corrente, além de intervalo livre.
- Usuário com uma empresa só não vê o seletor de empresas.
- Empresas e período ficam na URL: recarregar a página ou abrir o link noutra aba mostra o mesmo resumo.
- O período é contado no horário de Brasília: uma nota emitida às 23h50 locais conta naquele dia, mesmo que a API registre a emissão em UTC (pergunta A10).

#### FR-7: Totais por situação e por empresa

O resumo mostra o total de cada situação e a mesma quebra por empresa.

**Consequências (testáveis):**
- As rejeitadas aparecem separadas em "em aberto" e "resolvidas"; a rejeição resolvida não conta como pendência.
- Canceladas e denegadas têm visual próprio, distinto das rejeitadas.
- Cada empresa da quebra mostra o número de ocorrências do período (rejeições, cancelamentos e notas em processamento acima do limite). Clicar nele abre a lista dessas ocorrências da empresa, com o mesmo tamanho do número clicado.
- Empresa sem ocorrência no período mostra zero, e não some da quebra.
- [SUPOSIÇÃO: o valor em reais aparece nos totais se a API real trouxer o valor na listagem.]

#### FR-8: Do total à lista

Clicar num total abre a lista das notas que ele conta.

**Consequências (testáveis):**
- O tamanho da lista aberta é igual ao número clicado, sempre.
- A lista aberta vem do mesmo instante de consulta do total que a originou: nenhuma nota aparece na lista sem estar contada no total. Atualizar muda os dois juntos.
- A lista vem paginada, ordenada pela emissão mais recente, e mostra apelido, série, número, destinatário, situação e data de emissão.

#### FR-9: Dado datado e atualização sob demanda

O resumo e as listas mostram a hora da consulta ("consultado às HH:MM") e um botão de atualizar.

**Consequências (testáveis):**
- O painel não consulta a API sozinho em intervalos.
- Atualizar refaz a consulta e muda a hora exibida.

**Requisitos não funcionais desta funcionalidade:**
- O resumo aparece antes da lista; a lista carrega depois, sem bloquear os totais.
- Esta tela pode ser só para desktop na V1.

### 4.3 Busca

**Descrição:** um campo só, que procura em todas as empresas do usuário, aceita a nota do jeito que o cliente fala dela: número, chave, nome ou documento do destinatário. Realiza UJ-2 e UJ-3.

#### FR-10: Campo único de busca

O usuário digita número, chave, nome do destinatário, CNPJ ou CPF num só campo, e o painel identifica o tipo pelo formato. Realiza UJ-2.

**Consequências (testáveis):**
- Nome do destinatário é encontrado sem diferença de acento e de caixa.
- CNPJ ou CPF do destinatário é encontrado com ou sem pontuação.
- A busca cobre todas as empresas vinculadas ao usuário, nunca outras.
- [SUPOSIÇÃO: a busca não usa o período do resumo e cobre a janela máxima de consulta da API; pergunta A9.]

#### FR-11: Busca por chave formatada [CONFIRMADO]

O usuário cola a chave com pontos, espaços ou quebras, e o painel encontra a nota. Antes de consultar, o painel confere o dígito verificador. Realiza UJ-3.

**Consequências (testáveis):**
- A chave colada como `2826.1277.8889 9900 0181 5500 1000 0011 2215 9739 6560` encontra a mesma nota que a chave sem formatação.
- Uma chave com dígito verificador errado não gera consulta à API e mostra "chave inválida, confira os dígitos".
- A conferência acontece no próprio painel, sem enviar a chave a serviço de terceiros.

#### FR-12: Chave com CNPJ alfanumérico

O painel aceita chave cujo CNPJ do emitente tenha letras, conforme a regra do CNPJ alfanumérico.

**Consequências (testáveis):**
- Uma chave válida com letras nas posições do CNPJ não é recusada como inválida.

**Notas:** a regra do dígito verificador para essa chave precisa ser confirmada na nota técnica oficial (pergunta R2). O validador testado (ver seção 11.1) recusa essas chaves, então não serve de referência para este FR.

#### FR-13: Resultados da busca

Os resultados vêm ordenados pela emissão mais recente e mostram apelido da empresa, série, número, destinatário, valor [SUPOSIÇÃO: se a API trouxer], situação e data. Realiza UJ-2.

**Consequências (testáveis):**
- Buscar um número que existe em duas empresas mostra as duas notas, distinguidas por apelido e série.
- Busca sem resultado diz em quantas empresas procurou.
- A tecla "/" põe o cursor no campo de busca [SUPOSIÇÃO].

**Requisitos não funcionais desta funcionalidade:**
- Busca e resultados funcionam no celular.

### 4.4 Ficha da nota

**Descrição:** a ficha reúne tudo de uma nota: dados principais, situação atual, linha do tempo de eventos, reenvios ligados e arquivos. Funciona como um rastreio de encomenda: a linha do tempo vertical conta a história da nota. Realiza UJ-2 e UJ-3.

#### FR-14: Dados principais

A ficha mostra razão social e CNPJ do emitente, destinatário, série, número, chave, data de emissão, valor [SUPOSIÇÃO: se a API trouxer] e situação atual.

**Consequências (testáveis):**
- A chave é copiada com um clique.
- Série, número, UF do emitente e CNPJ do emitente aparecem mesmo que a API não os devolva, porque saem da chave [CONFIRMADO].

#### FR-15: Linha do tempo de eventos

A ficha lista os eventos da nota em ordem cronológica, com data e hora. Realiza UJ-3.

**Consequências (testáveis):**
- Uma nota cancelada mostra o evento de cancelamento com data e hora.
- [SUPOSIÇÃO: cada evento mostra o protocolo, se a API real trouxer; a API simulada não tem esse campo; pergunta A13.]
- Uma nota rejeitada mostra código e motivo da rejeição exatamente como vieram da SEFAZ, sem dica de correção [SUPOSIÇÃO: a API real traz código e motivo; pergunta A3].
- [SUPOSIÇÃO: carta de correção e inutilização aparecem como eventos, se a API real as trouxer; pergunta A11.]

#### FR-16: Reenvios ligados

Quando a nota é uma rejeição reenviada, ou o reenvio de uma rejeição, a ficha mostra a outra ponta com link.

**Consequências (testáveis):**
- O vínculo de reenvio aparece nas duas fichas: na rejeitada aponta para o reenvio, no reenvio aponta para a rejeitada.
- Vínculo de reenvio estimado aparece como "provável reenvio", nunca como certeza.

#### FR-17: Arquivos com estado explícito

A ficha mostra XML e DANFE, cada um com seu estado: disponível, indisponível ou não se aplica. Realiza UJ-2.

**Consequências (testáveis):**
- Arquivo disponível baixa com um clique.
- Arquivo indisponível ou que não se aplica aparece com o botão desabilitado e o motivo (por exemplo, nota denegada não tem DANFE).
- Nenhum download termina em erro sem explicação.
- Download só para usuário autenticado e vinculado à empresa da nota (FR-3).
- [SUPOSIÇÃO: o DANFE vem pronto da API; gerar o DANFE a partir do XML fica fora da V1.]

#### FR-18: Link permanente

Cada nota tem um endereço fixo baseado na chave. Realiza UJ-3.

**Consequências (testáveis):**
- Quem abre o link sem estar autenticado entra e volta para a mesma ficha.
- Quem abre o link sem vínculo com a empresa vê a resposta de nota inexistente (FR-3).

**Requisitos não funcionais desta funcionalidade:**
- A ficha funciona no celular.

### 4.5 Fila de atenção

**Descrição:** a fila responde a uma pergunta só: "o que ainda precisa de mim?". Lista as rejeições em aberto e as notas presas em processamento, sem filtro de período, da pendência mais antiga para a mais nova. A meta do dia é esvaziá-la. Realiza UJ-1.

#### FR-19: Conteúdo e ordem da fila

A fila lista rejeições em aberto e notas em processamento há mais tempo que o limite, de todas as empresas do usuário, agrupadas por empresa e ordenadas da mais antiga para a mais nova.

**Consequências (testáveis):**
- A fila independe do período escolhido no resumo.
- A fila cobre uma janela máxima [SUPOSIÇÃO: 30 dias] e avisa no rodapé que pendências mais antigas não aparecem nela.
- Uma nota com evento de inutilização sai da fila [SUPOSIÇÃO: se a API trouxer o evento; pergunta A11].
- Cada linha mostra a idade da pendência.
- Uma rejeição sem reenvio aparece na fila com a sua idade.
- Uma rejeição com reenvio autorizado informado pela API não aparece na fila.
- [SUPOSIÇÃO: o limite para "presa em processamento" é configurável; pergunta A12.]

#### FR-20: Linha da fila

Cada linha mostra apelido da empresa, série, número, UF do emitente, código e motivo da rejeição, e dá acesso à ficha.

**Consequências (testáveis):**
- Série, número e UF do emitente vêm da chave e aparecem para qualquer nota da fila [CONFIRMADO].
- Código e motivo aparecem como vieram da SEFAZ [SUPOSIÇÃO: a API real traz; pergunta A3].

#### FR-21: Saída da fila

Uma rejeição sai da fila quando o reenvio é autorizado e a API informa o vínculo de reenvio. Passa a contar como rejeição resolvida, com link para a nota autorizada.

**Consequências (testáveis):**
- Sem vínculo de reenvio informado pela API, a rejeição com provável reenvio continua na fila, num bloco separado no fim, "aguardando confirmação", com link para o provável reenvio [SUPOSIÇÃO: critério de estimativa no addendum].
- Provável reenvio nunca soma no total de rejeições resolvidas (FR-7).

#### FR-22: Fila vazia

O estado vazio da fila distingue dois casos.

**Consequências (testáveis):**
- Sem rejeição em aberto e sem provável reenvio, a fila mostra "dia limpo, nenhuma rejeição em aberto".
- Sem rejeição em aberto mas com prováveis reenvios, a fila mostra "nenhuma rejeição em aberto, N prováveis reenvios para conferir", e o bloco "aguardando confirmação" continua visível.

#### FR-23: Tela inicial

[SUPOSIÇÃO: todos os usuários começam pela fila de atenção, com a busca no topo; pergunta P1.] A busca está acessível de qualquer tela.

**Consequências (testáveis):**
- Ao entrar, o usuário vê a fila de atenção com o campo de busca no topo, pronto para digitar.

**Notas:** a tela inicial por papel foi descartada nesta versão porque o painel não registra papel de negócio. Se o PO quiser telas diferentes por papel, o cadastro de usuário ganha esse campo (P1).

### 4.6 Só consulta

**Descrição:** o painel mostra o que aconteceu com as notas, mas nunca age sobre elas. A interface precisa deixar isso claro para que ninguém espere emitir, corrigir ou cancelar por ali. Sustenta UJ-1.

#### FR-24: Sem ação fiscal na interface

Nenhuma tela oferece ação fiscal sobre a nota.

**Consequências (testáveis):**
- Nenhuma tela tem botão ou link para emitir, corrigir, reenviar, cancelar ou inutilizar nota.
- A ficha de uma nota rejeitada em aberto diz que a correção e o reenvio são feitos no emissor.

## 5. Requisitos não funcionais transversais

- **Isolamento:** o controle de acesso por empresa (FR-3) vale para toda rota, inclusive downloads e links permanentes, e é verificado por teste automatizado a cada build.
- **Sem cópia permanente das notas:** o painel consulta a API no momento do uso, com cache curto, e não mantém base própria de notas [SUPOSIÇÃO: até que volume ou latência reais provem o contrário; pergunta A8].
- **Sem consulta automática:** nenhuma tela consulta a API em intervalo automático.
- **Dados pessoais:** CPF e nome de destinatário pessoa física só aparecem para usuário vinculado. Chave, CNPJ e CPF não são enviados a serviços de terceiros [SUPOSIÇÃO].
- **Troca de API:** a V1 roda sobre o contrato simulado; trocar para a API real não pode exigir mudança nas telas.
- **Plataforma:** web. Busca, ficha e fila funcionam no celular; só o resumo pode ser desktop.

## 6. Restrições e riscos

### 6.1 Restrições

- **API real ainda não compartilhada.** A V1 é construída sobre o contrato provisório em `docs/contexto/api-nfe-simulada.md`. Quando o contrato real chegar, as suposições marcadas com pergunta A precisam ser revistas.
- **Dados sintéticos.** Código, testes, fixtures e demos usam só dados gerados, com dígito verificador válido e nomes do tipo "Empresa Exemplo".
- **Sem prazo nem meta numérica definidos pelo cliente.**

### 6.2 Riscos

- **Valor.** Se a API real não entregar arquivos nem vínculo de reenvio, a segunda via fica pela metade e a fila depende de estimativa. Os efeitos por cenário estão no addendum D.
- **Escopo.** O painel pode ser puxado para gestão fiscal ou ERP paralelo. O FR-24 e a seção 7 seguram esse limite.
- **Desempenho.** A consulta ao vivo pode não aguentar o volume e a latência reais, principalmente no consolidado de vários CNPJs (A8).
- **Confiança no número.** Um total que não bate com a lista uma vez basta para o fiscal voltar ao emissor. FR-8 e SM-1 existem por isso.
- **Dados pessoais.** CPF de destinatário pessoa física circula nas telas. Exportação e download em lote ficam fora da V1 até haver controle (seção 8.2).

## 7. Não objetivos

- O painel não é emissor nem ERP. Não emite, corrige, reenvia, cancela, inutiliza nem manifesta nota.
- O painel não dá dica de correção de rejeição.
- O painel não é ferramenta de análise: não tem gráficos nem indicadores de tendência na V1.
- O painel não é portal do cliente final.

## 8. Escopo da V1

### 8.1 Dentro, em ordem de prioridade

Se for preciso cortar, corta-se de baixo para cima. As duas dores centrais são a segunda via, que é a mais frequente, e a rejeição em aberto, que é a de maior risco.

1. **Núcleo:** isolamento entre empresas e o acesso que o sustenta (seção 4.1); busca em campo único, incluindo chave formatada (4.3); ficha da nota com linha do tempo e link permanente (4.4); resumo por situação e por empresa, com listas clicáveis (4.2); só consulta (4.6).
2. **Logo depois:** fila de atenção (4.5) e reenvios ligados (FR-16), que dependem do vínculo de reenvio da API ou do provável reenvio.
3. **Depende da API:** arquivos com estado (FR-17). Importante para a segunda via, mas só se a API real entregar XML e DANFE (A1).

### 8.2 Fora da V1 [SUPOSIÇÃO: pergunta P7]

- NF-e de entrada e manifestação; CT-e, NFC-e e NFS-e. *V2 e V3.*
- Alertas por e-mail ou WhatsApp e resumo diário. *V2.*
- Exportação CSV ou Excel e download em lote. *V2; export com CPF exige controle de LGPD.*
- Registro de quem baixou cada arquivo. *V2.*
- Gráficos, indicadores de rejeição e comparação com a média. *V3.*
- Marcar rejeição como tratada. *Fora da V1.*
- Gerar DANFE a partir do XML e enviar XML por e-mail. *Fora da V1.*

## 9. Métricas de sucesso

Todas são [SUPOSIÇÃO] e dependem da pergunta P6. O piloto proposto é de duas semanas, com um fiscal e uma pessoa de atendimento, antes de abrir para todos.

**Principais**
- **SM-1: Números batem.** Nenhuma divergência entre total e lista durante o piloto, e nenhuma rejeição resolvida contada como pendência. Valida FR-7, FR-8, FR-21.
- **SM-2: Segunda via mais rápida.** O tempo para atender uma segunda via cai em relação ao processo atual. A linha de base precisa ser medida antes do piloto (P5). Valida FR-10 a FR-17.
- **SM-3: Pendência visível.** O número de rejeições em aberto no fim do dia fica visível e cai ao longo do piloto. Valida FR-19 a FR-22.
- **SM-4: Isolamento.** O teste de isolamento passa em toda build, e nenhum usuário relata ver nota de empresa não vinculada. Valida FR-3.

**Contramétricas (não otimizar)**
- **SM-C1: Tempo no painel.** Mais tempo de uso não é sucesso: o painel bom é aberto, responde e é fechado. Contrabalança SM-2.
- **SM-C2: Fila vazia a qualquer custo.** Esvaziar a fila tratando provável reenvio como resolvido esconde pendência real. Contrabalança SM-3.

## 10. Perguntas em aberto

**Ao PO do Grupo Skill (produto)**
- **P1.** Precisamos de papel de negócio no cadastro (fiscal, atendimento, responsável) para a tela inicial mudar por papel, ou a tela única com fila e busca no topo atende?
- **P2.** Os papéis estão certos: fiscal, atendimento, responsável e admin?
- **P3.** O contador ou auditor externo usa o painel na V1?
- **P4.** Quem decide quais empresas cada usuário vê? Entrada só por convite atende?
- **P5.** Existe medida atual do tempo de uma segunda via?
- **P6.** Que resultado do piloto conta como sucesso?
- **P7.** O fora de escopo bate com a expectativa? Algum item (alerta, exportação) é obrigatório na V1?
- **P8.** Quem participa do piloto, e quando?
- **P9.** O que acontece hoje com uma rejeição que ninguém vai reenviar (pedido desfeito, número abandonado)? Ela é inutilizada, ou simplesmente esquecida?
- **P10.** Qual janela da fila de atenção faz sentido para o fiscal? A V1 supõe 30 dias.

**Sobre a API real** (as marcadas com * bloqueiam a arquitetura)

Decisão sobre os bloqueios: a arquitetura parte do pior cenário da tabela D do addendum (API sem arquivos e sem vínculo de reenvio), com adaptador trocável entre API simulada e real, autenticação configurável e espaço para cache se o volume exigir. A1, A2, A4 e A8 ficam como bloqueio aceito, a revisitar quando o contrato real chegar.
- **A1.\*** A API devolve XML e DANFE?
- **A2.\*** A listagem informa o vínculo de reenvio?
- **A3.** A API devolve código e motivo da rejeição?
- **A4.\*** A autenticação usa token do grupo ou por empresa?
- **A5.** A lista de empresas vem da API ou o painel mantém o cadastro?
- **A6.** A busca por destinatário ignora acento e caixa? Qual o limite de paginação?
- **A7.** A listagem traz valor e e-mail do destinatário?
- **A8.\*** Qual o volume diário e a latência? O consolidado de vários CNPJs em 60 dias exige cache?
- **A9.** Qual a janela máxima de consulta?
- **A10.** Em que fuso vem a data de emissão (nota emitida às 23h50)?
- **A11.** Carta de correção e inutilização aparecem como eventos?
- **A12.** Em quanto tempo uma nota em processamento vira ocorrência?
- **A13.** A API real entrega os eventos da nota? Com protocolo?

**Regulatórias**
- **R1.** A situação "denegada" ainda existe para NF-e modelo 55? Fontes secundárias dizem que a denegação deixou de existir em 2024 (NT 2024.001) e virou rejeição. Se confirmado, "denegada" só aparece em notas antigas. Confirmar no Portal da NF-e.
- **R2.** Qual a regra do dígito verificador da chave com CNPJ alfanumérico? Confirmar na nota técnica oficial antes de implementar FR-12.

## 11. Índice de suposições

### 11.1 Suposições retiradas nesta etapa

Duas suposições do brief foram retiradas por evidência, testando o MCP `fiscal-brasil` com chaves sintéticas da API simulada. Os comandos e as saídas estão no addendum, seção A.

- **FR-11: a busca aceita chave com pontos e espaços.** O validador de chave do MCP recebeu a chave formatada e devolveu a mesma chave normalizada, com dígito verificador correto. Recebeu a chave com o último dígito trocado e a recusou. Fica confirmado que normalizar e conferir o dígito no próprio painel, sem chamada externa, é viável.
- **FR-14 e FR-20: série, número, UF e CNPJ do emitente não dependem da API real.** O mesmo validador extraiu esses campos da chave. A fila e a ficha podem mostrá-los mesmo que a API real não os devolva. Ressalva: o gerador da API simulada põe a UF 28 (Sergipe) em toda chave, então na demo a UF do emitente sai errada para empresas de outros estados. A regra vale; o dado simulado é que precisa de correção (addendum A.1).

O mesmo teste revelou um requisito novo: o validador recusou uma chave com CNPJ alfanumérico. Daí nasceram FR-12 e a pergunta R2.

### 11.2 Suposição testada que continua de pé

- **FR-17: gerar DANFE a partir do XML.** O gerador de DANFE do MCP recusou o XML simulado, que não traz o namespace do portal fiscal. Não dá para concluir nada com o contrato simulado; a suposição fica até o XML real chegar (pergunta A1).

### 11.3 Suposições em aberto

- Seção 1: o processo atual é consultar empresa por empresa no emissor ou no portal.
- Seção 2.2: contador ou auditor externo fora da V1 (P3).
- UJ-1 e FR-23: tela inicial única, fila com busca no topo (P1).
- FR-2: vínculo por raiz de uma vez.
- FR-7 e FR-13: valor em reais, se a API trouxer (A7).
- FR-10: busca sem filtro de período, na janela máxima da API (A9).
- FR-13: atalho "/" para a busca.
- FR-14: valor na ficha, se a API trouxer (A7).
- FR-1, FR-4, FR-5, UJ-5 e seção 2.1 (administrador): convite, papéis admin e leitor, desativação e apelido (P4).
- FR-15 e UJ-3: protocolo nos eventos (A13); código e motivo da rejeição vêm da API (A3); carta de correção e inutilização como eventos (A11).
- FR-17: DANFE vem pronto da API; gerar a partir do XML fica fora.
- FR-19: limite configurável para nota presa em processamento (A12); janela de 30 dias da fila (P10); inutilização tira a nota da fila (A11).
- FR-20: código e motivo na linha da fila (A3).
- FR-21: critério do provável reenvio.
- Seção 5: consulta ao vivo sem cópia permanente (A8); nada enviado a terceiros.
- Seção 8.2: o fora de escopo (P7).
- Seção 9: todas as métricas (P5, P6).

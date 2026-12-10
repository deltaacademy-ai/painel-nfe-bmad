---
title: "Reconciliação: caso do cliente contra os spines de UX"
created: 2026-12-09
sources:
  - docs/contexto/caso-painel-nfe.md
spines: [DESIGN.md, EXPERIENCE.md]
---

# Reconciliação: caso do cliente (Leandro, Grupo Skill, 24/11/2026)

O caso é curto (quatro funcionalidades e uma tabela de quatro situações). A leitura abaixo é linha a linha. EXP = EXPERIENCE.md, DES = DESIGN.md.

## 1. Coberto

| Trecho do caso | Onde aparece |
|---|---|
| "multiempresa e multiusuário" | EXP Isolamento por empresa; Acessos (Information Architecture, Component Patterns) |
| "NF-e de saída" na primeira versão | EXP Foundation (painel de NF-e de saída) |
| "Visão por empresa ou consolidada" | EXP Seletor de empresas e quebra por empresa do Resumo (FR-6, FR-7); Fila agrupada por empresa |
| "O usuário seleciona o período" | EXP Seletor de período |
| "CNPJs aos quais tem acesso" | EXP Isolamento por empresa |
| "Pode clicar nos totais por situação para abrir a lista correspondente" | EXP Total clicável, "Números que batem" |
| "Busca ... por número ou chave" | EXP Campo de busca |
| "Buscar também pelo destinatário ... pedido de segunda via sem o número" | EXP Key Flows UJ-2, Campo de busca |
| "Detalhe da nota: dados principais, situação atual e eventos" | EXP Chave com copiar, Linha do tempo; DES ficha-cabecalho, linha-do-tempo |
| "Baixar o XML e o DANFE na mesma tela, se as APIs disponibilizarem" | EXP Botão de arquivo, Open Questions A1; DES botao-arquivo-desabilitado |
| "Mostra cancelamentos e tentativas rejeitadas" | EXP Total clicável (ocorrências), selos de cancelada e rejeitada; DES Colors |
| "Relacionar uma rejeição ao reenvio autorizado" | EXP Reenvio ligado; selo "rejeitada resolvida" |
| Tabela, linha 1 (fiscal, vários CNPJs, uma tela) | EXP Fila agrupada por empresa; Resumo consolidado |
| Tabela, linha 2 (segunda via) | EXP UJ-2 |
| Tabela, linha 3 (confirmar cancelamento no detalhe) | EXP UJ-3, Linha do tempo |
| Tabela, linha 4 (revisar o dia, em quais empresas houve ocorrências) | EXP UJ-4, Total clicável, "Empresa sem ocorrência mostra zero" |

## 2. Divergências

Nenhum texto literal, rótulo de situação ou campo do caso é contradito pelos spines. O caso não fixa textos de tela, e as quatro situações que ele menciona (cancelamento, rejeição, autorização, reenvio) existem nos spines com o mesmo sentido. Dois pontos de tensão, sem contradição direta:

1. **"Em uma tela" (tabela, linha 1).** O caso diz "consulta as emissões de todas as empresas autorizadas em uma tela". EXP Information Architecture separa Fila e Resumo em duas telas e deixa "emissões de todas as empresas" só no Resumo. A decisão consta no memlog, mas a leitura literal do caso favorece uma tela só. Não é erro; vale registrar como decisão que se afasta do texto do cliente.
2. **"Mostra cancelamentos e tentativas rejeitadas" como acompanhamento de ocorrências.** O caso põe as duas no mesmo bloco de atenção. DES Colors dá peso máximo à rejeição em aberto e trata a cancelada como "sem alarme". A Fila (FR-19) nem inclui cancelamento. Os cancelamentos só chegam por Resumo e Lista de ocorrências. Coerente com o PRD, mas mais frio que o caso.

## 3. Ideias qualitativas que ficaram de fora

1. **"Identificar rapidamente quais foram rejeitadas e precisam de atenção."** A palavra "rapidamente" é a medida do cliente para a primeira versão. Nenhum spine traduz isso em critério de tela (por exemplo, a rejeição em aberto visível sem rolar, sem abrir nada). DES dá o maior peso visual a ela, mas EXP não fixa o que aparece na primeira dobra da Fila.
2. **"Ficando claro se aquele documento seguiu para autorização ou não."** O caso pede uma resposta explícita, na própria nota, para "essa rejeição chegou a ser autorizada?". Os spines entregam isso por selo ("em aberto" ou "resolvida") e por link de reenvio. Falta a frase na ficha da rejeitada em aberto dizendo que não há reenvio autorizado conhecido (hoje o único texto fixo dessa ficha é o aviso de correção no emissor).
3. **"Se for possível relacionar" e "Se as APIs disponibilizarem".** O caso trata reenvio e arquivos como condicionais. Os spines já tratam arquivos como condicional (estado desabilitado com motivo). O vínculo de reenvio também é condicional (provável reenvio), mas a ficha de uma rejeitada sem vínculo e sem estimativa não tem texto próprio para "não encontramos o reenvio".
4. **Cenário de segunda via sem o número da nota.** O caso descreve o pedido e o que ajuda: busca por destinatário. A sensação implícita é de atendimento ao telefone, com o cliente esperando. EXP UJ-2 captura o fluxo, mas não o contexto de uso em tempo real (por exemplo, nenhuma exigência de que o resultado mostre tudo que o atendente precisa para reconhecer a nota sem abrir a ficha).
5. **"Gestão de documentos fiscais."** O caso abre com "painel de gestão de documentos fiscais", e depois restringe à consulta. O PRD (§7) fixa o limite de não ser ERP, mas o vocabulário "gestão" do cliente pode gerar expectativa de ação. Ligado à ideia 6 de reconcile-prd.md (deixar claro que é só consulta).

Nenhum anti-padrão, citação do cliente ou sensação é declarado no caso além do que está acima.

## 4. Fora de escopo de UX

- "Aproveitando as APIs já desenvolvidas" (restrição de arquitetura, tratada em PRD §5 e na API simulada).
- A tabela "O valor" como argumento comercial, não como requisito de tela.
- A nota de origem (texto copiado sem edição do grupo C040): rastreabilidade, sem efeito de tela.

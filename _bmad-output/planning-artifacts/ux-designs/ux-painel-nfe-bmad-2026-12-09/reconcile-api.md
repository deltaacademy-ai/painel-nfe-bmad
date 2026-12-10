---
title: "Reconciliação: contrato da API simulada contra os spines de UX"
created: 2026-12-09
sources:
  - docs/contexto/api-nfe-simulada.md
spines: [DESIGN.md, EXPERIENCE.md]
---

# Reconciliação: contrato da API simulada

Escopo: o contrato escrito (`docs/contexto/api-nfe-simulada.md`). Campos da listagem que o contrato não documenta (valorTotal, serie, destinatario) vêm do addendum B do PRD e só entram como nota. EXP = EXPERIENCE.md, DES = DESIGN.md.

## 1. Coberto

| Item do contrato | Onde aparece |
|---|---|
| Cinco situações (`autorizada`, `rejeitada`, `cancelada`, `denegada`, `em_processamento`) | DES Colors e Components (sete variantes do selo, entre elas as duas derivadas da rejeitada); EXP Voice and Tone |
| `GET /empresas` (`cnpj`, `razaoSocial`, `uf`) | EXP Grupo de empresa (razão social sem apelido), Apelido da empresa |
| `GET /nfe` paginada (`total`, `pagina`, `porPagina`, padrão 50) | EXP Paginação ("1 a 50 de N"), "Números que batem" |
| `GET /nfe/resumo` (`total`, `porSituacao`) | EXP Resumo, Total clicável |
| `GET /nfe/{chave}` com `eventos`, `arquivos`, `reenvioDe`, `reenviadaComo` | EXP Linha do tempo, Reenvio ligado, Botão de arquivo |
| `GET /nfe/{chave}/xml` e `/danfe`, 404 quando `arquivos.*` é falso | EXP Botão de arquivo (desabilitado com motivo), Key Flows UJ-2 (denegada sem DANFE) |
| Filtros `cnpj`, `de`, `ate`, `situacao`, `numero`, `chave`, `destinatario` | EXP Campo de busca, Seletor de empresas e de período, Total clicável (abre a lista filtrada) |
| `destinatario` sem diferença de acento e caixa, ou por documento | EXP Key Flows UJ-2 (nome sem acento); Campo de busca (tipo sai do formato) |
| 400 com `{ "erro": "..." }` | EXP State Patterns, Erro de API ("pedido inválido", sem código técnico) |
| Cenários: rejeição com e sem reenvio, arquivo indisponível, denegada sem DANFE, em processamento só no último dia | EXP Key Flows UJ-1 (caso de borda), UJ-2; State Patterns (arquivo indisponível, fila só com estimativa) |
| "A API não controla acesso por usuário" | EXP Isolamento por empresa ("a API nunca é chamada sem lista de CNPJs") |
| Dados sintéticos, contrato provisório | EXP Open Questions (A1, A2, A3, A7, A11, A12, A13) e marcações `[ASSUMPTION]` |

## 2. Divergências

1. **Código e motivo na linha da Fila.** EXP Campos por superfície (Fila) e DES `linha-fila` mostram "código e motivo" por linha. O contrato diz que `GET /nfe` devolve "notas, sem eventos"; código e motivo estão em `eventos` (`codigo`, `descricao`), só na ficha (`GET /nfe/{chave}`). A fila só se monta com uma consulta por rejeitada (addendum E). Efeito de UX: o estado "Carregando" da Fila tem trabalho por linha, e uma linha pode carregar sem código e motivo. EXP State Patterns não prevê linha parcial.
2. **Idade da pendência.** EXP diz que a idade é "calculada com a hora da consulta". O contrato não traz data da rejeição na listagem (só `dataEmissao`; a data do evento está em `eventos[].dataHora`). Os spines não dizem a idade de quê: emissão ou evento de rejeição. O valor na linha muda conforme a escolha.
3. **Estados do arquivo.** EXP Botão de arquivo e FR-17 usam três estados (disponível, indisponível, não se aplica). O contrato dá só booleano (`arquivos.xml`, `arquivos.danfe`) mais 404. "Não se aplica" só pode vir de regra por situação (denegada sem DANFE, citada no contrato como cenário). Os spines não dizem de onde vem a distinção, nem o texto de motivo de cada um.
4. **Rejeitada em aberto e resolvida.** O contrato não tem essas duas situações; a distinção vem de `reenviadaComo`. DES e EXP tratam as duas como variantes de situação do selo. É coerente com o PRD, mas a fila e o Resumo "em aberto" dependem de cruzamento que a listagem não entrega pronto (addendum B). Hoje EXP State Patterns diz que "Totais primeiro" carregam antes da lista, o que o contrato não sustenta para "em aberto" e "resolvidas" sem a lista de rejeitadas.
5. **Resumo por empresa.** O contrato do resumo devolve só `total` e `porSituacao`, sem quebra por empresa e sem número de ocorrências. EXP UJ-4 e "Total clicável" exigem quebra por empresa com zero visível. Possível pelo filtro `cnpj`, mas com uma consulta por empresa, o que pesa em "mesmo instante" e em "Atualizando".
6. **Um filtro `situacao` por vez.** "Uma das situações acima". O número "ocorrências" de uma empresa (rejeições, cancelamentos e processamento acima do limite, FR-7) junta mais de uma situação. A Lista que abre ao clicar precisa ser a união, paginada e ordenada, o que EXP "Total igual à lista" promete e o contrato não oferece direto.
7. **Chave de 44 dígitos.** O filtro `chave` é "44 dígitos". EXP Campo de busca (FR-12) manda aceitar chave com CNPJ alfanumérico. O contrato não prevê letras; a consulta pode devolver 400 antes de qualquer regra do painel. Já cercado por R2 em Open Questions, mas a mensagem que o usuário vê nesse caso não está definida.
8. **Valor na listagem.** EXP marca "valor" como `[ASSUMPTION]` condicionado à API real (A7). O contrato escrito não o documenta, mas a listagem simulada o devolve (`valorTotal`, addendum B). Na demo a coluna aparece; na API real pode não aparecer. Os spines cobrem os dois casos (coluna some se não houver). Sem divergência real, apenas o ponto de teste.
9. **DANFE simulado.** O contrato diz que o DANFE é "texto simulado no lugar do PDF". O botão e o fluxo de EXP UJ-2 assumem DANFE como arquivo imprimível. Na demo, o download terá outro formato. Não é divergência de rótulo, e fica como nota para quem demonstrar.
10. **UF do emitente.** EXP e DES mostram "UF do emitente" na linha da Fila, e o PRD (FR-20) manda tirá-la da chave. Na simulada, a UF da chave é 28 em toda nota (addendum A.1), então a demo mostra Sergipe para empresas de SP e BA. A listagem do contrato não traz UF por nota; só `/empresas` traz UF da empresa.

## 3. Ideias qualitativas que ficaram de fora

O contrato é técnico e não registra sensações, falas ou anti-padrões. Três intenções explícitas tocam UX e não aparecem nos spines:

1. **"Tudo aqui é provisório" e "quando o contrato real chegar, ... substitui".** A intenção é que a troca de API não mude as telas (PRD §5, Troca de API). Nenhum spine declara que a tela não pode expor nomes ou estruturas da API (`em_processamento`, `reenviadaComo`, mensagem de `erro`). Útil como regra de microcopy: nenhum texto de tela vem do contrato; mensagens de erro da API nunca vão ao usuário.
2. **"Decidir quem vê qual CNPJ é trabalho do painel."** Aparece como regra de isolamento, mas não como regra de interface: a tela nunca deve sugerir (por exemplo, em lista vazia, ou em contagem de busca) que existem notas fora do vínculo. EXP cobre a busca vazia ("em N empresas", só as vinculadas); falta o mesmo cuidado em totais e em mensagens de paginação.
3. **"Em processamento: aparece só no último dia."** Indica que esse estado é transitório e raro. DES o descreve como "transitória". Falta dizer como a tela mostra uma nota que muda de em processamento para autorizada entre duas consultas (o dado datado resolve; não há texto).

## 4. Fora de escopo de UX

- Rotas, corpo e códigos HTTP em si (`/nfe`, `/nfe/resumo`, 400, 404), exceto o efeito em mensagem de erro.
- Determinismo do gerador, datas até 01/12/2026, sem login, sem controle de acesso.
- Exemplo de `curl` e "O que trocar quando o contrato real chegar".
- `porPagina` de 1 a 200 (o painel escolhe o tamanho da página).
- Repetição de `cnpj` por vírgula ou parâmetro repetido (detalhe de chamada).

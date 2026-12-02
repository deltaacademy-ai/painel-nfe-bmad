---
title: "Reconciliação do PRD com o caso do cliente"
created: 2026-12-02
insumo: docs/contexto/caso-painel-nfe.md
alvo: prd.md e addendum.md (mesma pasta)
---

# Reconciliação: caso do cliente x PRD

Insumo: `docs/contexto/caso-painel-nfe.md` (texto do Leandro, Grupo Skill, grupo C040, 24/11/2026). É a única fonte do PRD que não é suposição.
Alvo: `prd.md` e `addendum.md`. Nenhum dos dois foi alterado.

Método: cada frase do caso (pedido, funcionamento, situações do dia a dia) foi cruzada com os FR, as jornadas, o glossário e o índice de suposições. Depois o caminho inverso: o que o PRD afirma sem rótulo [SUPOSIÇÃO] mas não está no caso. Convenção do próprio PRD (seção 0): texto sem rótulo vem do caso.

## 1. Resumo

- Lacunas: 17 (4 altas, 8 médias, 5 baixas).
- O PRD cobre bem: período e totais clicáveis, busca por número, chave e destinatário (inclusive a segunda via sem número), arquivos condicionais, isolamento por empresa.
- Os pontos mais fracos são os condicionais do cliente ("se for possível", "eventos disponíveis") e a funcionalidade "acompanhamento de ocorrências", que o PRD dissolveu na fila de atenção e perdeu os cancelamentos.

## 2. Matriz de cobertura (frase do caso x PRD)

| Frase do caso | Veredito | Onde no PRD |
|---|---|---|
| "multiempresa e multiusuário" | Coberto, com excesso (ver L-09, L-10) | FR-1 a FR-5 |
| "aproveitando as APIs já desenvolvidas" | Coberto de forma parcial (L-06) | §6, §5 "Troca de API", A4/A5 |
| "primeira versão ... NF-e de saída" | Coberto | §1, §8 |
| "acompanhar a situação das emissões" | Coberto | FR-6 a FR-8 |
| "identificar rapidamente quais foram rejeitadas e precisam de atenção" | Coberto, mas por mecanismo próprio (fila) e sem requisito de rapidez (L-12) | FR-19 a FR-22 |
| "Visão por empresa ou consolidada" | Coberto | FR-6, FR-7 |
| "seleciona o período" | Coberto | FR-6 |
| "CNPJs aos quais tem acesso" | Coberto | FR-2, FR-3 |
| "clicar nos totais por situação para abrir a lista" | Coberto | FR-8 |
| "localiza uma NF-e por número ou chave de acesso" | Coberto | FR-10, FR-11, FR-13 |
| "buscar pelo destinatário ... segunda via sem o número" | Coberto | FR-10, UJ-2 |
| "dados principais, a situação atual e os eventos disponíveis" | Distorcido: evento tratado como certo (L-02) | FR-14, FR-15 |
| "Se as APIs disponibilizarem os arquivos, pode baixar o XML e o DANFE na mesma tela" | Coberto | FR-17, addendum D, A1 |
| "mostra cancelamentos e tentativas rejeitadas" | Parcialmente perdido (L-01) | FR-7, FR-19 |
| "Se for possível relacionar uma rejeição ao reenvio autorizado, ficando claro se seguiu para autorização ou não" | Distorcido (L-03) | FR-16, FR-21, glossário |
| Situação 1: Fiscal, vários CNPJs, "todas as empresas autorizadas em uma tela" | Coberto | FR-6, UJ-1 |
| Situação 2: segunda via, "baixa o arquivo, se disponível" | Coberto | UJ-2, FR-17 |
| Situação 3: confirmar cancelamento "no detalhe da nota" | Coberto | UJ-3, FR-15 |
| Situação 4: revisar o dia, "em quais empresas houve ocorrências" | Coberto de forma fraca (L-04) | FR-7, UJ-4 |

## 3. Lacunas numeradas

Gravidade: alta (muda o que será construído ou esconde a incerteza do cliente), média (pede decisão ou rótulo), baixa (ajuste de texto).

### L-01. "Acompanhamento de ocorrências" virou só fila de rejeições; cancelamentos saem do acompanhamento [ALTA]

- **Trecho do caso:** "Acompanhamento de ocorrências. O painel mostra cancelamentos e tentativas rejeitadas."
- **O que o PRD faz:** o glossário define Ocorrência como "rejeição, cancelamento ou nota em processamento por mais tempo que o limite". Mas não existe funcionalidade de ocorrências na seção 4. A fila de atenção (FR-19) lista só rejeições em aberto e notas presas em processamento. Cancelamento não entra na fila e não há lista de ocorrências. Cancelamento só aparece como total no resumo (FR-7, "visual próprio") e na ficha. Também fica de fora a "tentativa rejeitada" já resolvida: ela deixa a fila (FR-21) e só reaparece se o usuário clicar no total de rejeitadas.
- **Onde entra no PRD:** nova funcionalidade 4.x "Ocorrências" (ou ampliação da 4.5) com FR testável: lista de cancelamentos e de tentativas rejeitadas do período, em aberto e resolvidas, acessível sem depender do resumo. Se o PRD preferir manter a fila só de pendências, dizer isso na descrição e mapear onde o cliente vê cancelamentos.
- **Também:** FR-7 só pede que a quebra "destaque" as empresas com ocorrência. Falta dizer se rejeição resolvida e cancelamento contam como ocorrência para esse destaque.

### L-02. "Eventos disponíveis" virou garantia; não há pergunta sobre a API entregar eventos [ALTA]

- **Trecho do caso:** "consulta os dados principais, a situação atual e os eventos disponíveis." Situação 3: "Consulta a situação e o evento no detalhe da nota."
- **O que o PRD faz:** FR-15 afirma sem rótulo que "uma nota cancelada mostra o evento de cancelamento com data, hora e protocolo" e define a linha do tempo como parte central da ficha. O addendum D diz que, em qualquer cenário, "ficha com eventos" continua valendo. A lista de perguntas sobre a API (A1 a A12) cobre arquivos (A1), vínculo (A2), código e motivo (A3) e carta/inutilização (A11), mas não pergunta se a API real entrega eventos, quais tipos e se traz protocolo. O contrato simulado entrega eventos só na ficha (`GET /nfe/{chave}`), não na listagem; isso nem aparece como restrição do PRD.
- **Onde entra:** FR-15 ganha rótulo [SUPOSIÇÃO] no protocolo e nos tipos de evento; nova pergunta A13 ("a API real entrega eventos por nota? quais, com data, hora e protocolo?"), marcada como bloqueante da ficha e da situação 3 do caso; addendum D ganha cenário "sem eventos" (ficha mostra só a situação atual, e UJ-3 passa a confirmar cancelamento só pela situação).

### L-03. "Se for possível relacionar" foi trocado por estimativa própria e "em aberto" mistura "não reenviada" com "não sei" [ALTA]

- **Trecho do caso:** "Se for possível relacionar uma rejeição ao reenvio que foi autorizado, ficando claro se aquele documento seguiu para autorização ou não."
- **O que o PRD faz:** o glossário define Rejeição em aberto como "nota rejeitada sem reenvio autorizado conhecido". Assim, quando o vínculo não existe (A2 sem resposta, ou API real sem vínculo), toda rejeição cai como "em aberto", mesmo que tenha sido reenviada. Isso contradiz o objetivo do caso (deixar claro se seguiu ou não). O cliente condicionou a funcionalidade; o PRD resolveu a incerteza com o "provável reenvio" (inventado no brainstorm, critério só no addendum C) e com uma classificação binária.
- **Cenário descoberto:** addendum D, linha "Nem um nem outro": diz só que situação, busca, ficha e isolamento continuam. Não diz o que acontece com a fila e com os totais "em aberto" nesse cenário. Sem vínculo e sem estimativa confiável, a fila lista todas as rejeições do período para sempre e o "dia limpo" (FR-22) nunca chega.
- **Onde entra:** glossário e FR-7/FR-21 ganham um terceiro estado explícito, "sem vínculo conhecido" (o painel não sabe se foi reenviada), distinto de "em aberto" (sabe que não foi). Novo FR com a degradação honesta: sem o vínculo da API, a fila e o total mostram o aviso "a API não informa reenvio" em vez de afirmar pendência. Rotular o "provável reenvio" inteiro (glossário, FR-16, FR-21) como [SUPOSIÇÃO], porque o caso não pede estimativa.

### L-04. "Identifica em quais empresas houve ocorrências" sem requisito testável [ALTA]

- **Trecho do caso:** situação 4: "Filtra o período e identifica em quais empresas houve ocorrências." Valor do painel: o responsável revisa as emissões do dia.
- **O que o PRD faz:** FR-7 tem um único critério: "A quebra por empresa destaca as empresas com ocorrência no período." Não diz o que é destacar, qual a ordenação, nem se há como ver só as empresas com ocorrência. Também não diz se o número por empresa é clicável: a descrição de 4.2 diz "cada número é clicável", mas o FR-8 só fala "clicar num total". UJ-4 conta a história, mas ela carrega a definição de ocorrência que o PRD ainda não fechou (L-01 e L-08).
- **Onde entra:** FR-7 e FR-8 com critérios testáveis: a lista de empresas com ocorrência no período é obtida em uma ação, o número por empresa e situação abre a lista correspondente (tamanho igual ao número), e a definição de ocorrência usada é a do glossário já reconciliada.

### L-05. A palavra "painel de gestão de documentos fiscais" e a evolução por versões não viraram requisito [MÉDIA]

- **Trecho do caso:** "Criar um painel de gestão de documentos fiscais ... A primeira versão seria voltada para NF-e de saída."
- **O que o PRD faz:** restringe a NF-e modelo 55 de saída e empurra outros documentos para "V2 e V3" (§8.2), tudo como [SUPOSIÇÃO: P7]. O caso só diz "primeira versão", sem dizer quais seriam as próximas. O PRD não traz nenhum requisito não funcional de extensibilidade (o modelo de dados e as telas não podem assumir que todo documento é NF-e de saída). "Modelo 55" também não está no caso e aparece sem rótulo no glossário (Nota).
- **Onde entra:** §5 (NFR transversais): "o modelo de dados não pode impedir outros documentos fiscais depois da V1", rotulado [SUPOSIÇÃO] até confirmar com o PO. Glossário: rotular "modelo 55" como [SUPOSIÇÃO] ou [CONFIRMADO] pelo contrato simulado.

### L-06. "Aproveitando as APIs já desenvolvidas" reduzido a uma restrição de contrato provisório [MÉDIA]

- **Trecho do caso:** "aproveitando as APIs já desenvolvidas" (plural).
- **O que o PRD faz:** §6 diz que a API real "ainda não foi compartilhada" e que a V1 usa o contrato simulado. Não registra a restrição do próprio cliente: usar o que já existe e não construir emissão, consulta fiscal ou cadastro novos. O plural também se perde: o PRD trata como "a API de notas", uma só. Quem já gerencia usuários e empresas (multiusuário) pode estar nas APIs existentes, e o PRD decide por conta própria Supabase com convite, vínculo e apelido (L-09), sem perguntar se o Grupo Skill já tem isso. A5 pergunta se a lista de empresas vem da API, mas nenhuma pergunta cobre usuários e permissões.
- **Onde entra:** §6 Restrições: "O painel reaproveita as APIs já desenvolvidas pelo Grupo Skill; não cria emissão nem fonte própria de notas" (texto do caso, sem rótulo). Nova pergunta ao PO ou à API: "existe cadastro de usuários e permissão por CNPJ nas APIs existentes?" ligada a P4 e A4.

### L-07. "Visão por empresa ou consolidada" e "uma tela" sem critério de lista geral [BAIXA]

- **Trecho do caso:** "Visão por empresa ou consolidada" e "Consulta as emissões de todas as empresas autorizadas em uma tela."
- **O que o PRD faz:** FR-6 atende com seleção múltipla de empresas, padrão todas. Isso cobre. Mas a lista de "todas as emissões do período" (todas as situações, todas as empresas) só existe se o total de "autorizadas" for clicado ou se existir um total geral; FR-7 não diz que há um total "todas as notas". Além disso, a tela inicial proposta é a fila (FR-23), e não o consolidado que o caso descreve como a primeira necessidade do fiscal.
- **Onde entra:** FR-7: "o resumo traz o total geral do período, clicável". FR-23: registrar que a tela inicial é suposição e que o caso descreve como base a visão consolidada por período.

### L-08. Glossário aponta para a pergunta P12, que não existe [BAIXA]

- **Trecho do caso:** não se aplica (erro interno do PRD, mas afeta a definição de ocorrência do caso).
- **O que o PRD faz:** o glossário diz "ocorrência: ... nota em processamento por mais tempo que o limite (ver P12)". Não há P12; o limite é a pergunta A12. Além disso, "em processamento" como ocorrência não vem do caso (o caso só cita cancelamentos e rejeições), e está sem rótulo.
- **Onde entra:** glossário: corrigir a referência para A12 e rotular a parte "nota em processamento" como [SUPOSIÇÃO].

### L-09. Mecanismo de acesso (convite, admin, leitor, apelido, desativação) sem rótulo [MÉDIA]

- **Trecho do caso:** só "multiempresa e multiusuário" e "os CNPJs aos quais tem acesso".
- **O que o PRD faz:** FR-1 (entrada só por convite), FR-2 (admin vincula), FR-4 (desativar), FR-5 (apelido), papéis admin e leitor no glossário e a jornada UJ-5 são decisões do PRD, apresentadas sem [SUPOSIÇÃO]. O caso diz que existe acesso por CNPJ, mas não diz quem concede, como e com que papéis. P2 e P4 perguntam ao PO, o que mostra que são dúvidas, mas o texto dos FR é afirmativo. FR-2 rotula só a parte "raiz"; o glossário "Raiz" fica sem rótulo.
- **Onde entra:** rótulo [SUPOSIÇÃO: P4] nos FR-1, FR-2, FR-4, FR-5 e no glossário (Convite, Admin e leitor, Apelido, Raiz). A parte que sai do caso (acesso por CNPJ por usuário) fica como a única sem rótulo.

### L-10. Personas e papéis de negócio não estão no caso [MÉDIA]

- **Trecho do caso:** só dois atores nomeados, "O Fiscal" e "O responsável". As situações 2 e 3 dizem "Um cliente pede" e "Alguém precisa confirmar".
- **O que o PRD faz:** cria Atendimento (Caio), Administrador (Paulo), financeiro, contador, e escreve em §1: "o atendimento resolve a segunda via sem depender do fiscal". Essa frase também é uma tese de valor que o caso não faz. O mapeamento de "alguém" para atendimento é inferência, sem rótulo. P1 e P2 só perguntam sobre a tela por papel e os papéis, não se Atendimento existe.
- **Onde entra:** §2.1 e §1: rotular Atendimento e Administrador como [SUPOSIÇÃO: P2] e reescrever a tese de valor com os atores do caso (fiscal, responsável, "quem recebe o pedido de segunda via" sem papel fixo).

### L-11. Situações da nota e "denegada" sem rótulo [MÉDIA]

- **Trecho do caso:** o caso fala só em "situação", "rejeitadas", "cancelamentos" e "autorização". Não lista as situações.
- **O que o PRD faz:** o glossário fixa cinco situações (autorizada, rejeitada, cancelada, denegada, em processamento), copiadas do contrato simulado. Isso não vem do caso. O próprio PRD duvida de "denegada" (R1) e, mesmo assim, UJ-2 e FR-17 constroem requisitos em cima dela (nota denegada sem DANFE) sem rótulo.
- **Onde entra:** glossário (Situação): rotular como [SUPOSIÇÃO: contrato simulado; A?]. FR-7 e FR-17: marcar o tratamento de denegada como condicionado a R1.

### L-12. "Rapidamente" sem requisito de desempenho [BAIXA]

- **Trecho do caso:** "identificar rapidamente quais foram rejeitadas e precisam de atenção."
- **O que o PRD faz:** não há NFR de tempo de resposta em §5. A pergunta A8 trata de volume e latência da API, mas o PRD não fixa uma meta para a tela. O cliente não deu meta numérica (§6 diz isso), então a lacuna é só de registrar a intenção.
- **Onde entra:** §5: "a fila e o resumo respondem em tempo adequado para uso interativo" com [SUPOSIÇÃO] e meta a definir (P6 ou nova pergunta).

### L-13. Fila de atenção como tela principal é invenção do PRD e contradiz o "seleciona o período" [MÉDIA]

- **Trecho do caso:** "O usuário seleciona o período e acompanha as emissões." A situação 4 também usa "Filtra o período".
- **O que o PRD faz:** a fila é "sem filtro de período" (FR-19, texto sem rótulo), com janela de 30 dias [SUPOSIÇÃO], e vira a tela inicial (FR-23, rotulado). O painel central do caso é um resumo por período. A fila independente do período é uma decisão forte do PRD, apresentada sem rótulo; a metáfora "dia limpo" e a meta "esvaziar a fila" também não vêm do caso.
- **Onde entra:** FR-19: rotular "sem filtro de período" como [SUPOSIÇÃO] e registrar que o caso pede acompanhamento por período. FR-23: a tela inicial entra como pergunta P1 com a alternativa "resumo por período" descrita.

### L-14. Requisitos extras sem rótulo: link permanente, cópia da chave, plataforma web/celular, sem polling [BAIXA]

- **Trecho do caso:** nenhum. O caso não fala em link permanente, celular nem atualização manual.
- **O que o PRD faz:** FR-18 (link permanente), FR-14 (copiar chave), "Busca e ficha funcionam no celular", FR-9 ("consultado às", atualizar, sem polling) e "resumo e fila só desktop" aparecem sem [SUPOSIÇÃO]. Fazem sentido, mas não vêm do caso e, pela convenção do PRD, seriam lidos como pedido do cliente.
- **Onde entra:** rótulo [SUPOSIÇÃO] nesses requisitos, ou uma subseção "Decisões do time sem origem no caso".

### L-15. UJ-2 apoia o reconhecimento da nota em "valor", que o PRD marca como incerto só nos FR [MÉDIA]

- **Trecho do caso:** "chega um pedido de segunda via sem o número da nota."
- **O que o PRD faz:** UJ-2 diz que Caio "reconhece a nota pelo valor", sem rótulo. No FR-13 e FR-14 o valor é [SUPOSIÇÃO: se a API trouxer] (A7). Se a API real não trouxer valor, a jornada principal da situação 2 perde o único critério de desempate entre várias notas do mesmo destinatário. O caso também não diz que o cliente informa o nome da empresa, só que ele não sabe o número. O PRD não tem um critério de desempate sem valor (data de emissão, série, número, só o destinatário).
- **Onde entra:** UJ-2: marcar [SUPOSIÇÃO: A7] no uso do valor e acrescentar o caminho sem valor (ordenar por emissão, mostrar data e número). FR-13 ganha o critério testável.

### L-16. Busca por número sem escopo definido [BAIXA]

- **Trecho do caso:** "localiza uma NF-e por número ou chave de acesso."
- **O que o PRD faz:** o número, sem série, é ambíguo entre empresas e entre séries; FR-13 cobre o caso de duas empresas, mas FR-10 diz que o painel "identifica o tipo pelo formato" sem tratar colisão entre número de nota (até 9 dígitos), CPF (11) e CNPJ (14) quando o usuário digita só dígitos com tamanho ambíguo e sem pontuação.
- **Onde entra:** FR-10 com critério testável sobre a regra de identificação por tamanho e sobre o que mostrar quando o tipo é ambíguo.

### L-17. "Tentativas rejeitadas" contam todas as tentativas, mas o PRD só conta notas [MÉDIA]

- **Trecho do caso:** "tentativas rejeitadas" e "Se for possível relacionar uma rejeição ao reenvio que foi autorizado".
- **O que o PRD faz:** o vocabulário é de nota rejeitada contra reenvio autorizado, um para um. O caso fala em "tentativas", no plural, o que inclui a mesma emissão rejeitada mais de uma vez antes de ser autorizada. O PRD não diz como tratar a cadeia rejeição, rejeição, autorização: se o reenvio também é rejeitado, qual é a pendência e se o vínculo vai da primeira ou da última tentativa. FR-16 prevê só "a outra ponta" (um vínculo).
- **Onde entra:** FR-16 e FR-21: definir a cadeia de tentativas (a ficha mostra a sequência) e dizer em que ponto a rejeição é considerada resolvida. Pergunta nova à API: "o vínculo cobre mais de um reenvio?" (extensão de A2).

## 4. O que o PRD apresenta sem rótulo e não está no caso (consolidado)

Pela convenção da seção 0, texto sem rótulo "vem do caso". Estes itens não vêm do caso e estão sem [SUPOSIÇÃO]:

1. Convite, papéis admin e leitor, apelido, desativação, "inegociável" como prioridade (FR-1, FR-2, FR-4, FR-5). L-09.
2. Personas Atendimento, Administrador, financeiro; tese "atendimento resolve sem depender do fiscal". L-10.
3. As cinco situações da nota e "denegada" (glossário, FR-17). L-11.
4. Provável reenvio (glossário, FR-16). L-03.
5. Ocorrência incluir "nota em processamento", com remissão errada a P12 (glossário). L-08.
6. Fila de atenção sem período, idade, "dia limpo" (FR-19, FR-22). L-13.
7. Protocolo e eventos como certos na ficha (FR-15, glossário). L-02.
8. Link permanente, copiar chave, celular, atualizar sob demanda, sem polling (FR-9, FR-14, FR-18, §5). L-14.
9. Padrões de tela: período padrão "hoje" e atalhos (FR-6), ordenação e paginação (FR-8), "Total e lista do mesmo instante" (FR-8). São boas decisões de produto, mas sem origem no caso.
10. Modelo 55 e "só consulta" como não objetivos: "O painel não dá dica de correção" (§7) e "não inutiliza nem manifesta" (§7).

Itens corretamente rotulados e coerentes com o caso: FR-10 (extensão a CNPJ e CPF aparece como suposição apenas no escopo de janela), FR-17 (arquivos condicionais), §8.2 (fora de escopo), §9 (métricas), §5 "sem cópia permanente".

## 5. Itens do caso cobertos sem ressalva

- Período e totais por situação clicáveis para abrir a lista (FR-6 a FR-8), com o cuidado a mais de total igual à lista.
- Busca por número, chave e destinatário, e o caso de segunda via sem número (FR-10, FR-11, UJ-2).
- Arquivos "se as APIs disponibilizarem" com estados explícitos e cenários no addendum D (FR-17).
- Isolamento por CNPJ ("aos quais tem acesso"), com teste automatizado (FR-3).
- Valor do dia a dia: situações 1 e 2 ficam bem cobertas; 3 e 4 dependem das correções L-02, L-01 e L-04.

## 6. Ordem sugerida de correção no PRD

1. L-03, L-01, L-02, L-04 (altas): mudam requisitos e perguntas à API.
2. L-13, L-09, L-10, L-11, L-15, L-17, L-05, L-06 (médias): rotular e decidir com o PO (P1, P2, P4, P7).
3. L-07, L-08, L-12, L-14, L-16 (baixas): ajuste de texto.

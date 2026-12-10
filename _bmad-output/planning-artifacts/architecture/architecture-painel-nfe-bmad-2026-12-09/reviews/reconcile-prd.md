# Reconciliação PRD e addendum contra o spine

Escopo: o que o PRD (`prd.md`) e o `addendum.md` dizem e deveria limitar a arquitetura, mas não chegou ao `ARCHITECTURE-SPINE.md`, ou chegou contradito. Ficam de fora detalhe de UI e UX e o que o spine já adia de forma explícita (A1, A7, R2, P4, observabilidade). O spine não foi editado.

Legenda de correção sugerida: **AD novo**, **Rule apertada** (altera um AD existente), **Convenção**, **Deferred**.

Total: 17 itens. Prioridade alta: 1 a 5.

---

## 1. API simulada pública em produção, fora do `proxy.ts`

- **PRD:** addendum E ("A rota simulada não fica exposta em produção"); FR-3 ("o navegador nunca fala com ela"); AGENTS.md ("devolve notas de qualquer CNPJ pedido").
- **Falta ou contradiz:** o spine põe a simulada em `app/api/simulada/v1/` e define `NFE_API_URL` com padrão "a própria origem". O `proxy.ts` atual exclui `api/simulada` do matcher, então a rota responde sem sessão a qualquer um, para qualquer CNPJ. O diagrama de produção só mostra a API real, mas nada impede o deploy de levar a rota simulada junto. É um desvio completo do isolamento (AD-3): basta o navegador chamar `/api/simulada/v1/nfe` direto.
- **Correção:** **AD novo** ("A simulada nunca é pública em produção"). Em produção a rota responde 404 (flag de ambiente, padrão desligado fora de `NODE_ENV=development` ou de um valor explícito), ou exige um segredo compartilhado com o adaptador. Teste: com a flag desligada, `GET /api/simulada/v1/nfe` devolve 404. Se a simulada ficar ligada em demo, o segredo é obrigatório e `NFE_API_URL` deixa de ter padrão de própria origem fora do dev.

## 2. Desativação e sessão: JWT local, RLS e o FR-4

- **PRD:** FR-4 ("perde o acesso na próxima requisição, sem esperar a sessão expirar"; "recusada mesmo com sessão ativa").
- **Falta ou contradiz:** AD-10 lê `perfis.ativo` por requisição em `escopoDoUsuario()`, o que serve ao caminho dos serviços. Mas (a) `lib/supabase/proxy.ts` usa `getClaims()`, que valida o JWT localmente e não vê ban nem `ativo`; (b) AD-4 diz que a desativação usa a Admin API (ban), o que não derruba o token de acesso já emitido; (c) a RLS descrita ("o leitor lê só os próprios vínculos") não exige `ativo`, então um desativado com JWT válido ainda lê `vinculos` e `empresas` direto no Supabase com a chave publicável. Também falta o caso de recuperação de senha de usuário desativado.
- **Correção:** **Rule apertada** em AD-4 e AD-10. A desativação grava `perfis.ativo = false` (fonte da verdade) e pode banir como reforço. Toda política RLS inclui `exists (select 1 from perfis where user_id = auth.uid() and ativo)`. O `proxy.ts` só redireciona por sessão; a recusa por inativo é do serviço, e Route Handlers e server actions passam por `escopoDoUsuario()`. Teste de integração: usuário desativado com sessão viva recebe recusa em serviço e zero linhas via cliente Supabase.

## 3. Janela de período em Brasília não cabe no filtro da API

- **PRD:** FR-6 (23h50 local conta naquele dia); A10; addendum B (filtro `de`/`ate` corta por data UTC).
- **Falta ou contradiz:** AD-9 diz que o adaptador "traduz para o recorte da API". Não existe tradução exata: o corte da API é por data UTC, e o dia de Brasília cruza dois dias UTC. Sem regra, o painel ou perde notas nas bordas ou conta notas do dia vizinho, e quebra FR-8 e SM-1.
- **Correção:** **Rule apertada** em AD-9. O adaptador pede à API a janela alargada em um dia UTC para cada lado e filtra por instante (`dataEmissao` convertida) no próprio adaptador, de forma que o conjunto devolvido seja exato. Período entra no domínio como par de instantes, calculado em America/Sao_Paulo no servidor (o runtime roda em UTC). O período que vira argumento do `'use cache'` é explícito (datas resolvidas antes da função cacheada), para "hoje" não ficar preso na chave depois da meia-noite. **Convenção** nova: nenhum `new Date()` implícito no domínio; "agora" entra como parâmetro (`consultadoEm`).

## 4. Pior cenário da API (sem vínculo de reenvio) não está coberto por AD-8 e AD-6

- **PRD:** §10 ("a arquitetura parte do pior cenário da tabela D"); FR-16, FR-21, FR-22; addendum C e D.
- **Falta ou contradiz:** o spine joga o assunto para Deferred ("revisitar quando A2 e A3 disserem"), mas o PRD manda partir do pior caso agora. AD-5 cita "provável reenvio" e não fixa o critério; AD-8 só busca rejeitadas e em processamento, sem o conjunto de candidatas autorizadas para estimar reenvio; AD-6 não diz como o Resumo separa "em aberto" de "resolvidas" (a rota `/resumo` não separa, addendum B). Falta também garantir que uma mesma rejeição seja classificada igual na Fila (janela de 30 dias) e no Resumo (qualquer período), mesmo quando o reenvio cai fora da janela lida.
- **Correção:** **Rule apertada** em AD-5 e AD-8. (a) Critério do provável reenvio como função pura, com parâmetros nomeados (mesma série e número; ou mesmo destinatário e valor dentro de janela configurável). (b) A classificação recebe como entrada o conjunto de candidatas, lido fora do período da rejeição (da emissão da rejeitada até `consultadoEm`), para não depender da janela de tela. (c) AD-6: o Resumo usa a mesma função e a mesma listagem para "aberta" e "resolvida". (d) A estimativa nunca alimenta o contador de resolvidas (SM-C2), com teste. Manter em Deferred só a troca do critério quando A2 chegar.

## 5. Isolamento: teste automatizado por caminho não está mandatado

- **PRD:** §5 (isolamento "verificado por teste automatizado a cada build"); FR-3 (nenhum caminho: filtro, busca por chave, link permanente, download direto); SM-4.
- **Falta ou contradiz:** a convenção de testes cobre "domínio e adaptador". Nenhuma linha exige um teste de isolamento na camada de serviços, e o ponto central (a rota de download, a ficha por chave e a busca) não tem dono explícito. Como não há CI, "a cada build" só vale se estiver no comando de verificação.
- **Correção:** **Convenção** nova na tabela. Suíte `lib/painel/servicos/isolamento.test.ts` com matriz de caminhos (Fila, Resumo, Lista, busca por chave, número e destinatário, ficha, XML, DANFE, "atualizar") contra dois usuários e três empresas sintéticas, mais usuário sem vínculo (zero chamadas à API, verificado com o adaptador espionado) e usuário inativo. Resposta de nota fora do escopo idêntica à de nota inexistente (mesmo tipo de erro, mesmo status). Entra no `pnpm test` do comando de verificação, que já existe.

## 6. Privacidade: LGPD, CPF e "nada a terceiros" viraram só máscara de log

- **PRD:** §5 (CPF só para vinculado; chave, CNPJ e CPF não vão a serviço de terceiros); FR-11 (conferência sem enviar chave a terceiros); §6.2 (CPF circula nas telas); §8.2 (sem exportação nem lote); addendum A (MCP `fiscal-brasil` só com dado sintético).
- **Falta ou contradiz:** AD-12 só mascara CPF e CNPJ no log do servidor. Faltam: (a) proibição de enviar chave, CNPJ, CPF ou termo de busca a qualquer terceiro (analytics, monitoramento de erro, fontes externas com parâmetro); (b) a busca por CPF ou nome em query string vai parar em logs de plataforma, histórico e `Referer`; (c) respostas com CPF e downloads sem `Cache-Control: private, no-store` podem ser guardadas por CDN ou proxy; (d) o `fiscal-brasil` do `.mcp.json` é ferramenta de desenvolvimento, não dependência de runtime; (e) nada impede, por omissão, um endpoint de exportação ou lote.
- **Correção:** **AD novo** ("Dado pessoal fica no servidor e na tela do vinculado"). Regras: sem SDK de terceiros que receba URL, corpo ou termo; busca enviada por server action ou POST (ou termo mascarado na URL); `Cache-Control: private, no-store` e `Referrer-Policy: no-referrer` nas respostas autenticadas; `fiscal-brasil` fora de `dependencies`; o domínio faz a conferência de DV da chave localmente. Complementar AD-11: nenhuma rota de exportação ou download em lote na V1.

## 7. "Total e lista do mesmo instante" quebra na paginação e no cache

- **PRD:** FR-8 ("a lista vem do mesmo instante de consulta do total"; "atualizar muda os dois juntos"); FR-9 (hora da consulta); SM-1.
- **Falta ou contradiz:** AD-6 e AD-7 ligam o Resumo à listagem completa em cache de "minutos". A Lista é paginada: se a entrada de cache expira entre a página 1 e a página 2, as páginas passam a vir de um conjunto diferente do total clicado. O `consultadoEm` só vale se for gravado dentro da função cacheada (hoje o spine não diz onde). A hora exibida também não pode ser a do render. Além disso, `updateTag('nfe')` é global: o "atualizar" de um usuário invalida a visão de todos.
- **Correção:** **Rule apertada** em AD-6 e AD-7. (a) `consultadoEm` é carimbado dentro da leitura cacheada; (b) páginas da Lista são fatias do mesmo conjunto (mesma chave de cache, sem refetch por página); (c) se o conjunto expirou, a Lista recarrega do início e mostra o novo `consultadoEm`, nunca mistura; (d) tag por CNPJ (`nfe:<cnpj>`) em vez de uma tag global, para o "atualizar" afetar só o escopo do usuário.

## 8. Tamanho e custo das leituras sem teto (desempenho, FR-9, A8)

- **PRD:** FR-9 (resumo aparece antes, lista depois, sem bloquear totais); §6.2 (desempenho, consolidado de vários CNPJs); FR-10 (busca na janela máxima da API); A8, A9.
- **Falta ou contradiz:** AD-6 manda ler todas as páginas, AD-8 faz N+1 com "limite de concorrência fixo", e a busca por destinatário (FR-10) varre a janela máxima de todas as empresas. O spine não fixa teto de páginas, timeout, orçamento de chamadas por tela nem a separação em Suspense (totais antes da lista). Hoje isso fica só em Deferred, sem salvaguarda.
- **Correção:** **Rule apertada** em AD-6 e AD-8, mais **Convenção**: (a) timeout por chamada e teto de páginas por leitura em constantes nomeadas; estourar o teto devolve conjunto marcado como incompleto (a UI nunca mostra total como certo se for parcial, coerente com "mostrar menos com certeza"); (b) Resumo e Lista em fronteiras `Suspense` separadas sobre a mesma leitura cacheada; (c) a busca declara a janela que usou (A9) e o número de empresas consultadas (FR-13); (d) `prefetch={false}` em links de linha para ficha, porque o prefetch renderizaria N fichas e chamaria a API sem o usuário pedir (§5, "sem consulta automática"). Os números do teto ficam em Deferred até A8.

## 9. Convite, usuário sem perfil e último admin

- **PRD:** FR-1 (convite usado ou expirado não abre conta); FR-2 (sem vínculo, aviso e zero nota); UJ-5; glossário ("Convite: a única forma de entrar").
- **Falta ou contradiz:** AD-10 desliga o signup, mas não diz (a) o que `escopoDoUsuario()` faz com um usuário autenticado sem linha em `perfis` (deve negar por padrão); (b) quem cria `perfis` no convite (trigger ou server action) e com qual papel padrão; (c) expiração e uso único do link de convite, e a lista de URLs de redirecionamento permitidas; (d) proteção contra o admin desativar ou rebaixar o último admin ativo e contra auto-desativação.
- **Correção:** **Rule apertada** em AD-4 e AD-10: negar por padrão sem `perfis` ativo; `perfis` criado na mesma server action do convite; a configuração do Supabase (signup off, validade do convite, redirect allowlist) vai em migração ou checklist de provisão; invariante "sempre existe ao menos um admin ativo", validada no servidor e por restrição no banco.

## 10. Link permanente: normalização, validação e `next`

- **PRD:** FR-18; FR-11 (chave formatada); UJ-3.
- **Falta ou contradiz:** AD-10 preserva `?next=` sem dizer como validá-lo. Sem regra, vira redirecionamento aberto após o login. Também não está dito o que a rota `/notas/[chave]` faz com chave formatada ou com dígito inválido, nem que o caso "chave com DV errado" não pode ficar distinguível de "nota de outra empresa" a ponto de revelar existência (a mensagem de DV inválido só vale para entrada do usuário, não para a rota por URL).
- **Correção:** **Rule apertada** em AD-10 e AD-3. `next` aceito só se for caminho interno relativo (começa com `/`, não com `//`, sem esquema), com teste. A rota normaliza a chave e redireciona para a forma canônica de 44 caracteres. Na rota por URL, DV inválido, chave inexistente e chave fora do escopo devolvem o mesmo resultado (404 genérico).

## 11. Download de arquivo: erro explicado, streaming e falta de dono

- **PRD:** FR-17 ("nenhum download termina em erro sem explicação"; só para vinculado); FR-3 (download direto); §5.
- **Falta ou contradiz:** o spine não diz onde ficam os Route Handlers de XML e DANFE (o Structural Seed só lista pastas de tela, e AD-1 manda a UI falar só com serviços), nem que eles passam por `escopoDoUsuario()` e pela conferência do CNPJ da chave (AD-3). AD-12 tem três tipos de erro e nenhum cobre "arquivo indisponível ou não se aplica" distinto de "API fora do ar" (`indisponivel`), o que mistura causas diferentes numa mesma mensagem. Também falta dizer se o corpo é repassado em streaming ou carregado em memória, e os cabeçalhos (`Content-Disposition`, tipo de conteúdo, `no-store`).
- **Correção:** **Rule apertada** em AD-3 e AD-12. Handlers em `app/(painel)/notas/[chave]/arquivo/[tipo]/route.ts`, chamando só `servicos/ficha`. O serviço consulta o estado do arquivo (AD-5) antes de buscar o corpo e responde, para estado não disponível, com a mesma explicação da ficha. Acrescentar `arquivo_indisponivel` ao `ErroFonte`, separado de `indisponivel`. Corpo repassado em streaming, com `Content-Disposition: attachment` e nome derivado da chave.

## 12. Só consulta: código e motivo passam sem tradução nem "dica"

- **PRD:** §7 ("não dá dica de correção"); FR-15 e FR-20 (código e motivo "exatamente como vieram da SEFAZ"); FR-24.
- **Falta ou contradiz:** AD-11 cobre apenas a ausência de métodos de escrita. Não impede uma tabela interna de código para mensagem amigável ou "sugestão", que seria o oposto do requisito, nem fixa que o domínio carrega `codigo` e `motivo` como texto opaco.
- **Correção:** **Rule apertada** em AD-11 (ou AD-5): `codigo` e `motivo` são strings opacas, repassadas sem mapeamento, tradução ou enriquecimento; teste de unidade que garante igualdade byte a byte entre a entrada do adaptador e a saída da ficha e da Fila. Acrescentar a restrição de rota: nenhum Route Handler com método diferente de GET fora das actions de Acessos e do "atualizar".

## 13. Classificação da entrada da busca e busca insensível a acento

- **PRD:** FR-10 ("identifica o tipo pelo formato"; sem acento e sem caixa; CNPJ ou CPF com ou sem pontuação); A6; FR-12.
- **Falta ou contradiz:** AD-5 lista normalização de chave e de CNPJ, mas não o classificador da entrada (número, chave, CNPJ, CPF ou nome), que tem ambiguidade real (9 dígitos de número contra 11 de CPF; CNPJ alfanumérico contra nome com 14 caracteres). Também não diz onde se faz a comparação sem acento e sem caixa de nome: A6 pergunta se a API faz, e o spine presume que sim.
- **Correção:** **Rule apertada** em AD-5: `classificarBusca(texto)` pura e testada, com ordem de decisão documentada; normalização de nome (NFD, caixa, espaços) e filtro local sobre o conjunto lido, em vez de depender do comportamento da API. **Deferred:** otimizar para filtro na origem quando A6 responder.

## 14. Convenção de "agora" e fixtures: o gerador simulado não exercita os casos do PRD

- **PRD:** addendum I (UF fixa 28, nenhuma nota em processamento, nenhum provável reenvio, nada entre 21h e 23h59 de Brasília, dados até 01/12/2026); FR-6, FR-19, FR-21.
- **Falta ou contradiz:** a convenção de testes diz "adaptador contra a simulada" e "fixtures como `dados.ts`". Com os dados atuais, "hoje" volta vazio, e FR-6, FR-19 e FR-21 não têm cenário. O spine não registra que o gerador é pré-requisito dos testes de isolamento e de período, nem que testes de UF por chave não podem usar a UF simulada como verdade.
- **Correção:** **Convenção** nova: testes de domínio criam as próprias fixtures, com data relativa a um "agora" injetado (cobrindo 22h a 23h59 de Brasília, nota em processamento antiga, rejeição sem vínculo com candidata). A correção do gerador entra como tarefa de pré-requisito (ou história) antes do teste de integração do adaptador, anotada no mapa de capacidades.

## 15. Autenticação da API real por empresa (A4) e limite de processamento (A12) fora da configuração

- **PRD:** §10 ("autenticação configurável"); A4; A12; FR-19 ("limite configurável").
- **Falta ou contradiz:** AD-2 prevê uma credencial única por env. O PRD pede autenticação configurável e deixa A4 como bloqueio aceito (token do grupo ou por empresa). O spine também não lista na tabela de Config o limite de "presa em processamento" (A12) nem a janela da Fila (AD-8 só diz "configurável").
- **Correção:** **Rule apertada** em AD-2: o adaptador resolve a credencial por CNPJ através de uma função (`credencialDe(cnpj)`), com implementação única por padrão, para que token por empresa não mude a porta. **Convenção:** acrescentar à linha Config `FILA_JANELA_DIAS` e `LIMITE_PROCESSAMENTO_MIN` com padrões (30 e a definir em A12).

## 16. Mobile para busca, ficha e Fila

- **PRD:** §5 (busca, ficha e fila no celular; só o resumo pode ser só desktop); FR-13 e FR-18.
- **Falta ou contradiz:** o spine é mudo sobre mobile. Não há nenhuma restrição que proteja a decisão de peso de página e de dependência de teclado, e o download de arquivo em celular depende do item 11.
- **Correção:** **Convenção** curta: Fila, busca e ficha são renderizadas no servidor e usam componentes cliente só onde a interação exige; nada essencial depende de atalho de teclado (o "/" é só atalho); o Resumo é o único trecho autorizado a assumir desktop. **Deferred:** orçamento de carga para rede móvel junto da observabilidade.

## 17. Eventos: protocolo, tipos desconhecidos e saída por inutilização

- **PRD:** FR-15 (protocolo se A13 trouxer; carta de correção e inutilização se A11 trouxer); FR-19 (inutilização tira a nota da fila).
- **Falta ou contradiz:** a convenção de Situação lista cinco valores, mas o spine não define o tipo `Evento` no domínio. Sem isso, o adaptador pode quebrar com um tipo de evento novo da API real, e a regra "inutilizada sai da fila" não tem onde morar (AD-5 não a lista).
- **Correção:** **Rule apertada** em AD-5: `Evento` com `tipo` tolerante a valor desconhecido (preservado e exibido), `protocolo` opcional, e a regra "inutilizada sai da fila e não conta como em aberto" entre as derivações puras. **Deferred:** conjunto final de tipos e uso do protocolo até A11 e A13.

---

## Resumo por tipo de correção

- **AD novo:** itens 1, 6.
- **Rule apertada:** itens 2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 15, 17.
- **Convenção:** itens 5, 14, 16 (e parte de 3, 8, 15).
- **Deferred (complemento):** parte de 4, 8, 13, 16, 17.

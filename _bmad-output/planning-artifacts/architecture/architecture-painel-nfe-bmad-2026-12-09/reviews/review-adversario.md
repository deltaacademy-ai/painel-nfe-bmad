---
title: "Revisão adversária do Architecture Spine"
spine: ARCHITECTURE-SPINE.md
lente: adversário (pares de unidades que cumprem todo AD e ainda assim não se encaixam)
created: '2026-12-09'
fontes_lidas:
  - ARCHITECTURE-SPINE.md
  - prds/prd-painel-nfe-bmad-2026-12-02/prd.md e addendum.md
  - ux-designs/ux-painel-nfe-bmad-2026-12-09/EXPERIENCE.md
  - docs/contexto/api-nfe-simulada.md
  - lib/nfe-simulada/*, lib/supabase/proxy.ts, proxy.ts, app/auth/confirm/route.ts
---

# Revisão adversária: painel-nfe-bmad

Método: para cada furo, monto duas unidades um nível abaixo (épico ou história) que obedecem a todos os AD ao pé da letra e mesmo assim saem incompatíveis. Cada furo traz as duas unidades, por que as duas cumprem o spine, onde divergem, a consequência e o texto exato da regra que fecha o furo (AD novo ou endurecido).

Os furos estão em ordem de gravidade. Isolamento (FR-3) e confiança no número (SM-1) pesam mais, porque o PRD diz que um vazamento ou um total que não bate basta para o produto falhar.

## Resumo

| # | Gravidade | Furo | AD afetado |
| --- | --- | --- | --- |
| F1 | Crítica | Escopo forjável e filtro que carrega CNPJ por fora do escopo | AD-3 |
| F2 | Crítica | Papel e "ativo" com duas fontes (JWT/metadata, ban do Auth, `perfis`) | AD-4, AD-10 |
| F3 | Alta | `'use cache'` e cache HTTP fora do adaptador | AD-7 |
| F4 | Alta | API simulada pública na mesma origem do painel | AD-2, AD-3 |
| F5 | Alta | "Em aberto" e "resolvida" calculadas sobre universos diferentes | AD-5, AD-8 |
| F6 | Alta | Total e lista com a mesma regra e instantes diferentes | AD-6, AD-7 |
| F7 | Média-alta | Relógio implícito: "agora", "hoje", idade, limite e janela sem dono | AD-5, AD-9 |
| F8 | Média-alta | CNPJ sem normalizador único; vínculo por raiz com dois formatos | AD-3, AD-4, AD-5 |
| F9 | Média | AD-1 proíbe a UI de chamar o domínio que AD-5 manda usar | AD-1, AD-5 |
| F10 | Média | "Nota inexistente" sem forma única; reenvio ligado vaza nota fora do escopo | AD-3, AD-12 |
| F11 | Média | Rotas divergentes entre spine e UX; `?next=` sem validação | Convenções, AD-10 |
| F12 | Média-baixa | Política das server actions: quem pode atualizar e o que invalida | AD-7, AD-11 |
| F13 | Média-baixa | "Linha parcial" da Fila com dois significados; `consultadoEm` de dado composto | AD-6, AD-8 |
| F14 | Baixa | Empresa com dois donos de campo (razão social, apelido, cadastro) | AD-4, AD-5 |

---

## F1. Escopo forjável e filtro que carrega CNPJ por fora do escopo (Crítica)

**Unidades:** história "Resumo: seletor de empresas" (FR-6) e história "Adaptador: listar notas".

**Como as duas cumprem:** AD-3 diz que todo método de `FonteNfe` recebe o escopo como argumento obrigatório. O Resumo lê `?empresas=` da URL (o UX manda o estado na URL) e monta `filtro = { cnpj: empresasDaUrl, de, ate }`. Chama `fonte.listar(escopo, filtro)`. O adaptador recebe os dois e, como o filtro é mais específico, manda `cnpj=` do filtro para a API. Nenhum AD diz se o adaptador usa a interseção, a união ou um dos dois. Também nada impede um serviço de montar o escopo à mão (`{ cnpjs: [...] }`), porque o tipo não é opaco: o AD exige que o argumento exista, não que venha de `escopoDoUsuario()`.

**Consequência:** `/resumo?empresas=<CNPJ de empresa não vinculada>` devolve notas de outra empresa. É exatamente o vazamento que AD-3 existe para impedir, e as duas unidades passam na revisão porque o escopo "foi passado".

**Correção (endurece AD-3):**

> **Rule (adicionar):**
> - `Escopo` é tipo opaco (marcado, *branded*) do domínio, com só `cnpjs: readonly CnpjNormalizado[]`. Só `escopoDoUsuario()` constrói um `Escopo`; nenhum outro módulo cria ou altera um.
> - Os filtros que a porta aceita (`FiltroNotas`) não têm campo de CNPJ. Para restringir empresas, o serviço chama a função de domínio `restringirEscopo(escopo, pedidos)`, que devolve a interseção como novo `Escopo`. CNPJ pedido fora do escopo some em silêncio, e interseção vazia cai no estado "sem empresas liberadas".
> - O adaptador manda para a API só `escopo.cnpjs`, nunca outra lista.
> - Teste obrigatório: com escopo {A}, qualquer valor de `?empresas=` não produz chamada à API com CNPJ diferente de A.

---

## F2. Papel e "ativo" com duas fontes (Crítica)

**Unidades:** história "Acessos: desativar usuário" (FR-4) e história "escopoDoUsuario". Segundo par: "Acessos: server action de vínculo" e "Migração: políticas RLS".

**Como as duas cumprem:**
- AD-4 manda a desativação usar a Admin API com a chave secreta. A unidade de Acessos chama `auth.admin.updateUserById(id, { ban_duration })`, que é o jeito "Admin API" de desativar. AD-10 manda `escopoDoUsuario()` ler `ativo` de `perfis`. As duas obedecem, e ninguém escreve `perfis.ativo = false`. Como `getClaims()` valida o JWT localmente, o usuário banido segue com sessão válida até o token expirar.
- AD-4 manda a server action "conferir `papel = admin` no servidor". Uma unidade confere lendo `claims.user_metadata.papel`, que está no servidor. A política RLS "só o admin escreve" é escrita como `auth.jwt() -> 'user_metadata' ->> 'papel' = 'admin'`. As duas cumprem a letra do AD. Só que `user_metadata` é editável pelo próprio usuário com `supabase.auth.updateUser({ data: { papel: 'admin' } })`.
- Terceiro desvio: a linha de `perfis` nasce por *trigger* em `auth.users` numa unidade e por server action depois do convite em outra. Se o convite falhar no meio, existe usuário no Auth sem `perfis`, e nenhum AD diz o que `escopoDoUsuario()` faz com isso.

**Consequência:** FR-4 falha (desativado continua entrando); qualquer leitor vira admin e se vincula a todas as empresas, o que anula FR-3; o RLS de `perfis` que consulta `perfis` para saber se é admin entra em recursão infinita.

**Correção (endurece AD-4 e AD-10):**

> **Rule (adicionar ao AD-4):**
> - `perfis.papel` e `perfis.ativo` são a única fonte de papel e de ativo. Nunca se lê papel de `user_metadata`, de claim do JWT nem do estado de ban do Auth.
> - Desativar é `update perfis set ativo = false` na mesma server action; banir no Auth é opcional e complementar, nunca substituto.
> - O RLS identifica admin por uma função `public.e_admin()` `security definer` que lê `perfis` do `auth.uid()` com `ativo = true`. Nenhuma política lê `user_metadata`.
> - `perfis` nasce só por *trigger* em `auth.users`, com `papel = 'leitor'` e `ativo = false`; a server action de convite promove depois. Leitor não tem `update` em `perfis`.
> - O admin não desativa a si mesmo nem rebaixa o último admin ativo.
>
> **Rule (adicionar ao AD-10):** `escopoDoUsuario()` trata `perfis` ausente igual a inativo. Toda server action e todo route handler do painel começam chamando `escopoDoUsuario()`; as de Acessos exigem também `papel = 'admin'` vindo dele.

---

## F3. `'use cache'` e cache HTTP fora do adaptador (Alta)

**Unidades:** história "Ficha da nota" e história "Download de XML e DANFE".

**Como as duas cumprem:** AD-7 diz que as leituras do adaptador usam `'use cache'`, mas não diz que *só* elas usam. A Ficha põe `'use cache'` no componente RSC que renderiza a nota, com chave `params.chave`, e resolve o escopo no layout, fora da função cacheada (o que AD-7 pede). O Download é um route handler que devolve o arquivo com `Cache-Control: public, max-age=300` para aliviar a API, e nenhum AD fala de cabeçalho HTTP. Uma terceira unidade põe `'use cache'` em `escopoDoUsuario()` com chave `userId` para economizar consulta ao Supabase.

**Consequência:** o HTML da ficha fica em cache por chave da nota e é servido a quem tiver o link, mesmo sem vínculo, desde que a checagem de escopo tenha acontecido antes da parte cacheada para outro usuário. O CDN da Vercel guarda o DANFE pela URL e entrega a qualquer um. O escopo cacheado ignora desvínculo e desativação (FR-2, FR-4).

**Correção (endurece AD-7):**

> **Rule (substituir o primeiro item):**
> - `'use cache'`, `cacheTag` e `cacheLife` aparecem só em `lib/painel/adaptador-http/`. É proibido usá-los em `app/`, `components/`, `lib/painel/servicos/` e em qualquer leitura de `perfis`, `vinculos` ou `empresas`.
> - A chave do cache é formada só por `escopo.cnpjs` ordenados, mais o filtro normalizado ou a chave da nota.
> - Toda resposta do painel com dado de nota, inclusive download, sai com `Cache-Control: private, no-store`. Nenhuma rota do grupo `(painel)` usa `generateStaticParams` ou é pré-renderizada com dado de nota.

---

## F4. API simulada pública na mesma origem do painel (Alta)

**Unidades:** épico "Troca da API" (PRD §5) e história "Teste de isolamento" (FR-3, SM-4).

**Como as duas cumprem:** AD-2 fixa `NFE_API_URL` com padrão "a própria origem + `/api/simulada/v1`". O `proxy.ts` `[ADOPTED]` exclui `api/simulada` do matcher, então a rota não pede sessão. A unidade de troca configura a API real em produção e deixa a simulada no ar "como ambiente de teste", como o contrato provisório sugere. A unidade de teste prova que nenhum caminho *do painel* entrega nota de outra empresa, e passa.

**Consequência:** em qualquer ambiente em que a simulada estiver publicada, `GET /api/simulada/v1/nfe` sem `cnpj` devolve as notas de todas as empresas para qualquer pessoa na internet. O PRD exige que "o navegador nunca fala com ela" (FR-3) e o addendum E diz que "a rota simulada não fica exposta em produção"; nenhum AD carrega isso. O dado é sintético, mas o teste de FR-3 "por nenhum caminho" não pode passar de verdade, e o mesmo padrão vai valer quando a API real tiver um proxy local.

**Correção (AD-2, novo item):**

> **Rule (adicionar):**
> - As rotas `app/api/simulada/` só respondem quando `NFE_API_SIMULADA=ligada`. Fora disso devolvem 404. Em produção a variável fica desligada.
> - Em produção, `NFE_API_URL` é obrigatória e o painel não sobe sem ela; o padrão "própria origem" vale só em desenvolvimento e teste.
> - O teste de isolamento inclui chamar a API simulada direto pelo navegador no ambiente de produção e esperar 404.

---

## F5. "Em aberto" e "resolvida" calculadas sobre universos diferentes (Alta)

**Unidades:** história "Resumo: totais de rejeitadas" (FR-7) e história "Fila de atenção" (FR-19, FR-21).

**Como as duas cumprem:** AD-5 manda que a regra exista uma vez, como função pura. As duas chamam a mesma `classificarRejeicao(nota, ...)`. Só que a função precisa saber se o reenvio foi *autorizado* (glossário: "rejeição resolvida: reenvio foi autorizado"), e cada unidade entrega um insumo diferente:
- O Resumo só tem a listagem do período. A listagem traz `reenviadaComo` (addendum B) mas não a situação da nota apontada, que pode ter sido emitida fora do período (rejeitada às 23h, reenviada no dia seguinte). O Resumo passa "tem `reenviadaComo`" e conta como resolvida.
- A Fila (AD-8) busca o detalhe da rejeitada e procura o reenvio na janela de 30 dias. Se o reenvio também foi rejeitado, ela mantém a original em aberto.
- Cadeia A rejeitada, B rejeitada, C autorizada: uma unidade segue a cadeia até o fim e resolve A; outra olha só um salto e deixa A em aberto.
- Provável reenvio (addendum C): a mesma função pura recebe candidatas diferentes (período do Resumo contra janela da Fila), então dá respostas diferentes para a mesma nota.

**Consequência:** o Resumo diz "0 em aberto" e a Fila mostra a mesma nota em aberto. É a quebra de SM-1 que AD-5 diz prevenir, com as duas unidades usando a mesma função.

**Correção (endurece AD-5, novo item na lista):**

> **Rule (adicionar):**
> - A classificação de rejeição é `classificarRejeicoes(rejeitadas, universo)`, em que `universo` é um mapa por chave das notas conhecidas com a sua situação. A função é a dona das três regras: resolvida exige que o último elo da cadeia de `reenviadaComo` esteja `autorizada`; elo desconhecido conta como em aberto; provável reenvio só procura candidatas dentro do `universo`.
> - O `universo` é montado por um único serviço, `universoDeReenvio(escopo, rejeitadas)`, que lê a listagem do escopo da emissão da rejeitada mais antiga até `consultadoEm` e busca por chave o que faltar. Resumo, Lista e Fila usam esse serviço; nenhum monta o próprio universo.
> - Reenvio cujo CNPJ esteja fora do escopo conta como elo desconhecido (ver F10).

---

## F6. Total e lista com a mesma regra e instantes diferentes (Alta)

**Unidades:** história "Resumo: totais" e história "Lista de notas" (FR-8).

**Como as duas cumprem:** AD-6 manda o Resumo calcular os totais da listagem completa e a Lista usar "o mesmo objeto de filtro". AD-7 manda cachear as leituras do adaptador com chave por argumento. Cada unidade faz a sua parte:
- O adaptador cacheia cada página (`pagina` faz parte do filtro normalizado). O Resumo lê as páginas 1 a 4 com `porPagina=200`; a Lista lê a página 2 com `porPagina=50`. Chaves de cache diferentes, instantes diferentes.
- "Rejeitadas em aberto" e "ocorrências" não são filtros que a API entende (a API aceita uma situação por vez e não sabe o que é "em aberto"). A Lista manda `situacao=rejeitada` para a API e pagina por lá; o Resumo aplica a derivação em memória. A lista traz abertas e resolvidas.
- Páginas lidas em sequência com notas novas chegando deslocam a ordenação, e a mesma nota aparece em duas páginas.
- O Resumo renderiza totais e lista em dois `Suspense` (UX: totais primeiro). Com cache frio, cada um dispara a sua leitura.
- A pessoa clica no total depois que o `cacheLife` venceu, e a Lista refaz a consulta.

**Consequência:** "o tamanho da lista aberta é igual ao número clicado, sempre" (FR-8) falha sem erro de ninguém, que é o risco que o addendum H já descreveu.

**Correção (endurece AD-6 e AD-7):**

> **Rule (adicionar ao AD-6):**
> - A unidade de leitura cacheada é o conjunto completo, `conjunto(escopo, filtroApi)`, que lê todas as páginas, deduplica por chave e confere a contagem com o `total` da primeira página; se não bater, relê uma vez e, persistindo, devolve `ErroFonte` `indisponivel`. Página isolada nunca é cacheada.
> - O filtro do painel é o tipo de domínio `FiltroPainel = { periodo, recorte }`, em que `recorte` enumera os conjuntos clicáveis (`situacao:<s>`, `rejeitada_aberta`, `rejeitada_resolvida`, `ocorrencias`). `aplicarRecorte(conjunto, recorte, agora)` é função de domínio. A Lista pagina em memória sobre o resultado; nunca pagina pela API.
> - A página do Resumo chama o serviço uma vez e passa a mesma promessa aos dois `Suspense`.
> - O link do total para a Lista carrega `consultadoEm`. Se a Lista não achar o mesmo instante, mostra o instante novo e o tamanho novo, com aviso de que a consulta foi refeita; nunca mostra o número antigo com a lista nova.

---

## F7. Relógio implícito: "agora", "hoje", idade, limite e janela sem dono (Média-alta)

**Unidades:** história "Resumo: ocorrências por empresa" (FR-7) e história "Fila: idade e nota presa em processamento" (FR-19). Segundo par: "Resumo: seletor de período" e "Lista de notas".

**Como as duas cumprem:**
- AD-5 lista "idade da pendência, contada desde o evento de rejeição", mas nota em processamento não tem evento de rejeição. A Fila conta da `dataEmissao`; o Resumo, ao decidir se a nota passou do limite (A12), conta do evento `envio`. As duas usam "a função de idade" do domínio, que aceita qualquer data de origem.
- Cada função lê `Date.now()` quando roda. A nota em processamento cruza o limite entre a renderização do total e a da Lista e muda de grupo.
- O limite de processamento (A12) e a janela de 30 dias (P10) são "configuráveis", mas nenhum AD diz onde. A Fila lê de uma constante; o Resumo, de uma env var.
- AD-9 diz que o período é calculado em Brasília, mas não diz onde nem como trafega. O Resumo põe `?periodo=hoje` na URL; a Lista resolve "hoje" no servidor, que roda em UTC na Vercel. Às 22h de Brasília, "hoje" do servidor já é amanhã. Um link aberto depois da meia-noite mostra outro dia, e FR-6 pede que recarregar mostre o mesmo resumo.

**Consequência:** total de ocorrências diferente da lista; "hoje" diferente entre telas; idade da mesma pendência diferente na Fila e no bloco "aguardando confirmação".

**Correção (endurece AD-5 e AD-9):**

> **Rule (adicionar ao AD-5):**
> - Nenhuma função de domínio lê o relógio. Toda derivação que depende do tempo recebe `agora` explícito, e o serviço passa o `consultadoEm` do conjunto.
> - Origem da idade: rejeitada conta do evento `rejeicao`; em processamento conta do evento `envio` ou, sem evento, da `dataEmissao`. Isso é uma função só, `origemDaPendencia(nota)`.
> - Limite de processamento e janela da Fila moram em `lib/painel/dominio/config.ts`, lidos de env server-only com padrão no código, e são o único ponto de leitura.
>
> **Rule (adicionar ao AD-9):** A URL carrega sempre datas absolutas (`de`, `ate` em `AAAA-MM-DD` de Brasília). Atalhos ("hoje", "ontem", "7 dias", "mês corrente") são resolvidos uma vez, por `resolverPeriodo(atalho, agora)` no domínio, antes de virar URL. O adaptador amplia o recorte UTC para cobrir o dia de Brasília e filtra pela `dataEmissao` convertida.

---

## F8. CNPJ sem normalizador único; vínculo por raiz com dois formatos (Média-alta)

**Unidades:** história "Acessos: vincular por raiz" (FR-2) e história "escopoDoUsuario". Segundo par: "Ficha: checar CNPJ da chave" (AD-3) e "Adaptador: listar".

**Como as duas cumprem:**
- A convenção diz "CNPJ com 14 caracteres normalizados, aceitando alfanumérico; comparação sempre normalizada", mas AD-5 não põe a normalização de CNPJ na lista de funções únicas (só a da chave). Acessos grava `replace(/[^0-9A-Za-z]/g, '')` preservando a caixa; a Ficha compara em maiúsculas. Um CNPJ alfanumérico gravado em minúsculas nunca casa.
- O UX pede "vínculo por raiz, de uma vez". Uma unidade grava uma linha com 8 caracteres (a raiz) para que filiais futuras entrem sozinhas; `escopoDoUsuario()` espera 14 caracteres e ignora a linha, ou a trata como prefixo e libera filiais que o admin não viu.
- A API simulada faz `replace(/\D/g, "")` no parâmetro `cnpj` (`lib/nfe-simulada/http.ts:8`). Um CNPJ alfanumérico perde as letras, sobra vazio ou outro número, e "filtro vazio devolve tudo" (addendum B).

**Consequência:** nota legítima aparece como inexistente; filial não autorizada entra no escopo; com CNPJ alfanumérico, o adaptador pode chamar a API com filtro vazio.

**Correção (endurece AD-5 e AD-4):**

> **Rule (adicionar ao AD-5):** `normalizarCnpj` é função de domínio única: remove pontuação, converte para maiúsculas e exige `^[0-9A-Z]{12}[0-9]{2}$`. Todo CNPJ que entra no painel (URL, formulário, linha do Supabase, resposta da API) passa por ela antes de qualquer comparação.
>
> **Rule (adicionar ao AD-4):**
> - `vinculos.cnpj` e `empresas.cnpj` têm `check (cnpj ~ '^[0-9A-Z]{12}[0-9]{2}$')`, e `vinculos.cnpj` é chave estrangeira para `empresas.cnpj`.
> - Vínculo é sempre por CNPJ completo. "Vincular por raiz" é atalho da tela que expande para as empresas cadastradas naquele momento; filial nova exige vínculo explícito.
> - O adaptador recusa (erro) qualquer CNPJ que, depois de serializado para a API, não chegue idêntico; o teste do adaptador cobre CNPJ alfanumérico.

---

## F9. AD-1 proíbe a UI de chamar o domínio que AD-5 manda usar (Média)

**Unidades:** história "Campo de busca" (FR-10, FR-11) e história "Ficha: dados principais" (FR-14).

**Como as duas cumprem:** AD-1 deixa a UI importar de `lib/painel/dominio` só *tipos*. AD-5 proíbe a UI de reimplementar formatação de data, normalização e dígito da chave. A convenção diz que formatar chave, valor e data é coisa "só da UI". Cada unidade escolhe um lado:
- A busca, client component, não pode importar a normalização nem o dígito (só tipos) e não pode importar serviço (server-only). Ela manda tudo ao servidor, e "chave inválida" só aparece depois do roundtrip. Outra unidade, para dar retorno imediato, escreve uma regex no componente.
- A Ficha recebe datas ISO e formata com `Intl.DateTimeFormat` no componente. A Fila recebe do serviço `idadeTexto: "3 h"` já pronto. Dois formatos de data e de idade na mesma tela.

**Consequência:** o spine se contradiz; cada unidade resolve de um jeito e a formatação diverge entre telas.

**Correção (endurece AD-1):**

> **Rule (substituir):** Código em `app/` e `components/` importa de `lib/painel/servicos` (só em código de servidor) e de `lib/painel/dominio` (tipos e funções puras, em servidor ou cliente). O domínio continua sem `server-only`, sem env e sem I/O, para poder ir ao cliente. A UI nunca importa o adaptador, a porta, `lib/nfe-simulada` nem faz `fetch` à API. Formatação de exibição (data, hora, idade, chave, CNPJ, valor) é função de domínio chamada pela UI; serviço devolve dado bruto, nunca texto pronto.

---

## F10. "Nota inexistente" sem forma única; reenvio ligado vaza nota fora do escopo (Média)

**Unidades:** história "Ficha" (FR-18) e história "Download" (FR-17). Segundo par: "Ficha: reenvios ligados" (FR-16) e "Isolamento".

**Como as duas cumprem:**
- AD-3 diz que fora do escopo o serviço devolve "o mesmo resultado de nota inexistente", mas não define esse resultado. A Ficha devolve `null` e a página chama `notFound()`. O Download recebe `ErroFonte` `nao_encontrada` (AD-12) e responde 404 com corpo JSON. Para nota fora do escopo, o Download nem chama a API e responde em 1 ms; para nota inexistente, responde depois do roundtrip. Além disso a API devolve 404 tanto para nota inexistente quanto para arquivo ausente (contrato), e o adaptador junta os dois em `nao_encontrada`, então uma unidade mostra "arquivo indisponível" e outra mostra "nota não encontrada" para o mesmo caso.
- `/notas/XYZ` com dígito errado: a Busca diz "chave inválida"; a Ficha, sem regra, responde "não encontrada" ou erro.
- A Ficha mostra a outra ponta do reenvio com link (FR-16). Se `reenviadaComo` aponta para nota de CNPJ fora do escopo (filial da mesma raiz sem vínculo), a Ficha exibe a chave dela, que já revela CNPJ, série, número e mês. AD-3 só checa a nota pedida, não as notas citadas dentro dela.

**Consequência:** respostas distinguíveis entre "não existe" e "existe mas não é sua"; chave de empresa não vinculada exibida na tela.

**Correção (endurece AD-3 e AD-12):**

> **Rule (adicionar ao AD-3):**
> - Serviços de nota por chave devolvem `ResultadoNota = { tipo: 'encontrada', nota } | { tipo: 'inexistente' }`. Chave inválida, fora do escopo e 404 da API viram `inexistente`. Ficha, link permanente e download mapeiam `inexistente` para a mesma resposta: status 404 e a mesma tela "Nota não encontrada".
> - O download primeiro obtém a nota pelo serviço da Ficha e decide o estado do arquivo pela função de domínio; só chama a rota de arquivo quando o estado é "disponível".
> - Toda chave citada dentro de uma nota (`reenvioDe`, `reenviadaComo`, provável reenvio) passa pelo mesmo filtro de escopo antes de chegar à UI. Fora do escopo, o vínculo aparece só como "reenvio em empresa não liberada", sem chave e sem link.
>
> **Rule (adicionar ao AD-12):** `ErroFonte` ganha o tipo `arquivo_ausente`, distinto de `nao_encontrada`; o adaptador decide pelo endpoint chamado.

---

## F11. Rotas divergentes entre spine e UX; `?next=` sem validação (Média)

**Unidades:** história "Fila: link para a ficha" (feita pelo spine) e história "Lista e Resultados" (feita pelo EXPERIENCE). Segundo par: `proxy.ts` e `app/auth/confirm`.

**Como as duas cumprem:**
- O spine fixa a Ficha em `/notas/[chave]`. O EXPERIENCE fixa a Ficha em `/nota/[chave]`, a Lista em `/notas?...` e a Busca em `/busca?q=`; o spine não define rota de Lista nem de Busca. Cada unidade segue o documento que leu. O link permanente que o atendimento manda ao financeiro (UJ-3) depende de qual unidade gerou.
- AD-10 manda o proxy preservar `?next=`. O `app/auth/confirm/route.ts` existente já faz `redirect(next)` sem validar. A tela de login nova também redireciona para `next`. As duas cumprem "preservar o destino". `?next=https://site-externo` vira redirecionamento aberto depois do login. O mesmo arquivo põe `error.message` do Supabase na URL de erro.

**Consequência:** link permanente quebrado entre telas; *phishing* usando o domínio do painel.

**Correção (endurece Convenções e AD-10):**

> **Rule (Convenções, linha Rotas):** Fila `/`, Resumo `/resumo?empresas=&de=&ate=`, Lista `/notas?empresas=&de=&ate=&recorte=&consultadoEm=`, Ficha `/notas/[chave]`, Busca `/busca?q=`, Acessos `/acessos`. A chave na URL é sempre a normalizada; a Ficha redireciona chave formatada para a normalizada. O EXPERIENCE se alinha a esta tabela.
>
> **Rule (adicionar ao AD-10):** `next` só é aceito se começar com `/`, não começar com `//` nem conter `\`; fora disso vira `/`. A mesma função valida `next` no proxy, no login e em `auth/confirm`. Mensagem de erro do Supabase não vai para a URL.

---

## F12. Política das server actions: quem pode atualizar e o que invalida (Média-baixa)

**Unidades:** história "Atualizar" (FR-9) e história "Acessos".

**Como as duas cumprem:** a convenção diz "Mutação só por server action, com checagem de papel no servidor". A unidade de Atualizar lê isso ao pé da letra e exige admin; o leitor não consegue atualizar. Outra unidade de Atualizar não checa nada, nem sessão, porque "atualizar não escreve dado". AD-7 manda `updateTag('nfe')`, que é global: qualquer clique de qualquer usuário derruba o cache de todos e força a releitura de todas as páginas de todas as empresas na API real.

**Consequência:** leitor sem atualizar, ou atualizar aberto a quem não tem sessão e usado como amplificador de carga na API real (A8).

**Correção (endurece AD-7 e AD-11):**

> **Rule (adicionar):**
> - Toda server action chama `escopoDoUsuario()` primeiro. Atualizar exige só usuário ativo; Acessos exige `papel = 'admin'`.
> - O cache leva duas tags: `nfe` e `nfe:<hash dos cnpjs do escopo>`. Atualizar invalida só a tag do escopo de quem clicou. `updateTag('nfe')` global fica reservado a operação de manutenção.

---

## F13. "Linha parcial" da Fila com dois significados; `consultadoEm` de dado composto (Média-baixa)

**Unidades:** história "Serviço da Fila" (AD-8) e história "Tela da Fila" (UX, estado "Linha parcial").

**Como as duas cumprem:** AD-8 diz que "linha sem detalhe volta marcada como parcial", isto é, parcial depois de falha. O UX diz que a linha mostra esqueleto "enquanto o detalhe carrega", isto é, parcial durante a carga, com *streaming*. O serviço devolve tudo junto, com `parcial: true` nas falhas; a tela espera receber linhas em *streaming* e nunca mostra o estado de falha, ou mostra esqueleto eterno. A Fila também junta uma listagem cacheada em T0 com detalhes cacheados em T1, T2..., e nada diz qual `consultadoEm` ela mostra. A linha pode dizer "rejeitada" pela listagem e o detalhe já trazer o reenvio.

**Consequência:** estados de tela inconsistentes e um horário de consulta que não descreve o dado exibido.

**Correção (endurece AD-8 e AD-6):**

> **Rule (adicionar ao AD-8):** O serviço da Fila devolve todas as linhas de uma vez. `parcial` significa só "o detalhe falhou"; o esqueleto de carga é da tela inteira. Linha parcial mostra empresa, série, número e selo, mais o texto de detalhe indisponível, nunca esqueleto.
>
> **Rule (adicionar ao AD-6):** Conjunto composto de várias leituras leva como `consultadoEm` o instante da leitura mais antiga. Quando listagem e detalhe discordam da situação, vale o detalhe.

---

## F14. Empresa com dois donos de campo (Baixa)

**Unidades:** história "Ficha: razão social" (FR-14) e história "Acessos: cadastro de empresas" (AD-4, A5).

**Como as duas cumprem:** AD-4 diz que o Postgres é o único dono de `empresas` e que o cadastro vem da rota `/empresas` da API. Uma unidade importa as empresas por server action em Acessos; outra semeia por migração. A Ficha mostra a razão social: uma unidade lê de `empresas`, outra lê do JSON da nota, se a API real trouxer o campo (AD-2 deixa o adaptador mapear). O fallback de FR-5 ("sem apelido, razão social") é implementado na Fila com `apelido ?? razaoSocial` e na Lista com `apelido || razaoSocial`; apelido `''` mostra célula vazia numa delas, o que FR-5 proíbe.

**Consequência:** nomes diferentes para a mesma empresa entre Ficha e Lista; dois caminhos de escrita em `empresas`.

**Correção (endurece AD-4 e AD-5):**

> **Rule (adicionar ao AD-4):** `empresas` é escrita só pela server action "sincronizar empresas" em Acessos, que lê a API pelo adaptador e faz *upsert* de `razao_social` e `uf`, sem tocar em `apelido`. Migração não insere empresa. Razão social e UF exibidas vêm sempre de `empresas`, nunca do JSON da nota. `apelido` vazio é gravado como `null`.
>
> **Rule (adicionar ao AD-5):** `nomeCurtoDaEmpresa(empresa)` é função de domínio única para o fallback de FR-5.

---

## O que não encontrei como furo

- AD-11 (só leitura) está bem fechado pela porta sem métodos de escrita; o único ponto fraco é a política das actions, tratada em F12.
- A separação de camadas de AD-2 se sustenta, desde que F4 e F9 sejam corrigidos.
- O tratamento de lista de CNPJ vazia (AD-3, segundo item) cobre o caso "filtro vazio devolve tudo", exceto pela perda de letras do CNPJ alfanumérico, tratada em F8.

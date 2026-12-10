# Reconciliação da spine com a API simulada e o código adotado

Data: 2026-12-09. Etapa: bmad-architecture, Finalize, passo 2.
Spine: `ARCHITECTURE-SPINE.md`. Entradas: `docs/contexto/api-nfe-simulada.md`, `lib/nfe-simulada/`, `app/api/simulada/v1/`, `proxy.ts`, `lib/supabase/`.
Método: leitura do código e execução de um teste temporário (já removido) contra `NOTAS` e `lerFiltro`. Os números abaixo vêm dessa execução.
A spine não foi editada. Gravidade: A = quebra a decisão ou abre brecha de isolamento, M = divergência provável entre unidades, B = ajuste de texto.

## Resumo

- 22 itens: 5 A, 11 M, 6 B.
- O que a spine afirma e está correto: `porPagina` de 1 a 200 com padrão 50; lista vazia de CNPJ devolve tudo (370 notas); recorte de data em UTC; `/resumo` com `total` e `porSituacao` (5 chaves, zeradas quando não há nota); 404 em XML e DANFE com arquivo falso; DANFE em texto; CNPJ do emitente nas posições 7 a 20 da chave; `proxy.ts` sem sessão vai para `/auth/login` e libera `/`; `cacheComponents` ligado e Next 16.4.6 instalado.

## A. Pontos que quebram uma decisão ou abrem brecha

### R-01 (A). Filtro `cnpj` que fica vazio depois de normalizado devolve todas as notas
- Fonte: AD-3 (regra 2); `lib/nfe-simulada/http.ts` linha 7; `consulta.ts` linha 36.
- O que está errado: AD-3 diz que o adaptador lança erro se a lista vier vazia. Mas a API remove tudo que não é dígito (`replace(/\D/g, "")`) e descarta strings vazias. Um valor como `cnpj=ABC`, ou um CNPJ alfanumérico (FR-12), vira lista vazia e a API devolve tudo. Medido: `cnpj=` devolve 370 de 370 notas. `cnpj=ABCDEF12000199` vira `12000199` e devolve 0, o que mascara o erro.
- Correção sugerida: AD-3 passa a exigir que o adaptador valide cada CNPJ do escopo contra o padrão aceito pela API (hoje `^\d{14}$`) antes de montar a URL e lance `ErroFonte` `invalido` se algum falhar. Acrescentar defesa em profundidade: o adaptador descarta da resposta qualquer item cujo `cnpjEmitente` não esteja no escopo e trata isso como bug (log sem PII). Registrar em Deferred que CNPJ alfanumérico não passa pelo filtro da simulada.

### R-02 (A). Filtro `chave` que fica vazio também remove o filtro
- Fonte: FR-11 e busca por chave (AD-3, AD-5); `http.ts` linha 22.
- O que está errado: `chave` passa por `replace(/\D/g, "") || undefined`. Chave com letra, ou texto sem dígitos, vira "sem filtro". Medido: `chave=abc` devolve as 370 notas. O contrato diz "44 dígitos" e não menciona isso.
- Correção sugerida: a normalização e a validação de 44 caracteres e dígito verificador ficam no domínio (AD-5), antes de qualquer chamada. O adaptador só envia `chave` validada e confere que todo item devolvido tem a mesma chave. Anotar no contrato que a API ignora silenciosamente chave inválida.

### R-03 (A). O padrão de `NFE_API_URL` ("a própria origem") não é implementável como está
- Fonte: AD-2; Structural Seed (Local); `.env.example`.
- O que está errado: o servidor precisa de URL absoluta para `fetch`. A "própria origem" não é conhecida em código server-only sem `NFE_API_URL`, `VERCEL_URL` ou o host da requisição. Dentro de uma função `'use cache'` (AD-7) não se pode ler `headers()`. Durante `next build` não há servidor para atender a chamada. Em preview da Vercel a Deployment Protection bloqueia a chamada da função para si mesma. `.env.example` não tem `NFE_API_URL`, e a lista de Config da spine já a prevê.
- Correção sugerida: tornar `NFE_API_URL` obrigatória, com valor de exemplo `http://localhost:3000/api/simulada/v1` no `.env.example`, e dizer que a ausência dela é erro de inicialização. Remover o padrão por origem. Registrar que a chamada à simulada na Vercel exige URL pública ou bypass de proteção.

### R-04 (A). O recorte de período da API não permite a tradução que AD-9 promete
- Fonte: AD-9 ("o adaptador traduz para o recorte da API, que é em UTC hoje"); `consulta.ts` linhas 28 a 31; `docs/contexto/api-nfe-simulada.md` linha 29.
- O que está errado: `de` e `ate` são datas puras (`AAAA-MM-DD`), comparadas com `dataEmissao.slice(0, 10)`, que é o dia em UTC. Um dia de Brasília (UTC-3) vai de 03:00Z do dia D até 03:00Z do dia D+1, então nenhum par `de/ate` o representa. Traduzir sozinho gera conjunto errado nas bordas, e `total` e a paginação da API ficam inconsistentes com o conjunto que o painel quer.
- Correção sugerida: reescrever AD-9. O adaptador pede um dia UTC a mais em cada ponta, busca todas as páginas e filtra por instante (`dataEmissao` convertido) para o intervalo de Brasília. Ele ignora `total` da API e conta no painel. O número de notas fora do recorte é o custo, e deve ser aceito explicitamente.
- Nota de teste: os dados sintéticos só emitem entre 11:00Z e 19:00Z (08:00 a 16:00 em Brasília), então nenhuma nota cruza a meia-noite e esse erro não aparece com a simulada. Pedir uma fixture com nota às 02:30Z para o teste do adaptador.

### R-05 (A). A saída do download (XML e DANFE) não tem porta, tipo de retorno nem rota na spine
- Fonte: AD-1, AD-3 (regra 3), AD-11; árvore de pastas; `danfe/route.ts`, `xml/route.ts`.
- O que está errado: AD-3 manda conferir o escopo antes de baixar, mas a spine não define o método da porta, o formato do retorno nem onde o download é servido. A UI não pode chamar a API (AD-1). O que a API devolve: XML com `application/xml` e DANFE com `text/plain` (o real será PDF), ambos com `content-disposition: attachment; filename=...` que traz extensão (`.txt` no simulado). Uma unidade que escolher um `<a href="/api/simulada/...">` fura o isolamento, porque `/api/simulada` não passa pelo `proxy.ts` (R-18) e não tem login.
- Correção sugerida: acrescentar a `FonteNfe` métodos `obterXml(escopo, chave)` e `obterDanfe(escopo, chave)` que retornam `{ conteudo (stream ou bytes), tipoMidia, nomeArquivo }`, sem cache (AD-7 só para JSON). Dizer que o download sai de um route handler em `app/(painel)/notas/[chave]/` (ou `app/api/painel/...`) que chama `escopoDoUsuario()` e o serviço. O tipo de mídia e o nome vêm da API, nunca de suposição de extensão.

## M. Divergência provável entre unidades

### R-06 (M). UF derivada da chave não bate com a UF da empresa
- Fonte: AD-5 (extração de UF da chave); `dados.ts` linha 105 e linhas 125 a 127.
- O que está errado: `montarChave` fixa `cUF = "28"` (Sergipe) para todas as empresas. A empresa Beta é SP e a Gama é BA, mas as chaves delas começam com 28. O domínio extrairia "28" (código IBGE, não a sigla) e a UI poderia mostrar UF diferente da exibida em `/empresas`.
- Correção sugerida: AD-5 diz que a UF extraída da chave é o código IBGE da UF do emitente e não substitui `empresa.uf`. Fixar qual fonte a UI exibe (a da empresa). Corrigir o gerador para usar a UF real, ou anotar a limitação no contrato.

### R-07 (M). O contrato não lista os campos da nota
- Fonte: AD-2, AD-5, AD-8; `api-nfe-simulada.md` (rota `GET /nfe/{chave}`); `dados.ts` `Nfe`.
- O que falta: o `.md` não descreve o objeto da nota. O formato só existe no código: `chave`, `numero` (number), `serie` (number), `cnpjEmitente`, `destinatario { documento, nome }`, `valorTotal` (number, em reais), `dataEmissao` (ISO UTC com `Z`), `situacao`, `arquivos { xml, danfe }`, `reenvioDe?`, `reenviadaComo?`, e `eventos` só no detalhe. O adaptador seria escrito a partir do código, que será substituído.
- Correção sugerida: acrescentar ao contrato (ou a um anexo da spine) a tabela de campos, tipos e opcionalidade. O adaptador cita essa tabela.

### R-08 (M). O contrato não documenta os campos nem a cardinalidade dos eventos
- Fonte: AD-5 (idade da pendência, rejeição em aberto), AD-8 (código, motivo, idade); `dados.ts` `Evento`.
- O que falta: campos reais de cada evento: `tipo` (`envio`, `autorizacao`, `rejeicao`, `cancelamento`, `denegacao`), `dataHora` (ISO UTC), `codigo?` (ausente em `envio`), `descricao`. Mapeamento: motivo = `descricao`, idade = agora menos `dataHora` do evento `rejeicao`. Também não está dito que pode haver mais de um evento `rejeicao` na mesma nota, nem a ordem. Hoje toda rejeitada tem exatamente um (36 de 36).
- Correção sugerida: o domínio define o evento de rejeição como o último de `tipo = rejeicao` por `dataHora`, e ausência dele vira linha parcial (AD-8). Documentar os campos no contrato e dizer que a `descricao` é texto livre do emissor, não texto de tela (AD-2).

### R-09 (M). A listagem já traz vínculo de reenvio, arquivos e valor, e o contrato diz o contrário
- Fonte: AD-8 ("listagem vem sem eventos"), Deferred ("A2 e A3 dizem se a listagem real traz vínculo de reenvio"); `consulta.ts` `semEventos`; `api-nfe-simulada.md` linha 18.
- O que está errado: a listagem remove só `eventos`. Ela devolve `arquivos`, `valorTotal`, `destinatario`, `reenvioDe` e `reenviadaComo` (medido). O contrato diz apenas "sem eventos" e descreve os links só no detalhe. A afirmação de AD-8 está certa para código, motivo e data da rejeição, mas a spine ignora que "resolvida" é decidível sem detalhe.
- Correção sugerida: AD-8 só busca detalhe das rejeitadas sem `reenviadaComo` (as em aberto), o que corta o N+1. Se a API real não trouxer o vínculo na lista, o serviço volta ao detalhe de todas. Registrar o que a listagem devolve no contrato e fixar quais campos da lista o domínio pode usar.

### R-10 (M). "Resolvida" depende da situação da nota de reenvio, que a listagem não resolve
- Fonte: AD-5 (rejeição resolvida, provável reenvio); `dados.ts` linhas 195 a 207.
- O que falta: `reenviadaComo` é só uma chave. A regra "resolvida" precisa saber se a nota apontada está autorizada. A simulada sempre cria a reenviada como autorizada, então o caso "reenviada de novo rejeitada" ou "em processamento" não existe nos dados, e o contrato não diz como a API real tratará. A spine também não define "provável reenvio" em termos do que a API entrega (vínculo explícito ou heurística).
- Correção sugerida: AD-5 define: resolvida = existe `reenviadaComo` e a nota apontada está `autorizada`; apontada em outra situação mantém a rejeição em aberto, com a rejeição seguinte na cadeia. Definir "provável reenvio" como a heurística usada quando não há `reenviadaComo` (mesmo emitente, mesmo destinatário, número posterior, janela de tempo) e pedir uma fixture para ela.

### R-11 (M). A janela da Fila e "hoje" não combinam com a data fixa dos dados
- Fonte: AD-6 (`consultadoEm`), AD-8 (janela de 30 dias), AD-9 (hoje); `dados.ts` `gerarNotas` (referência `2026-12-01T12:00:00Z`).
- O que está errado: o gerador é determinístico e termina em 2026-12-01 (última nota `2026-12-01T19:21:00Z`; primeira `2026-10-03T15:55:00Z`; 370 notas). A spine mede a janela e a idade da pendência contra o relógio de hoje. Em 2026-12-09 a janela de 30 dias já corta 8 dias vazios, "hoje" no Resumo dá 0, e a idade de toda pendência cresce com o tempo, o que quebra testes e demonstração.
- Correção sugerida: acrescentar à spine um relógio injetável (`agora()`) no domínio e nos serviços, e uma variável de ambiente ou parâmetro para a data de referência da simulada. Testes e demonstração fixam o relógio em 2026-12-01.

### R-12 (M). O cenário "em processamento" documentado não existe nos dados
- Fonte: AD-8 (Fila lista rejeitadas e em processamento); `api-nfe-simulada.md` linha 44; `dados.ts` linha 214.
- O que está errado: o contrato diz que há nota em processamento no último dia. A execução mostra 0 notas em processamento (também o exemplo de novembro mostra 0). A condição `sorte < 0.16 && d === 0` só vale para `0.14 <= sorte < 0.16` e nenhuma nota caiu aí. O ramo de Fila para "em processamento" fica sem fixture.
- Correção sugerida: corrigir o gerador para garantir ao menos uma nota em processamento, ou remover a afirmação do contrato. Para a spine: o teste do serviço da Fila deve montar essa nota por fixture própria.

### R-13 (M). `situacao` aceita um valor só, e a Fila precisa de dois
- Fonte: AD-8 ("lista as notas rejeitadas e em processamento"); `http.ts` linhas 12 a 13.
- O que está errado: `situacao=rejeitada,em_processamento` devolve 400 (medido). O parâmetro é único e não repetível, ao contrário de `cnpj`.
- Correção sugerida: AD-8 diz que o adaptador faz duas chamadas (uma por situação) e junta, ou lista tudo na janela e filtra no painel. Escolher uma e fixar. Duas chamadas somam o custo de listar todas as páginas de cada uma (R-14).

### R-14 (M). Ordenação e estabilidade de paginação não estão no contrato
- Fonte: AD-6 (todas as páginas), AD-7; `consulta.ts` linha 41.
- O que falta: a ordem é por `dataEmissao` decrescente, sem desempate declarado. Não há cursor nem versão do conjunto. Com a API real mudando entre uma página e outra, a leitura de todas as páginas pode duplicar ou perder notas, e o "total clicado igual ao tamanho da lista" (AD-6) não se garante. Também não está dito que `total` é do conjunto filtrado inteiro.
- Correção sugerida: AD-6 manda o adaptador deduplicar por `chave`, ordenar de novo no domínio (`dataEmissao`, depois `chave`) e conferir `itens` acumulados contra o `total` da primeira página, devolvendo parcial (com `consultadoEm`) se divergir. Pedir ordem e desempate ao contrato real (A8).

### R-15 (M). `porPagina` e `pagina` inválidos não geram 400; o contrato sugere que geram
- Fonte: AD-6; `api-nfe-simulada.md` linhas 34 e 36; `http.ts` linhas 24 a 25; `consulta.ts` linhas 56 a 57.
- O que está errado: o contrato diz "vai de 1 a 200" e "parâmetro inválido devolve 400". Na prática: `porPagina=500` vira 200, `porPagina=0` vira 50 (não 1), `porPagina=-5` vira 1, `pagina=99` devolve `itens: []` com `total: 370`, texto vira padrão. Não há 400. O adaptador que confia em 400 para pegar erro de programação não recebe aviso.
- Correção sugerida: o adaptador fixa `porPagina=200` e valida `pagina >= 1` por conta própria, e o laço de páginas termina quando o acumulado atinge `total` ou a página volta vazia (com limite máximo de páginas para evitar laço infinito). Ajustar o contrato para descrever o comportamento real (clamp silencioso).

### R-16 (M). Dois 404 com o mesmo formato: nota inexistente e arquivo indisponível
- Fonte: AD-12 (`nao_encontrada`), AD-5 (estado do arquivo), AD-3; `xml/route.ts` linhas 7 a 8, `danfe/route.ts`.
- O que está errado: nota inexistente e arquivo falso devolvem 404 com `{ "erro": "..." }`, e só a mensagem muda ("NF-e não encontrada" contra "XML indisponível para esta nota"). Rota inexistente (por exemplo `NFE_API_URL` errada) devolve o 404 HTML do Next. AD-12 tem um tipo só (`nao_encontrada`) para tudo isso, e `invalido` só para 400.
- Correção sugerida: acrescentar `arquivo_indisponivel` a `ErroFonte` e definir que o adaptador só o usa quando a nota existe (a ficha já foi lida e `arquivos.<x>` era verdadeiro, ou o 404 vem de download de arquivo marcado falso). O adaptador exige `content-type: application/json` e campo `erro` para classificar um 404 como da API. Qualquer outro 404 vira `indisponivel`. Nunca comparar mensagem de texto.

### R-17 (M). Mapa de situação para "estado do arquivo" não está fechado
- Fonte: AD-5 (disponível, indisponível, não se aplica); `dados.ts` (linhas 167, 186, 215 e 217).
- O que falta: a simulada gera: autorizada e cancelada com ambos verdadeiros (exceto DANFE falso em cerca de 10% das autorizadas); rejeitada e em processamento com ambos falsos; denegada com XML e sem DANFE. O contrato chama o caso "autorizada sem DANFE" de indisponível e o da denegada de ausente, sem dizer se XML de denegada é "disponível" e DANFE de denegada é "não se aplica". Duas unidades podem decidir diferente.
- Correção sugerida: tabela situação por tipo de arquivo na spine (AD-5): rejeitada e em processamento, ambos "não se aplica"; denegada, XML conforme booleano e DANFE "não se aplica"; autorizada e cancelada, conforme booleano, com falso = "indisponível". Testar cada linha com fixtures.

## B. Ajustes de texto e pontos menores

### R-18 (B). `/api/simulada` fica fora do `proxy.ts` e sem login
- Fonte: AD-2, AD-3, Structural Seed; `proxy.ts` matcher (`api/simulada` excluído).
- Observação: qualquer cliente que alcance a origem lê todas as notas de todas as empresas. Hoje os dados são sintéticos e o contrato diz isso. A spine devia dizer que o isolamento (AD-3) só vale para quem chama pelo adaptador, e que, em produção, a simulada precisa ficar desligada ou protegida quando a API real entrar.
- Correção sugerida: acrescentar uma nota em AD-2 ou em Deferred: na troca pela API real, retirar `app/api/simulada` do build de produção (ou proteger por segredo) e remover a exceção do matcher.

### R-19 (B). `proxy.ts` falha aberto sem as variáveis do Supabase
- Fonte: AD-10 (`[ADOPTED]`); `lib/supabase/proxy.ts` linhas 13 a 15; `lib/utils.ts` (`hasEnvVars`).
- O que está errado: sem `NEXT_PUBLIC_SUPABASE_URL` e a chave publicável, `updateSession` retorna sem checar sessão. A frase "mantém o redirecionamento sem sessão" só vale com as variáveis. Com a regra de AD-10 (papel lido no servidor) o dado não vaza, mas as páginas deixam de redirecionar.
- Correção sugerida: AD-10 troca o bypass por falha fechada: se faltar variável, erro de inicialização, e o comentário "tutorial purposes" sai.

### R-20 (B). `?next=` precisa de regra de origem e de passagem da query
- Fonte: AD-10; `lib/supabase/proxy.ts` linhas 47 a 51.
- O que falta: o código atual usa `request.nextUrl.clone()` e só troca `pathname`, então a query original continua na URL de login e não há `next`. A spine marca isso como mudança, mas não define que `next` só aceita caminho relativo interno (sem `//` nem esquema) nem como reconstruir caminho e query (`pathname + search`) de `/notas/[chave]`.
- Correção sugerida: AD-10 acrescenta a regra "`next` só aceita caminho começando com `/` e sem `//`" e "o proxy limpa a query original e grava `next` com caminho e query codificados".

### R-21 (B). A spine mistura nomes de rota de autenticação com as do código adotado
- Fonte: árvore de pastas ("entrar, definir senha, esqueci a senha"); `proxy.ts`/`lib/supabase/proxy.ts` (`/auth/login`); `app/auth/` (login, sign-up, sign-up-success, update-password, forgot-password, confirm, error); `app/protected`.
- O que está errado: o proxy usa `/auth/login` fixo e libera por prefixo `/auth` e `/login`. Renomear para `entrar` quebra o redirecionamento. As rotas de sign-up existem hoje e continuam liberadas pelo prefixo `/auth`. `app/protected` e `app/page.tsx` (página inicial provisória) não aparecem entre o que sai.
- Correção sugerida: manter `/auth/login` (ou mudar a constante no proxy junto), listar o que é removido (`sign-up`, `sign-up-success`, `app/protected`, `app/page.tsx`) e dizer que `/auth` deixa de ser liberado por prefixo, e passa a ser uma lista de rotas públicas.

### R-22 (B). Cliente administrativo do Supabase não existe e a spine o põe em `lib/supabase/` ("existente")
- Fonte: AD-4 (Admin API com chave secreta), Config (`SUPABASE_SECRET_KEY`); `lib/supabase/` (só `client.ts`, `server.ts`, `proxy.ts`).
- O que está errado: os três arquivos usam a chave publicável. O cliente com a chave secreta é novo. Há risco de reaproveitar `server.ts` com a chave errada, ou de importar o cliente administrativo de código de cliente.
- Correção sugerida: AD-4 nomeia o arquivo (`lib/supabase/admin.ts`, com `import "server-only"`), diz que só server actions de Acessos o importam, e que `.env.example` ganha `SUPABASE_SECRET_KEY` e `NFE_API_URL` sem valor.

## Pontos verificados e sem divergência

- `porPagina`: mínimo 1, máximo 200, padrão 50 (clamp), conforme AD-6 e o contrato, ressalvado R-15.
- Lista de CNPJ vazia devolve todas as notas (370); a spine acerta em exigir o tratamento no serviço, ressalvados R-01 e R-02.
- `/nfe/resumo`: `{ total, porSituacao }` com as 5 situações; ele aplica todos os filtros da listagem em tempo de execução. O exemplo de novembro do contrato (175 total, 153/17/2/3/0) bate com a execução. AD-6 de não usá-lo é uma escolha de projeto, não uma falha do contrato.
- CNPJ do emitente fica nas posições 7 a 20 da chave, como AD-3 assume.
- Stack: `next` 16.4.6, `@supabase/ssr` 0.12.7, `@supabase/supabase-js` 2.120.0, vitest ^3.2.7 e `cacheComponents: true` batem com a tabela da spine. `updateTag` está na documentação instalada de Next (`01-app/01-getting-started/09-revalidating.md`).
- Erros 400 devolvem `{ "erro": "..." }`.

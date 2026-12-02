# Reconciliação: contrato e código da API simulada contra o PRD

Data: 2026-12-02. O PRD (`prd.md`) e o addendum (`addendum.md`) não foram alterados.

**Insumo:** `docs/contexto/api-nfe-simulada.md` (contrato provisório), conferido contra `lib/nfe-simulada/consulta.ts`, `dados.ts`, `http.ts` e `app/api/simulada/v1/**`.
**Alvo:** `prd.md` e `addendum.md` nesta pasta.
**Método:** leitura do código, mais um script descartável (fora do repositório, sem subir servidor) que importou `dados.ts` e `consulta.ts` para contar o conjunto de dados gerado. Os números abaixo marcados "(contagem)" vêm desse script.

Gravidade: **alta** quando o PRD afirma algo que o código contradiz, ou quando uma lacuna pode vazar dado ou quebrar um FR central; **média** quando um FR não é testável ou custa mais do que o PRD supõe; **baixa** quando é ajuste de texto.

## Resumo

| # | Lacuna | Gravidade |
|---|---|---|
| 1 | Filtro `cnpj` vazio ou inválido devolve notas de todas as empresas | alta |
| 2 | "UF do emitente sai da chave [CONFIRMADO]" é falso nos dados simulados | alta |
| 3 | Nenhuma nota em processamento existe no conjunto de dados | alta |
| 4 | `/nfe/resumo` não serve para totais no horário de Brasília nem por empresa | alta |
| 5 | Eventos não têm protocolo, mas FR-15 e UJ-3 exigem protocolo | alta |
| 6 | "Hoje" não existe na API simulada: o conjunto termina em 01/12/2026 | média |
| 7 | Código e motivo da rejeição só vêm na ficha: a fila (FR-20) custa uma chamada por nota | média |
| 8 | Caminho "provável reenvio" (FR-21, FR-22, UJ-1 borda) não é exercitável na simulada | média |
| 9 | Rotas por chave, XML e DANFE não aceitam filtro de CNPJ: o isolamento (FR-3) é feito depois da busca | média |
| 10 | Nenhum caso de fuso no conjunto de dados: A10 passa sem prova | média |
| 11 | Addendum B omite `reenvioDe` da listagem e contradiz a seção E sobre o vínculo | média |
| 12 | Ordem da fila (mais antiga primeiro) contra ordenação fixa da API (mais nova primeiro) | média |
| 13 | Erros 400 e 404: o contrato promete mais do que o código entrega | média |
| 14 | Estados do arquivo (FR-17) têm três valores, a API só tem dois booleanos | média |
| 15 | Dados sem pessoa física, sem série diferente, sem filial: CPF, LGPD, FR-2 por raiz e FR-13 sem prova | média |
| 16 | Chave e CNPJ alfanuméricos são descartados pela API (FR-12) | média |
| 17 | Cenários que o contrato cobre e o PRD não usa (filtros, cobertura, respostas a A5, A6, A9) | baixa |
| 18 | Reenvio é sempre no mesmo dia e sempre autorizado; autorizadas contam o reenvio | baixa |
| 19 | Itens menores de texto (denegação, e-mail do destinatário, "hoje em UTC") | baixa |

## (a) FRs que dependem de dado da API

Resultado da checagem FR a FR. "OK" significa que o dado existe na simulada ou o FR já está marcado como [SUPOSIÇÃO] ou pergunta A.

| FR | Dado exigido | Situação |
|---|---|---|
| FR-3, FR-5 | `cnpjEmitente`, `razaoSocial`, `uf` | OK (`dados.ts:19-23`, `dados.ts:32-45`). Ver lacunas 1 e 9. |
| FR-6, FR-7, FR-8 | `dataEmissao`, `situacao`, resumo | Parcial. Ver lacunas 4, 6, 10. |
| FR-7, FR-13, FR-14 (valor) | `valorTotal` | OK e marcado como [SUPOSIÇÃO] (A7). A simulada traz (`dados.ts:36`). |
| FR-10 | `numero`, `chave`, `destinatario` | OK (`consulta.ts:44-48`). Ver lacunas 15 e 16. |
| FR-11 | normalizar chave | OK no painel. A listagem normaliza (`http.ts:22`), a ficha não (lacuna 13). |
| FR-14, FR-20 (UF, série, número, CNPJ da chave) | chave consistente | Quebrado para UF (lacuna 2). Série, número e CNPJ também vêm direto da API (`dados.ts:34-36`). |
| FR-15 | eventos com data, hora, protocolo, código, motivo | Protocolo não existe (lacuna 5). Código e motivo existem (`dados.ts:25-30`) e estão sob A3. |
| FR-16, FR-21 | `reenvioDe`, `reenviadaComo` | OK (`dados.ts:43-44`), mas só um caminho (lacunas 8, 11, 18). |
| FR-17 | `arquivos.xml`, `arquivos.danfe` | Parcial (lacuna 14). |
| FR-19 | rejeitadas em aberto, nota em processamento, inutilização | Em processamento não existe nos dados (lacuna 3). Inutilização está marcada (A11). |
| FR-20 | código e motivo por nota da fila | Só na ficha (lacuna 7). |
| FR-22 | prováveis reenvios | Não exercitável (lacuna 8). |

## (b) Afirmações do PRD e do addendum conferidas com o código

| Afirmação | Veredito | Evidência |
|---|---|---|
| Listagem devolve chave, numero, serie, cnpjEmitente, destinatario.documento/nome, valorTotal, dataEmissao, situacao, arquivos, reenviadaComo (addendum B) | Correta, mas incompleta: falta `reenvioDe` | `consulta.ts:52-56` remove só `eventos`; `dados.ts:207` define `reenvioDe`. Lacuna 11. |
| `dataEmissao` em UTC e filtro `de`/`ate` corta por `slice(0, 10)` em `consulta.ts:30` | Correta, linha exata | `consulta.ts:30-31`; `dados.ts:143` grava `toISOString()`. |
| Nota emitida às 22h em Brasília cai no dia seguinte do filtro | Correta | 22h BRT é 01h UTC do dia seguinte. |
| Resumo devolve só `total` e `porSituacao`, sem separar rejeição aberta e resolvida | Correta | `consulta.ts:72-77`. |
| XML simulado é mínimo (só `nNF`, `serie`, CNPJs, `vNF`), sem namespace do portal | Correta | `xml/route.ts:7`. Também não há protocolo (lacuna 5). |
| Situações: autorizada, rejeitada, cancelada, denegada, em processamento | Correta | `consulta.ts:5-11`, `dados.ts:5-10`. |
| Denegada tem XML e não tem DANFE (UJ-2) | Correta | `dados.ts:221`. |
| A.2 usa a nota denegada `28261111222333000181550010000011081501602110` | Confere: existe, denegada, emitente `11222333000181`, XML sim, DANFE não (contagem) | `dados.ts:221` |
| A.1 usa a chave `28261277888999000181550010000011221597396560` | Confere: existe, rejeitada, emitente `77888999000181` (contagem). O validador leu "UF SE" para uma empresa que o cadastro dá como BA (lacuna 2). | `dados.ts:122,139` |
| Exemplo do contrato: resumo de novembro com 175 notas | Confere (contagem): 175, 153, 17, 2, 3, 0 | `api-nfe-simulada.md:50` |
| "Aparece só no último dia" para em processamento | Código existe, resultado é zero notas (lacuna 3) | `dados.ts:223-226` |
| Paginação: `porPagina` de 1 a 200, padrão 50 | Correta, mas sem erro 400 (lacuna 13) | `consulta.ts:60-61`, `http.ts:24-25` |
| "'Hoje' em UTC. Confirmado no código da simulada." (addendum H) | Imprecisa (lacuna 19) | `consulta.ts` e `http.ts` não têm noção de "hoje". |
| A8 e A9 em aberto (cache, janela máxima) | A simulada responde por si, não pela real (lacuna 17) | `consulta.ts:29-32` |

## Lacunas

### 1. Filtro `cnpj` vazio ou inválido devolve notas de todas as empresas (alta)

**Evidência:**
- `lib/nfe-simulada/consulta.ts:41`: `!f.cnpj?.length || f.cnpj.includes(n.cnpjEmitente)`. Lista vazia significa "sem filtro".
- `lib/nfe-simulada/http.ts:8`: cada valor passa por `replace(/\D/g, "")` e `.filter(Boolean)`. Um CNPJ malformado, com letras ou vazio vira lista vazia, sem erro 400.
- Contagem: `listarNotas({ cnpj: [] })` devolve as 370 notas das três empresas.

**Onde afeta o PRD:** FR-2 (usuário sem vínculo "vê um aviso, sem nenhuma nota"), FR-3 (isolamento), §5 (Isolamento), SM-4. O PRD diz que "o painel aplica o vínculo no servidor em toda consulta", mas não diz que a API trata ausência de filtro como "tudo". Um usuário sem vínculo, ou uma falha ao montar a lista de CNPJs, expõe todas as empresas. A API real pode se comportar diferente, mas o painel é construído contra esta.

**Sugestão para o PRD ou a arquitetura:** FR-3 ganhar a consequência testável "sem vínculo, o painel nem chama a API" e "o painel valida a lista de CNPJs antes de chamar e nunca envia lista vazia". Registrar também no contrato (`api-nfe-simulada.md`).

### 2. "UF do emitente sai da chave [CONFIRMADO]" é falso nos dados simulados (alta)

**Evidência:**
- `dados.ts:122`: `const cUF = "28"; // Sergipe, só pra ter um código de UF válido`. Toda chave gerada leva o código 28.
- `dados.ts:137-139`: as empresas são SE, SP e BA.
- Contagem: o único código de UF presente nas chaves é `28`. Duas das três empresas (Beta e Gama) têm UF diferente de SE.
- O próprio addendum A.1 mostra a evidência: a chave `2826127788899900018155...` pertence ao emitente `77888999000181`, empresa Gama (BA), e o validador devolveu "UF SE".

**Onde afeta o PRD:** §11.1 (suposição retirada), FR-14 ("UF do emitente aparecem mesmo que a API não os devolva, porque saem da chave [CONFIRMADO]"), FR-20 e UJ-1 ("empresa de Sergipe", UF na linha da fila). Com os dados simulados, a UF da chave contradiz a UF do cadastro `/empresas`. O rótulo [CONFIRMADO] vale para a técnica (a chave carrega a UF), não para o dado simulado.

**Sugestão:** decidir qual UF o painel mostra (a do cadastro de empresas é a mais segura) e corrigir o gerador ou registrar a divergência. Rever o texto [CONFIRMADO].

### 3. Nenhuma nota em processamento existe no conjunto de dados (alta)

**Evidência:**
- `dados.ts:223-226`: `else if (sorte < 0.16 && d === 0)` só gera `em_processamento` no último dia, com 2% de chance por nota.
- Contagem: 0 notas em processamento nas 370 geradas; o resumo do período inteiro mostra `em_processamento: 0`.
- O contrato afirma como cenário coberto (`api-nfe-simulada.md:44`) "Em processamento: aparece só no último dia".

**Onde afeta o PRD:** FR-19 (fila com "notas em processamento há mais tempo que o limite"), FR-23, A12, §2.3 do glossário (Ocorrência), FR-7 (cor e total da situação). Nada na simulada exercita esse ramo. Mesmo que existisse, a idade seria medida contra o relógio real, depois de 01/12, e já passaria de qualquer limite.

**Sugestão:** o gerador precisa de ao menos uma nota em processamento garantida, e o contrato deve dizer qual. Para testar o limite de A12, a nota precisa ter data relativa ao relógio ou a consulta precisa aceitar uma data de referência.

### 4. `/nfe/resumo` não serve para totais no horário de Brasília nem por empresa (alta)

**Evidência:**
- `consulta.ts:29-32`: o período é a data UTC (`dataEmissao.slice(0, 10)`) comparada com `de` e `ate`. Não há parâmetro de fuso nem de hora.
- `consulta.ts:72-77`: o resumo é só `total` e `porSituacao`, sem quebra por empresa, sem valor, sem separação de rejeição aberta e resolvida.
- `http.ts:11`: `de` e `ate` só aceitam `AAAA-MM-DD`.

**Onde afeta o PRD:** FR-6 (período no horário de Brasília), FR-7 (quebra por empresa, valor em reais, aberta e resolvida), FR-8 (total e lista do mesmo instante), UJ-4. O addendum B diz que "o painel ajusta a consulta" e que lista as rejeitadas, mas não diz o que isso implica: um dia de Brasília (03h UTC a 03h UTC do dia seguinte) não cabe em `de` e `ate`. O painel precisa consultar de `de - 1` a `ate + 1` pela listagem, converter cada `dataEmissao` para Brasília e contar por conta própria. Na prática o `/nfe/resumo` deixa de ser usado, e a quebra por empresa sai da mesma contagem. Isso empurra o painel para paginar todas as notas do período (até 200 por página), e liga FR-7 a A8 (volume e cache).

**Sugestão:** registrar no addendum que a fonte dos totais é a listagem, não o resumo, e levar o custo para A8. Se o resumo da API real aceitar fuso, a decisão se inverte.

### 5. Eventos não têm protocolo, mas FR-15 e UJ-3 exigem protocolo (alta)

**Evidência:**
- `dados.ts:25-30`: `Evento` tem `tipo`, `dataHora`, `codigo?` e `descricao`. Não há campo de protocolo.
- O cancelamento sai com `codigo: "135"` (`dados.ts:218`), que é o código de status, não um número de protocolo.
- O XML simulado também não tem protocolo (`xml/route.ts:7`).
- Contagem: nenhum evento de nenhuma nota tem a chave `protocolo`.

**Onde afeta o PRD:** UJ-3 ("o evento de cancelamento com data, hora e protocolo"), glossário (Evento "com protocolo quando houver"), FR-15 consequência testável "Uma nota cancelada mostra o evento de cancelamento com data, hora e protocolo". O texto do glossário e do FR admite "quando houver", mas a consequência testável e a jornada não. Nenhum [SUPOSIÇÃO] nem pergunta A cobre o protocolo (A3 trata só de código e motivo da rejeição, A11 de carta e inutilização).

**Sugestão:** marcar o protocolo como [SUPOSIÇÃO] com pergunta A nova, e ajustar a consequência testável de FR-15 para "mostra o protocolo quando a API o traz".

### 6. "Hoje" não existe na API simulada: o conjunto termina em 01/12/2026 (média)

**Evidência:**
- `dados.ts:152`: `referencia = new Date("2026-12-01T12:00:00Z")` fixa, não `Date.now()`.
- `dados.ts:160-164`: as notas cobrem os 60 dias até 01/12 (contagem: de 2026-10-03 a 2026-12-01).
- `api-nfe-simulada.md:5` confirma: "60 dias de notas de saída até 01/12/2026".

**Onde afeta o PRD:** FR-6 (padrão "hoje", atalho "ontem", "mês corrente"), UJ-4 ("já vem com hoje"), FR-9 (consultado às HH:MM), SM-1 (piloto de duas semanas). A partir de 02/12/2026, o padrão do resumo mostra zero notas, e "mês corrente" (dezembro) mostra no máximo o dia 01. Não é falha do painel, mas qualquer demo, teste de aceitação ou captura de tela do dia padrão sai vazia.

**Sugestão:** a arquitetura precisa de uma data de referência injetável (ou o gerador deslocar o conjunto para terminar no dia atual) antes de testar FR-6. Anotar no contrato.

### 7. Código e motivo da rejeição só vêm na ficha: a fila custa uma chamada por nota (média)

**Evidência:**
- `consulta.ts:52-56` e `consulta.ts:66-68`: a listagem remove `eventos` de cada item.
- `dados.ts:191`: código e motivo da rejeição ficam em `eventos[].codigo` e `eventos[].descricao`.
- `api-nfe-simulada.md:18-20` registra "sem eventos" na listagem.

**Onde afeta o PRD:** FR-20 (linha da fila com código e motivo), FR-19 (idade da pendência), UJ-1. O PRD marca só se a API traz código e motivo (A3), não que eles estão atrás de uma chamada por nota. Em volume real, a fila exige N buscas de ficha mais o custo de A8. O addendum E menciona buscar a ficha "só das rejeitadas", mas só para o vínculo, que na simulada já vem na listagem (lacuna 11).

**Sugestão:** registrar o custo N+1 da fila e a necessidade de cache curto por chave (já previsto no §5), ou perguntar à API real se a listagem pode trazer o último evento.

### 8. Caminho "provável reenvio" não é exercitável na simulada (média)

**Evidência:**
- `dados.ts:193-211`: sempre que há reenvio, `reenviadaComo` e `reenvioDe` são preenchidos nos dois lados. Não há reenvio sem vínculo.
- `dados.ts:196-200`: o reenvio copia destinatário e valor da rejeitada (`...nota`), recebe número novo e sai 40 minutos depois. O critério "mesma série e número da rejeitada" (addendum C) nunca casaria, e "mesmo destinatário e mesmo valor" casa sempre.
- Contagem: 36 rejeitadas, 19 com reenvio e 17 sem; nenhuma sem vínculo que tenha candidata.
- A tabela D do addendum tem quatro cenários de API real. A simulada só cobre "Arquivos e vínculo".

**Onde afeta o PRD:** FR-21 (bloco "aguardando confirmação"), FR-22 (segundo estado vazio), UJ-1 (caso de borda), SM-C2, tabela D do addendum. O PRD descreve duas telas que a simulada nunca produz. A simulada também não permite virar o cenário (sem vínculo, sem arquivos) por parâmetro.

**Sugestão:** a simulada precisa de um modo para omitir `reenvioDe` e `reenviadaComo` (variável de ambiente ou parâmetro) para testar os quatro cenários da tabela D. Até lá, FR-21 e FR-22 só têm teste unitário com fixture à mão.

### 9. Rotas por chave, XML e DANFE não aceitam filtro de CNPJ (média)

**Evidência:**
- `app/api/simulada/v1/nfe/[chave]/route.ts:3-6`, `xml/route.ts:3-6` e `danfe/route.ts:4-7`: só recebem a chave, sem parâmetro de empresa. Quem sabe a chave baixa o arquivo.
- `api-nfe-simulada.md:7`: a API não controla acesso.

**Onde afeta o PRD:** FR-3 ("busca por chave, link permanente ou download direto"), FR-17 (download só para quem tem vínculo), addendum E ("o filtro por empresa é aplicado no servidor antes de chamar a API"). Esse "antes" só vale para listagem e resumo. Para ficha, XML e DANFE o painel precisa buscar a nota, ler `cnpjEmitente` e só então decidir. Um download direto nunca pode ser repassado como proxy cego: o painel precisa checar a empresa da nota primeiro (uma chamada a mais por download).

**Sugestão:** ajustar a nota da arquitetura (addendum E) e a consequência testável de FR-3 para dizer que, nas rotas por chave, a checagem acontece depois de ler a nota e antes de devolver qualquer byte. A resposta de nota de empresa não vinculada deve ser idêntica à de nota inexistente (404 com o mesmo corpo, `{"erro":"NF-e não encontrada"}`, `[chave]/route.ts:5`).

### 10. Nenhum caso de fuso no conjunto de dados: A10 passa sem prova (média)

**Evidência:**
- `dados.ts:165`: a hora de emissão fica entre 11h e 19h59 UTC, ou seja, de 08h a 16h59 em Brasília.
- Contagem: 0 notas em que a data UTC difere da data de Brasília. Também 0 eventos que atravessam a meia-noite UTC (cancelamento sai 3 horas depois, no máximo às 22h59 UTC).

**Onde afeta o PRD:** FR-6 (consequência "nota emitida às 23h50 locais conta naquele dia"), pergunta A10, addendum B. O PRD e o addendum afirmam o problema corretamente, mas nenhum teste com dados simulados reproduz a divergência: uma implementação que ignora o fuso passa em todos os testes. A divergência também vale para a linha do tempo da ficha (FR-15), que usa `dataHora` em UTC, e não só para o filtro.

**Sugestão:** o gerador precisa de notas emitidas depois das 21h em Brasília (00h UTC em diante). Citar a linha do tempo junto de FR-6 em A10.

### 11. Addendum B omite `reenvioDe` e contradiz a seção E sobre o vínculo (média)

**Evidência:**
- `consulta.ts:52-56` remove só `eventos`; `reenvioDe` (em `dados.ts:207`) e `reenviadaComo` (em `dados.ts:209`) continuam na listagem.
- Addendum B lista `reenviadaComo` e não lista `reenvioDe`.
- Addendum E diz: "Para marcar 'resolvida' na lista, ou a API traz o vínculo na listagem, ou o painel busca a ficha só das rejeitadas". Pelo código, a listagem já traz o vínculo.
- Pergunta A2 ("A listagem informa o vínculo?") está aberta no PRD sem registrar que a simulada responde sim.

**Onde afeta o PRD:** FR-7 (aberta e resolvida), FR-16, FR-19, FR-21, addendum B e E, A2. Na simulada, "rejeição em aberto" é `situacao=rejeitada` sem `reenviadaComo`, direto da listagem (contagem em novembro: 17 rejeitadas). O reenvio traz `reenvioDe`, o que permite mostrar a nota autorizada com link de volta sem abrir a ficha.

**Sugestão:** completar a lista do addendum B com `reenvioDe`, remover a alternativa "busca a ficha" da seção E para a simulada, e dizer em A2 que a resposta da simulada é sim (a real continua aberta).

### 12. Ordem da fila contra ordenação fixa da API (média)

**Evidência:**
- `consulta.ts:49`: a listagem sempre ordena por `dataEmissao` decrescente. Não há parâmetro de ordenação.
- A resposta é `{ total, pagina, porPagina, itens }` (`consulta.ts:62-69`), sem `totalPaginas` ou cursor. Página além do fim devolve `itens: []` com 200.

**Onde afeta o PRD:** FR-19 ("da mais antiga para a mais nova") contra FR-8 e FR-13 ("emissão mais recente", que coincide com a API). Para ordenar a fila do mais antigo ao mais novo, o painel precisa buscar todas as páginas e inverter, ou calcular a última página a partir de `total`. Também liga FR-8 ("mesmo instante de consulta") a uma paginação por deslocamento sem cursor: uma nota nova entre duas páginas desloca os itens e duplica ou perde linhas. Na simulada o conjunto é estático e isso não aparece.

**Sugestão:** registrar a limitação no addendum e perguntar à API real por ordenação e cursor (junto de A6).

### 13. Erros 400 e 404: o contrato promete mais do que o código entrega (média)

**Evidência:**
- Contrato `api-nfe-simulada.md:36`: "Parâmetro inválido devolve 400".
- Código: 400 só para `de`/`ate` fora do formato (`http.ts:11`), `situacao` fora da lista (`http.ts:13`) e `numero` não inteiro (`http.ts:15`).
- Sem 400: `pagina` e `porPagina` inválidos viram o padrão (`http.ts:24-25`) ou são limitados a 1..200 (`consulta.ts:60-61`); `de` como `2026-13-45` passa no regex `^\d{4}-\d{2}-\d{2}$`; `de` maior que `ate` devolve lista vazia; `cnpj` e `chave` inválidos são limpos por `replace(/\D/g, "")` (`http.ts:8`, `http.ts:22`) e não geram erro (lacuna 1).
- 404: `buscarNota` exige a chave idêntica de 44 dígitos (`consulta.ts:79-81`); chave com pontos ou espaços na rota `/nfe/{chave}` dá 404, enquanto o filtro `chave=` da listagem normaliza. XML e DANFE devolvem 404 em JSON (`{"erro": ...}`) quando o arquivo é falso, e arquivo com `content-disposition: attachment` quando existe (`xml/route.ts:6-12`, `danfe/route.ts:7-13`).

**Onde afeta o PRD:** FR-11 (chave formatada e dígito verificador), FR-17 ("nenhum download termina em erro sem explicação"), FR-6 (período livre). O PRD não define o tratamento de erro da API; o painel não pode confiar em 400 para pegar período invertido ou página fora do intervalo. A normalização da chave precisa acontecer no painel antes de chamar `/nfe/{chave}`.

**Sugestão:** acrescentar ao contrato a tabela real de erros e ao PRD (FR-17) o tratamento do corpo JSON em download.

### 14. Estados do arquivo (FR-17) têm três valores, a API só tem dois booleanos (média)

**Evidência:**
- `dados.ts:42`: `arquivos: { xml: boolean; danfe: boolean }`.
- Rejeitada e em processamento: `{ xml: false, danfe: false }` (`dados.ts:190`, `dados.ts:226`). Denegada: `{ xml: true, danfe: false }` (`dados.ts:221`). Autorizada sem DANFE: `danfe` falso (`dados.ts:202`, `dados.ts:228`); contagem: 33 autorizadas sem DANFE.
- Mensagens de 404: "XML indisponível para esta nota" e "DANFE indisponível para esta nota" (as mesmas para "não se aplica" e "faltando").

**Onde afeta o PRD:** FR-17 (disponível, indisponível ou não se aplica, com motivo), UJ-2. A API não distingue "indisponível" de "não se aplica": o painel precisa derivar a regra da situação (rejeitada e em processamento: não se aplica; denegada sem DANFE: não se aplica; autorizada ou cancelada com `false`: indisponível). O PRD não escreve essa regra, e ela pode não valer na API real (A1).

**Sugestão:** escrever a tabela situação por arquivo no PRD ou no addendum. O DANFE da simulada baixa como `.txt` (`danfe/route.ts:3-13`), então "baixa o DANFE" em UJ-2 não testa PDF.

### 15. Dados sem pessoa física, sem série diferente, sem filial (média)

**Evidência:**
- `dados.ts:54-61`: seis destinatários, todos pessoa jurídica (nomes com "Ltda" ou "S.A."). `dados.ts:175` gera sempre documento de 14 dígitos. Contagem: 6 documentos distintos em 370 notas.
- `dados.ts:170` e `dados.ts:158`: série sempre 1 (contagem: só a série 1) e numeração começando em 1000 para cada empresa, então o mesmo número existe nas três empresas.
- `dados.ts:137-139`: três empresas com CNPJ de raízes diferentes (`11222333`, `44555666`, `77888999`) e final `0001`; nenhuma filial.

**Onde afeta o PRD:**
- FR-10 e UJ-2 (CPF), §5 Dados pessoais (CPF e nome de pessoa física): não há CPF para testar busca nem LGPD.
- FR-13 ("número que existe em duas empresas ... distinguidas por apelido e série"): o cenário de número duplicado existe, mas a série nunca distingue.
- FR-2 (vínculo por raiz) e glossário (Raiz): sem filial, a regra não é exercitável.
- A busca por destinatário compara documento por igualdade (`consulta.ts:47`): CNPJ ou CPF parcial não encontra nada, só o documento inteiro. Vale registrar para FR-10.

**Sugestão:** acrescentar ao gerador uma pessoa física, uma filial (mesma raiz) e uma série diferente.

### 16. Chave e CNPJ alfanuméricos são descartados pela API (média)

**Evidência:**
- `http.ts:22`: `params.get("chave")?.replace(/\D/g, "")` remove letras.
- `http.ts:8`: o mesmo para `cnpj`. Junto com a lacuna 1, um CNPJ alfanumérico na consulta vira "sem filtro".
- `dados.ts:92-94`: `cnpjValido` aceita só `^\d{14}$`; os dados não têm CNPJ com letras.

**Onde afeta o PRD:** FR-12 (chave com CNPJ alfanumérico), R2, FR-3. Mesmo que o painel aceite e valide a chave, a simulada não consegue consultá-la, e não há nota de teste para esse caso.

**Sugestão:** registrar em FR-12 que o teste depende de ajuste na simulada, e que o filtro `cnpj` precisa deixar de remover letras.

### 17. Cenários e capacidades da API que o PRD não usa (baixa)

- **Filtros no servidor:** `cnpj` (repetível ou separado por vírgula), `de`, `ate`, `situacao`, `numero`, `chave`, `destinatario` (acento e caixa ignorados e substring no nome, `consulta.ts:25-26,48`), `pagina`, `porPagina` (`api-nfe-simulada.md:24-34`). O PRD não diz que FR-10 pode ser delegado a eles. Uma busca, uma chamada, com os CNPJs vinculados em `cnpj=`.
- **Respostas já dadas pela simulada, sem registro no PRD:** A5 (a lista de empresas vem de `GET /empresas`, `empresas/route.ts:3-5`, devolve `{ itens }` com `cnpj`, `razaoSocial`, `uf`, sem apelido e sem filtro); A6 (acento e caixa ignorados, `porPagina` máximo 200, padrão 50); A9 (não há janela máxima: qualquer `de`/`ate` é aceito, `consulta.ts:29-32`). Essas respostas valem só para a simulada, mas deveriam constar como tal, como o addendum B já faz para A2 e A7.
- **Cobertura do contrato:** rejeição com reenvio (19 de 36), rejeição sem reenvio (17 de 36), arquivo indisponível (33 autorizadas sem DANFE), denegada sem DANFE (8 notas). Não há cobertura de: em processamento (lacuna 3), reenvio sem vínculo (8), fuso (10), pessoa física (15), inutilização e carta de correção (A11, já marcadas).
- **`/empresas` e a fila:** `situacao=rejeitada` e `situacao=em_processamento` com `de` de 30 dias atrás montam a fila com duas chamadas e sem filtrar no cliente.
- **Eventos fora do glossário:** `denegacao` é um tipo de evento (`dados.ts:12-17`) e o glossário lista só envio, rejeição, autorização, cancelamento.

### 18. Reenvio é sempre no mesmo dia e sempre autorizado; autorizadas contam o reenvio (baixa)

**Evidência:**
- `dados.ts:200,202`: o reenvio sai 40 minutos depois, sempre `autorizada`, com XML e DANFE em 85% dos casos.
- `consulta.ts:76`: o resumo conta o reenvio como mais uma autorizada.

**Onde afeta o PRD:** UJ-1 ("no dia seguinte, a rejeição já não está na fila"), FR-7, FR-21. Nunca há reenvio em período diferente da rejeição, reenvio que também é rejeitado, nem rejeição reenviada e depois cancelada. O PRD também não diz se o reenvio autorizado soma ao total de autorizadas (uma rejeitada mais uma autorizada para um mesmo fato de negócio). Decisão de produto a registrar.

### 19. Itens menores de texto (baixa)

- **Addendum H, "Hoje em UTC. Confirmado no código da simulada."** O código não tem noção de "hoje": o que está confirmado é o corte por data UTC em `consulta.ts:30`. "Hoje" é decidido por quem chama (ver lacuna 6).
- **Addendum A, insumo.** Cita `GET /api/simulada/v1/nfe?situacao=rejeitada&porPagina=1`, que devolve a rejeitada mais recente (ordenação em `consulta.ts:49`). Confere com a chave A.1.
- **A7, e-mail do destinatário.** A simulada não tem e-mail (`dados.ts:37`: `destinatario` só tem `documento` e `nome`). O addendum B registra o valor e não registra o e-mail.
- **R1, denegada.** A simulada ainda gera denegadas (2%, cStat 302, `dados.ts:219-222`). Isso não responde a R1 (a regra real); só confirma que o PRD pode testar o estado. O PRD já trata denegada como existente, com a ressalva de R1.
- **Resumo com outros filtros.** `resumo/route.ts:7` repassa o filtro inteiro a `consulta.ts:73`, então `situacao`, `numero`, `chave` e `destinatario` também filtram o resumo, o que bate com o contrato (`api-nfe-simulada.md:24`). Um resumo com `situacao=rejeitada` zera as outras situações. Útil para o total clicável de FR-8.

## O que não precisa mudar

- As cinco situações do glossário batem com `consulta.ts:5-11`.
- O contrato sobre XML mínimo e sem namespace (addendum A.2) está correto (`xml/route.ts:7`).
- As suposições A1, A3, A7, A11 e a ausência de papel de negócio no cadastro estão marcadas.
- O vínculo de reenvio nos dois sentidos (FR-16) está disponível na listagem e na ficha.
- O texto de que a API não controla acesso (§4.1, FR-3) bate com `api-nfe-simulada.md:7` e com a ausência de checagem em todas as rotas.

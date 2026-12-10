# Reconciliação: UX (EXPERIENCE.md, DESIGN.md) contra o ARCHITECTURE-SPINE

Data: 2026-12-09. Entrada: `ux-designs/ux-painel-nfe-bmad-2026-12-09/EXPERIENCE.md` e `DESIGN.md`. Alvo: `ARCHITECTURE-SPINE.md` (não editado). Cada item traz a referência de UX, a lacuna ou contradição, e a correção sugerida. Gravidade: A (bloqueia ou contradiz), M (lacuna que o time de implementação vai ter de decidir), B (ajuste menor).

## Resumo

- 24 itens: 9 de gravidade A, 12 M, 3 B.
- Os mais pesados: rotas divergentes (U-01), carregamento em duas fases sem desenho (U-02, U-03), "atualizar" global que quebra "dado antigo permanece" (U-05), UI sem acesso a funções de domínio (U-08), conflito sobre chave alfanumérica (U-09).

## Itens

### U-01 (A). Rotas do UX diferem das do spine e faltam duas superfícies
- **UX:** Information Architecture. Ficha em `/nota/[chave]`; Lista em `/notas?...`; Busca em `/busca?q=`; Fila em `/` e `/fila`; Resumo em `/resumo?empresas=&de=&ate=`. As rotas são `[ASSUMPTION]` e dependem da arquitetura.
- **Spine:** Consistency Conventions fixa Ficha em `/notas/[chave]`. A árvore Structural Seed só lista Fila, `resumo/`, `notas/[chave]/` e `acessos/`. Não há rota para a Lista de notas nem para os Resultados da busca, embora `servicos/lista` e `servicos/busca` existam. `/fila` não aparece.
- **Correção:** fixar a tabela de rotas no spine. Sugestão: Ficha `/notas/[chave]`, Lista `/notas` (com query), Busca `/busca`, Resumo `/resumo`, Acessos `/acessos`, `/fila` como redirect para `/`. Incluir no seed `notas/page.tsx`, `busca/page.tsx` e as rotas de download (U-12). Avisar o UX da escolha `/notas/[chave]` em vez de `/nota/[chave]` (os mocks e o texto usam o singular).

### U-02 (A). Resumo: "totais primeiro, lista depois" não tem desenho
- **UX:** State Patterns (Carregando, primeira abertura, Resumo); Notas para a arquitetura 3 e 4; PRD §4.2.
- **Spine:** AD-6 calcula os totais a partir da listagem completa de todas as páginas. Totais e lista saem do mesmo conjunto, então a lista só pode abrir depois que o conjunto inteiro chegou, e o total não chega antes dele. Não há fronteira de `Suspense`, `loading` nem divisão entre "totais que a API sustenta" e "totais que dependem de cruzamento".
- **Correção:** acrescentar regra: o Resumo lê o conjunto uma vez (função cacheada, AD-7), e totais e Lista consomem a mesma resposta. Definir as fronteiras de streaming: bloco de totais por situação (esqueleto próprio por número), bloco "em aberto / resolvidas" (esqueleto próprio, depende do cruzamento), quebra por empresa. Registrar que, com `cacheComponents`, leitura de cookie e de sessão fica dentro de `Suspense`.

### U-03 (A). "Em aberto" e "resolvida" no Resumo e na Lista exigem detalhe, e o spine só o prevê na Fila
- **UX:** Notas 3, 4 e 5 (cruzar rejeitadas com reenvios); Números que batem (Resolvida não é pendência; Ocorrências por empresa).
- **Spine:** AD-8 busca detalhe por rejeitada apenas na Fila. AD-6 manda calcular o Resumo "da listagem completa", e o contrato diz que `GET /nfe` vem sem eventos (o vínculo `reenviadaComo` está no detalhe). Como o Resumo separa "em aberto" de "resolvida" (FR-7), ele também precisa do detalhe de cada rejeitada, ou de outro caminho. O mesmo vale para a Lista aberta por esses totais.
- **Correção:** estender AD-8 (ou criar AD novo) para um serviço compartilhado `rejeicoes` que busca o detalhe com concorrência limitada e é usado por Fila, Resumo e Lista, com o mesmo `consultadoEm`. Registrar o custo (N+1 por rejeitada em todo o período do Resumo) em Deferred, ligado a A2.

### U-04 (A). Linha parcial: o serviço devolve tudo de uma vez
- **UX:** State Patterns (Linha parcial, Fila); Nota 1.
- **Spine:** AD-8 diz que o serviço busca o detalhe "em paralelo" e que a linha sem detalhe "volta marcada como parcial". Isso descreve falha, não carregamento: o serviço só responde quando termina, então a Fila nunca mostra linha parcial enquanto o detalhe carrega, que é o que o UX pede. Também não distingue "carregando" de "falhou".
- **Correção:** definir o modelo em duas fases: o serviço devolve primeiro a lista (empresa, série, número, situação), e o detalhe chega por linha (um `Suspense` por linha, ou um componente que consome promessas por chave). Estados da linha no domínio: `carregando`, `completa`, `falhou`. A linha `falhou` mostra o texto de erro do UX e permite "tentar de novo", nunca código ou idade inventados.

### U-05 (A). Ordem, cabeçalho e contagem da Fila com linhas parciais
- **UX:** Component Patterns (Cabeçalho da Fila, Grupo de empresa); Números que batem (Número da Fila, Idade).
- **Spine:** AD-8 não define como ordenar grupos e linhas pela pendência mais antiga quando a idade só existe depois do detalhe. O número do cabeçalho é "a soma das linhas com selo rejeitada em aberto", mas esse selo (em aberto ou resolvida) depende do detalhe (U-03).
- **Correção:** regra: enquanto houver linha `carregando`, o cabeçalho mostra esqueleto no número e a ordem dos grupos não é final (ordem provisória por `dataEmissao`, trocada quando o detalhe fecha, sem salto visível, ou lista só exibida ordenada após o detalhe). Escolher uma das duas e registrar. O número da Fila só aparece quando todas as linhas têm detalhe, ou a Fila diz que o número está em apuração.

### U-06 (A). "Atualizar" global quebra "dado antigo permanece" e "total e lista juntos"
- **UX:** State Patterns (Atualizando; Erro de API; Dado antigo); Component Patterns (Faixa de data e hora); UJ-4.
- **Spine:** AD-7 usa uma server action com `updateTag('nfe')`, e todas as leituras levam a mesma tag `nfe`. Problemas:
  1. A tag não tem escopo: o atualizar de um usuário expira o cache de todos.
  2. `updateTag` expira o cache de imediato. Se a nova consulta falhar, não sobra dado antigo para manter na tela com o horário antigo (UX: "dados anteriores permanecem", "nunca mistura total novo com lista antiga").
  3. O UX pede botão desabilitado com indicador e dado atual visível até a resposta chegar. Isso é comportamento do cliente, sem nada equivalente no spine.
  4. Se a falha for cacheada, "tentar de novo" devolve o mesmo erro.
- **Correção:** (a) tag com escopo, por exemplo `nfe:{hash dos CNPJs}`, ou por usuário; (b) o cliente guarda o último conjunto bom e só troca quando a resposta nova chega inteira; (c) falha nunca entra no cache (`ErroFonte` é retornado fora da função cacheada, ou a função lança e não é cacheada); (d) registrar que "tentar de novo" invalida a tag antes de refazer. Confirmar o comportamento de `updateTag` e `cacheTag` na doc de `node_modules/next/dist/docs/` antes de fixar (AGENTS.md).

### U-07 (M). "Consultado às" precisa nascer dentro da leitura cacheada
- **UX:** Números que batem (Mesmo instante; Dado com horário; Idade); Faixa de data e hora.
- **Spine:** AD-6 diz que todo conjunto carrega `consultadoEm`, mas não diz onde o valor é gerado. Se for gerado na renderização, com cache ele mostra a hora errada. AD-5 não diz a hora de referência da idade: se usar `Date.now()` na renderização, a idade muda sozinha, contra "muda só quando se atualiza".
- **Correção:** regra: `consultadoEm` é gravado dentro da função cacheada, junto com o resultado. As funções de idade e de "janela" recebem `consultadoEm` como argumento, nunca leem o relógio.

### U-08 (A). A UI precisa de funções de domínio em tempo de execução, e AD-1 proíbe
- **UX:** Component Patterns (Campo de busca: normalizar ao colar, conferir dígito sem consultar a API; Chave com copiar: chave pura e agrupada de 4 em 4; idade curta "45 min", "3 h", "2 d"; datas em Brasília).
- **Spine:** AD-1 limita `app/` e `components/` a serviços e **tipos** de domínio. Serviços são `server-only`. Logo o campo de busca (cliente) não pode normalizar a chave nem conferir o dígito antes de enviar, e a UI não pode formatar chave, data e idade.
- **Correção:** AD-1 passa a permitir import de funções puras de `lib/painel/dominio/` (sem `server-only`, sem dependência de Node) em componentes de cliente. Alternativa: validar só no servidor por server action, o que perde a resposta imediata abaixo do campo. Recomendação: permitir o domínio puro na UI.

### U-09 (A). Chave com CNPJ alfanumérico: o spine aceita, o UX recusa
- **UX:** Nota 7; Open Questions R2; Voice and Tone (Chave inválida). Enquanto não houver regra, a busca recusa essas chaves com "chave inválida, confira os dígitos".
- **Spine:** Consistency Conventions e AD-5 aceitam CNPJ alfanumérico; Deferred diz que o domínio "aceita o formato e confere o dígito pela regra vigente". Na prática a regra vigente reprova a chave, mas a rota `/notas/[chave]` e AD-3 (extrair o CNPJ da chave e conferir o escopo) não dizem o que acontece. Falta também a regra de que `ErroFonte.invalido` (4xx da API) nunca vira o texto "chave inválida".
- **Correção:** registrar no domínio: chave reprovada na validação local nunca chega ao adaptador. Mapear `ErroFonte.invalido` para a mensagem genérica de erro de API. Alinhar o texto do Deferred ao do UX (recusa até R2).

### U-10 (M). Busca: classificação do termo e consulta a todas as empresas não estão no spine
- **UX:** Component Patterns (Campo de busca: número, chave, nome, CNPJ ou CPF pelo formato); Key Flows UJ-2 (nome sem acento, em todas as empresas); Isolamento por empresa (busca só nas vinculadas, N conta só essas).
- **Spine:** só cita `servicos/busca` e `dominio/chave`. Faltam: função de domínio que classifica o termo (número, chave, nome, documento); como a busca por número e por nome chama a API com a lista de CNPJs (o contrato aceita `cnpj` repetível e `destinatario` com nome ou documento, o que serve, mas isso não está dito); onde o N de "em N empresas" vem (tamanho do escopo); paginação dos resultados.
- **Correção:** acrescentar ao AD-5 a classificação do termo, e a `servicos/busca` a regra: um único pedido com todos os CNPJs do escopo, N igual ao tamanho do escopo. Resultados paginados no servidor ou em memória (ver U-11).

### U-11 (M). Lista e Resultados: paginação deve preservar o instante e o tamanho
- **UX:** Component Patterns (Paginação "1 a 50 de N"); Nota 5 (união de situações); Números que batem (Total igual à lista; Mesmo instante).
- **Spine:** AD-6 garante "mesmo objeto de filtro", mas não diz como a Lista pagina. Filtros do UX que a API não oferece: união de situações, "em aberto" e "resolvida" (derivadas), cancelada como ocorrência. Paginação pela API não serve para eles, e trocar de página depois do cache expirar pode mudar o N.
- **Correção:** regra: Lista e Resultados filtram, ordenam e paginam em memória, sobre o conjunto completo cacheado do escopo e do período (o mesmo do Resumo). A página é parâmetro da leitura, não da consulta à API. `consultadoEm` e N vêm do conjunto, e a mudança de página não refaz a consulta.

### U-12 (M). Downloads: sem rota, e sem destino para falha com explicação
- **UX:** Component Patterns (Botão de arquivo: "Nenhum download termina em erro sem explicação"); Isolamento por empresa ("mesma resposta" para download direto); Nota 9 (DANFE simulado em texto).
- **Spine:** AD-3 cobre XML e DANFE no servidor, mas o Structural Seed não tem route handler de download, nem diz tipo de conteúdo, nome do arquivo ou o que acontece quando o booleano da ficha (cacheado) diz "disponível" e o download falha.
- **Correção:** adicionar `app/(painel)/notas/[chave]/arquivo/[tipo]/route.ts`, que reaplica AD-3 e devolve a mesma resposta da ficha inexistente quando fora do escopo. Em falha, redirecionar para a ficha com um estado de erro de arquivo (mensagem em texto, na própria página), em vez de entregar corpo de erro como arquivo. Definir `Content-Disposition` e tipo de conteúdo (texto na simulada, PDF na real) no adaptador.

### U-13 (M). Estado do arquivo: derivação cobre só parte da regra do UX
- **UX:** Component Patterns (Botão de arquivo); Nota 6.
- **Spine:** AD-5 deriva o estado "da situação mais o booleano". O UX acrescenta: o motivo em texto de cada estado, o caso da rejeitada (os dois "não se aplica" mais link para o reenvio quando houver) e da denegada (sem DANFE, com XML). O domínio deve devolver o estado e um código de motivo, sem texto de tela; a UI mapeia o código ao texto.
- **Correção:** AD-5: o resultado é `{ estado, motivo }` com `motivo` em enum (`rejeitada`, `denegada`, `cancelada`, `sem_arquivo_na_api`). Texto fica na UI, em pt-BR. Incluir a regra de que o link para o reenvio vem do vínculo da ficha.

### U-14 (A). Nota inexistente e empresa não vinculada: status HTTP idêntico com streaming
- **UX:** State Patterns (Nota inexistente); Isolamento por empresa ("mesma tela, mesmo status, nenhuma pista").
- **Spine:** AD-3 manda devolver "o mesmo resultado", mas não trata o status HTTP. Com App Router e `cacheComponents`, se a decisão de `notFound()` acontecer dentro de um `Suspense`, a resposta já saiu com 200, e o caso "inexistente" (404) pode diferir do caso "fora do escopo". Verificar na doc do Next 16.4 antes de afirmar.
- **Correção:** regra: a existência e o escopo da nota são resolvidos antes de qualquer fronteira de streaming da ficha, e os dois casos terminam na mesma chamada. O mesmo para a rota de download (U-12). Teste de integração comparando status e corpo dos dois casos.

### U-15 (M). Link permanente e sessão expirada: `?next=` sem regras
- **UX:** State Patterns (Sessão expirada; Usuário desativado); Isolamento por empresa (Link permanente sem sessão); UJ-3 (financeiro entra e volta à ficha).
- **Spine:** AD-10 diz "`?next=` preservado" e nada mais. Faltam: incluir caminho e query (o Resumo tem filtros na URL); aceitar só caminho relativo da própria origem (open redirect); a tela de entrada, o fluxo de convite e o de "definir senha" devem repassar `next`; chave na URL que o usuário recebeu com pontos ou espaços deve normalizar por redirect; usuário desativado precisa de encerramento de sessão por rota (um Server Component não escreve cookie), não só recusa; server action (atualizar) com sessão expirada deve responder com redirecionamento à entrada, não perder a tela.
- **Correção:** acrescentar ao AD-10 as cinco regras acima. Citar `lib/supabase/proxy.ts` como lugar do redirecionamento.

### U-16 (M). Estados de erro: três tipos não cobrem o que a tela distingue
- **UX:** State Patterns (Erro de API; Offline; Chave inválida; Arquivo); Voice and Tone.
- **Spine:** AD-12 define `indisponivel`, `invalido`, `nao_encontrada`. A tela distingue ainda: erro de lista (com "tentar de novo", conserva dado antigo), erro de detalhe por linha (U-04), erro de download (U-12), offline do navegador (só o cliente sabe) e "sem empresas liberadas" (estado, não erro). Também não há `error.tsx` por rota nem limite de erro por bloco.
- **Correção:** AD-12: o serviço devolve resultado discriminado `{ ok } | { erro }` em vez de lançar, com `sem_empresas` como estado de sucesso vazio, separado de `ErroFonte`. Definir `error.tsx` no grupo `(painel)` e limites de erro por bloco do Resumo e da Fila. Offline: tratar a falha de navegação RSC no cliente com a mesma mensagem.

### U-17 (M). "Sem empresas liberadas" nas outras telas
- **UX:** State Patterns (Sem empresas liberadas); Isolamento por empresa.
- **Spine:** AD-3 trata a lista vazia "no serviço", mas o UX exige que busca e Resumo continuem navegáveis e levem ao mesmo aviso, e que a API nunca seja chamada.
- **Correção:** todo serviço retorna o mesmo estado `sem_empresas`; um componente único de aviso. Teste de contrato: nenhum serviço chama o adaptador com escopo vazio.

### U-18 (M). Parâmetros de URL (empresas, período) devem ser interseção com o escopo
- **UX:** Seletor de empresas e de período (estado na URL); Isolamento por empresa.
- **Spine:** AD-3 diz que o escopo é argumento obrigatório, mas não trata CNPJ vindo da URL. Um `?empresas=` com CNPJ fora do escopo deve ser descartado, sem erro que revele que a empresa existe. O período "hoje" e os atalhos precisam de validação (`de` maior que `ate`, intervalo longo demais para a leitura completa de AD-6).
- **Correção:** AD-3: parâmetros de URL passam por uma função de domínio que faz a interseção com o escopo e valida o período, antes do serviço. Definir limite máximo de intervalo (liga com Deferred, estratégia do Resumo).

### U-19 (M). Busca e PII na URL e nos logs
- **UX:** Information Architecture (`/busca?q=`); busca por CPF e CNPJ (Component Patterns).
- **Spine:** AD-12 mascara CPF e CNPJ de destinatário no log, mas o termo de busca fica em `?q=`, em histórico, em log de acesso da plataforma e em `Referer`. Uma chave de acesso e um CPF são dados sensíveis para o caso.
- **Correção:** nota no AD-12: termo de busca não vai em log de aplicação; avaliar `Referrer-Policy: same-origin` no `next.config.ts`; ou busca por POST e redirect para uma rota sem o termo. Decisão do time, pois muda o link compartilhável do resultado.

### U-20 (M). Acessos: dados que o spine não guarda
- **UX:** Component Patterns (Tabela de acessos: papel, situação "ativo, convite pendente, desativado", quantidade de empresas; Diálogo de convite: vínculo por raiz com lista prévia).
- **Spine:** o ERD tem `perfis(user_id, papel, ativo)`. E-mail e "convite pendente" só existem em `auth.users` (Admin API). O vínculo por raiz precisa listar as empresas afetadas antes de confirmar, o que depende de `empresas` ter sido cadastrada (A5) e decide se uma filial nova entra sozinha depois.
- **Correção:** AD-4: `servicos/acessos` combina `perfis` e `auth.users` pela Admin API (server-only) para e-mail e convite pendente. Registrar que o vínculo por raiz é expandido na hora da confirmação e gravado por CNPJ (filial futura não entra sozinha). Linha de Open Question.

### U-21 (M). Idade da nota em processamento e limite de tempo
- **UX:** Open Questions (idade de nota em processamento; A12); Component Patterns (Fila inclui "em processamento" acima do limite, FR-19).
- **Spine:** AD-5 define idade "desde o evento de rejeição". AD-8 lista "rejeitadas e em processamento" mas não define o limite que faz uma nota em processamento entrar na Fila, nem a origem da idade dela.
- **Correção:** AD-8 e AD-5: limite configurável de processamento (valor padrão provisório, ligado a A12) e origem da idade (`dataEmissao` até A12). Registrar `[ASSUMPTION]`.

### U-22 (B). Resumo no celular
- **UX:** Responsive & Platform (Resumo restrito ao desktop; mensagem "O resumo foi pensado para tela grande").
- **Spine:** silencioso. O servidor não sabe a largura da tela, então decidir "não buscar no celular" não é possível sem heurística de user agent.
- **Correção:** registrar que a mensagem é só CSS (`lg:hidden` e `hidden lg:block`) e que o Resumo é lido normalmente. Ou aceitar o Resumo empilhado (alternativa do UX) e fechar a questão. Recomendação: a segunda, mais simples.

### U-23 (B). Tema, tokens de situação e componentes shadcn fora do spine
- **UX/DESIGN:** Foundation (tema claro e escuro por `next-themes`; `table`, `sheet`, `dialog`, `select`, `skeleton`, `tabs` a instalar); DESIGN.md Colors (pares fundo, texto, borda por situação, e `provavel-reenvio-*`, em dois temas; `muted-foreground` não usado como texto essencial).
- **Spine:** a tabela Stack não cita `next-themes` (já em `package.json`) nem `lucide-react` (usado pelos selos). Não diz onde moram os tokens de situação. O repo usa Tailwind 3.4 com `tailwind.config.ts` e `app/globals.css`.
- **Correção:** Stack: acrescentar `next-themes` e `lucide-react`. Convenção nova: tokens de situação são variáveis CSS em `app/globals.css`, nos dois temas, expostas em `tailwind.config.ts`; componentes do painel leem só esses tokens (sem cor literal). `ThemeProvider` no layout raiz. Lista de componentes shadcn a instalar vai ao plano de implementação.

### U-24 (B). Layout do painel: menu, rodapé fixo, busca global, atalhos
- **UX:** Information Architecture (menu lateral e gaveta; Acessos só para admin; busca no topo de todas as telas); Só consulta (rodapé fixo); Interaction Primitives ("/" foca a busca, link para pular ao conteúdo).
- **Spine:** `app/(painel)/` não lista `layout.tsx`. A leitura do papel para esconder "Acessos" no menu e a sessão no layout precisam ficar dentro de `Suspense` com `cacheComponents`; o campo de busca e o atalho "/" são componentes de cliente no layout.
- **Correção:** acrescentar ao seed `app/(painel)/layout.tsx` (menu, busca global, rodapé de só consulta, skip link) e à Capability Map uma linha "Navegação e busca global". Esconder "Acessos" é só cortesia de tela; a proteção continua na server action e na rota (AD-4).

## Sem lacuna encontrada

- Isolamento no servidor, resposta idêntica de nota inexistente e escopo obrigatório (AD-3) cobrem o princípio do UX.
- Somente leitura (AD-11) cobre FR-24 e a lista de proibições do UX.
- Ausência de polling (AD-7) e de cadastro aberto (AD-10) batem com o UX.
- Fuso de Brasília (AD-9) e normalização de chave e CNPJ (Consistency Conventions) batem com o UX.

# Revisão pela rubrica: ARCHITECTURE-SPINE.md (painel-nfe-bmad)

Revisor: rubric walker (good-spine checklist do `bmad-architecture`), contexto limpo, sem leitura do `.memlog.md`.
Fontes conferidas: PRD e addendum, EXPERIENCE.md, contrato da API simulada, `proxy.ts`, `lib/supabase/*`, `lib/nfe-simulada/http.ts`, `app/auth/confirm/route.ts`, `package.json`, `next.config.ts`, `vitest.config.ts`, docs do Next 16 em `node_modules/next/dist/docs/` e versões no registro npm (consulta em 2026-12-09).

## Veredito

O spine acerta o paradigma, o isolamento num ponto só e as derivações no domínio, mas ainda não está pronto para virar épicos: a regra que sustenta "números batem" (FR-8, SM-1) não garante o mesmo instante, AD-1 contradiz o código existente, e o envelope operacional (ambientes, segredos, implantação, operação) está quase silencioso.

## Placar do checklist

| Critério | Resultado |
| --- | --- |
| Fixa os pontos reais de divergência e não perde nenhum | Parcial: faltam snapshot do Resumo, paginação, rotas de Lista e Busca, teste de isolamento, parâmetros de negócio |
| Cada Rule é aplicável e previne o que declara | Parcial: AD-1 inaplicável como escrita; AD-6 e AD-7 não previnem a divergência declarada; AD-8 não tem os dados para "em aberto" |
| Nada no Deferred deixa duas unidades divergirem | Parcial: o item do CNPJ alfanumérico diverge do UX |
| Tecnologia verificada e atual | Sim, com ressalvas menores (TypeScript 7 e eslint-config-next fora do Deferred) |
| Ratifica o brownfield | Parcial: AD-1 contra `app/auth`, `app/api/simulada`, `components/*-form.tsx`; `proxy.ts` falha aberto e não foi tratado |
| Cobre FR-1 a FR-24 | Quase: todos mapeados; FR-3 (teste) e FR-8 (mesmo instante) sem regra que os sustente |
| Toda dimensão decidida, adiada ou em aberto | Não: ambientes, segredos, migrações, bootstrap do admin, e-mail transacional e rede até a API real estão silenciosos |

## Crítico

### C1. "Mesmo instante" entre total e Lista não é garantido (AD-6, AD-7)

- **Onde:** AD-6 (Rule), AD-7 (Rule), linha "Resumo e Lista" do Capability Map.
- **Problema:** FR-8 exige que a Lista venha "do mesmo instante de consulta do total que a originou" e que o tamanho seja igual ao número clicado, sempre. AD-6 só fixa "o mesmo objeto de filtro", que é o mesmo pedido, não o mesmo dado. Clicar no total é outra requisição, e a Lista refaz a leitura. Quem garantiria o mesmo conjunto seria o cache de AD-7, mas a doc do Next 16 instalada (`01-directives/use-cache.md`, "Runtime caching considerations") diz que, com o handler padrão em memória, em serverless "cache entries typically don't persist across requests". Com produção na Vercel (o próprio Structural Seed), a Lista quase sempre relê a API, e uma nota emitida entre os dois cliques quebra SM-1 sem erro de ninguém, exatamente o cenário do addendum H. Além disso, o spine não diz onde `consultadoEm` é carimbado: se for no serviço, a tela mostra "agora" sobre dado em cache de minutos atrás.
- **Correção:** acrescentar ao AD-6 uma regra de snapshot. Exemplo: o conjunto do Resumo é gravado com chave `(escopo, filtro, consultadoEm)` num armazenamento que sobrevive entre requisições (`'use cache: remote'` ou tabela efêmera no Supabase, com prazo curto); a URL da Lista carrega `consultadoEm`; a Lista lê o mesmo snapshot; se ele expirou, a Lista refaz a consulta, mostra o novo horário e o novo N, e avisa que o número mudou desde HH:MM, em vez de exibir um tamanho diferente do clicado. Fixar que `consultadoEm` é carimbado dentro da mesma função que busca os dados (dentro do escopo cacheado), nunca depois.

## Alto

### H1. AD-1 contradiz o código existente e não tem como ser aplicado

- **Onde:** AD-1 (Rule); Conventions "Datas", "Chave", "Valores".
- **Problema:** a regra vale para "código em `app/` e `components/`", mas hoje `app/api/simulada/v1/*` importa `lib/nfe-simulada`, `app/auth/confirm/route.ts` importa `lib/supabase/server`, e `components/login-form.tsx` e afins usam `lib/supabase/client`. Ao mesmo tempo, as Conventions mandam a UI formatar data "pelo helper de domínio" e a busca precisa conferir o dígito da chave sem chamar a API, mas AD-1 só libera tipos de `lib/painel/dominio`. Duas equipes lendo a mesma regra vão escolher caminhos diferentes (reexportar helpers pelos serviços, ou importar o domínio direto). Nada no spine diz como a regra é verificada.
- **Correção:** reescrever o escopo como `app/(painel)/**` e `components/painel/**`; permitir importar funções puras de `lib/painel/dominio` (que não depende de nada); proibir `lib/painel/adaptador-http`, `lib/nfe-simulada` e o cliente admin do Supabase. Tornar aplicável com `no-restricted-imports` (ou `eslint-plugin-boundaries`) em `eslint.config.mjs`, para `pnpm lint` acusar a violação.

### H2. A API simulada fica pública em produção e fura o isolamento (AD-2, AD-3, `proxy.ts`)

- **Onde:** AD-2 (padrão de `NFE_API_URL` na própria origem), tabela de camadas ("intocado pelo painel"), Structural Seed.
- **Problema:** o matcher de `proxy.ts` exclui `api/simulada`, e as rotas não exigem login. Como a V1 roda sobre a simulada (PRD §6.1), qualquer usuário, ou qualquer pessoa, chama `/api/simulada/v1/nfe?cnpj=<outra empresa>` ou baixa `/nfe/{chave}/xml` direto do navegador. Isso viola FR-3 ("o navegador nunca fala com ela"; "nenhum caminho... download direto") e o addendum E ("A rota simulada não fica exposta em produção"). O spine não decide o destino dessas rotas fora do ambiente local.
- **Correção:** novo AD (ou item no AD-2): fora de `pnpm dev`, as rotas simuladas exigem um segredo de servidor (cabeçalho com `NFE_API_TOKEN`, que o adaptador já enviaria para a API real) ou ficam desligadas por variável; o teste de isolamento (H3) cobre também o acesso direto à rota.

### H3. O teste de isolamento exigido pelo PRD não tem regra

- **Onde:** AD-3; Conventions "Testes".
- **Problema:** FR-3 e §5 exigem um teste automatizado que prove que o usuário da empresa A não obtém nota de B "por nenhum caminho", rodando a cada build (SM-4). A convenção de testes cobre só domínio e adaptador. `escopoDoUsuario()` depende de sessão e Supabase, então sem uma regra de injeção cada épico vai testar (ou não testar) de um jeito. É o requisito que o PRD chama de inegociável.
- **Correção:** acrescentar ao AD-3: serviços recebem `FonteNfe` e o resolvedor de escopo por parâmetro (ou fábrica), e existe um `isolamento.test.ts` em `lib/painel/servicos/` com uma `FonteNfe` falsa que registra chamadas e falha se receber CNPJ fora do escopo, cobrindo ficha, link permanente, XML, DANFE, busca por chave, número e destinatário, Lista, Resumo e Fila. Esse teste entra em `pnpm test`, que já é o portão de verificação.

### H4. A Fila não tem os dados de que precisa para decidir "em aberto" e "provável reenvio" (AD-8 contra AD-5)

- **Onde:** AD-8 (Rule), AD-5.
- **Problema:** AD-8 manda listar só notas rejeitadas e em processamento. Mas "rejeição resolvida" exige saber que o reenvio foi autorizado (a listagem só traz a chave em `reenviadaComo`), e o critério do provável reenvio (addendum C: mesma série e número, ou mesmo destinatário e valor) exige as notas autorizadas da mesma empresa. Com entradas diferentes, a Fila e o Resumo (que lê a listagem completa) aplicam a mesma função de AD-5 e chegam a respostas diferentes para a mesma nota, exatamente a divergência que AD-5 diz evitar.
- **Correção:** fixar no AD-5 a assinatura das derivações sobre um conjunto (rejeitadas mais candidatas a reenvio) e no AD-8 que a Fila lê a listagem completa da janela (todas as situações) ou, no mínimo, as autorizadas da janela, antes de classificar. O detalhe por nota continua só para código, motivo e data do evento.

### H5. Paginação, rotas de Lista e Busca e formato do filtro na URL não estão fixados

- **Onde:** Conventions "Rotas"; AD-6; AD-9.
- **Problema:** as Conventions fixam Ficha, Fila, Resumo e Acessos, mas não a Lista (UX: `/notas?...`), a Busca (UX: `/busca?q=`) nem a rota de download. FR-6 exige empresas e período na URL, e AD-6 fala em "o mesmo objeto de filtro", mas não fixa a serialização. Pior: AD-9 obriga o adaptador a pedir um dia UTC a mais e cortar localmente, e a Lista de ocorrências é a união de várias situações (UX, nota 5), que o filtro `situacao` da API não aceita. Se um épico paginar pela API (`pagina`, `porPagina`) e outro paginar em memória, o "1 a 50 de N" diverge do total.
- **Correção:** acrescentar às Conventions: rotas `/notas?{filtro}` (Lista), `/busca?q=` (Busca) e `/notas/[chave]/xml|danfe` (download, route handler que passa pelo serviço da ficha); o filtro do painel é um tipo do domínio com `serializar`/`ler` únicos usados por Resumo e Lista; a paginação da API só é usada dentro do adaptador para esgotar páginas, e a paginação da tela é sempre em memória sobre o conjunto já filtrado em Brasília.

### H6. Envelope operacional quase silencioso

- **Onde:** Structural Seed (diagrama de implantação), Conventions "Config", Deferred "Observabilidade...".
- **Problema:** a única decisão é "Produção [ASSUMPTION] Vercel". Ficam sem decisão, adiamento ou pergunta:
  - **Ambientes:** o diagrama liga `pnpm dev` e produção ao mesmo Supabase, ou seja, quem desenvolve mexe em usuários e vínculos reais. Não há preview nem homologação, e o piloto (PRD §9) não tem ambiente nomeado.
  - **Segredos:** onde vivem `SUPABASE_SECRET_KEY` e a credencial da API real (env da Vercel por ambiente?), quem tem acesso e como rotaciona; `.env.example` hoje não lista `NFE_API_URL` nem `SUPABASE_SECRET_KEY`.
  - **Migrações:** AD-4 manda tudo para `supabase/migrations/`, mas não diz com que ferramenta nem quem aplica em produção (a Supabase CLI não está no repo).
  - **Bootstrap:** com cadastro desligado e convite só por admin, não há caminho para o primeiro admin.
  - **E-mail transacional:** convite e "esqueci a senha" dependem do SMTP do Supabase, que tem limite baixo de envio; SMTP próprio e URLs de redirecionamento por ambiente não estão decididos.
  - **Rede até a API real:** se a API do Grupo Skill exigir lista de IPs ou VPN, a Vercel (IP dinâmico) não serve; isso pesa junto com A4.
  - **Região e dados pessoais:** região de Vercel e Supabase (PRD §5, CPF de destinatário) não aparece.
- **Correção:** acrescentar uma seção curta "Ambientes e operação" com: dois projetos Supabase (dev e produção) e um terceiro para o piloto se necessário; segredos só em env server-only do provedor, por ambiente, com `.env.example` completo e sem valores; migrações aplicadas pela Supabase CLI por quem tem acesso à produção; migração-semente que promove o primeiro admin; SMTP próprio antes do piloto. O que não puder ser decidido agora (rede até a API real, região) vira pergunta aberta com o gatilho de revisão (A4, A8).

## Médio

### M1. `proxy.ts` falha aberto sem variáveis de ambiente

- **Onde:** AD-10.
- **Problema:** `lib/supabase/proxy.ts` devolve a resposta sem checar sessão quando `hasEnvVars` é falso. Um deploy sem as variáveis libera todas as rotas. AD-10 ratifica o proxy sem tratar isso.
- **Correção:** AD-10 passa a dizer que, sem configuração do Supabase, o proxy recusa (fora de `pnpm dev`), e que o build falha se as variáveis obrigatórias faltarem.

### M2. `?next=` sem validação abre redirecionamento externo

- **Onde:** AD-10 ("agora com `?next=` preservado").
- **Problema:** `app/auth/confirm/route.ts` já faz `redirect(next)` com o valor cru da URL; estender `?next=` ao login sem regra multiplica o caminho para mandar o usuário a outro domínio depois do login.
- **Correção:** acrescentar à Rule: `next` só aceita caminho relativo da própria origem (começa com `/` e não com `//`); qualquer outro valor vira `/`. Uma função única no domínio ou em `lib/` usada pelo proxy, pelo login e pelo confirm.

### M3. Padrão de `NFE_API_URL` "a própria origem" não existe dentro do escopo cacheado

- **Onde:** AD-2, AD-7.
- **Problema:** a função com `'use cache'` não pode ler `headers()` (doc do `use cache`, "Constraints"), então não sabe qual é "a própria origem". Cada épico vai improvisar (`VERCEL_URL`, `localhost`, cabeçalho repassado), e em preview com proteção de deploy a chamada ao próprio domínio falha.
- **Correção:** `NFE_API_URL` obrigatório em todo ambiente, lido só no adaptador, com `http://localhost:3000/api/simulada/v1` no `.env.example`; sem valor, o adaptador lança erro de configuração no boot.

### M4. `import "server-only"` sem pacote e sem plano para o vitest

- **Onde:** AD-1 ("Serviços começam com `import "server-only"`"), Conventions "Testes".
- **Problema:** o pacote não está em `package.json`. O Next resolve internamente, mas o vitest não: os testes de serviço (H3) vão falhar ao importar. Cada épico vai contornar de um jeito.
- **Correção:** fixar `server-only` como dependência e um alias em `vitest.config.ts` para um módulo vazio nos testes.

### M5. Parâmetros de negócio sem dono: janela da Fila, limite de processamento, origem da idade

- **Onde:** AD-8 ("configurável"), AD-5 ("idade da pendência... desde o evento de rejeição"), Conventions "Config".
- **Problema:** a janela de 30 dias (P10) e o limite de "presa em processamento" (A12, FR-19) são usados pela Fila e pelas ocorrências do Resumo (FR-7), mas o spine não diz onde ficam (env, tabela, constante). O limite nem aparece. A idade de nota em processamento não tem origem definida (o UX já levantou isso).
- **Correção:** fixar um único módulo de configuração de negócio (por exemplo `lib/painel/dominio/parametros.ts`, com valores padrão e leitura opcional de env) usado por Fila e Resumo; a idade de nota em processamento conta da data do evento de envio, ou da emissão quando não houver evento.

### M6. Quem cria `perfis` e quem preenche `empresas` não está fixado

- **Onde:** AD-4.
- **Problema:** a linha de `perfis` pode nascer por trigger em `auth.users` ou pela server action de convite; as empresas vêm "da rota `/empresas`", mas não se diz quando (importação manual pelo admin, sincronização a cada abertura de Acessos, seed). Os épicos de Acesso e de Entrada podem escolher caminhos incompatíveis.
- **Correção:** fixar um dono para cada: por exemplo, a server action de convite cria `perfis` na mesma operação (sem trigger), e um botão "importar empresas" em Acessos faz upsert a partir de `FonteNfe.empresas()`, sem apagar apelidos.

### M7. Chave com CNPJ alfanumérico: o Deferred contradiz o UX e a simulada

- **Onde:** Deferred "Regra do dígito com CNPJ alfanumérico".
- **Problema:** o spine diz que o domínio aceita o formato e confere o dígito "pela regra vigente"; o EXPERIENCE.md (R2) diz que, até a nota técnica, a busca recusa essas chaves com "chave inválida". Além disso, a simulada limpa tudo que não é dígito no filtro `chave` (`lib/nfe-simulada/http.ts`), então a chave com letras chega mutilada. Domínio e tela vão divergir.
- **Correção:** escolher uma regra e registrar nos dois spines. Sugestão: aceitar o formato, calcular o dígito com a conversão de caractere usada no CNPJ alfanumérico (valor ASCII menos 48) e, até R2, consultar a API mesmo quando esse dígito falhar para chave com letras; o adaptador nunca normaliza letras.

### M8. A credencial da API real (A4) muda a assinatura da porta e a chave do cache

- **Onde:** AD-2 (`[ASSUMPTION]` da credencial), AD-7, Deferred.
- **Problema:** se o token for por empresa (A4), o adaptador precisa da credencial por CNPJ, e uma chamada com vários CNPJs vira várias chamadas. Isso afeta AD-6, AD-7 e AD-8. A4 é bloqueio declarado no PRD e não está no Deferred.
- **Correção:** acrescentar ao Deferred, com gatilho A4, e fixar já que a credencial é resolvida dentro do adaptador a partir do CNPJ (nunca passada pela UI nem pelos serviços), para que a troca não toque a porta.

### M9. AD-7 promete desempenho que a implantação escolhida não entrega

- **Onde:** AD-7, Structural Seed.
- **Problema:** além do efeito em C1, o cache em memória em serverless quase não acerta, então "cache curto" não reduz chamadas à API real nem latência no consolidado (risco A8). O spine liga produção à Vercel sem decidir o handler.
- **Correção:** decidir entre `'use cache: remote'` (com custo) ou aceitar sem cache efetivo no piloto, e registrar no Deferred com gatilho A8.

### M10. `ErroFonte.nao_encontrada` colide com o estado do arquivo

- **Onde:** AD-12, AD-5 (estado do arquivo).
- **Problema:** a simulada devolve 404 para XML ou DANFE indisponível. Pela regra, isso vira `nao_encontrada`, que a UI mapeia para "Nota não encontrada.", em vez do estado "indisponível" exigido por FR-17.
- **Correção:** o serviço consulta o estado do arquivo (AD-5) antes de pedir o arquivo e nunca chama a rota de arquivo quando o estado não é "disponível"; um 404 de arquivo vira `indisponivel`, não `nao_encontrada`.

### M11. Classificação do termo de busca fora do AD-5

- **Onde:** AD-5.
- **Problema:** FR-10 identifica o tipo do termo (número, chave, CNPJ, CPF, nome) pelo formato. Essa regra é usada pelo campo (mensagem de chave inválida sem chamar a API) e pelo serviço de busca, mas não está na lista de derivações únicas.
- **Correção:** acrescentar "classificação do termo de busca" à lista do AD-5.

## Baixo

- **L1. Rota da ficha diverge do UX.** Spine usa `/notas/[chave]`, o EXPERIENCE.md usa `/nota/[chave]` (marcado como suposição). Correção: registrar que o spine prevalece e pedir a atualização do EXPERIENCE.md; decidir também se `/fila` existe como alias.
- **L2. Versões fora do Deferred.** TypeScript 7.0.2 já é o atual no npm e não aparece no Deferred; `eslint-config-next` está em 15.3.1 com Next 16.4.6. Correção: acrescentar os dois ao item de upgrade.
- **L3. Stack com versão exata, `package.json` com intervalo.** `react ^19.0.0`, `tailwindcss ^3.4.1`, `vitest ^3.2.7` deixam o lockfile decidir. Correção: fixar as versões do Stack no `package.json` ou dizer que o lockfile é a fonte.
- **L4. Sobras do template.** `app/protected`, `components/tutorial`, `deploy-button`, `hero` e `twitter-image` não aparecem no tree nem numa regra de remoção; AD-10 só tira o cadastro. Correção: uma linha dizendo que saem no primeiro épico.
- **L5. Vínculo por raiz não acompanha filial nova.** A tabela `vinculos` é por CNPJ; vincular "a raiz" grava as filiais existentes. Correção: registrar como comportamento esperado ou acrescentar vínculo por raiz ao modelo.

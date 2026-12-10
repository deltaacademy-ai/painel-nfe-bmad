---
status: final
stepsCompleted: [1, 2, 3]
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-painel-nfe-bmad-2026-12-02/prd.md
  - _bmad-output/planning-artifacts/prds/prd-painel-nfe-bmad-2026-12-02/addendum.md
  - _bmad-output/planning-artifacts/ux-designs/ux-painel-nfe-bmad-2026-12-09/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-painel-nfe-bmad-2026-12-09/EXPERIENCE.md
  - _bmad-output/planning-artifacts/architecture/architecture-painel-nfe-bmad-2026-12-09/ARCHITECTURE-SPINE.md
  - _bmad-output/planning-artifacts/architecture/architecture-painel-nfe-bmad-2026-12-09/.memlog.md
  - _bmad-output/planning-artifacts/architecture/architecture-painel-nfe-bmad-2026-12-09/reviews/review-rubric.md
  - _bmad-output/planning-artifacts/architecture/architecture-painel-nfe-bmad-2026-12-09/reviews/review-adversario.md
  - _bmad-output/planning-artifacts/architecture/architecture-painel-nfe-bmad-2026-12-09/reviews/reconcile-api.md
destino: github-issues (repo deltaacademy-ai/painel-nfe-bmad, épico = milestone, história = issue)
---

# painel-nfe-bmad - Epic Breakdown

## Overview

Este documento reúne o detalhamento de épicos e histórias de painel-nfe-bmad, decompondo os requisitos do PRD, do contrato de UX (DESIGN.md e EXPERIENCE.md) e da arquitetura (spine, memlog e dívida da revisão) em histórias implementáveis.

Regras de leitura do inventário:

- Onde o `.memlog.md` da arquitetura (entradas 22 a 30) conflita com o spine, vale o memlog, e o item vem marcado "(memlog 22)", "(memlog 23)" e assim por diante.
- As rotas seguem o contrato de UX (EXPERIENCE.md), não as suposições do spine.
- O spine está em status draft. Os achados críticos e altos da revisão seguem abertos e entram como requisitos (grupo "Dívida da revisão de arquitetura").
- O projeto é brownfield: Next.js 16 App Router, `proxy.ts`, Supabase Auth via `@supabase/ssr`, `lib/nfe-simulada`, shadcn/ui e vitest já existem. Não há starter template a instalar.
- Só dados sintéticos em código, teste, fixture e prompt.

## Requirements Inventory

### Functional Requirements

Fonte: PRD §4. Os IDs são os do PRD. `[SUPOSIÇÃO]` e `[CONFIRMADO]` seguem a convenção do PRD.

**Acesso e vínculos (PRD §4.1)**

FR-1: Entrada só por convite [SUPOSIÇÃO]. O admin convida por e-mail com papel admin ou leitor, a pessoa define a senha pelo link do convite, a tela de entrada não oferece cadastro, criar conta sem convite válido falha e convite usado ou expirado não abre conta.

FR-2: Vínculo usuário e empresa. O admin vincula e desvincula usuários a empresas [SUPOSIÇÃO: pode vincular todas as empresas de uma raiz de uma vez]. Usuário sem vínculo entra e vê aviso de que não tem empresas liberadas, sem nenhuma nota. Desvincular tira o acesso na próxima consulta.

FR-3: Isolamento entre empresas. Todo resumo, lista, busca, ficha, link permanente e download devolve só notas de empresas vinculadas ao usuário. Teste automatizado prova que o usuário da empresa A não obtém nota da B por nenhum caminho. Nota de empresa não vinculada tem a mesma resposta de nota inexistente. A API de notas é chamada só pelo servidor. O painel nunca chama a API sem lista de CNPJs, e usuário sem vínculo não gera chamada.

FR-4: Desativar usuário [SUPOSIÇÃO]. O admin desativa um usuário, que perde o acesso na próxima requisição mesmo com sessão ativa.

FR-5: Apelido da empresa [SUPOSIÇÃO]. O admin define um apelido curto por empresa. Listas e fila mostram o apelido, a ficha mostra a razão social, e empresa sem apelido aparece com a razão social, sem célula vazia.

**Resumo por situação (PRD §4.2)**

FR-6: Escolher empresas e período. Padrão: todas as empresas do usuário e período "hoje". Atalhos ontem, últimos 7 dias e mês corrente, mais intervalo livre. Usuário com uma empresa só não vê o seletor. Empresas e período ficam na URL. O período é contado no horário de Brasília (uma nota das 23h50 locais conta naquele dia, mesmo com emissão em UTC).

FR-7: Totais por situação e por empresa. O resumo mostra o total de cada situação e a mesma quebra por empresa, com rejeitadas separadas em "em aberto" e "resolvidas" (resolvida não conta como pendência). Canceladas e denegadas têm visual próprio. Cada empresa mostra o número de ocorrências do período (rejeições, cancelamentos e notas em processamento acima do limite), clicável, e a lista aberta tem o mesmo tamanho do número. Empresa sem ocorrência mostra zero e não some. [SUPOSIÇÃO: valor em reais nos totais se a API real trouxer.]

FR-8: Do total à lista. Clicar num total abre a lista das notas que ele conta, paginada, da emissão mais recente para a mais antiga, com apelido, série, número, destinatário, situação e data de emissão. Relaxado (memlog 23): de "garantir" para "avisar". A lista aberta recebe o total clicado e o `consultadoEm` de origem e avisa que os números mudaram desde a consulta quando o tamanho atual diferir.

FR-9: Dado datado e atualização sob demanda. Resumo e listas mostram "consultado às HH:MM" e um botão de atualizar. O painel não consulta a API sozinho em intervalos. Atualizar refaz a consulta (memlog 23) e muda a hora exibida.

**Busca (PRD §4.3)**

FR-10: Campo único de busca. O usuário digita número, chave, nome do destinatário, CNPJ ou CPF, e o painel identifica o tipo pelo formato. Nome é achado sem diferença de acento e de caixa, CNPJ e CPF com ou sem pontuação, e a busca cobre só as empresas vinculadas. [SUPOSIÇÃO: a busca não usa o período do resumo e cobre a janela máxima de consulta da API.]

FR-11: Busca por chave formatada [CONFIRMADO]. A chave colada com pontos, espaços ou quebras encontra a mesma nota que a chave pura. O painel confere o dígito verificador antes de consultar, e chave com dígito errado não gera consulta e mostra "chave inválida, confira os dígitos". A conferência é local, sem enviar a chave a terceiros.

FR-12: Chave com CNPJ alfanumérico. Chave válida com letras nas posições do CNPJ do emitente não é recusada como inválida. A regra do dígito depende da nota técnica oficial (R2, em aberto).

FR-13: Resultados da busca. Ordenados pela emissão mais recente, com apelido, série, número, destinatário, valor [SUPOSIÇÃO: se a API trouxer], situação e data. Número que existe em duas empresas aparece como duas notas, distinguidas por apelido e série. Busca sem resultado diz em quantas empresas procurou. A tecla "/" põe o cursor no campo de busca [SUPOSIÇÃO].

**Ficha da nota (PRD §4.4)**

FR-14: Dados principais. A ficha mostra razão social e CNPJ do emitente, destinatário, série, número, chave, data de emissão, valor [SUPOSIÇÃO: se a API trouxer] e situação. A chave é copiada com um clique. Série, número, UF do emitente e CNPJ do emitente saem da chave [CONFIRMADO] mesmo que a API não os devolva.

FR-15: Linha do tempo de eventos. Eventos em ordem cronológica com data e hora. Nota cancelada mostra o evento de cancelamento. Nota rejeitada mostra código e motivo exatamente como vieram da SEFAZ, sem dica de correção [SUPOSIÇÃO: a API real traz]. [SUPOSIÇÃO: protocolo por evento se a API real trouxer (A13); carta de correção e inutilização como eventos (A11).]

FR-16: Reenvios ligados. Quando a nota é uma rejeição reenviada, ou o reenvio de uma rejeição, a ficha mostra a outra ponta com link, nas duas fichas. Vínculo estimado aparece como "provável reenvio", nunca como certeza.

FR-17: Arquivos com estado explícito. XML e DANFE têm cada um o estado disponível, indisponível ou não se aplica. Disponível baixa com um clique. Indisponível ou não se aplica fica desabilitado com o motivo. Nenhum download termina em erro sem explicação. Download só para usuário autenticado e vinculado à empresa da nota. [SUPOSIÇÃO: o DANFE vem pronto da API; gerar a partir do XML fica fora da V1.]

FR-18: Link permanente. Endereço fixo da ficha baseado na chave. Quem abre sem sessão entra e volta à mesma ficha. Quem abre sem vínculo com a empresa vê a resposta de nota inexistente.

**Fila de atenção (PRD §4.5)**

FR-19: Conteúdo e ordem da fila. Lista rejeições em aberto e notas em processamento acima do limite, de todas as empresas do usuário, agrupadas por empresa, da mais antiga para a mais nova, com a idade de cada pendência, independente do período do resumo. Janela máxima [SUPOSIÇÃO: 30 dias] com aviso no rodapé de que pendências mais antigas não aparecem. Nota com evento de inutilização sai da fila [SUPOSIÇÃO: se a API trouxer]. Rejeição com reenvio autorizado informado pela API não aparece. [SUPOSIÇÃO: limite de "presa em processamento" configurável (A12).]

FR-20: Linha da fila. Cada linha mostra apelido da empresa, série, número, UF do emitente, código e motivo da rejeição [SUPOSIÇÃO: a API real traz (A3)] e dá acesso à ficha. Série, número e UF vêm da chave [CONFIRMADO].

FR-21: Saída da fila. A rejeição sai da fila quando o reenvio é autorizado e a API informa o vínculo, e passa a contar como resolvida, com link para a nota autorizada. Sem vínculo, a rejeição com provável reenvio continua num bloco separado no fim, "aguardando confirmação", com link para o provável reenvio [SUPOSIÇÃO: critério de estimativa no addendum C]. Provável reenvio nunca soma nas resolvidas.

FR-22: Fila vazia. Sem rejeição em aberto e sem provável reenvio mostra "dia limpo, nenhuma rejeição em aberto". Sem rejeição em aberto mas com prováveis reenvios mostra "nenhuma rejeição em aberto, N prováveis reenvios para conferir" e mantém o bloco visível.

FR-23: Tela inicial [SUPOSIÇÃO]. Todos os usuários começam pela fila de atenção, com o campo de busca no topo, pronto para digitar. A busca é acessível de qualquer tela.

**Só consulta (PRD §4.6)**

FR-24: Sem ação fiscal na interface. Nenhuma tela tem botão ou link para emitir, corrigir, reenviar, cancelar ou inutilizar nota. A ficha de rejeitada em aberto diz que correção e reenvio são feitos no emissor.

### NonFunctional Requirements

NFR-1: Isolamento por teste de build. O controle de acesso por empresa vale para toda rota, inclusive downloads e links permanentes, e é verificado por teste automatizado a cada build (PRD §5, FR-3, SM-4).

NFR-2: Sem cópia permanente das notas. O painel consulta a API no momento do uso e não mantém base própria de notas (PRD §5). O "cache curto" do PRD não vale: sem cache entre requisições na V1 (memlog 23). Volume e latência reais seguem em aberto (A8).

NFR-3: Sem consulta automática. Nenhuma tela consulta a API em intervalo (PRD §5, FR-9, EXPERIENCE Interaction Primitives).

NFR-4: Dados pessoais. CPF e nome de destinatário pessoa física só aparecem para usuário vinculado. Chave, CNPJ e CPF não são enviados a serviços de terceiros [SUPOSIÇÃO] (PRD §5, §6.2, FR-11). Exportação e download em lote ficam fora da V1 (PRD §6.2, §8.2).

NFR-5: Troca de API sem mudar telas. A V1 roda sobre o contrato simulado, e trocar para a API real não pode exigir mudança nas telas (PRD §5, EXPERIENCE Inspiration: nenhum texto de tela vem do contrato).

NFR-6: Plataforma web e celular. Busca, ficha e fila funcionam no celular. Só o resumo pode ser desktop na V1 (PRD §5, §4.2, §4.3, §4.4). Lista de notas também no celular [SUPOSIÇÃO do UX].

NFR-7: Ordem de carga do resumo. O resumo aparece antes da lista, e a lista carrega depois sem bloquear os totais (PRD §4.2, EXPERIENCE State Patterns).

NFR-8: Somente leitura para NF-e. O painel não emite, corrige, reenvia, cancela, inutiliza nem manifesta nota, e não dá dica de correção. Texto de SEFAZ vai literal (PRD §7, FR-15, FR-24).

NFR-9: Horário de Brasília e pt-BR. Toda data e hora exibida e todo recorte de período usam America/Sao_Paulo, e a interface é toda em pt-BR (PRD FR-6, A10; EXPERIENCE Foundation).

NFR-10: Confiança no número. Resolvida nunca conta como pendência, provável reenvio nunca soma nas resolvidas, e dado estimado ou datado é marcado como tal (PRD §1, SM-1, SM-C2; EXPERIENCE Números que batem).

NFR-11: Dados sintéticos. Nenhuma NF-e, CNPJ, chave, nome de pessoa ou de empresa real em código, teste, fixture ou prompt. Gerar com dígito verificador válido e nomes do tipo "Empresa Exemplo" (PRD §6.1, AGENTS.md).

NFR-12: Verificação antes de dar por pronto. Rodar `pnpm lint && pnpm type-check && pnpm test && pnpm build`. Não há CI, e `pnpm test` (vitest, só `**/*.test.ts`) não checa tipos (AGENTS.md, spine Consistency Conventions).

NFR-13: Toolchain. pnpm (nunca npm ou yarn), Node 22 ou mais novo (AGENTS.md, `engines`, `.nvmrc`).

NFR-14: Acessibilidade WCAG 2.2 AA em todas as telas, nos dois temas (EXPERIENCE Foundation e Accessibility Floor). Detalhe nos itens UX-DR.

NFR-15: Sem retenção e sem engajamento. Proibidos notificação, contador fora de lista, rolagem infinita, gráficos e "marcar como tratada" (PRD §7, §8.2, SM-C1; EXPERIENCE Anti-patterns).

### Additional Requirements

**Estrutura e fronteiras (arquitetura)**

AR-1: Estrutura em camadas, portas e adaptadores (AD-1). UI em `app/(painel)/` e `components/painel/`, serviços server-only em `lib/painel/servicos/`, domínio puro em `lib/painel/dominio/`, porta em `lib/painel/porta.ts`, adaptador em `lib/painel/adaptador-http/`, acesso a dados próprios em `lib/supabase/`. A UI não importa o adaptador nem `lib/nfe-simulada` e não faz `fetch` à API de NF-e. Ver AR-34 para a regra endurecida.

AR-2: Serviços começam com `import "server-only"` (AD-1). Adicionar `server-only` ao `package.json` e um alias em `vitest.config.ts` para um módulo vazio nos testes (review-rubric M4).

AR-3: Porta `FonteNfe` só com leitura (AD-2, AD-11). Métodos para listar notas, obter nota por chave com eventos, listar empresas, obter XML e obter DANFE. Todo método recebe o escopo do usuário como argumento obrigatório, com uma exceção aceita (memlog 28): `listarEmpresas` não recebe `Escopo`, só é chamada pelo serviço de sincronização depois de `exigirAdmin()` e tem teste que prova isso. Não há método de escrita.

AR-4: Adaptador HTTP é a única implementação de `FonteNfe` (AD-2). Chama a URL base de `NFE_API_URL`, converte o JSON em tipos do domínio e nenhum nome de campo do contrato passa dele para cima. Credencial da API real, quando existir, entra por env server-only dentro do adaptador e resolvida a partir do CNPJ, nunca pela UI nem pelos serviços [ASSUMPTION] (review-rubric M8).

AR-5: Variáveis de ambiente (memlog 22, AD-10). `NFE_API_URL` é obrigatória e absoluta, sem padrão de mesma origem, e a falta dela é erro de configuração na inicialização. Em dev vale `http://localhost:3000/api/simulada/v1`. `.env.example` lista `NFE_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY` (server-only), sem valores. Nada secreto com prefixo `NEXT_PUBLIC_`.

AR-6: API simulada desligada fora de desenvolvimento (memlog 22). As rotas de `app/api/simulada/v1/` respondem 404 quando `NODE_ENV` não é `development`. Consequência aceita: o deploy fica sem dados de NF-e até a API real existir.

**Isolamento e dados próprios**

AR-7: `escopoDoUsuario()` num ponto só (AD-3). Resolve a sessão, recusa perfil inativo e devolve os CNPJs vinculados. Toda leitura de NF-e passa por ele.

AR-8: Lista de CNPJs vazia (AD-3). O adaptador lança erro se a lista vier vazia, porque a API devolveria tudo. O serviço trata antes, com o estado "sem empresas liberadas" e sem chamar a API.

AR-9: Nota por chave, XML e DANFE (AD-3). O serviço extrai o CNPJ emitente da chave e confere com o escopo antes de chamar a API. Fora do escopo devolve o mesmo resultado de nota inexistente.

AR-10: Tabelas `perfis`, `empresas` e `vinculos` no Supabase com RLS ligado (AD-4). `perfis` (`user_id`, `papel` admin ou leitor, `ativo`), `empresas` (`cnpj`, `razao_social`, `uf`, `apelido`), `vinculos` (`user_id`, `cnpj`). O leitor lê só os próprios vínculos e as empresas vinculadas, e só o admin escreve.

AR-11: Migrações em `supabase/migrations/` (AD-4). Toda mudança de schema é migração versionada.

AR-12: Cliente administrativo do Supabase em `lib/supabase/admin.ts` (AD-4, reconcile-api R-22). Com `import "server-only"` e a chave secreta, importado só por server actions de Acessos. Convite e desativação usam a Admin API em server action que confere `papel = admin` no servidor.

AR-13: Empresas cadastradas no painel a partir da rota `/empresas` da API [ASSUMPTION] (AD-4, A5). Ver AR-36 para o dono único da escrita.

**Autenticação**

AR-14: Autenticação sem cadastro aberto (AD-10, FR-1). Supabase Auth com e-mail e senha, signup desligado no projeto e removidos `app/auth/sign-up`, `app/auth/sign-up-success`, o formulário e o link "Cadastrar".

AR-15: `proxy.ts` com `?next=` (AD-10). Sem sessão redireciona para `/auth/login` preservando caminho e query de destino em `next`, para o link permanente voltar à mesma ficha (FR-18). A exceção que libera `/` sem sessão sai. `/auth` deixa de ser liberado por prefixo e passa a lista de rotas públicas (reconcile-api R-21). Manter `/auth/login`.

AR-16: `/` vira a Fila (FR-23, memlog). A página inicial provisória do BMad (`app/page.tsx`) e `app/protected`, `components/tutorial`, `components/deploy-button.tsx`, `components/hero.tsx` e sobras do template saem no primeiro épico (review-rubric L4).

AR-17: Papel e ativo lidos de `perfis` no servidor a cada requisição, por `escopoDoUsuario()` (AD-10).

**Domínio e derivações**

AR-18: Módulo de derivações puras em `lib/painel/dominio/`, com teste vitest (AD-5). Funções: rejeição em aberto, resolvida e provável reenvio; ocorrência; estado do arquivo (disponível, indisponível, não se aplica) derivado da situação mais o booleano da API; idade da pendência desde o evento de rejeição; normalização e dígito verificador da chave, inclusive CNPJ alfanumérico; extração de UF, CNPJ, série e número da chave; formatação de data e hora em America/Sao_Paulo. UI e adaptador não reimplementam. Testes só com dados sintéticos.

AR-19: Situação no domínio (Consistency Conventions): `'autorizada' | 'rejeitada' | 'cancelada' | 'denegada' | 'em_processamento'`. "Em aberto" e "resolvida" são campo derivado, não situação.

AR-20: Convenções de dados. Nomes de domínio em pt-BR sem acento (`nota`, `situacao`, `escopo`, `consultadoEm`). Chave com 44 caracteres normalizados em todo o código, formatada só na UI. CNPJ com 14 caracteres normalizados, aceitando alfanumérico. Datas em ISO 8601 com offset. Valores como número em reais, formatados `pt-BR` só na UI.

AR-21: Mutação só por server action em `app/(painel)/**/actions.ts`, com checagem de papel no servidor (Consistency Conventions). As únicas ações que escrevem são as de Acessos (AD-11); "atualizar" é refazer a consulta da rota, sem escrita (memlog 23).

**Resumo, consulta e atualização**

AR-22: Resumo calculado pelo painel a partir da listagem completa (AD-6). Lê todas as páginas do escopo e do período e não usa `/nfe/resumo` (a rota não tem quebra por empresa nem aberta e resolvida). Abrir um total gera a Lista com o mesmo filtro. Todo conjunto devolvido pelos serviços carrega `consultadoEm` (ISO com offset).

AR-23: Sem cache entre requisições (memlog 23, substitui AD-7). Proibido `'use cache'`, `cacheTag` e `updateTag` nas leituras de NF-e. Só deduplicação dentro da mesma requisição com `React.cache`. "Atualizar" refaz a consulta da rota (`router.refresh` ou `revalidatePath`), sem tag.

AR-24: Aviso do FR-8 (memlog 23, substitui a garantia de AD-6). A Lista aberta por um total recebe o total clicado e o `consultadoEm` de origem na URL. Se o tamanho atual diferir, mostra aviso de que os números mudaram desde a consulta.

AR-25: Detalhe por nota na Fila (AD-8). Lista as notas rejeitadas e em processamento do escopo na janela, configurável com padrão de 30 dias (P10). Busca o detalhe de cada rejeitada em paralelo, com limite de concorrência fixo no serviço, para código, motivo, idade e vínculo. Linha sem detalhe volta marcada como parcial. A Fila não tem filtro de período [ASSUMPTION até A2 e A3].

AR-26: Período no fuso de Brasília (AD-9). O período do painel é calculado em America/Sao_Paulo, as datas trafegam em ISO 8601 com offset e a conversão para o recorte UTC da API acontece só no adaptador.

AR-27: Erros tipados (AD-12). O adaptador traduz qualquer falha (rede, timeout, 4xx, 5xx) para `ErroFonte` com `tipo` `indisponivel`, `invalido` ou `nao_encontrada`. A UI mapeia o tipo para o texto pt-BR do UX, sem stack, URL interna nem corpo da API.

AR-28: Logs no servidor mascaram CPF e CNPJ de destinatário (AD-12, PRD §5).

AR-29: Rotas conforme o UX (EXPERIENCE Information Architecture), valendo sobre o spine. Fila em `/` e `/fila`, Resumo em `/resumo?empresas=&de=&ate=`, Lista em `/notas?...`, Busca em `/busca?q=`, Ficha em `/nota/[chave]` (link permanente), Acessos em `/acessos`. Ver AR-35 para download e serialização do filtro.

AR-30: Testes e verificação. vitest com `**/*.test.ts` ao lado do módulo. Domínio e adaptador (contra a simulada) cobertos. Fixtures geradas como `lib/nfe-simulada/dados.ts` faz. Verificação por `pnpm lint && pnpm type-check && pnpm test && pnpm build`.

AR-31: Stack instalada ratificada (spine Stack). Next 16.4.6 com `cacheComponents`, React 19, TypeScript 5, `@supabase/ssr` 0.12.7, `@supabase/supabase-js` 2.120.0, Tailwind 3.4, shadcn/ui new-york neutral, vitest 3.2.x. Upgrade de vitest 5, Tailwind 4, Next 16.5 e TypeScript 7 fica fora da V1.

AR-32: Operação e ambientes adiados (memlog 24). Separação de ambientes, segredos por ambiente, primeiro admin, SMTP de convite, região e rede até a API real vão para Deferred. Não há história de deploy.

AR-33: Pendências em aberto que não bloqueiam épicos (Deferred do spine). Estratégia do Resumo em volume real (A8), detalhe por nota na Fila (A2, A3), origem de arquivos e valor (A1, A7), regra do dígito com CNPJ alfanumérico (R2), quem administra o acesso (P4).

**Dívida da revisão de arquitetura** (achados críticos e altos ainda abertos em `reviews/`; as histórias devem absorvê-los)

AR-34: AD-1 reescrito (review-rubric H1, review-adversario F9). Escopo `app/(painel)/**` e `components/painel/**`. Permitido importar funções puras de `lib/painel/dominio` (sem `server-only`, sem env, sem I/O, para poder ir ao cliente). Proibido importar `lib/painel/adaptador-http`, a porta, `lib/nfe-simulada` e o cliente admin do Supabase. Aplicar com `no-restricted-imports` em `eslint.config.mjs`, para `pnpm lint` acusar a violação. Formatação de exibição (data, hora, idade, chave, CNPJ, valor) é função de domínio chamada pela UI, e o serviço devolve dado bruto.

AR-35: Rotas e filtro fixados (review-rubric H5, review-adversario F11). Download em route handler `/nota/[chave]/xml` e `/nota/[chave]/danfe`, que passa pelo serviço da ficha. O filtro do painel é um tipo do domínio com `serializar` e `ler` únicos, usado por Resumo e Lista. A URL carrega datas absolutas (`de`, `ate` em `AAAA-MM-DD` de Brasília) e o atalho ("hoje") é resolvido uma vez por `resolverPeriodo(atalho, agora)`. A paginação da API só serve para esgotar páginas dentro do adaptador, e a da tela é em memória sobre o conjunto filtrado. A chave na URL é a normalizada, e a ficha redireciona chave formatada para ela.

AR-36: `Escopo` opaco (review-adversario F1, crítica). Tipo marcado do domínio com só `cnpjs`, construído apenas por `escopoDoUsuario()`. `FiltroNotas` não tem campo de CNPJ. Para restringir empresas, `restringirEscopo(escopo, pedidos)` devolve a interseção como novo `Escopo`, CNPJ fora do escopo some em silêncio e interseção vazia cai em "sem empresas liberadas". O adaptador manda para a API só `escopo.cnpjs`. Teste obrigatório: com escopo {A}, nenhum valor de `?empresas=` gera chamada com CNPJ diferente de A.

AR-37: `perfis` como fonte única de papel e ativo (review-adversario F2, crítica). Nunca ler papel de `user_metadata`, de claim do JWT nem do ban do Auth. Desativar é `update perfis set ativo = false` na mesma server action (ban no Auth é complemento). RLS identifica admin por `public.e_admin()` `security definer`, sem recursão e sem `user_metadata`. `perfis` nasce por trigger em `auth.users` com `papel = 'leitor'` e `ativo = false`, e o convite promove. Leitor não tem `update` em `perfis`. Admin não desativa a si nem rebaixa o último admin ativo. `perfis` ausente conta como inativo, e toda server action e route handler do painel começa por `escopoDoUsuario()`.

AR-38: Teste de isolamento injetável (review-rubric H3). Serviços recebem `FonteNfe` e o resolvedor de escopo por parâmetro ou fábrica. `lib/painel/servicos/isolamento.test.ts` usa uma `FonteNfe` falsa que registra chamadas e falha com CNPJ fora do escopo, cobrindo ficha, link permanente, XML, DANFE, busca por chave, número e destinatário, Lista, Resumo e Fila, e roda em `pnpm test`.

AR-39: Mesmo conjunto de rejeições na Fila e no Resumo (review-rubric H4, review-adversario F5). `classificarRejeicoes(rejeitadas, universo)` dona de três regras: resolvida exige que o último elo da cadeia de `reenviadaComo` esteja autorizada, elo desconhecido conta como em aberto, e provável reenvio só procura candidatas dentro do `universo`. A função nasce na história 2.2 com as duas primeiras regras e a 3.2 a estende com a terceira. Um único serviço, `universoDeReenvio(escopo, rejeitadas)`, monta o universo para Resumo, Lista e Fila. A Fila lê a listagem completa da janela, não só rejeitadas, e o detalhe serve só para código, motivo e data do evento. A listagem já traz `reenviadaComo`, então o detalhe só é buscado para rejeitadas sem vínculo (reconcile-api R-09, R-10).

AR-40: Filtros vazios da API simulada (reconcile-api R-01, R-02, críticos). `cnpj` e `chave` que ficam vazios depois do `replace(/\D/g, "")` fazem a API devolver tudo. O adaptador valida cada CNPJ do escopo contra o padrão aceito antes de montar a URL e lança `ErroFonte` `invalido`, descarta da resposta qualquer item cujo `cnpjEmitente` esteja fora do escopo (tratando como bug, com log sem PII) e só envia `chave` já validada (44 caracteres e dígito, no domínio), conferindo que todo item devolvido tem a mesma chave.

AR-41: `normalizarCnpj` único e restrições de dado (review-adversario F8, review-rubric M7). Função de domínio que remove pontuação, converte para maiúsculas e exige `^[0-9A-Z]{12}[0-9]{2}$`, usada por toda entrada de CNPJ. `vinculos.cnpj` e `empresas.cnpj` com `check` do mesmo padrão e `vinculos.cnpj` como chave estrangeira de `empresas.cnpj`. Vínculo sempre por CNPJ completo, e "vincular por raiz" é atalho de tela que expande para as empresas cadastradas no momento. O adaptador recusa CNPJ que não chegue idêntico à API, com teste de CNPJ alfanumérico. Até R2, aceitar o formato e conferir o dígito pela regra vigente, e consultar a API mesmo quando o dígito falhar em chave com letras; registrar a mesma regra no UX.

AR-42: Redirecionamento aberto em `?next=` (review-rubric M2, review-adversario F11). `next` só aceita caminho que começa com `/`, sem `//` nem `\`; qualquer outro valor vira `/`. Uma função única usada pelo proxy, pelo login e por `app/auth/confirm`. Mensagem de erro do Supabase não vai para a URL.

AR-43: Período e relógio (reconcile-api R-04, R-11, review-adversario F7). O adaptador pede um dia UTC a mais em cada ponta, lê todas as páginas, ignora o `total` da API e filtra por instante convertido para o intervalo de Brasília. Nenhuma função de domínio lê o relógio: toda derivação recebe `agora` explícito (o `consultadoEm` do conjunto), e existe `agora()` injetável com data de referência da simulada fixável para teste e demo. Origem da idade: rejeitada conta do evento `rejeicao` (o último por `dataHora`), em processamento do evento `envio` ou, sem evento, da `dataEmissao`, numa função só, `origemDaPendencia(nota)`. Janela da Fila (30 dias) e limite de processamento (A12) moram num módulo único de parâmetros de negócio, `lib/painel/dominio/parametros.ts`.

AR-44: Download com porta e route handler (reconcile-api R-05). `obterXml(escopo, chave)` e `obterDanfe(escopo, chave)` retornam `{ conteudo, tipoMidia, nomeArquivo }`, com tipo e nome vindos da API e sem cache. O serviço decide o estado do arquivo pela função de domínio antes de pedir o arquivo e nunca chama a rota quando o estado não é "disponível".

AR-45: Nota inexistente com forma única (review-adversario F10, review-rubric M10, reconcile-api R-16). Serviços por chave devolvem `ResultadoNota = encontrada | inexistente`. Chave inválida, fora do escopo e 404 da API viram `inexistente`, e ficha, link permanente e download respondem 404 com a mesma tela "Nota não encontrada". `ErroFonte` ganha `arquivo_ausente`, distinto de `nao_encontrada`, decidido pelo endpoint chamado, e o adaptador só classifica 404 como da API com `content-type: application/json` e campo `erro`. Chave citada dentro de uma nota (`reenvioDe`, `reenviadaComo`, provável reenvio) passa pelo filtro de escopo, e fora dele aparece só "reenvio em empresa não liberada", sem chave e sem link.

AR-46: Listagem do adaptador (reconcile-api R-13, R-14, R-15). `situacao` aceita um valor só, então o adaptador faz uma chamada por situação ou lista tudo na janela e filtra no painel (fixar uma). Fixar `porPagina=200`, validar `pagina >= 1`, terminar o laço quando o acumulado atinge `total` ou a página vem vazia, com limite máximo de páginas. Deduplicar por `chave`, reordenar no domínio (`dataEmissao`, depois `chave`) e devolver parcial se a contagem divergir do `total` da primeira página.

AR-47: Estado do arquivo por situação (reconcile-api R-17). Rejeitada e em processamento: XML e DANFE "não se aplica". Denegada: XML conforme o booleano e DANFE "não se aplica". Autorizada e cancelada: conforme o booleano, com falso igual a "indisponível". Testar cada linha com fixture. UF na ficha é a sigla derivada do código IBGE da chave (FR-14, mapa no domínio); na Fila e nas listas, a UF vem de `empresas` (reconcile-api R-06). Depois da 3.1 as duas coincidem nos dados simulados.

AR-48: Cabeçalhos sem cache HTTP (review-adversario F3, parte que sobrevive ao memlog 23). Toda resposta do painel com dado de nota, inclusive download, sai com `Cache-Control: private, no-store`. Nenhuma rota de `(painel)` usa `generateStaticParams` nem é pré-renderizada com dado de nota.

AR-49: `proxy.ts` falha fechado (review-rubric M1, reconcile-api R-19). Sem as variáveis do Supabase, fora de `pnpm dev`, o proxy recusa, e o build falha se as variáveis obrigatórias faltarem.

AR-50: Fila e conjuntos compostos (review-adversario F13). O serviço da Fila devolve todas as linhas de uma vez, `parcial` significa só "o detalhe falhou" e o esqueleto de carga é da tela inteira. Conjunto composto leva como `consultadoEm` o instante da leitura mais antiga, e quando listagem e detalhe discordam da situação, vale o detalhe.

AR-51: Dono único das empresas e do nome curto (review-rubric M6, review-adversario F14, nível médio). `empresas` é escrita só pela server action "sincronizar empresas" em Acessos (upsert de `razao_social` e `uf` a partir da API, sem tocar `apelido`), e migração não insere empresa. `perfis` nasce só pelo trigger de AR-37. `apelido` vazio é gravado como `null`, e `nomeCurtoDaEmpresa(empresa)` é função de domínio única para o fallback do FR-5.

AR-52: Dados simulados a corrigir ou fixturizar (addendum I, reconcile-api R-06, R-12, R-04). Gerador com `cUF` fixa em 28 apesar de empresas em SE, SP e BA. Nenhuma nota em processamento nos dados (FR-19 e A12 sem exercício). Nenhum provável reenvio sem vínculo. Nenhuma nota entre 21h e 23h59 de Brasília (fixture com emissão às 02:30Z). Dados terminam em 01/12/2026, então "hoje" volta vazio. Corrigir o gerador ou montar fixtures próprias nos testes.

Situação dos achados que a revisão deixou abertos e as decisões do memlog já resolvem, sem requisito novo: C1 e F6 (mesmo instante, vira aviso, memlog 23), H2 e F4 (simulada pública, memlog 22), M3 e R-03 (`NFE_API_URL`, memlog 22), M9 e F12 (cache e tag, memlog 23) e H6 (operação, memlog 24).

### UX Design Requirements

Fonte: `DESIGN.md` (D) e `EXPERIENCE.md` (E). Os spines prevalecem sobre os mocks em `mockups/`.

**Tokens e fundação**

UX-DR-1: Tokens de situação em tema claro como variáveis CSS em `app/globals.css` (D Colors). Pares fundo, texto e borda para autorizada, rejeitada em aberto, rejeitada resolvida, cancelada, denegada e em processamento, mais `provavel-reenvio-*`, com os hex do frontmatter do DESIGN.md. Contraste do texto do selo 4,5:1 e da borda 3:1.

UX-DR-2: Os mesmos tokens no tema escuro (sufixo `-dark`), pelo mecanismo do `globals.css` e `next-themes` (D Colors). Não redefinir os tokens neutros herdados do shadcn.

UX-DR-3: Papéis tipográficos (D Typography). `page-title` 24/32, `section-title` 18/28, `body` 14/20, `label-small` 12/16, `total` 30/36 e `chave` em monoespaçada do sistema 13/20. Todo número comparável (totais, contagens, valores, idade) com `tabular-nums`.

UX-DR-4: Tokens de espaço e forma (D Layout, Shapes). Linha desktop 44 px, cartão mobile mínimo 64 px, alvo de toque 44 px, margem lateral mobile 16 px, largura máxima de conteúdo 1152 px, raio `lg` nos cartões e `md` em botões, campos e selos (selo não é pílula). Sem sombra como hierarquia.

UX-DR-5: Instalar os componentes shadcn que faltam: `table`, `sheet`, `dialog`, `select`, `skeleton` e `tabs` (E Foundation).

UX-DR-6: Tema claro e escuro por `next-themes` com padrão do sistema, seletor de tema no menu do usuário (E Foundation, Information Architecture).

**Componentes**

UX-DR-7: Selo de situação (`situacao-badge`) com seis variantes: autorizada (`circle-check`), rejeitada em aberto (`circle-alert`), rejeitada resolvida (`check-check`), cancelada (`ban`), denegada (`shield-x`) e em processamento (`loader` estático). Ícone lucide de 14 px com `aria-hidden`, rótulo de texto sempre presente ("rejeitada em aberto", "rejeitada resolvida"), borda de 1 px, não interativo, um selo por nota. Rejeitada em aberto tem o maior peso visual, cancelada é neutra (D Components, E Component Patterns).

UX-DR-8: Etiqueta de provável reenvio (`etiqueta-provavel-reenvio`). Contorno tracejado, fundo da página, rótulo "provável reenvio" em itálico, ícone `circle-dashed`, tokens neutros sem matiz. Nunca substitui o selo da nota nem ganha visual de resolvida (D Components, SM-C2).

UX-DR-9: Linha da fila em tabela (`linha-fila`). Colunas: série e número, selo, UF, código e motivo (quebra de linha, sem corte; vazio com rótulo acessível "sem código" em nota em processamento), idade, seta para a ficha. Hover em `muted`, foco com anel de 2 px, link no número da nota como alvo principal e linha inteira clicável (D Components, E Component Patterns).

UX-DR-10: Cartão de nota no celular (`cartao-nota`), mesmos campos e ordem da linha de tabela. Primeira linha: apelido à esquerda e selo à direita (apelido omitido dentro de grupo da Fila). Segunda: "série / número" e data. Terceira: destinatário, ou código e motivo na fila, e valor quando houver. Idade no canto inferior direito na Fila. O cartão inteiro é o alvo de toque.

UX-DR-11: Cabeçalho da Fila (`fila-cabecalho`) com o número de rejeições em aberto (SM-3), que é a soma exata das linhas "rejeitada em aberto", sem nota em processamento nem bloco "aguardando confirmação". Exemplo de texto: "2 rejeições em aberto" (D Components, E Número da Fila).

UX-DR-12: Grupo de empresa na Fila. Título com apelido (ou razão social, FR-5) e "N pendências", em `section-title`. Grupos e linhas da pendência mais antiga para a mais recente, e a posição do grupo é a da sua pendência mais antiga.

UX-DR-13: Bloco "aguardando confirmação" no fim da Fila, separado dos grupos. Colunas empresa, série e número, idade (desde o evento de rejeição) e link para o "provável reenvio". Nunca soma em resolvidas e continua visível sem rejeição em aberto.

UX-DR-14: Rodapé da janela da Fila: "A fila mostra os últimos 30 dias. Pendências mais antigas não aparecem aqui." com o valor da janela lido da configuração.

UX-DR-15: Campo de busca no topo de todas as telas. Campo único, envia com Enter, sem consulta a cada tecla. A tecla "/" foca o campo, exceto dentro de campo de texto. No desktop o foco vai ao campo ao abrir a Fila, no celular não. Colar chave normaliza pontos, espaços e quebras. Dígito errado mostra "chave inválida, confira os dígitos" abaixo do campo, associada por `aria-describedby`, sem consultar a API. Rótulo acessível mesmo com ícone.

UX-DR-16: Seletor de empresas do Resumo. Multi-seleção entre as empresas do usuário, padrão todas, oculto para quem tem uma só, estado na URL.

UX-DR-17: Seletor de período do Resumo. Padrão "hoje", atalhos ontem, últimos 7 dias e mês corrente, intervalo livre, estado na URL, contado em Brasília.

UX-DR-18: Total clicável do Resumo em `total` com `tabular-nums`. Clicar abre a Lista com exatamente o que o número conta. Rejeitadas separadas em "em aberto" e "resolvidas". Quebra por empresa com número de ocorrências clicável, e empresa sem ocorrência mostra zero.

UX-DR-19: Faixa "consultado às HH:MM" com botão de atualizar, no Resumo, na Lista, nos Resultados e na Fila. Atualizando: botão com indicador e desabilitado, dados atuais ficam na tela e hora e totais só mudam juntos quando a resposta chega.

UX-DR-20: Paginação por botões anterior e próxima com "1 a 50 de N", sem rolagem infinita. A Lista mostra "N notas" no topo, com o N do total clicado.

UX-DR-21: Cabeçalho da ficha (`ficha-cabecalho`). Razão social em `page-title`, CNPJ, "série / número", selo no tamanho do corpo, chave em `chave`, data de emissão e, quando houver, destinatário e valor. No celular a chave quebra em duas linhas de 22 posições e o botão de copiar vai para linha própria.

UX-DR-22: Chave com copiar. Um clique ou Enter copia a chave pura de 44 posições. O botão troca de "copiar chave" para "chave copiada" por 2 s, anunciado por `aria-live`. Chave exibida agrupada de 4 em 4.

UX-DR-23: Linha do tempo (`linha-do-tempo`) como `<ol>`, ordem cronológica, trilho de 2 px, marcador circular de 10 px, tipo do evento com peso 500, data e hora em `<time datetime>` com `muted-foreground`, e código e motivo literais quando houver. Marcador do evento final com o contorno da cor da situação atual. Protocolo só se a API trouxer.

UX-DR-24: Reenvio ligado na ficha, com link nas duas pontas (da rejeitada para o reenvio e do reenvio para a rejeitada), e etiqueta "provável reenvio" quando estimado.

UX-DR-25: Botão de arquivo para XML e DANFE com estados disponível, indisponível e não se aplica. Desabilitado usa `aria-disabled` e mantém o foco, fundo `muted` e texto `muted-foreground`, mesma altura e largura do habilitado, e o motivo em texto visível logo abaixo (nunca só tooltip). Na nota rejeitada, os dois "não se aplica" com "nota rejeitada não tem XML nem DANFE; os arquivos ficam no reenvio autorizado" e link para o reenvio quando houver. Nota denegada: DANFE desabilitado com motivo e XML disponível.

UX-DR-26: Bloco informativo da rejeitada em aberto na ficha. Ícone `info`, borda neutra (não vermelha), texto "A correção e o reenvio são feitos no emissor." e, sem reenvio ligado, "sem reenvio autorizado conhecido". Sem dica de correção.

UX-DR-27: Menu. Barra lateral fixa a partir de `lg`, gaveta (sheet) abaixo. Itens Fila, Resumo e, só para admin, Acessos, com o item ativo marcado e sem contador no item "Fila". Menu do usuário com conta e seletor de tema.

UX-DR-28: Tabela de acessos (só admin) com usuário, papel (admin ou leitor), situação (ativo, convite pendente, desativado) e quantidade de empresas. Ações: convidar, editar vínculos e desativar, com diálogo de confirmação que informa o efeito na próxima requisição.

UX-DR-29: Diálogo de convite com e-mail e papel. Vincula empresas na mesma etapa ou depois, com vínculo por raiz do CNPJ (8 primeiros caracteres) de uma vez e a lista das empresas afetadas visível antes de confirmar.

UX-DR-30: Apelido da empresa em Acessos, campo curto por empresa. Vazio mostra a razão social nas listas, e a ficha sempre mostra a razão social.

UX-DR-31: Campos e ordem por superfície. Fila: apelido (título do grupo), série e número, selo, UF, código e motivo, idade, link. Lista: apelido, série, número, destinatário, situação, data, emissão mais recente primeiro. Resultados: apelido, série, número, destinatário, valor (só se a API trouxer, sem coluna vazia), situação, data. Número em duas empresas aparece como duas linhas, distinguidas por apelido e série.

**Estados**

UX-DR-32: Carregando o Resumo. Totais primeiro, em esqueleto com a forma de cada número, e a lista depois, sem bloquear os totais. O que depende do cruzamento de reenvios tem esqueleto próprio.

UX-DR-33: Carregando Fila, Lista e Resultados. Esqueleto no formato de linha (tabela) ou cartão (celular), 5 a 8 itens.

UX-DR-34: Linha parcial da Fila. Mostra empresa, série, número e selo, com o texto de detalhe indisponível quando o detalhe falhou, nunca código, motivo ou idade inventados (E Linha parcial, AR-50).

UX-DR-35: Fila vazia em dois casos. "dia limpo, nenhuma rejeição em aberto", e "nenhuma rejeição em aberto, N prováveis reenvios para conferir" com o bloco visível. Texto puro, sem ilustração, confete nem cor de sucesso.

UX-DR-36: Empresa sem ocorrência mostra zero e não some da quebra. Período sem notas mostra totais em zero, a faixa "consultado às" e "Nenhuma nota neste período."

UX-DR-37: Busca sem resultado: "Nenhuma nota encontrada em N empresas.", com N contando só as empresas vinculadas. Chave inválida: "chave inválida, confira os dígitos", sem consulta.

UX-DR-38: Sem empresas liberadas. Aviso no lugar da Fila, "Você ainda não tem empresas liberadas. Peça acesso a quem administra o painel.", sem notas e sem chamada à API, com busca e menu navegáveis levando ao mesmo aviso.

UX-DR-39: Usuário desativado e sessão expirada. Desativado: requisição recusada, sessão encerrada, volta à Entrada. Sessão expirada: vai à Entrada e volta à tela pedida depois de entrar.

UX-DR-40: Nota inexistente ou de empresa não vinculada. Uma única tela, "Nota não encontrada.", idêntica nos dois casos em ficha, link e download. Nunca "você não tem acesso".

UX-DR-41: Erro de API (fora do ar, tempo esgotado, pedido inválido, offline). "Não foi possível consultar as notas agora." com botão "tentar de novo", sem código técnico. Dados anteriores ficam com o horário antigo, e nunca mistura total novo com lista antiga. Erro de formulário e de API usam `destructive` do shadcn, nunca os tokens de situação.

UX-DR-42: Estado novo "os números mudaram desde a consulta" (memlog 23, ainda sem texto no UX). Aviso na Lista quando o tamanho atual difere do total clicado, em texto visível. Registrar no EXPERIENCE.md ao fechar.

UX-DR-43: Resumo no celular. O item de menu permanece e a tela mostra "O resumo foi pensado para tela grande. Abra no computador." [ASSUMPTION].

**Só consulta, voz e interação**

UX-DR-44: Sinal de só consulta em todas as telas. Linha fixa no rodapé do layout: "Painel de consulta. Emitir, corrigir e cancelar são feitos no emissor." [ASSUMPTION]. Nenhum botão ou link para emitir, corrigir, reenviar, cancelar ou inutilizar.

UX-DR-45: Microcopy pt-BR em português direto, frases curtas, sem exclamação nem emoji. Rótulos de situação em minúsculas. Nenhum texto de tela vem do contrato da API (`em_processamento`, `reenviadaComo` e mensagens de erro nunca chegam ao usuário). Cabeçalhos "Série / número", "UF", "Código e motivo", "Idade". Nomes de evento Envio, Autorização, Rejeição, Cancelamento, Denegação.

UX-DR-46: Idade da pendência em formato curto ("45 min", "3 h", "2 d"), com o horário completo no atributo `title` e na ficha, em Brasília. A idade é calculada com a hora da consulta e muda só ao atualizar.

UX-DR-47: Números que batem (E). Nenhum contador em menu, aba ou título que possa divergir da lista que resume. O cabeçalho da Fila é a única exceção. Cancelada conta como ocorrência no Resumo e a Lista mostra cada nota com o seu selo.

UX-DR-48: Interação por teclado e toque. `/` foca a busca, `Enter` envia, `Esc` fecha gaveta, diálogo ou menu e limpa a mensagem de chave inválida, `Tab` segue a ordem de leitura e entra no link do número em cada linha. Nenhuma informação só no hover ou só em tooltip. Proibidos consulta por intervalo, rolagem infinita e gráficos.

**Acessibilidade**

UX-DR-49: Semântica de lista. Tabelas com `<table>`, cabeçalhos de coluna e legenda acessível. No celular, a lista de cartões é `<ul>` com nome acessível "apelido, série X número Y, situação, destinatário".

UX-DR-50: Formulários e regiões vivas. Campos com `<label>` visível. `aria-live="polite"` em "consultado às HH:MM" e contagens depois de atualizar, em "chave copiada" e em "N notas encontradas".

UX-DR-51: Navegação e reflow. Link para pular ao conteúdo, título de página por rota, idioma `pt-BR`, reflow em 320 px sem rolagem horizontal, zoom de 200% sem perda, `prefers-reduced-motion` com esqueleto sem pulso e sem animação de troca de tema, foco sempre visível com anel `ring`.

UX-DR-52: Contraste e cor. Texto essencial (idade, motivo, valor, "consultado às") nunca usa `muted-foreground` sobre `muted`. Situação nunca só por cor, e rejeitada, cancelada e denegada se distinguem por matiz, preenchimento, ícone e texto. Sem cor para decorar, marcar empresa ou papel, e sem `chart-1` a `chart-5`.

UX-DR-53: Responsivo (E Responsive). `>= lg`: barra lateral fixa e tabelas. `md` a `< lg`: gaveta e tabelas, código e motivo quebrando linha. `< md`: gaveta, busca em largura total, cartões em coluna única, linha do tempo vertical, chave em duas linhas e botão de copiar em linha própria.

**Entrada**

UX-DR-54: Telas de entrada em pt-BR e sem cadastro. Login, definir senha pelo convite e esqueci a senha, saindo do inglês do template. Remover a tela de cadastro e o link "Cadastrar". Convite usado ou expirado não abre conta. Link permanente sem sessão passa pela entrada e volta à mesma ficha.

### FR Coverage Map

FR-1: Épico 1 - entrada sem cadastro aberto, convite
FR-2: Épico 1 - vínculo de empresas e aviso sem empresas liberadas
FR-3: Épico 1 - isolamento no servidor (escopo); os épicos 2 a 4 herdam e testam por caminho
FR-4: Épico 1 - desativação recusada na próxima requisição
FR-5: Épico 1 - apelido por empresa
FR-6: Épico 4 - período com hoje e atalhos, fuso de Brasília
FR-7: Épico 4 - totais por situação e por empresa, aberta e resolvida separadas, valor só se a API trouxer
FR-8: Épico 4 - lista aberta pelo total, aviso se mudou (memlog 23)
FR-9: Épico 4 - consultado às e atualizar
FR-10: Épico 2 - busca em todas as empresas do usuário, janela máxima da API (2.5b)
FR-11: Épico 2 - chave com pontos e espaços, dígito conferido no painel
FR-12: Épico 2 - chave com CNPJ alfanumérico
FR-13: Épico 2 - resultados, busca vazia com nº de empresas, atalho /
FR-14: Épico 2 - ficha com dados principais, UF do emitente pela chave
FR-15: Épico 2 - linha do tempo com código e motivo literais, carta de correção e inutilização
FR-16: Épico 2 (reenvio confirmado na ficha) e Épico 3 (provável reenvio)
FR-17: Épico 2 - XML e DANFE com estado e motivo
FR-18: Épico 2 - link permanente
FR-19: Épico 3 - fila de atenção com janela, inutilizada sai da fila
FR-20: Épico 3 - campos da linha da fila
FR-21: Épico 3 - bloco aguardando confirmação
FR-22: Épico 3 - dia limpo
FR-23: Épico 3 - fila como tela inicial com busca no topo
FR-24: Épico 2 - só consulta, aviso de correção no emissor

## Epic List

### Epic 1: Acesso só às minhas empresas
Paulo convida uma pessoa, vincula empresas e dá apelidos; a pessoa entra sem cadastro aberto e só existe para ela o que foi liberado. Desativação e "sem empresas liberadas" funcionam. Base de dados próprios (perfis, empresas, vinculos com RLS), escopoDoUsuario com Escopo opaco e a dívida de segurança da revisão de arquitetura nascem aqui.
**FRs covered:** FR-1, FR-2, FR-3, FR-4, FR-5 (UJ-5)
**Milestone GitHub:** [#1](https://github.com/deltaacademy-ai/painel-nfe-bmad/milestone/1) (7 histórias, issues #1 a #6 e #27 para a 1.3b)

### Epic 2: Achar qualquer nota e entregar a segunda via
Caio busca por nome, número ou chave colada em todas as empresas dele, abre a ficha com linha do tempo, baixa XML ou DANFE e manda o link permanente. A porta FonteNfe mínima, o adaptador HTTP e o erro tipado nascem no Épico 1 (1.3b); aqui nascem o domínio da chave, o classificador de rejeições (aberta e resolvida), as leituras de nota, a listagem endurecida (2.5b), o layout com menu e a busca global; até o Épico 3, / mostra a busca.
**FRs covered:** FR-10, FR-11, FR-12, FR-13, FR-14, FR-15, FR-16 (reenvio confirmado), FR-17, FR-18, FR-24 (UJ-2, UJ-3)
**Milestone GitHub:** [#2](https://github.com/deltaacademy-ai/painel-nfe-bmad/milestone/2) (8 histórias, issues #7 a #13 e #28 para a 2.5b)

### Epic 3: Fila de atenção, terminar o dia sem pendência
Renata abre o painel e cai na fila: rejeições em aberto por empresa, da mais antiga para a mais recente, bloco "aguardando confirmação" e "dia limpo". Nasce o serviço único do conjunto de rejeições e reenvios (aberta, resolvida, provável reenvio), reaproveitado pelo Épico 4. Também nasce aqui o provável reenvio (FR-16, UX-DR-8), que estende o classificador único de rejeições (AR-39) criado no Épico 2, sem trocá-lo.
**FRs covered:** FR-16 (provável reenvio), FR-19, FR-20, FR-21, FR-22, FR-23 (UJ-1)
**Milestone GitHub:** [#3](https://github.com/deltaacademy-ai/painel-nfe-bmad/milestone/3) (7 histórias, issues #14 a #20)

### Epic 4: Resumo do dia e lista que bate com o total
Sônia vê totais por situação e por empresa no período, clica num total e a lista abre com o mesmo filtro, avisando se os números mudaram desde a consulta; "consultado às" e atualizar.
**FRs covered:** FR-6, FR-7, FR-8, FR-9 (UJ-4)
**Milestone GitHub:** [#4](https://github.com/deltaacademy-ai/painel-nfe-bmad/milestone/4) (6 histórias, issues #21 a #26)

**Dependências:** 1 é base de todos; 2 usa 1; 3 usa 1 e 2; 4 usa 1, 2 e o serviço de rejeições do 3. Nenhum épico depende de um posterior.

## Epic 1: Acesso só às minhas empresas

Paulo (admin) convida uma pessoa, vincula empresas e dá apelidos. A pessoa entra sem cadastro aberto e só existe para ela o que foi liberado. Desativação e "sem empresas liberadas" funcionam. Nascem aqui os dados próprios (perfis, empresas, vinculos com RLS), o `escopoDoUsuario()` com `Escopo` opaco, a porta `FonteNfe` mínima e a dívida de segurança da revisão de arquitetura.

### Story 1.1: Entrar no painel sem cadastro aberto

**Issue:** [#1](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/1)

Como usuário convidado (leitor ou admin),
quero entrar, recuperar e definir minha senha em telas em português, sem nenhuma porta de cadastro aberto,
para que só quem foi convidado chegue ao painel e eu volte à tela que pedi.

**Requisitos:** FR-1, FR-18 (retorno ao link), AR-14, AR-15, AR-16, AR-42, AR-49, UX-DR-39, UX-DR-45, UX-DR-50, UX-DR-51, UX-DR-54, NFR-9, NFR-12

**Acceptance Criteria:**

**Dado** um visitante sem sessão
**Quando** abre `/auth/login`
**Então** vê o formulário em pt-BR com título "Entrar", campos com `<label>` visível "E-mail" e "Senha", botão "Entrar" e link "Esqueci a senha"
**E** não existe link nem botão "Cadastrar"
**E** a página tem `lang="pt-BR"` e título de página próprio ("Entrar")

**Dado** credenciais incorretas
**Quando** o visitante envia o formulário
**Então** aparece "E-mail ou senha incorretos." com o estilo `destructive`, sem repetir a mensagem do Supabase
**E** durante o envio o botão fica desabilitado e mostra "Entrando..."

**Dado** o código do repositório
**Quando** se procura por cadastro aberto
**Então** `app/auth/sign-up`, `app/auth/sign-up-success` e `components/sign-up-form.tsx` não existem e `/auth/sign-up` responde 404
**E** nenhum arquivo chama `auth.signUp` (conferido por busca no repositório)
**E** o passo "desligar cadastro de novos usuários no projeto Supabase" fica documentado no README, com a ressalva de que a chave local nasce na história 1.2

**Dado** a tela `/auth/forgot-password` em pt-BR
**Quando** a pessoa informa um e-mail e envia
**Então** aparece sempre "Se o e-mail estiver cadastrado, enviamos um link para redefinir a senha.", exista a conta ou não
**E** o link enviado aponta para `/auth/confirm` com `next=/auth/update-password`

**Dado** uma sessão aberta pelo link de convite ou de redefinição
**Quando** a pessoa abre `/auth/update-password`
**Então** vê "Nova senha" e "Confirmar senha" em pt-BR e, se divergirem, "As senhas não conferem." sem enviar nada
**E** ao salvar com sucesso vai para `/`
**E** sem sessão, a tela redireciona para `/auth/login`

**Dado** um link com `token_hash` expirado, já usado ou sem `type`
**Quando** a pessoa abre `/auth/confirm`
**Então** cai em `/auth/error` com o texto fixo "Este link expirou ou já foi usado. Peça um novo convite a quem administra o painel."
**E** a URL de erro não carrega a mensagem do Supabase
**E** nenhuma conta é aberta nem sessão criada

**Dado** a função única que valida o destino `next`
**Quando** é chamada pelo proxy, pelo login e por `app/auth/confirm`
**Então** aceita só caminho que começa com `/`, sem `//` e sem `\`, e qualquer outro valor vira `/`
**E** teste vitest cobre `//evil.example`, `/\evil.example`, `https://evil.example`, `evil`, vazio e `/nota/abc?x=1` (aceito, com query preservada)

**Dado** um visitante sem sessão
**Quando** pede qualquer rota fora da lista pública (`/auth/login`, `/auth/forgot-password`, `/auth/confirm`, `/auth/update-password`, `/auth/error`), inclusive `/`
**Então** o `proxy.ts` redireciona para `/auth/login?next=<caminho e query pedidos>`
**E** a exceção que liberava `/` sem sessão saiu e `/auth` deixa de ser liberado por prefixo
**E** `/api/simulada` continua fora do matcher do proxy
**E** teste cobre a decisão de acesso como função pura

**Dado** a pessoa que entrou vinda de `?next=`
**Quando** o login tem sucesso
**Então** vai para o `next` já validado, ou para `/` quando não há

**Dado** `NEXT_PUBLIC_SUPABASE_URL` ou `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ausentes fora de `pnpm dev`
**Quando** o proxy recebe uma requisição
**Então** recusa em vez de liberar a rota
**E** `pnpm build` falha listando as variáveis que faltam
**E** `.env.example` lista as duas variáveis sem valores

**Dado** uma sessão válida
**Quando** abre `/`
**Então** vê, em `app/(painel)/page.tsx`, uma casca mínima com o título "Painel de NF-e", o e-mail da pessoa e o botão "Sair", sem nada da página inicial do BMad
**E** "Sair" encerra a sessão e leva a `/auth/login`
**E** `app/page.tsx` antigo, `app/protected`, `components/tutorial`, `components/deploy-button.tsx`, `components/hero.tsx` e as sobras do template sem uso saem, conferido por busca de imports

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build` (com `.env.local` preenchido)
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 1.2: Banco de perfis, empresas e vínculos que recusa o que deve recusar

**Issue:** [#2](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/2)

Como admin (Paulo),
quero que o banco guarde perfis, empresas e vínculos e recuse sozinho qualquer escrita ou leitura fora do papel,
para que o isolamento por empresa tenha uma base que não depende só do código da aplicação.

**Requisitos:** FR-2, FR-3, AR-10, AR-11, AR-32, AR-37 (RLS, trigger, `e_admin`), AR-41 (checks e chave estrangeira), NFR-1, NFR-11, NFR-12

**Acceptance Criteria:**

**Dado** o diretório `supabase/migrations/`
**Quando** a migração desta história é aplicada
**Então** existem `perfis` (`user_id`, `papel` admin ou leitor, `ativo`), `empresas` (`cnpj`, `razao_social`, `uf`, `apelido` nulo) e `vinculos` (`user_id`, `cnpj`), todas com RLS ligado
**E** nenhuma outra tabela é criada e nenhuma migração insere empresa

**Dado** as restrições de dado
**Quando** testes pgTAP em `supabase/tests/` tentam gravar valores fora do padrão
**Então** o banco recusa `empresas.cnpj` e `vinculos.cnpj` fora de `^[0-9A-Z]{12}[0-9]{2}$` (pontuação, minúsculas, 13 ou 15 caracteres, letras nos 2 últimos) e aceita um CNPJ alfanumérico válido
**E** recusa vínculo cujo `cnpj` não existe em `empresas` (chave estrangeira), CNPJ duplicado em `empresas` e `papel` diferente de `admin` e `leitor`

**Dado** um novo registro em `auth.users`
**Quando** o trigger dispara
**Então** nasce a linha em `perfis` com `papel = 'leitor'` e `ativo = false`
**E** `perfis` não é criada por nenhum outro caminho (teste pgTAP)

**Dado** um leitor autenticado (teste pgTAP)
**Quando** consulta as três tabelas
**Então** lê só o próprio perfil, os próprios vínculos e as empresas vinculadas a ele
**E** não vê vínculo, perfil nem empresa de outra pessoa

**Dado** um leitor autenticado
**Quando** tenta inserir, atualizar ou apagar em `perfis`, `empresas` e `vinculos`, inclusive atualizar o próprio `papel` para admin
**Então** o banco recusa em todos os casos

**Dado** um admin autenticado
**Quando** lê e escreve nas três tabelas
**Então** consegue, e o admin é identificado por `public.e_admin()` com `security definer`, `search_path` fixo, sem recursão de política
**E** nenhuma política lê `user_metadata`, claim do JWT ou ban do Auth, o que o teste prova com um usuário cujo `user_metadata` diz `admin` e `perfis` diz `leitor`, recusado

**Dado** o ambiente local
**Quando** alguém roda `supabase db reset`
**Então** `supabase/seed.sql` (só local, nunca migração) cria 3 empresas sintéticas "Empresa Exemplo" com dígito válido
**E** `supabase/config.toml` tem cadastro desligado (`enable_signup = false`)

**Dado** o primeiro admin, que o cadastro fechado não permite criar pelo painel
**Quando** alguém segue o documento curto em `docs/` (criar o usuário no Supabase local e rodar o script SQL de promoção por e-mail)
**Então** `perfis` passa a `admin` e `ativo = true` para esse e-mail, e o script é coberto por teste pgTAP
**E** produção e SMTP ficam fora (adiado, memlog 24)

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build` e `supabase test db`
**Então** os quatro comandos passam e os testes pgTAP ficam verdes

### Story 1.3: Ver só as empresas vinculadas

**Issue:** [#3](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/3)

Como leitor,
quero entrar e ver apenas as empresas que o admin liberou para mim, ou um aviso claro quando não há nenhuma,
para que eu nunca enxergue nada além do meu escopo.

**Requisitos:** FR-2, FR-3, AR-2, AR-7, AR-8, AR-17, AR-36, AR-37 (perfil ausente ou inativo recusado), AR-38 (parte), AR-41 (`normalizarCnpj`), AR-48, AR-51 (`nomeCurtoDaEmpresa`), UX-DR-38, NFR-1, NFR-11, NFR-12

**Acceptance Criteria:**

**Dado** `normalizarCnpj` em `lib/painel/dominio/`
**Quando** recebe valores com pontuação, minúsculas, letras nas 12 primeiras posições, 13 ou 15 caracteres, ou letras nos 2 últimos
**Então** devolve o CNPJ de 14 caracteres em maiúsculas quando válido no padrão e recusa os demais
**E** teste vitest cobre os casos, com CNPJs sintéticos e um alfanumérico

**Dado** o tipo `Escopo` do domínio
**Quando** o código tenta construí-lo fora de `escopoDoUsuario()`
**Então** o type-check falha (tipo marcado, com só `cnpjs`)
**E** `escopoDoUsuario()` (server-only, sem cache entre requisições) resolve a sessão e lê `perfis` e `vinculos` no servidor a cada chamada
**E** recebe cliente e resolvedor por parâmetro ou fábrica, para teste

**Dado** a sessão de um usuário
**Quando** não há sessão, a linha em `perfis` não existe ou `ativo = false`
**Então** `escopoDoUsuario()` devolve recusa tipada, distinta de "sem empresas"
**E** perfil ausente conta como inativo
**E** com perfil ativo e zero vínculos devolve estado "sem empresas liberadas"

**Dado** `restringirEscopo(escopo, pedidos)`
**Quando** os pedidos trazem CNPJ fora do escopo, lixo e CNPJ do escopo
**Então** devolve novo `Escopo` com a interseção e o CNPJ fora do escopo some em silêncio
**E** interseção vazia cai em "sem empresas liberadas"
**E** teste prova que, com escopo {A}, nenhum valor de pedido produz CNPJ diferente de A

**Dado** `lib/painel/servicos/isolamento.test.ts`
**Quando** roda em `pnpm test`
**Então** com dois usuários sintéticos (A vinculado à empresa 1, B à empresa 2), o escopo de A nunca contém a empresa 2 e vice-versa
**E** sem vínculo dá "sem empresas liberadas" e inativo dá recusa
**E** o arquivo está pronto para os épicos 2 a 4 acrescentarem os caminhos de nota (ficha, XML, busca, lista, resumo, fila)

**Dado** um leitor ativo com 2 empresas vinculadas, uma com apelido e outra sem
**Quando** abre `/`
**Então** a casca lista só essas duas, a primeira pelo apelido e a segunda pela razão social, sem célula vazia
**E** o nome vem de `nomeCurtoDaEmpresa(empresa)` no domínio, tratando `null`, vazio e só espaços como sem apelido, coberto por teste

**Dado** um usuário ativo sem vínculos
**Quando** abre `/`
**Então** vê "Você ainda não tem empresas liberadas. Peça acesso a quem administra o painel." e nenhuma empresa
**E** nenhuma chamada HTTP à API de NF-e é feita (teste com espião em `fetch`)

**Dado** um usuário com perfil inativo ou ausente e sessão aberta
**Quando** abre qualquer rota de `app/(painel)`
**Então** a sessão é encerrada e ele volta a `/auth/login`, sem ver empresa alguma

**Dado** `server-only` e o alias de teste
**Quando** os serviços de `lib/painel/servicos/` são importados
**Então** começam com `import "server-only"`, `server-only` está no `package.json` e `vitest.config.ts` aponta o alias para um módulo vazio

**Dado** as rotas de `app/(painel)`
**Quando** respondem
**Então** saem com `Cache-Control: private, no-store` (configuração testada) e nenhuma usa `generateStaticParams`

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam

### Story 1.3b: O painel conversa com a API de NF-e por uma porta só

**Issue:** [#27](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/27)

Como admin (Paulo), responsável por manter o painel confiável para a equipe,
quero que o painel alcance a API de NF-e por uma única porta, com configuração obrigatória, erro tratado e a API simulada desligada fora de desenvolvimento,
para que eu confie que nenhuma tela chega à API por outro caminho e que um ambiente mal configurado falhe cedo em vez de mostrar dado errado.

Nota de escopo: esta história é de base. Não traz tela nova; o ganho para a equipe é indireto (configuração errada derruba o build, e a fronteira entre telas e API é verificada por lint e por teste). A primeira tela que usa a porta é a da 1.4.

**Requisitos:** AR-1, AR-3 (porta só de leitura), AR-4, AR-5, AR-6, AR-27, AR-34, AR-41, NFR-5, NFR-11, NFR-12

**Acceptance Criteria:**

**Dado** `lib/painel/porta.ts`
**Quando** se lê a porta `FonteNfe`
**Então** tem só `listarEmpresas()` e nenhum método de escrita
**E** os tipos devolvidos são do domínio (`cnpj`, `razaoSocial`, `uf`) e nenhum nome de campo do contrato passa do adaptador para cima
**E** `listarEmpresas()` não recebe `Escopo` (exceção de AR-3, memlog 28), que a história 1.4 cerca com `exigirAdmin()` e teste; os métodos de nota, a partir da 2.2, recebem `Escopo`

**Dado** `lib/painel/adaptador-http/`
**Quando** `listarEmpresas()` chama `GET {NFE_API_URL}/empresas`
**Então** converte o JSON para o domínio e passa cada CNPJ por `normalizarCnpj`
**E** item com CNPJ inválido vira `ErroFonte` tipo `invalido`
**E** testes rodam contra a resposta da API simulada, com dados sintéticos

**Dado** `NFE_API_URL`
**Quando** falta, ou não é URL absoluta (por exemplo `/api/simulada/v1`)
**Então** o app falha na inicialização e o build falha com mensagem de erro de configuração
**E** `.env.example` lista `NFE_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY`, sem valores e sem prefixo `NEXT_PUBLIC_` em nada secreto
**E** o valor de dev `http://localhost:3000/api/simulada/v1` fica documentado
**E** só `lib/painel/adaptador-http/` e o módulo de validação de ambiente leem `NFE_API_URL`, o que teste de varredura confirma

**Dado** as rotas de `app/api/simulada/v1/`
**Quando** `NODE_ENV` não é `development`
**Então** respondem 404
**E** em `development` respondem como hoje
**E** teste de rota cobre os dois ambientes, e o README registra que o deploy fica sem dados de NF-e até a API real existir

**Dado** o `ErroFonte`
**Quando** rede, tempo esgotado (limite fixo), 4xx, 5xx ou JSON malformado derrubam a chamada
**Então** vira `ErroFonte` com `tipo` `indisponivel` (rede, timeout, 5xx, JSON ruim), `invalido` (4xx) ou `nao_encontrada` (404), sem stack, URL interna nem corpo da API
**E** o objeto sobrevive a `JSON.stringify` e volta igual (serializável), coberto por teste

**Dado** o `eslint.config.mjs`
**Quando** um arquivo de `app/(painel)/**` ou `components/painel/**` importa `lib/painel/adaptador-http`, a porta, `lib/nfe-simulada` ou o cliente admin do Supabase
**Então** `pnpm lint` falha (`no-restricted-imports`)
**E** importar funções puras de `lib/painel/dominio` continua permitido
**E** uma violação introduzida de propósito prova a regra e é removida no mesmo commit

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 1.4: Admin cadastra as empresas da API e dá apelido

**Issue:** [#4](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/4)

Como admin (Paulo),
quero trazer as empresas da API para o painel e dar um apelido curto a cada uma,
para que eu possa vinculá-las a pessoas e as listas mostrem nomes que a equipe reconhece.

**Requisitos:** FR-5, AR-3 (exceção de `listarEmpresas`), AR-13, AR-21, AR-29 (rota `/acessos`), AR-41, AR-51, UX-DR-5 (`table`), UX-DR-30, UX-DR-41 (padrão `destructive`), UX-DR-49, NFR-11, NFR-12. Depende da 1.3b (porta, adaptador, `ErroFonte`, configuração e lint de fronteira)

**Acceptance Criteria:**

**Dado** `listarEmpresas()` da 1.3b, que não recebe `Escopo`
**Quando** se examina quem a chama
**Então** a exceção ao "todo método recebe escopo" está registrada na própria porta, vale só para admin e só o serviço de sincronização a usa
**E** esse serviço chama `exigirAdmin()` antes de qualquer acesso à fonte
**E** teste com uma `FonteNfe` falsa prova que, para leitor, inativo e sem sessão, `listarEmpresas` nunca é chamada
**E** teste de varredura falha se qualquer outro arquivo, fora de testes, referenciar `listarEmpresas`

**Dado** `exigirAdmin()` em `lib/painel/servicos/`
**Quando** chamado
**Então** começa por `escopoDoUsuario()` e confere `papel = admin` no servidor, recusando leitor, inativo e sem sessão
**E** toda ação desta história começa por ele, com teste orientado a tabela sobre a lista de ações de Acessos

**Dado** a server action "Sincronizar empresas" em `app/(painel)/acessos/actions.ts`
**Quando** um admin a aciona com a API devolvendo 3 empresas sintéticas, 1 já cadastrada com apelido
**Então** insere as novas e atualiza `razao_social` e `uf` das existentes sem tocar em `apelido`
**E** empresa que sumiu da API não é apagada e rodar duas vezes seguidas não muda nada
**E** a tela diz "2 empresas novas, 1 atualizada." (singular e plural corretos)
**E** essa é a única ação que escreve em `empresas`

**Dado** a API fora do ar na hora de sincronizar
**Quando** o admin clica em sincronizar
**Então** aparece "Não foi possível buscar as empresas agora. Tente de novo." com `destructive`, sem código técnico
**E** nada é gravado e a lista anterior continua na tela

**Dado** `/acessos` aberto por um admin
**Quando** a página carrega
**Então** mostra uma `<table>` com legenda acessível "Empresas", colunas CNPJ, Razão social, UF e Apelido, cada campo de apelido com `<label>` visível
**E** um leitor que abre `/acessos` recebe 404
**E** o admin vê na casca um link "Acessos", que o leitor não vê

**Dado** o campo de apelido
**Quando** o admin grava um valor
**Então** o servidor tira espaços das pontas, grava vazio como `null` e recusa mais de 30 caracteres com "Use até 30 caracteres."
**E** um leitor que tenta a mesma ação é recusado no servidor e pelo RLS

**Dado** uma empresa vinculada a um leitor
**Quando** o admin define, troca ou apaga o apelido
**Então** na próxima consulta a casca desse leitor mostra o apelido novo, ou a razão social quando o apelido é apagado

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build` e `supabase test db`
**Então** os quatro comandos passam e os testes pgTAP ficam verdes

### Story 1.5: Admin convida uma pessoa e vincula empresas

**Issue:** [#5](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/5)

Como admin (Paulo),
quero convidar uma pessoa por e-mail com um papel e vincular as empresas dela, inclusive por raiz de CNPJ de uma vez,
para que ela entre e veja só o que eu liberei.

**Requisitos:** FR-1, FR-2, AR-12, AR-21, AR-37 (promoção pelo convite), AR-41, UX-DR-5 (`dialog`, `select`), UX-DR-28 (tabela, convidar, editar vínculos), UX-DR-29, UX-DR-49, UJ-5, NFR-4, NFR-11, NFR-12

**Acceptance Criteria:**

**Dado** `lib/supabase/admin.ts`
**Quando** é importado
**Então** começa com `import "server-only"`, usa `SUPABASE_SECRET_KEY` e não existe variável secreta com prefixo `NEXT_PUBLIC_`
**E** só pode ser importado pelo serviço de acessos em `lib/painel/servicos/`, nunca por `app/`, `components/` ou cliente (regra de lint)
**E** a variável entra na validação de ambiente

**Dado** as ações novas desta história (convidar, salvar vínculos)
**Quando** são chamadas por leitor, inativo ou sem sessão
**Então** cada uma começa por `exigirAdmin()` e recusa sem tocar no banco nem na Admin API
**E** o teste orientado a tabela da história 1.4 passa a incluir essas ações

**Dado** o diálogo "Convidar pessoa" na tabela de acessos
**Quando** o admin informa e-mail e papel (leitor por padrão, admin como opção) e confirma
**Então** o servidor valida o e-mail e o papel (só `admin` ou `leitor`, qualquer outro valor é recusado) e chama o convite da Admin API
**E** o link do e-mail leva a `/auth/confirm` com `token_hash`, `type=invite` e `next=/auth/update-password` (modelo do e-mail documentado, testado local no Mailpit do Supabase)
**E** `perfis` da pessoa fica com o papel escolhido e `ativo = true` depois do convite criado, e com o convite recusado nada muda em `perfis`

**Dado** um e-mail que já tem conta ou convite
**Quando** o admin tenta convidar
**Então** aparece "Esse e-mail já foi convidado." e nada é alterado
**E** falha do envio mostra "Não foi possível enviar o convite agora. Tente de novo." sem texto do Supabase
**E** ambos usam o estilo `destructive`

**Dado** a tabela de acessos
**Quando** o admin a abre
**Então** vê `<table>` com legenda "Pessoas com acesso", cabeçalhos de coluna e as colunas Usuário, Papel, Situação (ativo, convite pendente, desativado) e Empresas (quantidade)
**E** a situação "convite pendente" vem do Auth (a pessoa ainda não definiu a senha) e "desativado" de `perfis.ativo`
**E** só admin acessa os dados (a tela e o serviço recusam os demais)

**Dado** o diálogo "Empresas de <e-mail>" e o campo de empresas no convite
**Quando** o admin marca e desmarca empresas e salva
**Então** o conjunto de `vinculos` da pessoa passa a ser exatamente o marcado, por CNPJ completo e só entre empresas cadastradas
**E** CNPJ vindo do cliente que não esteja em `empresas` é ignorado pelo servidor
**E** o convite pode vincular na mesma etapa, e se o convite sair e o vínculo falhar a tela diz "Convite enviado, mas as empresas não foram salvas. Edite os vínculos." sem repetir o convite

**Dado** o atalho "Vincular por raiz" (8 primeiros caracteres)
**Quando** o admin digita uma raiz com 3 empresas cadastradas
**Então** a tela lista as 3 antes de confirmar ("3 empresas serão vinculadas") e só então grava os CNPJs completos
**E** raiz com menos de 8 caracteres ou inválida é recusada, e raiz sem empresa cadastrada mostra "Nenhuma empresa cadastrada com essa raiz."
**E** empresa cadastrada depois não entra sozinha no vínculo
**E** a raiz aceita letras e passa pelo mesmo `normalizarCnpj`, com teste de raiz alfanumérica

**Dado** uma empresa desvinculada de uma pessoa
**Quando** ela faz a próxima consulta com sessão ativa
**Então** a empresa já não está no escopo (teste lê `escopoDoUsuario()` antes e depois, sem cache)
**E** se não sobrou nenhuma, vê o aviso "Você ainda não tem empresas liberadas. Peça acesso a quem administra o painel."

**Dado** UJ-5
**Quando** o admin convida um leitor com 2 empresas e a pessoa abre o link, define a senha e entra
**Então** ela cai em `/` e vê só essas 2 empresas
**E** abrir o mesmo link de novo mostra o texto de `/auth/error` da história 1.1 e não cria conta nem sessão
**E** a evidência da execução local (capturas ou saída) vai no PR

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build` e `supabase test db`
**Então** os quatro comandos passam e os testes pgTAP ficam verdes

### Story 1.6: Admin desativa, reativa e reenvia convite

**Issue:** [#6](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/6)

Como admin (Paulo),
quero desativar o acesso de uma pessoa, reativá-la depois e reenviar um convite que expirou,
para que quem sai seja recusada já na próxima requisição e quem volta, ou nunca conseguiu entrar, tenha como chegar ao painel.

**Requisitos:** FR-1, FR-4, AR-7, AR-17, AR-37 (desativar, trava do último admin), UX-DR-28 (desativar com confirmação), UX-DR-39, NFR-11, NFR-12

**Acceptance Criteria:**

**Dado** uma pessoa ativa na tabela de acessos
**Quando** o admin clica em "Desativar"
**Então** abre um diálogo "Desativar <e-mail>? A pessoa perde o acesso na próxima requisição, mesmo com a sessão aberta." com "Cancelar" e "Desativar"
**E** "Esc" ou "Cancelar" fecha sem alterar nada

**Dado** a confirmação
**Quando** a ação roda
**Então** começa por `exigirAdmin()` e faz `update perfis set ativo = false` como efeito principal
**E** o bloqueio no Auth entra como complemento, e a falha dele não desfaz a desativação (registrada em log sem dado pessoal)
**E** os vínculos da pessoa são mantidos

**Dado** uma pessoa desativada com sessão ainda válida
**Quando** faz a próxima requisição a qualquer página, server action ou route handler de `app/(painel)`
**Então** `escopoDoUsuario()` recusa, a sessão é encerrada e ela volta a `/auth/login?motivo=desativado`
**E** a tela de entrada mostra "Seu acesso foi desativado. Fale com quem administra o painel."
**E** o texto vem de um código fixo, nunca de mensagem do Supabase

**Dado** uma pessoa desativada
**Quando** tenta entrar de novo com a senha correta
**Então** é recusada com o mesmo texto e não chega a ver empresa alguma

**Dado** o admin logado
**Quando** tenta desativar a si mesmo, ou o último admin ativo
**Então** o servidor recusa com "Você não pode desativar o próprio acesso." ou "É preciso manter ao menos um admin ativo."
**E** uma migração adiciona trava no banco (trigger em `perfis`) que impede deixar o painel sem admin ativo por desativação ou rebaixamento, com teste pgTAP em `supabase/tests/`

**Dado** uma pessoa desativada na tabela de acessos
**Quando** o admin clica em "Reativar" e confirma
**Então** `perfis.ativo` volta a `true`, o bloqueio do Auth é removido e os vínculos mantidos voltam a valer
**E** a pessoa entra de novo com a mesma senha e vê as mesmas empresas
**E** a linha mostra "ativo" e deixa de oferecer "Reativar"

**Dado** uma pessoa com situação "convite pendente"
**Quando** o admin clica em "Reenviar convite"
**Então** um novo e-mail de convite sai, no mesmo formato de link da história 1.5 (`/auth/confirm` com `type=invite` e `next=/auth/update-password`) e com token novo, e o novo link define a senha e entra
**E** o convite de quem já definiu a senha não tem essa ação
**E** falha do envio mostra "Não foi possível enviar o convite agora. Tente de novo." sem texto do Supabase

**Dado** as ações desta história (desativar, reativar, reenviar convite)
**Quando** chamadas por leitor, inativo ou sem sessão, inclusive por um admin já desativado com sessão aberta
**Então** cada uma começa por `exigirAdmin()` e recusa sem tocar no banco nem na Admin API
**E** o teste orientado a tabela da história 1.4 passa a incluí-las

**Dado** `isolamento.test.ts`
**Quando** roda
**Então** inclui o caso do usuário desativado com vínculos intactos, que continua sem escopo, e o caso do perfil ausente, também recusado

**Dado** o épico concluído
**Quando** se percorre UJ-5 ponta a ponta no ambiente local (convite, vínculo, entrada, desativação, reativação)
**Então** a evidência fica no PR e FR-1 a FR-5 têm ao menos uma história que os cobre

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build` e `supabase test db`
**Então** os quatro comandos passam e os testes pgTAP ficam verdes

## Epic 2: Achar qualquer nota e entregar a segunda via

Caio (atendimento) busca por nome, número ou chave colada em todas as empresas dele, abre a ficha com linha do tempo, baixa XML ou DANFE e manda o link permanente. Nascem aqui o layout do painel (menu, tema, sinal de só consulta e busca global), as leituras da porta `FonteNfe` (nota por chave, listagem, XML e DANFE) com adaptador endurecido, o domínio da chave, a formatação de exibição e o erro tipado na tela. Até o Épico 3, `/` mostra a busca.

### Story 2.1: Casca do painel com menu, tema e sinal de só consulta

**Issue:** [#7](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/7)

Como Caio (atendimento),
quero um menu que funcione no computador e no celular, com tema claro e escuro e a indicação de que o painel é só de consulta,
para que eu navegue por todas as telas do mesmo jeito e saiba o que o painel não faz.

**Requisitos:** FR-24 (sinal de só consulta), AR-48 (herdado pelo layout), UX-DR-1, UX-DR-2, UX-DR-3, UX-DR-4, UX-DR-5 (`sheet`), UX-DR-6, UX-DR-27, UX-DR-44, UX-DR-45, UX-DR-51 (link para pular, título por rota, reflow), UX-DR-52, UX-DR-53, NFR-9, NFR-14, NFR-12

**Acceptance Criteria:**

**Dado** `app/globals.css`
**Quando** se lê o tema claro
**Então** existem variáveis CSS de situação para autorizada, rejeitada em aberto, rejeitada resolvida, cancelada, denegada e em processamento, mais `provavel-reenvio-*`, cada uma com par fundo, texto e borda, com os valores do DESIGN.md
**E** teste vitest lê o CSS e confere contraste mínimo de 4,5:1 do texto sobre o fundo e de 3:1 da borda sobre o fundo da página para cada par
**E** os tokens neutros herdados do shadcn não foram redefinidos

**Dado** o tema escuro (`.dark`, `next-themes`)
**Quando** se lê o CSS
**Então** os mesmos pares existem com os valores `-dark` do DESIGN.md e passam no mesmo teste de contraste
**E** nenhum componente do painel usa `chart-1` a `chart-5` (conferido por busca)

**Dado** os papéis tipográficos e os tokens de espaço e forma do DESIGN.md
**Quando** se examinam as classes utilitárias do projeto
**Então** existem `page-title` (24/32), `section-title` (18/28), `body` (14/20), `label-small` (12/16), `total` (30/36) e `chave` (monoespaçada do sistema, 13/20), com `tabular-nums` disponível para número comparável
**E** existem a linha de 44 px, o cartão de no mínimo 64 px, o alvo de toque de 44 px, a margem lateral de 16 px no celular e a largura máxima de conteúdo de 1152 px, sem sombra como hierarquia

**Dado** um usuário ativo numa tela de `app/(painel)` em largura `lg` (1024 px) ou maior
**Quando** a página abre
**Então** vê uma barra lateral fixa com a lista de itens de navegação, que nesta história tem só "Acessos" (rota `/acessos`), exclusivo do admin, com o item da rota atual marcado por `aria-current="page"`
**E** nenhum item tem contador
**E** o admin vê "Acessos" e o leitor não vê (o 404 do leitor em `/acessos` continua valendo), e o leitor vê a barra só com o menu do usuário
**E** o item "Buscar" entra com a história 2.5, "Fila" no Épico 3 e "Resumo" no Épico 4, e `/` continua com o conteúdo do Épico 1 (casca com título "Painel de NF-e")

**Dado** a mesma tela abaixo de `lg`
**Quando** a pessoa toca o botão com nome acessível "Abrir menu"
**Então** o `sheet` do shadcn abre com os mesmos itens, "Esc" fecha e devolve o foco ao botão, e escolher um item fecha a gaveta e navega
**E** nenhum item do menu fica fora da gaveta

**Dado** o menu do usuário na barra lateral e no cabeçalho da gaveta
**Quando** a pessoa o abre
**Então** vê o e-mail da conta, o seletor de tema com "Sistema", "Claro" e "Escuro" (padrão "Sistema") e o botão "Sair" (que sai da casca provisória de `/` e passa para cá)
**E** a escolha de tema vale nos dois layouts e sobrevive a recarregar a página
**E** com `prefers-reduced-motion` a troca de tema não anima

**Dado** qualquer rota de `app/(painel)`
**Quando** a pessoa usa o teclado
**Então** o primeiro item focável é o link "Pular para o conteúdo", visível ao receber foco, que leva a `<main id="conteudo">`
**E** cada rota tem título de página próprio no formato "<tela> · Painel de NF-e" ("Acessos" em `/acessos`; `/` mantém o título "Painel de NF-e" da história 1.1 até a 2.5)
**E** o foco tem anel `ring` sempre visível

**Dado** qualquer rota de `app/(painel)`
**Quando** a página renderiza
**Então** o rodapé fixo do layout mostra "Painel de consulta. Emitir, corrigir e cancelar são feitos no emissor." em todas as telas, inclusive `/acessos`
**E** teste de renderização do layout falha se houver botão ou link com rótulo "emitir", "corrigir", "reenviar", "cancelar" ou "inutilizar"

**Dado** o layout nas larguras 320, 768 e 1280 px, nos dois temas
**Quando** se percorre `/` e `/acessos`
**Então** não há rolagem horizontal em 320 px e o zoom de 200% não perde conteúdo
**E** a evidência (capturas ou saída do navegador) vai no PR

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 2.2: Ficha da nota por chave e link permanente

**Issue:** [#8](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/8)

Como Caio (atendimento),
quero abrir a ficha de uma nota pela chave, inclusive por um link que recebi,
para que eu veja a situação e os dados principais sem depender do fiscal, e passe o link adiante.

**Requisitos:** FR-3, FR-11 (dígito conferido no painel), FR-12, FR-14 (inclui UF do emitente), FR-18, AR-3, AR-4, AR-8 (parte do adaptador: lista de CNPJs vazia), AR-9, AR-18 (chave, estado da rejeição, formatação), AR-20, AR-23, AR-27, AR-34 (formatação como função de domínio), AR-35 (chave normalizada na URL), AR-36, AR-38, AR-39 (parte: aberta e resolvida pelo vínculo confirmado), AR-40 (parte da chave), AR-41 (teste com chave alfanumérica), AR-45, AR-48, UX-DR-7, UX-DR-21, UX-DR-22, UX-DR-40, UX-DR-41, UX-DR-45, NFR-4, NFR-9, NFR-12

**Acceptance Criteria:**

**Dado** o módulo de domínio da chave em `lib/painel/dominio/`
**Quando** recebe chave com pontos, espaços e quebras de linha, em minúsculas, curta, longa ou com dígito errado
**Então** `normalizarChave` devolve 44 caracteres `[0-9A-Z]` em maiúsculas ou recusa, `chaveValida` confere o dígito e `extrairDaChave` devolve código da UF, CNPJ, série e número
**E** teste vitest cobre chave pura, chave formatada, dígito errado, tamanho errado e uma chave com CNPJ alfanumérico sintético
**E** para chave com letras o dígito é conferido pela regra vigente registrada em comentário e, enquanto R2 estiver aberta, a chave com letras e dígito divergente ainda é consultada (AR-41), o que o teste prova

**Dado** as funções de formatação de exibição no domínio (`formatarChave` em grupos de 4, `formatarCnpj`, `formatarDataHora`, `formatarValor`)
**Quando** recebem dados sintéticos
**Então** data e hora saem em America/Sao_Paulo, e uma emissão às 02:50Z aparece no dia anterior às 23:50
**E** o valor sai em reais no padrão pt-BR
**E** a UI chama só essas funções e o serviço devolve dado bruto (AR-34), conferido por teste de varredura em `components/painel/**` e `app/(painel)/**` que acusa `toLocaleString`, `Intl.` e `toFixed` fora do domínio

**Dado** a porta `FonteNfe`
**Quando** ganha `obterNota(escopo, chave)`
**Então** devolve o tipo `Nota` do domínio (com `eventos`, `arquivos` e `reenvioDe` ou `reenviadaComo`), sem nenhum nome de campo do contrato acima do adaptador
**E** teste de tipo prova que todo método de leitura, exceto `listarEmpresas`, recebe `Escopo` como primeiro parâmetro e que a porta não tem método de escrita

**Dado** o adaptador HTTP
**Quando** `obterNota` roda
**Então** recusa com `ErroFonte` tipo `invalido` o `Escopo` com lista de CNPJs vazia e a chave que não passa em `normalizarChave` e `chaveValida`, sem chamar a API
**E** chama `GET {NFE_API_URL}/nfe/{chave}` e, se a nota devolvida tiver chave diferente da pedida, falha como `invalido` e registra log sem dado pessoal
**E** só classifica 404 como `nao_encontrada` quando a resposta tem `content-type: application/json` e o campo `erro`, e qualquer outro 404 vira `indisponivel`
**E** testes rodam contra a API simulada e contra respostas fabricadas, com dados sintéticos

**Dado** o serviço `obterFicha(escopo, chave)` em `lib/painel/servicos/`
**Quando** a chave é inválida, o CNPJ emitente extraído da chave está fora do escopo, o escopo é "sem empresas liberadas" ou a API responde `nao_encontrada`
**Então** devolve `ResultadoNota` = `inexistente` nos quatro casos, sem diferença de forma
**E** nos três primeiros casos não chama a API
**E** quando a API devolve nota cujo `cnpjEmitente` está fora do escopo, devolve `inexistente` e registra o fato como bug, sem PII
**E** quando a leitura falha por rede, tempo esgotado ou 5xx o erro tipado sobe e não vira `inexistente`

**Dado** uma nota do escopo
**Quando** Caio abre `/nota/<chave>`
**Então** vê o cabeçalho com a razão social do emitente (de `empresas`) em `page-title`, o CNPJ, "série / número", o selo de situação, a chave agrupada de 4 em 4 com o botão de copiar, a data de emissão e, quando existirem, destinatário e valor
**E** série, número e CNPJ saem da chave quando a API não os traz
**E** a página tem título "Nota <série> / <número> · Painel de NF-e" e não aparece nenhum rótulo cru do contrato (`em_processamento`, `reenviadaComo`)
**E** no celular a chave quebra em duas linhas de 22 posições e o botão de copiar fica em linha própria

**Dado** o cabeçalho da ficha de uma nota do escopo
**Quando** renderiza
**Então** mostra a UF do emitente, tirada do código de UF da chave por `extrairDaChave` e por um mapa IBGE para sigla no domínio ([CONFIRMADO] no PRD, FR-14), mesmo que a API não a devolva
**E** teste cobre SE (28), SP (35) e BA (29) com chaves sintéticas montadas no teste, porque os dados da simulada só trazem o código 28 até a 3.1 corrigir o gerador
**E** código de UF fora do mapa mostra "UF indisponível" [SUPOSIÇÃO] em vez de célula vazia

**Dado** o componente `situacao-badge`
**Quando** renderiza cada situação
**Então** mostra ícone lucide de 14 px com `aria-hidden` e rótulo de texto em minúsculas ("autorizada", "rejeitada em aberto", "rejeitada resolvida", "cancelada", "denegada", "em processamento"), com borda de 1 px e os tokens da história 2.1
**E** a subdivisão da rejeitada vem de `classificarRejeicoes(rejeitadas, universo)`, função pura do domínio, sem relógio e sem I/O, em que `universo` é o mapa por chave das notas conhecidas com a situação, e que devolve por rejeitada o `estado` "resolvida" ou "em_aberto" só pelo vínculo confirmado de `reenviadaComo` e, quando há vínculo confirmado, o `reenvio` com `{ tipo: 'informado', chave }`
**E** é "resolvida" quando o último elo da cadeia, com limite fixo de 5 elos, está autorizado, e "em_aberto" quando a cadeia termina em elo rejeitado, em processamento, cancelado, desconhecido, fora do universo ou passa de 5 elos, o que teste de tabela cobre com cadeias de 1, 2 e 6 elos
**E** esta função não tem ramo de "provável reenvio" (`tipo` "provavel"): a 3.2 só o acrescenta, estendendo a mesma função, sem trocá-la; o `reenvio` "informado" já existe aqui e é a fonte do vínculo da ficha na 2.3
**E** o serviço `universoDeReenvio(escopo, rejeitadas)` nesta versão só segue a cadeia por chave, dentro do escopo, e é o único lugar que lê `reenviadaComo` em `lib/painel/servicos/` e em `app/(painel)/` (varredura em teste); teste com chave de outra empresa na cadeia prova que nunca sai do escopo

**Dado** o botão "copiar chave"
**Quando** Caio o aciona por clique ou por Enter
**Então** a área de transferência recebe a chave pura de 44 posições, sem agrupamento
**E** o rótulo vira "chave copiada" por 2 s, anunciado por `aria-live="polite"`, e depois volta

**Dado** uma chave formatada na URL, uma chave inválida, uma chave de empresa fora do escopo e uma chave que não existe
**Quando** a pessoa abre `/nota/<chave>`
**Então** a chave formatada redireciona para a chave normalizada
**E** os outros três casos respondem 404 com a mesma tela "Nota não encontrada.", sem a expressão "sem acesso", e teste compara status, corpo e cabeçalhos dos três
**E** a resposta sai com `Cache-Control: private, no-store`

**Dado** a API fora do ar, com tempo esgotado ou pedido inválido ao abrir uma ficha
**Quando** a tela renderiza o erro
**Então** mostra "Não foi possível consultar as notas agora." com o botão "tentar de novo", no estilo `destructive`, sem código técnico, URL interna ou corpo da API
**E** "tentar de novo" refaz a consulta da rota, sem cache entre requisições
**E** a tela de erro não se confunde com "Nota não encontrada."

**Dado** o link permanente `/nota/<chave>`
**Quando** o financeiro o abre sem sessão
**Então** é levado a `/auth/login?next=/nota/<chave>` e, depois de entrar, volta à mesma ficha
**E** se for vinculado à empresa da nota vê a ficha, e se não for vê "Nota não encontrada." (UJ-3)
**E** a evidência da execução local vai no PR

**Dado** `lib/painel/servicos/isolamento.test.ts` com `FonteNfe` falsa que registra chamadas e falha com CNPJ fora do escopo
**Quando** o escopo é {A} e se pede a ficha pela chave de uma nota da empresa B, pela mesma chave formatada e por uma chave inexistente
**Então** os três resultados são iguais entre si (`inexistente`) e a falsa não registra chamada com CNPJ de B
**E** o caso do link permanente (mesma função de serviço, aberta por usuário sem vínculo) entra no arquivo
**E** com escopo "sem empresas liberadas" nenhuma chamada acontece

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 2.3: Linha do tempo, reenvios ligados e aviso de só consulta na ficha

**Issue:** [#9](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/9)

Como Caio (atendimento),
quero ver na ficha os eventos da nota, com código e motivo exatamente como vieram da SEFAZ, e seguir o reenvio nas duas pontas,
para que eu confirme um cancelamento ou explique a rejeição ao financeiro sem abrir o emissor.

**Requisitos:** FR-15 (inclui carta de correção e inutilização, A11), FR-16 (vínculo informado pela API; o provável reenvio estimado fica no Épico 3), FR-24, AR-45 (chave citada passa pelo escopo), AR-38, AR-52 (fixtures), UX-DR-23, UX-DR-24 (vínculo), UX-DR-26, UX-DR-45, UJ-3, NFR-8, NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** a ficha de uma nota do escopo
**Quando** a seção "Linha do tempo" renderiza
**Então** é uma `<ol>` em ordem cronológica por data e hora, com trilho de 2 px e marcador circular de 10 px
**E** cada item mostra o tipo em português (Envio, Autorização, Rejeição, Cancelamento, Denegação), com peso 500, e a data e hora em `<time datetime>` no horário de Brasília e em `muted-foreground`
**E** nenhum valor cru do contrato (`autorizacao`, `cancelamento`) chega à tela

**Dado** um evento de rejeição com código "204" e motivo "Duplicidade de NF-e"
**Quando** a ficha renderiza
**Então** o código e o motivo aparecem literais em `body`, sem truncar e sem reticências
**E** nenhum texto de correção, causa provável ou orientação é acrescentado, o que teste de renderização prova comparando o texto do item com os campos de entrada

**Dado** a nota cancelada de UJ-3, aberta por Caio com a chave colada
**Quando** a ficha renderiza
**Então** mostra o selo "cancelada" e, na linha do tempo, o evento "Cancelamento" com data e hora
**E** o protocolo aparece só se o evento o trouxer, com teste para os dois casos (com e sem protocolo)

**Dado** uma fixture sintética de nota com eventos de carta de correção e de inutilização [SUPOSIÇÃO: a API simulada não traz esses eventos e a API real é incerta (A11), então o caso é testado com fixture]
**Quando** a ficha renderiza a linha do tempo
**Então** os dois aparecem em ordem cronológica com os nomes "Carta de correção" e "Inutilização" [SUPOSIÇÃO], data e hora no mesmo formato dos demais eventos e o protocolo só se o evento o trouxer
**E** o texto da carta, se vier, aparece literal, sem resumo nem correção acrescentada
**E** nenhum valor cru do contrato chega à tela

**Dado** o último evento da linha do tempo
**Quando** renderiza
**Então** o marcador tem contorno na cor da situação atual da nota
**E** no celular a linha do tempo é vertical em coluna única

**Dado** uma nota rejeitada com `reenviadaComo` dentro do escopo
**Quando** a ficha renderiza, com o vínculo vindo do `reenvio` `{ tipo: 'informado', chave }` de `classificarRejeicoes` (2.2), sem ler `reenviadaComo` fora de `universoDeReenvio`
**Então** mostra o vínculo "Reenvio autorizado: <série> / <número>" com link para `/nota/<chave do reenvio>`
**E** na ficha do reenvio aparece "Reenvio da nota <série> / <número>" com link de volta
**E** os dois vínculos passam por `obterFicha(escopo, ...)` e nunca por chamada direta à fonte

**Dado** uma nota cujo `reenvioDe` ou `reenviadaComo` aponta para chave de empresa fora do escopo
**Quando** a ficha renderiza
**Então** mostra só "reenvio em empresa não liberada", sem chave e sem link
**E** o texto serializado da ficha não contém a chave citada (teste)
**E** chave citada dentro do escopo que a API não encontra não gera link nem texto de reenvio

**Dado** a ficha de rejeitada em aberto
**Quando** renderiza
**Então** mostra o bloco informativo com ícone `info` e borda neutra (não vermelha) com "A correção e o reenvio são feitos no emissor."
**E** sem reenvio ligado acrescenta "sem reenvio autorizado conhecido"
**E** o bloco não aparece nas outras situações nem na rejeitada resolvida

**Dado** fixtures sintéticas montadas nos testes (autorizada, rejeitada com reenvio autorizado, rejeitada sem reenvio, cancelada, denegada, em processamento)
**Quando** a ficha de cada uma renderiza
**Então** o selo, a linha do tempo e o bloco informativo esperados aparecem
**E** nenhuma ficha tem botão ou link para emitir, corrigir, reenviar, cancelar ou inutilizar (varredura de rótulos nas seis renderizações)

**Dado** `isolamento.test.ts`
**Quando** a rejeitada de A tem `reenviadaComo` apontando para nota de B
**Então** o modelo devolvido pelo serviço da ficha não contém a chave de B em nenhum campo
**E** a falsa não registra chamada com CNPJ de B

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 2.4: Baixar XML e DANFE com estado explícito

**Issue:** [#10](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/10)

Como Caio (atendimento),
quero baixar o XML ou o DANFE da nota com um clique, e ler o motivo quando o arquivo não existe,
para que eu entregue a segunda via ao cliente sem depender do fiscal.

**Requisitos:** FR-3, FR-17, UJ-2 (clímax), AR-3, AR-18 (estado do arquivo), AR-35 (route handlers de download), AR-38, AR-44, AR-45 (`arquivo_ausente`), AR-47, AR-48, UX-DR-25, UX-DR-41, UX-DR-45, NFR-8, NFR-12

**Acceptance Criteria:**

**Dado** `estadoDoArquivo(situacao, disponivelNaApi)` no domínio
**Quando** recebe cada uma das cinco situações e cada booleano, para XML e para DANFE
**Então** rejeitada e em processamento dão "não se aplica" para os dois arquivos, denegada dá XML conforme o booleano e DANFE "não se aplica", e autorizada e cancelada dão "disponível" com verdadeiro e "indisponível" com falso
**E** teste orientado a tabela cobre as 20 combinações

**Dado** a porta `FonteNfe`
**Quando** ganha `obterXml(escopo, chave)` e `obterDanfe(escopo, chave)`
**Então** cada uma devolve `{ conteudo, tipoMidia, nomeArquivo }` com tipo e nome vindos da resposta da API, sem cache
**E** o adaptador converte 404 do endpoint de arquivo, para uma nota que existe, em `ErroFonte` tipo `arquivo_ausente`, distinto de `nao_encontrada`
**E** o teste de tipo da história 2.2 passa a cobrir os dois métodos (escopo como primeiro parâmetro)

**Dado** o serviço `baixarArquivo(escopo, chave, tipo)`
**Quando** roda
**Então** resolve primeiro a ficha (`obterFicha`), decide o estado pela função de domínio e só chama a fonte quando o estado é "disponível"
**E** para estado diferente de "disponível" nunca chama o endpoint de arquivo, o que teste com a falsa prova nos 4 casos de situação sem arquivo
**E** nota fora do escopo ou inexistente devolve `inexistente` sem chamar a API

**Dado** os route handlers `app/(painel)/nota/[chave]/xml/route.ts` e `.../danfe/route.ts`
**Quando** um usuário vinculado pede o arquivo de uma nota disponível
**Então** a resposta traz o conteúdo, o `content-type` da API e `Content-Disposition: attachment` com o nome da API
**E** sai com `Cache-Control: private, no-store`
**E** cada handler começa por `escopoDoUsuario()`, e teste orientado a tabela sobre a lista de handlers confirma isso

**Dado** o mesmo download pedido para nota fora do escopo, nota inexistente e chave inválida
**Quando** as três respostas são comparadas
**Então** status 404, corpo ("Nota não encontrada.") e cabeçalhos são idênticos
**E** sem sessão o `proxy.ts` leva à entrada com `next` apontando para o download

**Dado** o link de download aberto para nota do escopo cujo arquivo está "indisponível" ou "não se aplica"
**Quando** o handler responde
**Então** redireciona (303) para `/nota/<chave>`, onde o motivo está visível
**E** nenhum download termina em página de erro técnica ou em corpo JSON

**Dado** a fonte fora do ar ou `arquivo_ausente` durante um download
**Quando** o handler responde
**Então** mostra uma página curta com "Não foi possível baixar o arquivo agora. Tente de novo." [SUPOSIÇÃO] e o link "Voltar à nota", sem código técnico
**E** `arquivo_ausente` mostra "O arquivo não está disponível para esta nota." [SUPOSIÇÃO] com o mesmo link

**Dado** a ficha de uma nota autorizada com XML e DANFE disponíveis (UJ-2, clímax)
**Quando** Caio clica em "Baixar DANFE"
**Então** o arquivo é baixado com um clique, sem passo extra
**E** "Baixar XML" funciona do mesmo jeito
**E** os dois botões têm nome acessível e ícone `download`

**Dado** um arquivo "indisponível" ou "não se aplica"
**Quando** a ficha renderiza o botão
**Então** o botão usa `aria-disabled`, mantém o foco, tem fundo `muted` e texto `muted-foreground`, com a mesma altura e largura do habilitado
**E** o motivo aparece em texto visível logo abaixo, nunca só em tooltip: "O XML não está disponível para esta nota." e "O DANFE não está disponível para esta nota." (indisponível) [SUPOSIÇÃO], "Nota denegada não tem DANFE." (denegada) [SUPOSIÇÃO], "Nota em processamento ainda não tem XML nem DANFE." (em processamento) [SUPOSIÇÃO]
**E** na rejeitada os dois ficam desabilitados com "Nota rejeitada não tem XML nem DANFE; os arquivos ficam no reenvio autorizado." e, havendo reenvio ligado e dentro do escopo, o link para ele

**Dado** a nota denegada de UJ-2
**Quando** Caio abre a ficha
**Então** o DANFE está desabilitado com o motivo e o XML continua disponível e baixa

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A} e se pede XML e DANFE da nota de B (chave pura e formatada) e de uma nota inexistente
**Então** o serviço devolve `inexistente` nos seis casos e a falsa não registra nenhuma chamada de arquivo nem de nota com CNPJ de B
**E** os resultados dos handlers (status, corpo, cabeçalhos) são iguais entre B e inexistente

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 2.5: Campo de busca global e busca por chave

**Issue:** [#11](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/11)

Como Caio (atendimento),
quero um campo de busca no topo de todas as telas onde eu cole a chave que veio no e-mail,
para que eu encontre a nota e confirme o cancelamento sem conferir dígito por dígito.

**Requisitos:** FR-2, FR-3, FR-10 (chave), FR-11, FR-12, FR-13 (tecla "/", busca sem resultado), UJ-3, AR-8, AR-29 (rota `/busca`), AR-35, AR-45, AR-38, UX-DR-15, UX-DR-27 (item "Buscar"), UX-DR-37, UX-DR-38, UX-DR-41, UX-DR-45, UX-DR-48, NFR-4, NFR-6, NFR-12

**Acceptance Criteria:**

**Dado** qualquer tela de `app/(painel)`
**Quando** a página abre
**Então** o campo de busca está no cabeçalho, com `<label>` ou nome acessível "Buscar nota" mesmo com o ícone de lupa, e no celular ocupa a largura total
**E** o envio é por Enter ou botão, sem consulta a cada tecla (teste: digitar não dispara chamada)
**E** o campo envia para `/busca?q=<texto>`

**Dado** o foco fora de qualquer campo de texto
**Quando** a pessoa aperta "/"
**Então** o cursor vai para o campo de busca
**E** com o foco já num campo de texto, "/" digita a barra normalmente
**E** "Esc" limpa a mensagem de erro do campo

**Dado** a rota `/` (provisória até o Épico 3)
**Quando** um usuário com empresas abre
**Então** vê o título "Buscar nota", o campo de busca e a linha "Busca em N empresas: <apelido>, <apelido>" [SUPOSIÇÃO], com o apelido vindo de `nomeCurtoDaEmpresa` (a lista de empresas da casca da história 1.3 migra para cá, e o teste dela passa a olhar o serviço)
**E** no desktop o foco já está no campo, e no celular não, para o teclado não abrir sozinho

**Dado** o menu da história 2.1
**Quando** esta história é concluída
**Então** a lista de itens ganha "Buscar" (rota `/`, `aria-current="page"`, sem contador) antes de "Acessos", na barra lateral e na gaveta
**E** o título de página de `/` passa a "Buscar nota · Painel de NF-e", com o título "Buscar nota" na tela, no lugar do título "Painel de NF-e" da história 1.1

**Dado** uma chave colada com pontos, espaços e quebras de linha
**Quando** a pessoa cola no campo
**Então** o campo guarda a chave normalizada (44 caracteres)
**E** colar a chave formatada e colar a pura levam à mesma nota

**Dado** uma entrada que, normalizada, tem 44 caracteres mas dígito verificador errado
**Quando** a pessoa envia
**Então** aparece "chave inválida, confira os dígitos" abaixo do campo, ligada por `aria-describedby` e anunciada
**E** não há navegação nem chamada à API (teste com a falsa e espião em `fetch`)
**E** editar o campo ou apertar "Esc" limpa a mensagem

**Dado** uma chave válida de nota do escopo
**Quando** Caio envia a busca
**Então** `/busca?q=<chave>` redireciona para `/nota/<chave normalizada>` (UJ-3, passos 1 a 3)
**E** a ficha mostra a situação "cancelada" e o evento de cancelamento no caso da nota cancelada sintética

**Dado** uma chave válida de nota inexistente ou de empresa fora do escopo
**Quando** Caio envia a busca
**Então** `/busca?q=<chave>` mostra "Nenhuma nota encontrada em N empresas.", com N igual ao número de empresas do escopo e singular correto para 1 ("1 empresa")
**E** a resposta é idêntica nos dois casos (teste compara status e corpo)

**Dado** uma chave com letras nas posições do CNPJ do emitente, sintética
**Quando** a pessoa a envia
**Então** não é recusada como "chave inválida" por causa das letras
**E** a API é consultada mesmo quando o dígito, pela regra vigente, não confere (AR-41), e o resultado "Nenhuma nota encontrada em N empresas." é o esperado com a API simulada

**Dado** uma entrada que não é chave (número, nome, CNPJ ou CPF)
**Quando** a pessoa envia nesta história
**Então** o campo mostra "Digite ou cole a chave de acesso de 44 caracteres." [SUPOSIÇÃO] e nada é consultado
**E** a história 2.6 substitui esse texto ao acrescentar número, e a 2.7 ao acrescentar nome, CNPJ e CPF

**Dado** um usuário ativo sem vínculos
**Quando** abre `/` ou envia qualquer busca
**Então** vê "Você ainda não tem empresas liberadas. Peça acesso a quem administra o painel." e nenhuma nota
**E** nenhuma chamada HTTP à API de NF-e é feita, com o campo e o menu ainda navegáveis

**Dado** a API fora do ar ao buscar uma chave válida
**Quando** `/busca` renderiza
**Então** mostra "Não foi possível consultar as notas agora." com "tentar de novo", sem confundir com "Nenhuma nota encontrada"

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A} e se busca pela chave de B (pura e formatada), por chave de dígito errado e por chave inexistente
**Então** a chave de B e a inexistente dão o mesmo resultado de busca (`inexistente`), a de dígito errado não gera nenhuma chamada e a falsa nunca registra CNPJ de B
**E** a busca por chave usa o mesmo serviço da ficha, sem caminho paralelo

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 2.5b: Listagem de notas que nunca sai do escopo

**Issue:** [#28](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/28)

Como Caio (atendimento),
quero que a busca por número consulte só as empresas que me foram liberadas e jamais devolva uma nota de outra empresa, mesmo que a API devolva dado fora do pedido,
para que eu confie no que a lista mostra antes de a tela existir.

Nota de escopo: esta história é de base. Não traz tela nova; o que a pessoa ganha é a garantia, verificável por teste, de que a consulta por número só alcança as empresas dela. A tela vem na 2.6.

**Requisitos:** FR-3, FR-10 (número e janela de busca), AR-3 (`listarNotas`), AR-8 (parte do adaptador: lista vazia e CNPJ vazio depois de normalizado), AR-22 (`consultadoEm`), AR-23, AR-28, AR-35 (paginação só dentro do adaptador), AR-36, AR-38, AR-40, AR-41 (adaptador recusa CNPJ que não chegue idêntico à API), AR-43 (`agora()` injetável), AR-46, AR-52 (fixtures), NFR-4, NFR-11, NFR-12

**Acceptance Criteria:**

**Dado** a porta `FonteNfe`
**Quando** ganha `listarNotas(escopo, filtro)`
**Então** `FiltroNotas` é um tipo do domínio sem campo de CNPJ (AR-36), e nesta história tem só `numero` (1 a 9 dígitos)
**E** `escopo` é o primeiro parâmetro obrigatório, e o teste de tipo da 2.2 passa a cobrir o novo método

**Dado** o adaptador HTTP em `listarNotas`
**Quando** roda
**Então** valida cada CNPJ do escopo por `normalizarCnpj`, recusa com `ErroFonte` `invalido` a lista vazia ou o CNPJ que fica vazio ou diferente depois de normalizado, e só então monta a URL com `cnpj`
**E** recusa `numero` que fica vazio depois da normalização, porque a API devolveria tudo (AR-40), e o teste prova que nenhuma requisição sai
**E** descarta da resposta qualquer item cujo `cnpjEmitente` esteja fora do escopo, tratando como bug com log sem PII
**E** nunca chama `/nfe/resumo`

**Dado** a listagem paginada da API
**Quando** o adaptador a lê
**Então** fixa `porPagina=200`, exige `pagina >= 1`, para quando o acumulado atinge `total` ou a página vem vazia, com limite máximo de páginas, e ignora o `total` como verdade absoluta
**E** deduplica por `chave`, reordena por `dataEmissao` (mais recente primeiro) e depois `chave`, e devolve `parcial` se a contagem divergir do `total` da primeira página
**E** teste com servidor fabricado de 3 páginas, página repetida e `total` inconsistente prova cada regra

**Dado** a busca por número
**Quando** o adaptador monta a consulta
**Então** não envia `de` nem `ate`: a busca não usa o período do Resumo e cobre a janela máxima de consulta da API [SUPOSIÇÃO do PRD, FR-10: a janela real depende da API do Grupo Skill]
**E** na API simulada isso significa todas as notas geradas, e a suposição fica registrada em `docs/contexto/api-nfe-simulada.md`

**Dado** o log do adaptador e dos serviços
**Quando** uma falha envolve documento ou nome de destinatário
**Então** CPF e CNPJ de destinatário aparecem mascarados (só os 2 últimos dígitos) e nome de pessoa não aparece
**E** teste captura o log de uma falha com CPF sintético e confirma que o número completo não está lá

**Dado** `agora()` injetável e a leitura de notas
**Quando** o serviço devolve um conjunto
**Então** o conjunto traz `consultadoEm` em ISO com offset de Brasília, vindo de `agora()`, e nenhuma função de domínio lê o relógio
**E** não há cache entre requisições nem `'use cache'` (AR-23)

**Dado** `isolamento.test.ts` e um servidor fabricado que devolve notas de A e de B para o mesmo número
**Quando** o escopo é {A} e se chama `listarNotas`
**Então** o resultado tem só notas de A, a chamada leva exatamente a lista {A} e "sem empresas liberadas" não gera chamada
**E** nenhum valor de parâmetro de URL altera a lista de CNPJs enviada

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 2.6: Busca por número com resultados em lista

**Issue:** [#12](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/12)

Como Caio (atendimento),
quero digitar o número da nota e ver as notas com esse número em todas as minhas empresas, da mais recente para a mais antiga,
para que eu ache a nota certa mesmo quando o número se repete em empresas diferentes.

**Requisitos:** FR-10 (número), FR-13, AR-22 (`consultadoEm` na tela), AR-23, AR-35 (paginação em memória), AR-36, AR-38, AR-39 (uso do classificador), AR-52 (fixtures), UX-DR-5 (`skeleton`), UX-DR-10, UX-DR-19 (Resultados), UX-DR-20, UX-DR-31, UX-DR-33, UX-DR-37, UX-DR-41, UX-DR-49, UX-DR-50, UX-DR-53, NFR-4, NFR-6, NFR-12. Depende da 2.5b (`listarNotas`, adaptador endurecido, paginação da API, log mascarado, `agora()`)

**Acceptance Criteria:**

**Dado** `classificarConsulta(texto)` no domínio e o filtro `numero` da 2.5b
**Quando** a história é concluída
**Então** a função devolve `chave`, `numero` (1 a 9 dígitos) ou `nao_suportada`, coberta por teste
**E** a porta, o adaptador e o filtro vêm da 2.5b e esta história só os usa

**Dado** o serviço `buscarNotas(escopo, consulta)` e `agora()` da 2.5b
**Quando** roda com número que existe em duas empresas do escopo
**Então** devolve duas notas, distinguidas por apelido e série, ordenadas da emissão mais recente para a mais antiga, com `consultadoEm` em ISO com offset de Brasília
**E** cada item traz apelido (por `nomeCurtoDaEmpresa`), série, número, destinatário, valor (quando vier), situação e data
**E** para as rejeitadas da página visível classifica por `classificarRejeicoes` com `universoDeReenvio(escopo, rejeitadas)` da 2.2, sem busca de cadeia própria, e o elo desconhecido conta como "em aberto" (AR-39; a 3.2 acrescenta o provável sem mudar esta história)

**Dado** `/busca?q=1000` em tela de 1024 px ou mais
**Quando** a pessoa envia a busca
**Então** vê uma `<table>` com legenda acessível "Resultados da busca", cabeçalhos "Empresa", "Série / número", "Destinatário", "Valor" (só se a API trouxer), "Situação" e "Data", linhas de 44 px e o selo em cada nota
**E** o número é um link para a ficha, e a linha inteira também abre a ficha
**E** o número que existe em duas empresas aparece como duas linhas
**E** sem `valorTotal` na fixture a coluna "Valor" não aparece, em vez de ficar vazia

**Dado** a mesma busca abaixo de `md`
**Quando** a página renderiza
**Então** a lista é uma `<ul>` de cartões em coluna única, com o apelido e o selo na primeira linha, "série / número" e data na segunda, destinatário e valor na terceira
**E** cada cartão tem nome acessível "apelido, série X número Y, situação, destinatário" e é todo alvo de toque, com no mínimo 64 px

**Dado** mais de 50 resultados
**Quando** a pessoa usa "anterior" e "próxima"
**Então** a tela mostra "1 a 50 de N" e muda de página por parâmetro `pagina` na URL, em memória sobre o conjunto lido, sem rolagem infinita
**E** uma região `aria-live="polite"` anuncia "N notas encontradas"

**Dado** a faixa "consultado às HH:MM" e o botão de atualizar nos Resultados
**Quando** a pessoa clica em atualizar
**Então** o botão fica desabilitado com indicador, os dados atuais permanecem e a hora e a lista só mudam juntas quando a resposta chega
**E** a hora vem de `consultadoEm` (Brasília), anunciada em `aria-live="polite"`, e nada atualiza sozinho (teste: nenhum timer de consulta)

**Dado** a carga dos Resultados
**Quando** a consulta ainda não voltou
**Então** a tela mostra de 5 a 8 itens de esqueleto no formato de linha (tabela) ou de cartão (celular), com o componente `skeleton` instalado do shadcn
**E** com `prefers-reduced-motion` o esqueleto não pulsa

**Dado** um número que não existe em nenhuma empresa do escopo e a API fora do ar
**Quando** as duas situações são exercitadas
**Então** a primeira mostra "Nenhuma nota encontrada em N empresas." e a segunda "Não foi possível consultar as notas agora." com "tentar de novo", e nunca uma pela outra

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A}, a falsa tem notas de A e de B com o mesmo número e se busca esse número, um número que só existe em B e um número que não existe
**Então** o primeiro devolve só notas de A, e os outros dois dão o mesmo resultado vazio
**E** todas as chamadas da falsa levam exatamente a lista {A}, nunca CNPJ de B, e o escopo "sem empresas liberadas" não gera chamada
**E** nenhum valor de `?empresas=` ou de outro parâmetro de URL altera a lista de CNPJs enviada

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 2.7: Busca por nome, CNPJ e CPF do destinatário

**Issue:** [#13](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/13)

Como Caio (atendimento),
quero digitar o nome do cliente, sem acento, ou o CNPJ ou CPF dele, com ou sem pontuação,
para que eu ache a nota quando o cliente só sabe quem ele é, e entregue a segunda via.

**Requisitos:** FR-3, FR-10 (nome, CNPJ, CPF), FR-13, FR-17 (UJ-2), AR-3, AR-28, AR-38, AR-41 (`normalizarCnpj` no destinatário), AR-46 (parcial), AR-52 (fixtures com CPF), UX-DR-31, UX-DR-37, UX-DR-45, UJ-2, NFR-4, NFR-12

**Acceptance Criteria:**

**Dado** `classificarConsulta` ampliada
**Quando** recebe "Indústria Teste", "industria teste", "11.222.333/0001-81", "11222333000181", "123.456.789-09" (CPF sintético válido), um CPF com dígito errado e texto de 1 ou 2 caracteres
**Então** devolve `nome`, `nome`, `cnpj`, `cnpj`, `cpf`, `cpf_invalido` e `curto`, nessa ordem, sem dependência de acento, caixa ou pontuação
**E** `cpf_invalido` mostra "CPF inválido, confira os dígitos." [SUPOSIÇÃO] e `curto` mostra "Digite ao menos 3 letras do nome." [SUPOSIÇÃO], sem consulta nos dois casos
**E** a mensagem provisória da história 2.5 ("Digite ou cole a chave de acesso de 44 caracteres.") deixa de existir

**Dado** o filtro `destinatario` na porta e no adaptador
**Quando** a busca é por nome
**Então** o adaptador envia o texto aparado e a API devolve as notas sem diferença de acento e de caixa ("industria teste" acha "Indústria Teste Épsilon S.A.")
**E** quando é CNPJ ou CPF o adaptador envia só o documento normalizado, e CNPJ com ou sem pontuação devolve o mesmo conjunto (teste com os dois formatos)

**Dado** a busca de UJ-2 com o nome de um destinatário que aparece em várias empresas do escopo
**Quando** Caio digita o nome sem acento e dá Enter
**Então** os resultados vêm de todas as empresas dele, da emissão mais recente para a mais antiga, com apelido, série, número, destinatário, valor, situação e data
**E** ele abre a ficha pelo link do número e baixa o DANFE com um clique, conforme a história 2.4

**Dado** o resultado de um destinatário com notas de uma nota denegada
**Quando** Caio abre a ficha dessa nota
**Então** o DANFE está desabilitado com o motivo e o XML continua disponível (caso de borda de UJ-2)

**Dado** um destinatário pessoa física (fixture sintética com CPF, montada nos testes)
**Quando** um usuário vinculado busca pelo CPF
**Então** a nota aparece com o nome sintético e o CPF só nas telas do usuário vinculado
**E** o CPF e o nome do destinatário não são enviados a nenhum serviço de terceiros, o que teste de varredura confirma (nenhuma chamada de rede além de `NFE_API_URL` e Supabase)

**Dado** o log do servidor numa busca por CPF ou CNPJ
**Quando** a consulta é registrada ou falha
**Então** o valor de `q` classificado como CPF ou CNPJ sai mascarado e nome de pessoa não é registrado
**E** o teste de log mascarado da história 2.5b passa a cobrir a busca por documento

**Dado** um nome com mais de 200 notas no escopo
**Quando** Caio busca
**Então** o adaptador esgota as páginas, a tela mostra "1 a 50 de N" com o N total e a paginação funciona
**E** se o limite máximo de páginas do adaptador for atingido, a tela mostra "Mostrando só parte dos resultados. Refine a busca." [SUPOSIÇÃO] e o resultado é marcado como parcial

**Dado** nome, CNPJ e CPF sem nota no escopo
**Quando** Caio busca
**Então** cada um mostra "Nenhuma nota encontrada em N empresas."
**E** o erro de API segue o texto "Não foi possível consultar as notas agora." com "tentar de novo"

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A} e a falsa tem um destinatário com notas só em B, outro só em A e outro em ambos, buscados por nome (com e sem acento), por CNPJ (com e sem pontuação) e por CPF
**Então** a busca por destinatário que só existe em B é igual à busca por destinatário que não existe em nenhuma empresa
**E** o destinatário que existe em A e em B devolve só as notas de A
**E** todas as chamadas da falsa levam exatamente a lista {A}

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

## Epic 3: Fila de atenção, terminar o dia sem pendência

Renata (fiscal) abre o painel e cai na fila: rejeições em aberto por empresa, da mais antiga para a mais recente, notas presas em processamento, bloco "aguardando confirmação" e "dia limpo". Nascem aqui a extensão do classificador único de rejeições (`classificarRejeicoes`, criado na 2.2) com o provável reenvio e a leitura da listagem no serviço que monta o universo de reenvios, reaproveitados pelo Épico 4, o provável reenvio (etiqueta, ficha e Fila), o detalhe por rejeitada com limite de concorrência e linha parcial, e a correção dos dados simulados. `/` deixa de ser a busca provisória e vira a Fila; o menu ganha "Fila" como primeiro item, e a busca continua no cabeçalho.

### Story 3.1: Dados simulados que exercitam a Fila

**Issue:** [#14](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/14)

Como Renata (fiscal),
quero que os dados de demonstração tenham UF coerente na chave, notas presas em processamento e rejeições com reenvio sem vínculo,
para que a Fila e o provável reenvio possam ser vistos e testados sem fabricar tudo à mão.

**Requisitos:** AR-52 (UF da chave, notas em processamento, provável reenvio sem vínculo, relógio da demo), AR-43 (`agora()` fixável), AR-6, NFR-11, NFR-12

**Acceptance Criteria:**

**Dado** o gerador `lib/nfe-simulada/dados.ts`
**Quando** monta a chave de cada nota
**Então** o código da UF é o IBGE da UF da empresa emitente (SE 28, SP 35, BA 29) em vez do 28 fixo
**E** toda chave continua com 44 dígitos e dígito verificador válido
**E** teste varre todas as notas e confere código da UF contra `EMPRESAS[].uf`, com um mapa sigla-para-IBGE escrito no próprio teste

**Dado** o gerador depois da mudança
**Quando** roda duas vezes com a mesma semente
**Então** os dois resultados são idênticos (determinismo mantido)
**E** os ajustes desta história são feitos depois do laço principal, sem nenhuma chamada extra ao gerador aleatório, de modo que situação, número, destinatário e valor de cada nota não mudam em relação ao gerador anterior
**E** os testes de `dados.test.ts` e os testes dos épicos 1 e 2 que dependiam de chave, contagem ou exemplo do contrato são atualizados e passam

**Dado** os dados gerados
**Quando** se conta as notas `em_processamento`
**Então** existem pelo menos 2 no último dia, ambas com evento `envio` e sem evento `autorizacao`, e `arquivos` falsos
**E** na data de referência uma tem 45 minutos de idade e outra 5 minutos, para exercitar o limite da história 3.7
**E** teste confere as duas idades e que nenhuma autorizada foi alterada

**Dado** os dados gerados
**Quando** se procura rejeitadas sem `reenviadaComo`
**Então** existem pelo menos 2 pares em que a rejeitada não tem `reenviadaComo` e a autorizada seguinte, da mesma empresa, não tem `reenvioDe`, com mesmo destinatário e mesmo valor, emitida até 24 h depois (insumo do provável reenvio da história 3.2)
**E** existem pelo menos 3 rejeitadas sem vínculo e sem nenhuma candidata, em duas empresas diferentes e com idades diferentes, a mais antiga numa empresa de UF "SE"
**E** teste prova as duas quantidades

**Dado** `agora()` da história 2.5b
**Quando** `NFE_AGORA` está definida em desenvolvimento com um instante ISO com offset [SUPOSIÇÃO]
**Então** `agora()` devolve esse instante, e sem a variável (ou fora de `NODE_ENV=development`) devolve o relógio real
**E** `.env.example` lista `NFE_AGORA` comentada, sem valor, e o README registra o valor de demo (a data de referência do gerador, 01/12/2026 às 15:00 de Brasília) [SUPOSIÇÃO]
**E** teste cobre os três casos (definida em dev, definida fora de dev, ausente)

**Dado** `docs/contexto/api-nfe-simulada.md`
**Quando** se lê a seção "Cenários que os dados cobrem"
**Então** ela descreve o código da UF por empresa, as notas em processamento no último dia e os pares sem vínculo
**E** o exemplo de resumo do contrato é recalculado a partir dos dados novos, com a saída colada do `curl` real

**Dado** a API simulada em `pnpm dev` com `NFE_AGORA` na data de referência
**Quando** Renata busca o número de uma das notas em processamento e abre a ficha
**Então** a busca e a ficha mostram o selo "em processamento", sem rótulo cru do contrato
**E** a chave exibida da ficha de uma nota da empresa de SP começa com "35" (IBGE de SP), conferido na tela
**E** a evidência vai no PR

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 3.2: Provável reenvio, com um classificador único de rejeições

**Issue:** [#15](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/15)

Como Renata (fiscal),
quero que o painel diga quando uma rejeição provavelmente já foi reenviada, e deixe claro que isso é estimativa,
para que eu confira a nota certa sem tratar uma suposição como rejeição resolvida.

**Requisitos:** FR-16 (provável reenvio nas duas fichas), FR-21 (critério de estimativa), AR-39 (extensão), AR-26, AR-43, AR-18 (estado da rejeição), AR-36, AR-38, AR-45 (chave citada passa pelo escopo), UX-DR-8, UX-DR-24 (estimado), UX-DR-45, NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** `classificarRejeicoes(rejeitadas, universo)` criada na história 2.2 (aberta ou resolvida só pelo vínculo confirmado)
**Quando** esta história a estende com o ramo "provável reenvio"
**Então** a função é a mesma, ampliada, e não substituída nem duplicada: continua pura, sem relógio e sem I/O, e a saída, que já traz o `reenvio` `{ tipo: 'informado', chave }` desde a 2.2, ganha o `tipo` "provavel" com a chave da candidata, quando houver
**E** os testes de tabela da 2.2 (cadeias de 1, 2 e 6 elos, último elo rejeitado, em processamento, cancelado e desconhecido) passam sem alteração
**E** a regra de "resolvida" não muda: só o último elo autorizado da cadeia de `reenviadaComo`, com limite fixo de 5 elos

**Dado** uma rejeitada sem `reenviadaComo`
**Quando** o universo tem notas da mesma empresa
**Então** é candidata a "provavel" uma nota autorizada, sem `reenvioDe`, emitida depois da emissão da rejeitada e até 24 h depois (decisão do usuário, memlog 29), que atenda a uma das duas regras: mesma série e mesmo número, ou mesmo destinatário e mesmo valor
**E** com mais de uma candidata vale a mais antiga, e cada candidata serve a uma só rejeitada (a rejeitada mais antiga a recebe)
**E** nota de outra empresa, cancelada, denegada, em processamento ou fora do universo nunca é candidata
**E** rejeitada com `reenviadaComo` informado nunca recebe "provavel"
**E** o estado da rejeitada com provável reenvio continua "em_aberto": teste prova que nenhuma entrada com "provavel" sai como "resolvida"

**Dado** `FiltroNotas` da história 2.5b e o adaptador
**Quando** o filtro ganha o intervalo de emissão `emitidaEm` com dois instantes ISO com offset (sem campo de CNPJ), necessário ao `universoDeReenvio`
**Então** o adaptador pede à API um dia UTC a mais em cada ponta, lê todas as páginas e filtra pelo instante convertido, de modo que uma nota emitida às 02:30Z entra no dia anterior de Brasília
**E** teste cobre a fronteira do intervalo e o limite máximo de páginas, com dados sintéticos
**E** não existe seletor nem serialização de período nesta história (isso é do Épico 4)

**Dado** o serviço `universoDeReenvio(escopo, rejeitadas)` da história 2.2 (que só segue a cadeia por chave)
**Quando** ganha a leitura da listagem para o ramo provável
**Então** lê a listagem, em todas as situações, só da empresa de cada rejeitada (via `restringirEscopo`), da emissão da rejeitada mais antiga até `consultadoEm`, e só quando existe rejeitada sem vínculo
**E** busca por chave, com o limite de concorrência de `lib/painel/dominio/parametros.ts` (módulo criado nesta história só com esse limite, 5 [SUPOSIÇÃO], ao qual a 3.3 acrescenta a janela da Fila), os elos das cadeias que a listagem não trouxe, inclusive reenvio autorizado emitido depois do fim do intervalo lido
**E** nunca chama a fonte com CNPJ fora do escopo, e chave citada de empresa fora do escopo fica de fora do universo (a rejeitada fica "em_aberto")
**E** continua sendo o único lugar que monta universo: a varredura da 2.2 (nenhuma outra leitura de `reenviadaComo` em `lib/painel/servicos/` e em `app/(painel)/`) continua passando

**Dado** a ficha (história 2.2) e a busca por número (história 2.6), que já usam `classificarRejeicoes` e `universoDeReenvio`
**Quando** esta história acrescenta o ramo "provavel"
**Então** nenhuma das duas ganha lógica própria: recebem o `tipo` "provavel" do mesmo classificador
**E** os testes da 2.2 e da 2.6 passam sem alteração de comportamento: selo "rejeitada em aberto" ou "rejeitada resolvida" igual ao de antes nos casos com vínculo
**E** nos Resultados e na ficha, a rejeitada com provável reenvio mantém o selo "rejeitada em aberto"

**Dado** o componente `etiqueta-provavel-reenvio`
**Quando** renderiza
**Então** tem contorno tracejado, fundo da página, rótulo "provável reenvio" em itálico e ícone `circle-dashed` de 14 px com `aria-hidden`, com os tokens `provavel-reenvio-*` da 2.1, sem matiz
**E** o rótulo de texto está sempre presente, não é interativo e nunca troca nem acompanha a cor de "resolvida" ou de "autorizada"
**E** teste de renderização confere os tokens e o texto

**Dado** a ficha de uma rejeitada em aberto, sem vínculo informado, com candidata no escopo
**Quando** Renata a abre
**Então** vê a etiqueta e "Provável reenvio: <série> / <número>" com link para `/nota/<chave da candidata>`
**E** o bloco informativo mantém "A correção e o reenvio são feitos no emissor." e "sem reenvio autorizado conhecido"
**E** o selo continua "rejeitada em aberto" e a nota não aparece em nenhuma contagem de resolvidas

**Dado** a ficha da autorizada que é a candidata
**Quando** Renata a abre
**Então** vê a etiqueta e "Provável reenvio da nota <série> / <número>" [SUPOSIÇÃO] com link de volta para a rejeitada
**E** a rejeitada é achada na listagem da mesma empresa, da emissão da autorizada menos 24 h até a emissão, pela mesma regra da função de domínio
**E** a ficha da autorizada que tem `reenvioDe` informado mostra o vínculo confirmado da 2.3 e nenhuma etiqueta

**Dado** os pares sem vínculo dos dados da história 3.1
**Quando** se abre a ficha da rejeitada e a da autorizada do mesmo par com a API simulada
**Então** as duas mostram a etiqueta e o link para a outra ponta
**E** a evidência vai no PR

**Dado** `isolamento.test.ts` com a falsa que falha com CNPJ fora do escopo
**Quando** o escopo é {A}, a rejeitada de A tem na empresa B uma nota que casaria com a regra, e outra rejeitada de A aponta `reenviadaComo` para nota de B
**Então** a candidata de B nunca é escolhida, a falsa não registra chamada com CNPJ de B e o resultado serializado não contém nenhuma chave de B
**E** o universo de uma rejeitada de A lê só a empresa de A

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 3.3: A Fila de rejeições em aberto como tela inicial

**Issue:** [#16](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/16)

Como Renata (fiscal),
quero abrir o painel e ver as rejeições em aberto de todas as minhas empresas, da mais antiga para a mais recente, com o motivo e a idade de cada uma,
para que eu saiba em segundos o que ainda precisa de mim antes de ir embora.

**Requisitos:** FR-19 (rejeições em aberto, janela, ordem, idade), FR-20, FR-22 (dia limpo), FR-23, FR-5, FR-3, AR-8, AR-23, AR-25, AR-26 (intervalo por instante), AR-29 (`/`), AR-38, AR-43 (`origemDaPendencia`, parâmetros, `agora()`), AR-47 (UF de `empresas`), AR-50, AR-52 (fixtures), UX-DR-9, UX-DR-11, UX-DR-12, UX-DR-14, UX-DR-15 (foco), UX-DR-27 (item "Fila"), UX-DR-31, UX-DR-34, UX-DR-35 (dia limpo), UX-DR-38, UX-DR-46, UX-DR-47, UX-DR-49, UJ-1, NFR-9, NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** `lib/painel/dominio/parametros.ts`
**Quando** é lido
**Então** o módulo criado na 3.2 (com o limite de concorrência do detalhe, 5 [SUPOSIÇÃO]) ganha a janela da Fila em dias (30), num módulo só, e não exporta nenhum limite de processamento (a 3.7 o acrescenta ao mesmo módulo)
**E** `origemDaPendencia(nota)` devolve o instante do último evento `rejeicao` (por `dataHora`) para rejeitada, do evento `envio` ou, sem evento, da `dataEmissao` para em processamento, e `formatarIdade(origem, agora)` devolve "45 min", "3 h" ou "2 d" (arredondado para baixo, "0 min" abaixo de 1 minuto, nunca negativo)
**E** nenhuma dessas funções lê o relógio, e teste de tabela cobre 0, 59 min, 60 min, 23 h 59 min e 24 h

**Dado** `FiltroNotas` com o intervalo `emitidaEm` da história 3.2
**Quando** `obterFila` lê a janela
**Então** usa `emitidaEm` de `agora` menos 30 dias até `agora`, sem criar filtro novo, sem campo de CNPJ e sem seletor nem serialização de período (isso é do Épico 4)
**E** teste cobre a fronteira da janela, com dados sintéticos

**Dado** o serviço `obterFila(escopo)` e `agora()`
**Quando** roda
**Então** lê a listagem completa da janela (de `agora` menos 30 dias até `agora`), em todas as situações, de todas as empresas do escopo
**E** classifica as rejeitadas por `classificarRejeicoes` com `universoDeReenvio`, deixa de fora as resolvidas e as com provável reenvio (história 3.6), e busca o detalhe só das que sobram
**E** cada linha traz apelido por `nomeCurtoDaEmpresa`, UF vinda de `empresas`, série e número, código e motivo literais do último evento `rejeicao`, e a origem da pendência
**E** o conjunto devolve `consultadoEm` do instante da leitura mais antiga e todas as linhas de uma vez, sem cache entre requisições, sem `'use cache'`

**Dado** `obterFila` com 12 rejeitadas em aberto na falsa
**Quando** o detalhe é buscado
**Então** nunca há mais de 5 chamadas de detalhe simultâneas, e as 12 são resolvidas
**E** se o detalhe de 2 delas falha por rede, o serviço não lança: devolve as 10 completas e 2 com `parcial` verdadeiro, sem código, motivo nem origem inventados
**E** se a listagem falha, o erro tipado sobe, e a linha cujo detalhe mostra situação diferente de rejeitada (o detalhe vale sobre a listagem) sai da Fila

**Dado** linhas com origens diferentes em várias empresas
**Quando** o serviço ordena
**Então** cada grupo de empresa fica na posição da sua pendência mais antiga, e dentro do grupo as linhas vão da mais antiga para a mais recente, com desempate por chave
**E** a linha parcial usa a `dataEmissao` só para ordenar, nunca para exibir idade
**E** a Fila não aceita parâmetros: nenhum valor de `?empresas=`, período ou outro altera o resultado

**Dado** um usuário com empresas abrindo `/`
**Quando** a página renderiza
**Então** a página provisória de busca da 2.5 sai, o título é "Fila de atenção" e o título de página "Fila de atenção · Painel de NF-e"
**E** o menu tem "Fila" como primeiro item (rota `/`, `aria-current="page"`, sem contador) e o item "Buscar" deixa de existir, e a busca continua no cabeçalho de todas as telas
**E** no desktop o foco já está no campo de busca, e no celular não

**Dado** a Fila com rejeições em aberto
**Quando** a página renderiza
**Então** o cabeçalho (`fila-cabecalho`) em `section-title` mostra "N rejeições em aberto" ("1 rejeição em aberto" no singular), em região `role="status"`, e N é a soma exata das linhas com selo "rejeitada em aberto", sem nota em processamento e sem bloco "aguardando confirmação"
**E** cada grupo tem título com o apelido (ou a razão social, FR-5) em `section-title` e "N pendências" ("1 pendência"), com N igual às linhas do grupo
**E** o cabeçalho é a única contagem solta da tela (o item de menu "Fila" não tem número)

**Dado** a tabela de um grupo em tela de 1024 px ou mais
**Quando** renderiza
**Então** é uma `<table>` com legenda acessível "Rejeições em aberto de <empresa>, da mais antiga para a mais nova", cabeçalhos "Série / número", "Situação", "UF", "Código e motivo", "Idade" e uma coluna sem título visível com nome acessível "Abrir ficha"
**E** cada linha tem 44 px, o número é link para `/nota/<chave>` (alvo principal), a linha inteira também abre a ficha, hover em `muted` e anel de foco de 2 px
**E** código e motivo aparecem literais, em `body`, com quebra de linha e sem corte, e nenhum texto de correção é acrescentado
**E** a coluna "Situação" mostra o selo "rejeitada em aberto" da 2.2

**Dado** a idade de cada linha
**Quando** renderiza
**Então** mostra "45 min", "3 h" ou "2 d" em `tabular-nums`, com o horário completo da origem no atributo `title` ("09/12/2026 15:42, horário de Brasília") por `formatarDataHora`
**E** a idade é calculada com `consultadoEm` e não muda enquanto a página não é atualizada
**E** a UI não usa `Date.now()` nem `Intl`, conferido por varredura própria desta história sobre `components/painel/**` e `app/(painel)/**` (a varredura da 2.2 cobre só `toLocaleString`, `Intl.` e `toFixed`)

**Dado** uma linha parcial
**Quando** renderiza
**Então** mostra série, número, UF e selo, e na célula de código e motivo o texto "detalhe indisponível" [SUPOSIÇÃO], com a célula de idade sem valor e com rótulo acessível "idade indisponível" [SUPOSIÇÃO]
**E** a linha continua abrindo a ficha, e nada de código, motivo ou idade é inventado

**Dado** a Fila sem nenhuma rejeição em aberto e sem provável reenvio
**Quando** renderiza
**Então** o lugar do cabeçalho mostra só o texto "dia limpo, nenhuma rejeição em aberto", em texto puro, sem ilustração, confete nem cor de sucesso
**E** abaixo de qualquer estado da Fila (com linhas ou limpa) aparece o rodapé "A fila mostra os últimos 30 dias. Pendências mais antigas não aparecem aqui.", com o 30 lido de `parametros.ts`
**E** rejeição com provável reenvio ainda não aparece na tela nesta história (a 3.6 acrescenta o bloco), e nesse caso a tela mostra o cabeçalho "0 rejeições em aberto" em vez de "dia limpo" [SUPOSIÇÃO: estado provisório até a 3.6]

**Dado** um usuário ativo sem vínculos abrindo `/`
**Quando** a página renderiza
**Então** mostra "Você ainda não tem empresas liberadas. Peça acesso a quem administra o painel." no lugar da Fila, sem nenhuma chamada à API (espião em `fetch`), com busca e menu navegáveis

**Dado** UJ-1 com fixtures sintéticas: 2 rejeições em aberto, a mais antiga de uma empresa de SE com 3 h, e uma resolvida
**Quando** Renata abre `/`
**Então** o cabeçalho diz "2 rejeições em aberto", o grupo de SE vem primeiro com idade "3 h", e a resolvida não aparece
**E** abrir a ficha pelo link do número mostra "A correção e o reenvio são feitos no emissor."
**E** teste de renderização cobre a ordem dos grupos, o texto do cabeçalho e a ausência da resolvida

**Dado** uma rejeitada cujo detalhe traz um evento de inutilização [SUPOSIÇÃO: a API simulada não tem esse evento (A11), então o caso é testado com fixture]
**Quando** `obterFila` monta as linhas
**Então** a nota sai da Fila e do número "N rejeições em aberto", como a rejeitada resolvida (FR-19)
**E** teste com fixture sintética prova a saída e prova que uma rejeitada sem esse evento continua na Fila
**E** o detalhe vale sobre a listagem, como nas demais regras desta história

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A}, a falsa tem rejeitadas em aberto em A e em B, e uma rejeitada de A com `reenviadaComo` para nota de B
**Então** a Fila devolve só linhas de A, todas as chamadas da falsa levam exatamente a lista {A}, e nenhuma chave de B é pedida nem aparece no resultado serializado
**E** com escopo "sem empresas liberadas" não há chamada, e nenhum parâmetro de URL muda a lista de CNPJs enviada

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 3.4: Fila no celular, com carregamento e erro

**Issue:** [#17](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/17)

Como Renata (fiscal),
quero a mesma Fila no celular, com carregamento claro e erro explicado,
para que eu confira as pendências na rua e não confunda uma falha da consulta com dia limpo.

**Requisitos:** FR-19, FR-20, FR-23, AR-23, AR-27, AR-50 (esqueleto da tela inteira), UX-DR-5 (`skeleton`), UX-DR-10, UX-DR-15 (foco), UX-DR-33, UX-DR-41, UX-DR-49, UX-DR-50, UX-DR-51, UX-DR-53, NFR-6, NFR-14, NFR-12

**Acceptance Criteria:**

**Dado** a Fila abaixo de `md` (768 px)
**Quando** renderiza
**Então** cada grupo é uma `<ul>` de cartões em coluna única, com o título do grupo e "N pendências" acima, e os cartões com no mínimo 64 px, todo o cartão como alvo de toque para a ficha
**E** o apelido é omitido no cartão (já está no título do grupo)

**Dado** um cartão de rejeição em aberto
**Quando** renderiza
**Então** a primeira linha traz "série / número" (link) e a UF à esquerda e o selo à direita, a segunda traz código e motivo literais com quebra de linha, e a idade fica no canto inferior direito com `tabular-nums` e `title` com o horário completo [SUPOSIÇÃO: ordem do mock `key-fila.html`, que prevalece sobre o texto do DESIGN onde divergem]
**E** os mesmos campos da linha de tabela aparecem, na mesma ordem de leitura

**Dado** o cartão de uma linha parcial
**Quando** renderiza
**Então** mostra "detalhe indisponível" no lugar de código e motivo e nenhuma idade, com o mesmo rótulo acessível da tabela

**Dado** cada cartão e cada tabela da Fila
**Quando** um leitor de tela os percorre
**Então** a lista de cartões tem nome acessível "apelido, série X número Y, situação, código e motivo" e a tabela tem legenda e cabeçalhos de coluna
**E** `Tab` entra no link do número de cada cartão e de cada linha, e o foco tem anel `ring` visível

**Dado** a Fila lendo a API
**Quando** a consulta ainda não voltou
**Então** a tela inteira mostra 5 a 8 itens de esqueleto, em linha (tabela) ou em cartão (celular), com o componente `skeleton` do shadcn, dentro de `<Suspense>` ou `loading.tsx` conforme o `cacheComponents` [SUPOSIÇÃO: confirmar no guia em `node_modules/next/dist/docs/`]
**E** o esqueleto é da página toda (AR-50), não por linha, e com `prefers-reduced-motion` não pulsa

**Dado** a API fora do ar, com tempo esgotado ou pedido inválido ao abrir a Fila
**Quando** a tela renderiza o erro
**Então** mostra "Não foi possível consultar as notas agora." com o botão "tentar de novo", no estilo `destructive`, sem código técnico, URL interna nem corpo da API
**E** "tentar de novo" refaz a consulta da rota, sem cache entre requisições
**E** o erro nunca é confundido com "dia limpo": teste de renderização prova que nenhum dos dois textos aparece junto

**Dado** a rota `/fila`
**Quando** é aberta
**Então** redireciona para `/` [SUPOSIÇÃO: `/` e `/fila` são a mesma tela, com uma só URL canônica], preservando o título de página e o item de menu ativo

**Dado** a Fila nas larguras 320, 768 e 1280 px, nos dois temas
**Quando** se percorre a tela com grupos, linha parcial, dia limpo e erro
**Então** não há rolagem horizontal em 320 px, o zoom de 200% não perde conteúdo e o texto essencial (idade, motivo) não usa `muted-foreground` sobre `muted`
**E** a evidência (capturas ou saída do navegador) vai no PR

**Dado** a Fila no celular
**Quando** abre
**Então** o teclado não abre sozinho (o foco não vai ao campo de busca) e o campo de busca ocupa a largura total do cabeçalho

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 3.5: Consultado às e atualizar na Fila

**Issue:** [#18](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/18)

Como Renata (fiscal),
quero ver a que horas a Fila foi consultada e atualizá-la quando eu quiser,
para que eu confie que o número está atual antes de fechar o dia, sem o painel mexer sozinho nos dados.

**Requisitos:** FR-9 (Fila, [SUPOSIÇÃO] do UX), FR-23, AR-21 ("atualizar" sem escrita), AR-23, AR-38, AR-50 (`consultadoEm`), UX-DR-19, UX-DR-41, UX-DR-46, UX-DR-47, UX-DR-50, NFR-3, NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** a Fila carregada
**Quando** renderiza
**Então** a faixa mostra "consultado às HH:MM" no horário de Brasília, vindo de `consultadoEm` por `formatarDataHora`, e um botão "atualizar", reaproveitando o componente da faixa da história 2.6
**E** a faixa fica abaixo do cabeçalho, como no mock `key-fila.html`

**Dado** a faixa de consulta
**Quando** Renata clica em "atualizar"
**Então** o botão fica desabilitado com indicador, os dados atuais (linhas, cabeçalho, idades) continuam na tela, e a hora, o cabeçalho "N rejeições em aberto" e as idades só mudam juntos quando a resposta chega
**E** a atualização refaz a consulta da rota sem escrita e sem tag de cache (`router.refresh()` em transição ou equivalente registrado no PR)
**E** a nova hora e o novo cabeçalho são anunciados em `aria-live="polite"`

**Dado** a Fila atualizada depois de uma rejeição ter ganhado reenvio autorizado com vínculo
**Quando** a resposta chega
**Então** a linha dessa rejeição sai, o cabeçalho cai por uma unidade, e o grupo some se ficar vazio
**E** quando era a última, a tela passa a mostrar "dia limpo, nenhuma rejeição em aberto" (UJ-1, clímax)
**E** teste de renderização com a falsa em dois estados (antes e depois) cobre os dois casos

**Dado** a atualização que falha (API fora do ar ou tempo esgotado)
**Quando** a resposta de erro chega
**Então** as linhas e a hora anteriores continuam na tela, com a mensagem "Não foi possível consultar as notas agora." e o botão "tentar de novo"
**E** a tela nunca mistura cabeçalho novo com linhas antigas, nem hora nova com dados antigos

**Dado** a Fila aberta e parada
**Quando** passa tempo sem nenhuma ação
**Então** nenhuma consulta nova acontece (teste com relógio falso: nenhum `setInterval` nem `setTimeout` dispara chamada à API)
**E** a idade de cada linha continua a mesma até Renata atualizar

**Dado** uma varredura do código de leitura da Fila
**Quando** o teste roda
**Então** acusa `'use cache'`, `cacheTag`, `updateTag`, `revalidateTag` e `unstable_cache` em `lib/painel/servicos/` e em `app/(painel)/`, e o único mecanismo permitido para repetir leitura dentro da mesma requisição é `React.cache`
**E** a resposta de `/` sai com `Cache-Control: private, no-store`

**Dado** `isolamento.test.ts`
**Quando** a Fila é atualizada duas vezes com escopo {A}
**Então** todas as chamadas da falsa, nas duas leituras, levam exatamente a lista {A}
**E** a segunda leitura não reaproveita dado da primeira (a falsa registra as chamadas repetidas)

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 3.6: Aguardando confirmação e fila só com estimativas

**Issue:** [#19](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/19)

Como Renata (fiscal),
quero ver à parte as rejeições que parecem ter sido reenviadas, mas que o painel não pôde confirmar,
para que eu confira as duas fichas sem que uma estimativa feche a pendência por mim.

**Requisitos:** FR-21 (bloco "aguardando confirmação"), FR-22 (com estimativas), FR-16, AR-39, AR-38, AR-45, UX-DR-8, UX-DR-13, UX-DR-35, UX-DR-47, UJ-1 (falha), NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** `obterFila(escopo)`
**Quando** uma rejeitada em aberto tem provável reenvio (classificador da 3.2)
**Então** ela sai dos grupos e entra numa lista `aguardandoConfirmacao`, com apelido, série, número, origem da pendência (evento de rejeição, do detalhe) e a chave e o número do provável reenvio
**E** o detalhe dessas rejeitadas é buscado pela mesma regra de concorrência e de linha parcial da 3.3
**E** nenhuma rejeitada aparece ao mesmo tempo nos grupos e no bloco

**Dado** a Fila com pelo menos um item aguardando confirmação
**Quando** renderiza em tela de 1024 px ou mais
**Então** o bloco "aguardando confirmação" vem sempre por último, separado dos grupos e antes do rodapé da janela, com título em `section-title` e "N itens" ("1 item")
**E** a tabela tem legenda "Rejeições com provável reenvio" e cabeçalhos "Empresa", "Série / número", "Idade", "Provável reenvio" e uma coluna com nome acessível "Abrir ficha"
**E** cada linha mostra o apelido, o número da rejeitada como link para a ficha, a idade com `title` do horário completo, e a etiqueta `etiqueta-provavel-reenvio` com link para a ficha do provável reenvio

**Dado** o bloco abaixo de `md`
**Quando** renderiza
**Então** cada item é um cartão com a empresa e a idade na primeira linha, e na segunda o número da rejeitada (link) e a etiqueta com o link do provável reenvio
**E** o cartão tem no mínimo 64 px e nome acessível "empresa, série X número Y, aguardando confirmação"

**Dado** o cabeçalho e os grupos com um item aguardando confirmação
**Quando** a Fila renderiza com 2 rejeições em aberto e 1 aguardando
**Então** o cabeçalho diz "2 rejeições em aberto" e nenhum "N pendências" de grupo conta o item aguardando
**E** o bloco nunca soma em "resolvidas" e não existe nenhum texto "resolvida" ou "quase resolvido" no bloco (teste de renderização)

**Dado** a Fila sem rejeição em aberto e com N itens aguardando confirmação
**Quando** renderiza
**Então** o lugar do cabeçalho mostra "nenhuma rejeição em aberto, N prováveis reenvios para conferir" ("1 provável reenvio"), e o bloco continua visível
**E** o texto "dia limpo, nenhuma rejeição em aberto" não aparece nesse estado, e o texto provisório "0 rejeições em aberto" da 3.3 deixa de valer para a rejeição com provável reenvio, mas continua como o cabeçalho da Fila que só tem notas em processamento (3.7)

**Dado** a Fila sem rejeição em aberto e sem item aguardando
**Quando** renderiza
**Então** mostra "dia limpo, nenhuma rejeição em aberto", o bloco "aguardando confirmação" não aparece e o rodapé da janela continua

**Dado** UJ-1, caminho de falha: fixtures com 1 rejeição sem vínculo informado e uma autorizada candidata
**Quando** Renata abre a Fila
**Então** a tela diz "nenhuma rejeição em aberto, 1 provável reenvio para conferir", com a rejeitada no bloco e o link para a candidata
**E** ao abrir as duas fichas ela vê a etiqueta nas duas pontas (3.2)
**E** depois de a API passar a informar `reenviadaComo` com a candidata autorizada e Renata atualizar (3.5), o item sai e a tela mostra "dia limpo, nenhuma rejeição em aberto"

**Dado** os pares sem vínculo dos dados da história 3.1
**Quando** a Fila abre com a API simulada e `NFE_AGORA` na data de referência
**Então** os pares aparecem no bloco "aguardando confirmação" e as rejeitadas sem candidata aparecem nos grupos
**E** a evidência (captura de tela) vai no PR

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A} e a falsa tem, em B, uma autorizada que casaria com uma rejeitada de A
**Então** o item não vai para o bloco, nenhuma chave de B aparece no resultado serializado, e a falsa não registra chamada com CNPJ de B
**E** o link do provável reenvio só existe para nota dentro do escopo

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 3.7: Notas presas em processamento na Fila

**Issue:** [#20](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/20)

Como Renata (fiscal),
quero que a Fila também mostre as notas que ficaram tempo demais em processamento,
para que uma nota travada na SEFAZ não passe despercebida só porque ainda não foi rejeitada.

**Requisitos:** FR-19 (notas em processamento acima do limite), FR-20, AR-25, AR-43 (`origemDaPendencia`, parâmetros), AR-50, AR-38, UX-DR-7 (em processamento), UX-DR-9, UX-DR-10, UX-DR-11, UX-DR-34, UX-DR-45, NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** `parametros.ts` da história 3.3
**Quando** esta história o amplia
**Então** passa a exportar também o limite de processamento em minutos, com valor 30 [SUPOSIÇÃO: A12 em aberto, configurável só por esse módulo], sem alterar a janela nem a concorrência da 3.3
**E** `estaPresaEmProcessamento(nota, agora)` no domínio devolve verdadeiro quando a idade desde `origemDaPendencia` é maior que o limite, com teste de tabela em 29, 30 e 31 minutos

**Dado** `obterFila(escopo)` com notas em processamento na listagem da janela
**Quando** roda
**Então** só as notas cuja `dataEmissao` já passa do limite pedem detalhe (para achar o evento `envio`), e as outras ficam de fora sem chamada de detalhe
**E** a idade vem de `origemDaPendencia` (evento `envio` ou, sem evento, `dataEmissao`) e a nota entra com a mesma regra de concorrência e de linha parcial da 3.3
**E** quando o detalhe mostra que a nota já não está em processamento, ela sai da Fila (o detalhe vale)

**Dado** a Fila com uma nota em processamento acima do limite e outra abaixo
**Quando** renderiza com os dados da história 3.1 (idades de 45 e 5 minutos)
**Então** a de 45 minutos aparece no grupo da empresa dela, com selo "em processamento" (ícone `loader` estático), UF, idade "45 min", e a de 5 minutos não aparece
**E** o rótulo cru `em_processamento` não aparece em lugar nenhum

**Dado** a linha de uma nota em processamento
**Quando** renderiza
**Então** a célula de código e motivo fica vazia, com rótulo acessível "sem código" [SUPOSIÇÃO do UX], e nenhum código ou motivo é inventado
**E** no celular o cartão omite a linha de código e motivo e mantém selo, UF, número e idade

**Dado** um grupo com 1 rejeitada em aberto e 1 nota em processamento
**Quando** renderiza
**Então** o título diz "2 pendências", e a ordem do grupo e a posição dele na Fila usam a pendência mais antiga das duas
**E** o cabeçalho continua contando só rejeições em aberto: "1 rejeição em aberto"

**Dado** a Fila só com uma nota em processamento acima do limite, sem rejeição em aberto e sem provável reenvio
**Quando** renderiza
**Então** mostra o mesmo cabeçalho "0 rejeições em aberto" que a 3.6 mantém para esse caso, acima do grupo com a nota, e não mostra "dia limpo" [SUPOSIÇÃO: dia limpo exige fila sem nenhuma pendência]
**E** teste de renderização cobre o caso

**Dado** uma nota em processamento cujo detalhe falha
**Quando** renderiza
**Então** a linha é parcial, com "detalhe indisponível" e sem idade, e a nota continua na Fila porque a emissão já passa do limite

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A} e a falsa tem notas em processamento acima do limite em A e em B
**Então** só a de A aparece, o detalhe só é pedido para chaves de A e todas as chamadas levam exatamente a lista {A}

**Dado** a Fila com a API simulada e `NFE_AGORA` na data de referência
**Quando** Renata abre `/`
**Então** vê a nota presa em processamento no grupo da empresa dela, com a idade correta, e a evidência vai no PR

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

## Epic 4: Resumo do dia e lista que bate com o total

Sônia (responsável pelas emissões) abre o Resumo pelo menu, vê os totais por situação e por empresa no período em horário de Brasília, clica num total e a Lista abre com exatamente o que o número conta. Se os números mudaram desde a consulta, a Lista avisa. "Consultado às" e atualizar mostram que o dado é datado. O Resumo usa a listagem completa do escopo e o classificador único de rejeições do Épico 3, nunca `/nfe/resumo`, e herda o isolamento dos Épicos 1 a 3: `?empresas=` na URL só restringe, sempre por `restringirEscopo`.

### Story 4.1: Resumo no menu, com empresas e período na URL

**Issue:** [#21](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/21)

Como Sônia (responsável pelas emissões),
quero abrir o Resumo pelo menu e escolher empresas e período, com a escolha guardada na URL e contada no horário de Brasília,
para que eu volte ao mesmo recorte pelo endereço e saiba exatamente que dia estou olhando.

**Requisitos:** FR-6, FR-2 (sem empresas liberadas), FR-3, AR-26, AR-29 (`/resumo`), AR-34, AR-35 (filtro e `resolverPeriodo`), AR-36 (`restringirEscopo` com `?empresas=`), AR-38 (parte), AR-43 (`agora()`, `parametros.ts`), UX-DR-16, UX-DR-17, UX-DR-27 (item "Resumo"), UX-DR-38, UX-DR-43, UX-DR-45, UX-DR-48, UX-DR-51, NFR-6, NFR-9, NFR-11, NFR-12

**Acceptance Criteria:**

**Dado** `resolverPeriodo(atalho, agora)` em `lib/painel/dominio/`, função pura que recebe `agora` e não lê o relógio
**Quando** recebe `hoje`, `ontem`, `ultimos_7_dias` e `mes_corrente`
**Então** devolve `{ de, ate }` em `AAAA-MM-DD` do calendário de America/Sao_Paulo: `hoje` é o dia de Brasília de `agora`, `ontem` o dia anterior, `ultimos_7_dias` vai de 6 dias antes de hoje até hoje (7 dias corridos, contando hoje) e `mes_corrente` vai do dia 1 até hoje
**E** teste de tabela cobre `agora` às 02:59Z e 03:00Z do mesmo dia UTC (23:59 de um dia e 00:00 do seguinte em Brasília), a virada de mês (01/12 às 00:30 de Brasília devolve 30/11 para `ontem`) e a virada de ano nos últimos 7 dias
**E** nenhuma função do módulo usa `Date.now()` nem `new Date()` sem argumento

**Dado** o tipo `FiltroPainel` do domínio, com `empresas` (pedido de CNPJs, nunca um `Escopo`), `de` e `ate`, e as funções únicas `serializarFiltro` e `lerFiltro`
**Quando** `lerFiltro` recebe os parâmetros da URL
**Então** `empresas` passa por `normalizarCnpj` (separado por vírgula, valor inválido descartado), e `de` e `ate` só valem como data real do calendário no formato `AAAA-MM-DD` com `de` menor ou igual a `ate`
**E** `serializarFiltro` e `lerFiltro` fazem ida e volta sem perda, com `empresas` em ordem estável e omitido quando é "todas"
**E** o filtro nunca carrega a palavra "hoje" nem outro atalho: só datas absolutas, e o atalho é resolvido uma vez por `resolverPeriodo`

**Dado** parâmetros ruins na URL (`de=2026-02-31`, `de` depois de `ate`, `de=ontem`, `ate` vazio, intervalo maior que o máximo)
**Quando** `lerFiltro` os recebe
**Então** devolve o período de `hoje` e a marca `periodoInvalido`, e a tela mostra "Período inválido. Mostrando hoje." [SUPOSIÇÃO] em texto visível
**E** o máximo de dias do intervalo livre mora em `parametros.ts` com valor 92 (configurável só por esse módulo; volume real é A8), e passar dele cai no mesmo aviso
**E** teste de tabela cobre cada caso

**Dado** o `FiltroPainel` válido
**Quando** o serviço o converte para o `FiltroNotas` da 3.2
**Então** o intervalo `emitidaEm` vai do início do dia `de` ao fim do dia `ate` em Brasília, como instantes ISO com offset, e o `FiltroNotas` continua sem campo de CNPJ
**E** teste cobre uma nota às 23:50 locais (dentro do dia) e outra às 00:10 do dia seguinte (fora), com a conversão para o recorte UTC feita só no adaptador (AR-26)

**Dado** a página `/resumo` e o `escopoDoUsuario()` de um usuário com empresas A e B
**Quando** a URL traz `?empresas=` com CNPJs
**Então** o servidor usa `restringirEscopo(escopo, filtro.empresas)` e nenhum outro caminho para decidir quais empresas valem
**E** `?empresas=B,A,lixo` com escopo {A} vira só A, e `?empresas=B` com escopo {A} cai em "sem empresas liberadas"
**E** os seletores só oferecem empresas do escopo, nunca uma empresa pedida pela URL e fora dele

**Dado** um usuário ativo com pelo menos uma empresa
**Quando** abre `/resumo` sem parâmetros
**Então** vê o título "Resumo" (título de página "Resumo · Painel de NF-e"), o período `hoje` resolvido por `resolverPeriodo(…, agora())` marcado como ativo e todas as empresas selecionadas
**E** a legenda mostra o período em Brasília, "Período: 09/12/2026" ou "Período: 03/12/2026 a 09/12/2026" [SUPOSIÇÃO], pela função de formatação do domínio
**E** o corpo abaixo dos seletores fica vazio nesta história, sem texto de espaço reservado, porque os totais são da 4.2

**Dado** o seletor de período em `lg` ou mais
**Quando** renderiza
**Então** mostra os atalhos "Hoje", "Ontem", "Últimos 7 dias" e "Mês corrente" como links cujo `href` é montado no servidor com datas `AAAA-MM-DD` já resolvidas, sem relógio no cliente, e o atalho cujas datas coincidem com as da URL leva `aria-current="true"`
**E** o intervalo livre é um formulário `GET` com campos de data de `<label>` visível "De" e "Até" e o botão "Aplicar" [SUPOSIÇÃO]
**E** trocar o período preserva as empresas da URL e trocar as empresas preserva o período, e nenhuma troca gera consulta por tecla

**Dado** o seletor de empresas
**Quando** o usuário tem 2 ou mais empresas
**Então** mostra um grupo "Empresas" com uma caixa por empresa, nomeada por `nomeCurtoDaEmpresa`, todas marcadas por padrão, e o botão "Aplicar" [SUPOSIÇÃO: formulário `GET` simples, sem componente novo]
**E** desmarcar todas equivale a "todas" e a URL fica sem `empresas`
**E** com uma empresa só o seletor não aparece e a legenda mostra o nome dela

**Dado** o menu da 2.1 e da 3.3
**Quando** a pessoa abre qualquer tela
**Então** a barra lateral e a gaveta mostram "Fila", "Resumo" e, só para admin, "Acessos", nessa ordem, com `/resumo` marcado por `aria-current="page"` quando ativo e sem contador em nenhum item
**E** o link "Resumo" aponta para `/resumo` sem parâmetros, de modo que abrir pelo menu sempre resolve `hoje` de novo

**Dado** a mesma tela abaixo de `md`
**Quando** a página renderiza
**Então** o menu mantém o item "Resumo" e a tela mostra "O resumo foi pensado para tela grande. Abra no computador." [SUPOSIÇÃO do UX], sem seletores
**E** teste de renderização confere o aviso e a ocultação do conteúdo do Resumo nessa faixa, e a página não tem rolagem horizontal em 320 px

**Dado** um usuário ativo sem vínculos
**Quando** abre `/resumo`
**Então** vê "Você ainda não tem empresas liberadas. Peça acesso a quem administra o painel." no lugar do Resumo, com busca e menu navegáveis
**E** nenhuma chamada à API de NF-e acontece (espião em `fetch`)

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A} e os parâmetros trazem `empresas` com B, com A e B juntos, com lixo e vazio
**Então** o `Escopo` resultante nunca contém B, a interseção vazia dá "sem empresas liberadas" e nenhum valor de `?empresas=`, `de` ou `ate` produz CNPJ diferente de A
**E** o arquivo ganha o caminho "Resumo" para as histórias 4.2 a 4.5 estenderem

**Dado** a navegação por teclado no Resumo
**Quando** a pessoa percorre a tela com `Tab`
**Então** a ordem é menu, atalhos de período, intervalo livre, empresas, "Aplicar", todos com anel de foco visível e `<label>` visível, e `Esc` fecha a gaveta do menu e devolve o foco

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 4.2: Totais por situação, com rejeitadas em aberto e resolvidas separadas

**Issue:** [#22](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/22)

Como Sônia (responsável pelas emissões),
quero ver quantas notas há em cada situação no período, com as rejeitadas em aberto separadas das resolvidas,
para que eu saiba como foi o dia sem somar nada de cabeça e sem confundir resolvida com pendência.

**Requisitos:** FR-7 (totais por situação), FR-6, FR-9 (faixa), FR-3, AR-22, AR-23, AR-39, AR-43, AR-46, AR-50 (`consultadoEm`), AR-38, UX-DR-7, UX-DR-18 (totais, sem link), UX-DR-19 (faixa), UX-DR-32, UX-DR-36 (período sem notas), UX-DR-41, UX-DR-47, UX-DR-50, UX-DR-52, NFR-7, NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** o recorte do Resumo no domínio
**Quando** `pertenceAoRecorte(nota, recorte, agora)` recebe cada nota de uma fixture com todas as situações
**Então** os recortes `autorizada`, `rejeitada_aberta`, `rejeitada_resolvida`, `cancelada`, `denegada` e `em_processamento` são disjuntos e completos: cada nota cai em exatamente um
**E** a rejeitada com provável reenvio cai em `rejeitada_aberta` e nunca em `rejeitada_resolvida` (NFR-10), e a rejeitada com elo desconhecido cai em `rejeitada_aberta`
**E** `contarPorRecorte(notas)` e o filtro da Lista usam esse mesmo predicado, e teste de tabela prova a soma dos seis totais igual ao número de notas

**Dado** o serviço `lerPeriodo(escopo, filtro)` em `lib/painel/servicos/`, que começa com `import "server-only"`
**Quando** roda
**Então** usa `restringirEscopo` com os pedidos do filtro, chama `listarNotas` com `emitidaEm`, todas as situações e todas as páginas (AR-46), e devolve as notas com `consultadoEm` em ISO com offset
**E** a leitura é deduplicada dentro da mesma requisição por `React.cache` e nunca entre requisições (AR-23), com teste que conta uma única listagem para Resumo e quebra na mesma renderização
**E** o serviço não chama `/nfe/resumo` (teste: a falsa falha se a rota for pedida)

**Dado** as rejeitadas lidas no período
**Quando** o serviço as classifica
**Então** passa por `classificarRejeicoes` com `universoDeReenvio(escopo, rejeitadas)` da 3.2 e não lê `reenviadaComo` em nenhum outro lugar (a varredura da 3.2 continua passando)
**E** período sem rejeitada não faz a leitura do universo
**E** `consultadoEm` do conjunto é o da leitura mais antiga (AR-50)

**Dado** a listagem que veio incompleta (`parcial` do adaptador, por contagem divergente ou limite de páginas)
**Quando** a tela renderiza
**Então** mostra "Os números podem estar incompletos." [SUPOSIÇÃO] em texto visível abaixo dos totais, com a faixa e o botão de atualizar
**E** nenhum total é apresentado como exato nesse estado, e teste de renderização cobre o caso

**Dado** `/resumo` com período, empresas e dados sintéticos de todas as situações
**Quando** a página renderiza em `md` ou mais
**Então** mostra seis totais com o rótulo e o selo de situação da 2.2 ("Autorizadas", "Rejeitadas em aberto", "Rejeitadas resolvidas", "Canceladas", "Denegadas", "Em processamento"), cada número em `total` com `tabular-nums`
**E** "Rejeitadas em aberto" e "Rejeitadas resolvidas" são dois totais separados, sem um total único de "rejeitadas"
**E** o selo de cancelada é neutro e o de rejeitada em aberto tem o maior peso visual, e o rótulo de texto está sempre presente
**E** os números ainda não são links (a 4.5 os transforma)

**Dado** a fronteira do dia em Brasília
**Quando** o período é `hoje` com `agora` às 23:50 de Brasília e a falsa tem uma nota emitida às 23:40 locais (02:40Z do dia seguinte em UTC) e outra às 00:10 do dia seguinte
**Então** só a primeira entra nos totais
**E** teste usa fixtures próprias e `agora()` fixo (AR-52), com dados sintéticos

**Dado** a ordem de carga do Resumo
**Quando** a página renderiza com a leitura do universo de reenvios ainda pendente
**Então** os totais que dependem só da listagem ("Autorizadas", "Canceladas", "Denegadas" e "Em processamento") aparecem primeiro, e "Rejeitadas em aberto" e "Rejeitadas resolvidas" mostram esqueleto próprio com a forma do número
**E** a página não lê nem renderiza nenhuma linha de nota (a lista só existe na Lista, aberta por clique)
**E** com `prefers-reduced-motion` o esqueleto não pulsa, e teste de renderização com a leitura pendente confirma os dois estados

**Dado** a faixa da 2.6 reaproveitada no Resumo
**Quando** os totais carregam
**Então** mostra "consultado às HH:MM" no horário de Brasília, vindo de `consultadoEm` por `formatarDataHora`, abaixo do título, em `aria-live="polite"`, com o botão "atualizar" (o comportamento dele no Resumo é verificado na 4.3)
**E** a hora nunca vem de `Date.now()` nem de `Intl` na UI

**Dado** um período sem nenhuma nota
**Quando** a página renderiza
**Então** os seis totais mostram 0, a faixa "consultado às" continua e aparece "Nenhuma nota neste período."
**E** com a API simulada sem `NFE_AGORA`, `hoje` devolve esse estado, porque os dados terminam em 01/12/2026

**Dado** a API fora do ar ou com tempo esgotado na primeira carga
**Quando** a página renderiza
**Então** mostra "Não foi possível consultar as notas agora." com o botão "tentar de novo", sem código técnico, no estilo `destructive`, e os seletores continuam usáveis
**E** nenhum total é mostrado como zero nesse estado, e erro nunca aparece como "Nenhuma nota neste período."

**Dado** o valor em reais nos totais [SUPOSIÇÃO do PRD, FR-7: só se a API real trouxer]
**Quando** a fixture de notas tem `valorTotal` e quando não tem
**Então** com valor, cada total mostra também a soma em reais formatada por `formatarValor`, e sem valor nenhum total em reais aparece (sem "R$ 0,00" nem célula vazia)
**E** teste de renderização cobre os dois casos

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A}, a falsa tem notas e rejeitadas de A e de B (inclusive uma rejeitada de A com `reenviadaComo` para nota de B) e `?empresas=B,A` é pedido
**Então** os totais contam só notas de A, todas as chamadas da falsa levam exatamente a lista {A}, e nenhuma chave de B é pedida nem aparece no resultado serializado
**E** com "sem empresas liberadas" não há chamada

**Dado** o código de leitura do Resumo
**Quando** a varredura da 3.5 roda
**Então** não acusa `'use cache'`, `cacheTag`, `updateTag`, `revalidateTag` nem `unstable_cache` nos arquivos novos
**E** a resposta de `/resumo` sai com `Cache-Control: private, no-store`

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 4.3: Atualizar o Resumo e conferir que os números continuam batendo

**Issue:** [#23](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/23)

Como Sônia (responsável pelas emissões),
quero atualizar o Resumo antes de encerrar o dia e ver a hora e os totais mudarem juntos,
para que eu confie que o número que tenho na tela é o de agora e não o da primeira abertura.

**Requisitos:** FR-9, UJ-4 (passos 4 e 5), AR-21 ("atualizar" sem escrita), AR-23, AR-38, AR-50, UX-DR-19, UX-DR-41, UX-DR-46, UX-DR-47, UX-DR-50, NFR-3, NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** o Resumo carregado
**Quando** Sônia clica em "atualizar"
**Então** o botão fica desabilitado com indicador, os totais e a hora atuais continuam na tela, e a hora e os totais só mudam juntos quando a resposta chega
**E** a atualização refaz a consulta da rota sem escrita e sem tag de cache (`router.refresh()` em transição, o mesmo mecanismo da 3.5)
**E** a nova hora e os novos totais são anunciados em `aria-live="polite"`

**Dado** a falsa em dois estados, antes e depois de uma rejeitada ganhar reenvio autorizado com vínculo
**Quando** Sônia atualiza
**Então** "Rejeitadas em aberto" cai uma unidade, "Rejeitadas resolvidas" sobe uma e os outros totais não mudam
**E** "consultado às" muda para a hora da nova leitura
**E** teste de renderização cobre antes e depois

**Dado** uma atualização em que o universo de reenvios demora mais que a listagem
**Quando** a resposta ainda não está completa
**Então** a tela não mostra esqueleto nem número novo, porque a troca acontece em transição e só entra com a resposta inteira
**E** nunca aparece hora nova com total antigo, nem total novo com hora antiga

**Dado** a atualização que falha (API fora do ar ou tempo esgotado)
**Quando** a resposta de erro chega
**Então** os totais e a hora anteriores continuam na tela, com "Não foi possível consultar as notas agora." e o botão "tentar de novo"
**E** "tentar de novo" refaz a mesma consulta e, ao dar certo, troca hora e totais juntos
**E** a mensagem usa `destructive` do shadcn, nunca os tokens de situação

**Dado** o Resumo aberto e parado
**Quando** passa tempo sem nenhuma ação
**Então** nenhuma consulta nova acontece (teste com relógio falso: nenhum `setInterval` nem `setTimeout` dispara chamada à API)
**E** o período `hoje` não é recalculado sozinho na virada do dia: só muda ao atualizar ou reabrir

**Dado** o período `hoje` e o Resumo aberto antes da meia-noite de Brasília
**Quando** Sônia atualiza depois da meia-noite
**Então** o servidor resolve o período de novo a partir da rota aberta sem datas e mostra o novo dia, e a legenda mostra a nova data
**E** quando a URL tem datas absolutas (atalho escolhido), a atualização mantém exatamente essas datas
**E** teste com `agora()` fixo cobre os dois casos

**Dado** UJ-4 com fixtures sintéticas: uma empresa com 3 rejeições (2 resolvidas, 1 em aberto) e as demais situações
**Quando** Sônia abre `/resumo`
**Então** os totais mostram "Rejeitadas em aberto" com 1 e "Rejeitadas resolvidas" com 2, em números separados
**E** teste de renderização confere os dois números e a ausência de qualquer total que some os dois

**Dado** `isolamento.test.ts`
**Quando** o Resumo é atualizado duas vezes com escopo {A}
**Então** todas as chamadas da falsa, nas duas leituras, levam exatamente a lista {A}
**E** a segunda leitura não reaproveita dado da primeira (a falsa registra as chamadas repetidas)
**E** nenhum valor de `?empresas=` altera a lista enviada

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 4.4: Quebra por empresa, com ocorrências

**Issue:** [#24](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/24)

Como Sônia (responsável pelas emissões),
quero ver os mesmos totais empresa por empresa e quantas ocorrências cada uma teve no período,
para que eu veja em quais empresas houve problema sem abrir nota por nota.

**Requisitos:** FR-7 (quebra por empresa, ocorrências), FR-5, AR-18 (ocorrência), AR-39, AR-43 (`origemDaPendencia`, parâmetros), AR-50, AR-38, UX-DR-18 (quebra, zero), UX-DR-7, UX-DR-32, UX-DR-36 (empresa sem ocorrência), UX-DR-47 (cancelada é ocorrência), UX-DR-49, UX-DR-52, NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** `ehOcorrencia(nota, agora)` no domínio, função pura
**Quando** recebe cada nota de uma fixture
**Então** devolve verdadeiro para rejeitada em qualquer estado (em aberto, resolvida ou com provável reenvio), para cancelada e para nota em processamento acima do limite (`estaPresaEmProcessamento` da 3.7), e falso para autorizada, denegada (o PRD lista só rejeição, cancelamento e processamento) e em processamento abaixo do limite
**E** teste de tabela cobre cada situação, e 29, 30 e 31 minutos de processamento

**Dado** `lerPeriodo` da 4.2
**Quando** há notas em processamento cuja `dataEmissao` já passa do limite
**Então** o serviço pede o detalhe só dessas, com o limite de concorrência de `parametros.ts`, para achar o evento `envio` por `origemDaPendencia`, e marca cada uma como presa ou não
**E** detalhe que falha mantém a nota como ocorrência, porque a emissão já passa do limite (a mesma regra da 3.7), sem inventar idade
**E** nota que o detalhe mostra já fora de processamento sai da contagem de em processamento e de ocorrência (o detalhe vale, AR-50)

**Dado** `contarPorEmpresa(notas)` no domínio e as empresas do escopo restrito
**Quando** roda
**Então** devolve, para cada empresa, os seis totais da 4.2 e o número de ocorrências, calculados pelo mesmo `pertenceAoRecorte` e `ehOcorrencia` do total geral
**E** a soma dos totais de todas as empresas é igual ao total geral de cada situação, e teste de tabela prova a igualdade
**E** empresa sem nenhuma nota no período volta com tudo zerado e não é descartada

**Dado** `/resumo` em `md` ou mais, abaixo dos totais
**Quando** a quebra renderiza
**Então** é uma `<table>` com legenda acessível "Notas por empresa e situação, no período", cabeçalhos "Empresa", "Autorizadas", "Rejeitadas em aberto", "Rejeitadas resolvidas", "Canceladas", "Denegadas", "Em processamento" e "Ocorrências", uma linha por empresa
**E** a empresa aparece pelo nome de `nomeCurtoDaEmpresa` (apelido ou razão social) e as empresas vão em ordem alfabética [SUPOSIÇÃO]
**E** os números ficam em `tabular-nums`, alinhados à direita

**Dado** uma empresa sem nenhuma ocorrência no período
**Quando** a quebra renderiza
**Então** a linha dela continua na tabela e a célula "Ocorrências" mostra 0
**E** teste de renderização confere que o número de linhas é igual ao de empresas do escopo restrito

**Dado** uma empresa com uma nota cancelada e nenhuma outra ocorrência
**Quando** a quebra renderiza
**Então** "Ocorrências" mostra 1 e a coluna "Canceladas" mostra 1, com o selo neutro de cancelada no cabeçalho da coluna e nenhuma cor de alerta
**E** o texto "ocorrência" não aparece como selo de situação: é só o nome da coluna

**Dado** a ordem de carga da 4.2
**Quando** a quebra renderiza com o universo de reenvios pendente
**Então** as colunas "Rejeitadas em aberto" e "Rejeitadas resolvidas" mostram esqueleto próprio e as outras mostram o número, e "Ocorrências" mostra esqueleto enquanto o detalhe das notas presas carrega
**E** os totais gerais da 4.2 continuam aparecendo antes da quebra

**Dado** o usuário com uma empresa só
**Quando** abre o Resumo
**Então** a quebra mostra a linha dessa empresa, com os mesmos números dos totais gerais
**E** o seletor de empresas segue oculto

**Dado** as empresas e o período filtrados por `?empresas=`
**Quando** a URL pede só uma das empresas do escopo
**Então** a quebra mostra só essa linha, e os totais gerais batem com ela
**E** com `?empresas=` fora do escopo a quebra não mostra empresa nenhuma além das do escopo

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A} e a falsa tem notas e notas presas em processamento de A e de B
**Então** a quebra devolve só A, o detalhe das notas presas só é pedido para chaves de A e todas as chamadas levam exatamente a lista {A}
**E** nenhuma chave de B aparece no resultado serializado

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 4.5: Lista de notas aberta pelo total, com o mesmo tamanho do número

**Issue:** [#25](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/25)

Como Sônia (responsável pelas emissões),
quero clicar num total ou num número de ocorrências e ver a lista exata das notas que ele conta,
para que eu confira nota por nota e o número que cliquei seja sempre o tamanho da lista.

**Requisitos:** FR-8 (total à lista), FR-7 (ocorrências clicáveis), FR-9 (faixa na Lista), FR-3, AR-22, AR-29 (`/notas`), AR-35 (filtro e paginação em memória), AR-36, AR-39, AR-46, AR-38, UX-DR-7, UX-DR-10, UX-DR-18 (clicar), UX-DR-19 (Lista), UX-DR-20, UX-DR-31, UX-DR-33, UX-DR-36, UX-DR-41, UX-DR-47, UX-DR-49, UX-DR-50, UX-DR-53, NFR-6, NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** `FiltroPainel` da 4.1
**Quando** ganha o campo opcional `recorte` (`autorizada`, `rejeitada_aberta`, `rejeitada_resolvida`, `cancelada`, `denegada`, `em_processamento` ou `ocorrencias`)
**Então** `serializarFiltro` e `lerFiltro` o tratam no mesmo lugar, e valor desconhecido é descartado (a lista fica sem recorte)
**E** `pertenceAoRecorte` da 4.2 aceita `ocorrencias` por `ehOcorrencia` da 4.4, e a Lista e a quebra do Resumo usam o mesmo predicado
**E** teste de tabela cobre ida e volta de cada recorte

**Dado** o serviço `listarDoRecorte(escopo, filtro)` e `lerPeriodo`
**Quando** roda
**Então** lê o período com `restringirEscopo`, aplica o recorte e ordena da emissão mais recente para a mais antiga, com desempate por `chave` (AR-46)
**E** cada nota traz apelido por `nomeCurtoDaEmpresa`, série, número, destinatário, situação (com a subdivisão em aberto ou resolvida), data de emissão e a chave, sem `valorTotal`
**E** o recorte que não envolve rejeitada não faz a leitura do universo de reenvios, e `consultadoEm` vem do conjunto

**Dado** a propriedade "total igual à lista"
**Quando** teste de tabela percorre cada total do Resumo, cada número de ocorrências por empresa e cada total com `?empresas=` restrito, sobre as mesmas fixtures
**Então** o tamanho da lista de `listarDoRecorte` é igual ao número que o Resumo mostrou, em todos os casos
**E** o caso de uma empresa com 3 rejeições (2 resolvidas, 1 em aberto) dá listas de 1 e de 2 notas
**E** cancelada entra na lista de ocorrências com o selo dela, e o número e o peso visual não se contradizem

**Dado** o Resumo da 4.2 e da 4.4
**Quando** renderiza
**Então** cada total e cada número da quebra e de ocorrências maior que zero é um link para `/notas` com o filtro serializado (`empresas`, `de`, `ate`, `recorte`), preservando período e empresas do Resumo, e o número de uma empresa leva só o CNPJ dela em `empresas`
**E** número igual a zero fica como texto, sem link [SUPOSIÇÃO]
**E** o link tem nome acessível "ver as N notas: <rótulo>"

**Dado** `/notas?...` em tela de 1024 px ou mais
**Quando** abre
**Então** o topo mostra "N notas" ("1 nota") em `section-title` e o recorte e o período escritos, por exemplo "Rejeitadas em aberto, 09/12/2026", com o N igual ao tamanho do conjunto filtrado
**E** uma `<table>` com legenda acessível "Lista de notas" tem os cabeçalhos "Empresa", "Série / número", "Destinatário", "Situação" e "Data de emissão", com linhas de 44 px e o selo da 2.2 em cada nota
**E** o número é link para `/nota/<chave>` e a linha inteira também abre a ficha, com hover em `muted` e anel de foco de 2 px

**Dado** a mesma Lista abaixo de `md`
**Quando** a página renderiza
**Então** é uma `<ul>` de cartões em coluna única (`cartao-nota` da 2.6), com apelido e selo na primeira linha, "série / número" e data na segunda e destinatário na terceira
**E** cada cartão tem nome acessível "apelido, série X número Y, situação, destinatário", mínimo de 64 px e é todo alvo de toque

**Dado** mais de 50 notas no recorte
**Quando** a pessoa usa "anterior" e "próxima"
**Então** a tela mostra "1 a 50 de N" e muda de página por `pagina` na URL, em memória sobre o conjunto lido, sem rolagem infinita
**E** o "N notas" do topo continua igual em todas as páginas, e uma região `aria-live="polite"` anuncia "N notas" depois de atualizar

**Dado** a faixa da 2.6 na Lista
**Quando** a pessoa clica em "atualizar"
**Então** o botão fica desabilitado com indicador, a lista e a hora atuais continuam na tela e só mudam juntas quando a resposta chega, pelo mesmo mecanismo da 4.3
**E** a atualização mantém o filtro e a página da URL, e "consultado às" vem de `consultadoEm` desta leitura

**Dado** a carga da Lista
**Quando** a consulta ainda não voltou
**Então** mostra de 5 a 8 itens de esqueleto no formato de linha (tabela) ou de cartão (celular), e sem pulso com `prefers-reduced-motion`

**Dado** um recorte sem nenhuma nota e a API fora do ar
**Quando** as duas situações são exercitadas
**Então** a primeira mostra "N notas" como "0 notas" e "Nenhuma nota neste período." e a segunda mostra "Não foi possível consultar as notas agora." com "tentar de novo", e nunca uma pela outra
**E** na atualização que falha, a lista e a hora anteriores ficam na tela com a mensagem

**Dado** a Lista aberta
**Quando** a pessoa quer voltar
**Então** o link "Voltar ao resumo" [SUPOSIÇÃO] leva a `/resumo` com o mesmo período e as mesmas empresas e sem recorte
**E** abrir uma ficha e voltar pelo histórico do navegador devolve a mesma página da Lista

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A} e a falsa tem notas de A e de B, inclusive rejeitada de A com reenvio em B
**Então** a Lista de qualquer recorte devolve só notas de A, todas as chamadas levam exatamente a lista {A}, e nenhuma chave de B aparece no resultado serializado
**E** `/notas?empresas=B&recorte=cancelada` cai em "sem empresas liberadas" sem chamada e `?empresas=B,A` lista só A
**E** nenhum valor de `recorte`, `pagina`, `total` ou `consultadoEm` altera a lista de CNPJs enviada

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

### Story 4.6: Aviso de que os números mudaram desde a consulta

**Issue:** [#26](https://github.com/deltaacademy-ai/painel-nfe-bmad/issues/26)

Como Sônia (responsável pelas emissões),
quero ser avisada quando a lista que abri já não tem o tamanho do total que cliquei,
para que eu não confie num número velho nem ache que o painel errou a conta.

**Requisitos:** FR-8 (modo aviso, memlog 23), AR-24, AR-23, AR-36, AR-38, UX-DR-42, UX-DR-47, UX-DR-50, UJ-4 (completo), NFR-10, NFR-12

**Acceptance Criteria:**

**Dado** o link de cada total e de cada ocorrência do Resumo
**Quando** é montado
**Então** carrega na URL o total clicado (`total`) e o `consultadoEm` de origem, além do filtro da 4.5
**E** os dois vêm do conjunto que gerou o número na tela, e teste confere o `href` de um total e de um número de ocorrências

**Dado** `lerOrigemDoClique(params)` no domínio
**Quando** recebe `total` e `consultadoEm` da URL
**Então** aceita `total` só como inteiro maior ou igual a zero e `consultadoEm` só como ISO 8601 com offset, e qualquer outro valor vira "sem origem"
**E** teste de tabela cobre `total=-1`, `total=abc`, `total=1.5`, `consultadoEm=ontem` e um valor muito longo
**E** esses valores só alimentam o texto do aviso: nunca entram no filtro, no escopo nem em chamada à API

**Dado** a Lista aberta pelo clique, com `total` igual ao tamanho atual
**Quando** a página renderiza
**Então** não mostra nenhum aviso, e o "N notas" do topo é igual ao `total` clicado

**Dado** a Lista aberta pelo clique, com `total` diferente do tamanho atual (a falsa muda entre o Resumo e a Lista)
**Quando** a página renderiza
**Então** mostra um aviso em texto visível: "Os números mudaram desde a consulta das HH:MM. Você clicou em N notas e a lista tem M." [SUPOSIÇÃO de texto], com a hora de Brasília de `consultadoEm` pela função de formatação do domínio
**E** o aviso usa o ícone `info` e borda neutra (como o bloco informativo da rejeitada), nunca `destructive` nem tokens de situação, e vai em `role="status"` com `aria-live="polite"`
**E** o "N notas" do topo mostra o tamanho atual, M, nunca o `total` clicado

**Dado** a Lista sem origem (URL aberta direto ou com valores inválidos)
**Quando** a página renderiza
**Então** não mostra aviso, porque não há total clicado para comparar
**E** o resto da tela se comporta como na 4.5

**Dado** a Lista aberta com aviso
**Quando** Sônia clica em "atualizar" na faixa
**Então** o aviso é recalculado com o novo tamanho e a mesma origem: some se o tamanho voltar a bater e continua, com o novo M, se não bater
**E** a origem na URL não muda com a atualização

**Dado** a paginação da Lista
**Quando** a pessoa muda de página
**Então** a comparação é sempre com o tamanho do conjunto inteiro e nunca com o tamanho da página, e o aviso não muda ao paginar
**E** teste cobre uma Lista de 120 notas com `total=120` (sem aviso) e `total=118` (com aviso)

**Dado** UJ-4 completo com fixtures sintéticas: uma empresa com 3 rejeições (2 resolvidas, 1 em aberto) e a falsa em dois estados
**Quando** Sônia abre o Resumo, clica em "Rejeitadas em aberto" e vê a Lista com "1 nota" e uma linha
**Então** não há aviso, e depois de a falsa mudar e ela atualizar o Resumo, a hora muda, os totais mudam juntos e o número que ela clica volta a ser o tamanho da lista
**E** quando a falsa muda entre o clique e a abertura da Lista, o aviso aparece com os dois números
**E** teste de renderização cobre os dois caminhos

**Dado** o EXPERIENCE.md
**Quando** a história é concluída
**Então** o estado "os números mudaram desde a consulta" entra na tabela State Patterns com o texto do aviso, e a regra "Mesmo instante" de Números que batem passa a dizer que a tela avisa em vez de garantir (UX-DR-42, memlog 23)
**E** a descrição do PR registra que a alteração do FR-8 no `prd.md` segue ofertada, como diz o memlog

**Dado** `isolamento.test.ts`
**Quando** o escopo é {A} e a URL traz `total` e `consultadoEm` forjados com valores de uma Lista de B
**Então** a Lista continua só com notas de A, o aviso só fala dos números de A, e nenhuma chamada da falsa leva CNPJ diferente de A
**E** o aviso nunca revela quantas notas B tem

**Dado** o código novo
**Quando** a varredura da 3.5 roda
**Então** não acusa nenhum mecanismo de cache entre requisições, e nenhum cache guarda o tamanho de uma consulta anterior para comparar (a comparação usa só `total` da URL)

**Dado** a implementação concluída
**Quando** se roda `pnpm lint && pnpm type-check && pnpm test && pnpm build`
**Então** os quatro comandos passam
**E** nenhum dado real aparece em código, teste ou fixture

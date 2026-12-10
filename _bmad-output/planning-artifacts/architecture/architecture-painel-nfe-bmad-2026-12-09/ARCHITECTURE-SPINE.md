---
name: 'painel-nfe-bmad'
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: 'portas e adaptadores (hexagonal leve) sobre Next.js App Router'
scope: 'V1 do painel de NF-e de saída: consulta multiempresa, isolamento por empresa, gestão de acesso e troca da API simulada pela real'
status: draft
created: '2026-12-09'
updated: '2026-12-09'
binds: [FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, FR-10, FR-11, FR-12, FR-13, FR-14, FR-15, FR-16, FR-17, FR-18, FR-19, FR-20, FR-21, FR-22, FR-23, FR-24]
sources:
  - _bmad-output/planning-artifacts/prds/prd-painel-nfe-bmad-2026-12-02/prd.md
  - _bmad-output/planning-artifacts/prds/prd-painel-nfe-bmad-2026-12-02/addendum.md
  - _bmad-output/planning-artifacts/ux-designs/ux-painel-nfe-bmad-2026-12-09/EXPERIENCE.md
  - _bmad-output/planning-artifacts/ux-designs/ux-painel-nfe-bmad-2026-12-09/DESIGN.md
  - docs/contexto/api-nfe-simulada.md
companions: []
---

# Architecture Spine: painel-nfe-bmad

> Decisões, não justificativas. O porquê está em `.memlog.md`. `[ADOPTED]` marca o que o código ou o PRD já fixavam. `[ASSUMPTION]` marca o que o fast path inferiu e espera confirmação.

## Design Paradigm

Portas e adaptadores. O domínio é puro e não conhece Next, Supabase nem o contrato da API. A leitura de NF-e entra por uma porta (`FonteNfe`), e o adaptador HTTP é a única peça que conhece o contrato.

| Camada | Diretório | Pode depender de |
| --- | --- | --- |
| UI (RSC, client components, server actions) | `app/(painel)/`, `components/painel/` | serviços, tipos do domínio |
| Serviços de aplicação (server-only) | `lib/painel/servicos/` | domínio, porta, `lib/supabase/` |
| Domínio (puro, testado) | `lib/painel/dominio/` | nada |
| Porta | `lib/painel/porta.ts` | domínio (tipos) |
| Adaptador da API de NF-e | `lib/painel/adaptador-http/` | porta, domínio (tipos) |
| Acesso a dados próprios | `lib/supabase/` | nada do painel |
| API simulada (sistema externo) | `lib/nfe-simulada/`, `app/api/simulada/v1/` | nada do painel |

```mermaid
flowchart TD
  UI["UI: app/(painel), components/painel"] --> SERV["Serviços: lib/painel/servicos"]
  SERV --> DOM["Domínio: lib/painel/dominio"]
  SERV --> PORTA["Porta: FonteNfe"]
  SERV --> SB["lib/supabase"]
  ADP["Adaptador HTTP"] -.implementa.-> PORTA
  ADP --> DOM
  ADP -- "HTTP, NFE_API_URL" --> API["API de NF-e: simulada hoje, real amanhã"]
  SB --> PG[("Supabase: Auth + Postgres com RLS")]
```

## Invariants & Rules

### AD-1: A UI só fala com serviços

- **Binds:** all
- **Prevents:** tela acoplada ao contrato provisório; regra de negócio duplicada entre telas.
- **Rule:** Código em `app/` e `components/` importa só de `lib/painel/servicos` e tipos de `lib/painel/dominio`. Nunca importa o adaptador, `lib/nfe-simulada` nem faz `fetch` à API de NF-e. Serviços começam com `import "server-only"`.

### AD-2: A API de NF-e só entra por HTTP, pelo adaptador

- **Binds:** todos os serviços de leitura; troca pela API real (PRD §5)
- **Prevents:** o painel ler a simulada por import direto e quebrar na troca; texto de tela vindo do contrato.
- **Rule:** O adaptador é a única implementação de `FonteNfe` e chama a URL base de `NFE_API_URL` (padrão: a própria origem + `/api/simulada/v1`). Ele converte o JSON da API em tipos do domínio, e nenhum nome de campo do contrato passa dele para cima. A credencial da API real, quando existir, entra por env server-only no adaptador `[ASSUMPTION]`.

### AD-3: Isolamento por empresa num ponto só

- **Binds:** FR-2, FR-3, FR-4, FR-18; ficha, link permanente, downloads, busca, Fila, Resumo, Lista
- **Prevents:** uma tela esquecer o filtro de CNPJ e mostrar nota de empresa não vinculada; respostas diferentes que revelem a existência da nota.
- **Rule:**
  - `escopoDoUsuario()` (serviço) resolve a sessão, recusa perfil inativo e devolve os CNPJs vinculados. Todo método de `FonteNfe` recebe esse escopo como argumento obrigatório.
  - O adaptador lança erro se a lista vier vazia, porque a API devolveria tudo. O serviço trata a lista vazia antes, com o estado "sem empresas liberadas" e sem chamar a API.
  - Para nota por chave, XML e DANFE, o serviço extrai o CNPJ emitente da chave e confere com o escopo antes de chamar a API. Fora do escopo, devolve o mesmo resultado de nota inexistente.

### AD-4: Dados próprios no Supabase, com RLS

- **Binds:** FR-1, FR-2, FR-4, FR-5; tela Acessos
- **Prevents:** dois donos para vínculo ou apelido; leitor alterando acesso; chave secreta no cliente.
- **Rule:**
  - O Postgres do Supabase é o único dono de `perfis`, `empresas` e `vinculos` (ERD no Structural Seed). RLS fica ligado em todas as tabelas: o leitor lê só os próprios vínculos e as empresas vinculadas, e só o admin escreve.
  - Convite e desativação usam a Admin API do Supabase com a chave secreta, só em server action que confere `papel = admin` no servidor.
  - Toda mudança de schema é migração em `supabase/migrations/`.
  - As empresas são cadastradas no painel a partir da rota `/empresas` da API `[ASSUMPTION]` (A5).

### AD-5: Derivações só no domínio

- **Binds:** FR-7, FR-11, FR-12, FR-14, FR-15, FR-16, FR-17, FR-19 a FR-22; SM-1
- **Prevents:** Fila, Resumo e Lista contarem "rejeição em aberto" de jeitos diferentes; regra de arquivo diferente na ficha e no download.
- **Rule:** Estas regras existem uma vez, como funções puras com teste em `lib/painel/dominio/`:
  - rejeição em aberto, resolvida e provável reenvio;
  - ocorrência;
  - estado do arquivo (disponível, indisponível ou não se aplica), derivado da situação mais o booleano da API;
  - idade da pendência, contada desde o evento de rejeição;
  - normalização e dígito verificador da chave, inclusive com CNPJ alfanumérico;
  - extração de UF, CNPJ, série e número da chave;
  - formatação de data e hora em America/Sao_Paulo.

  UI e adaptador não reimplementam nenhuma delas. Testes só com dados sintéticos.

### AD-6: Total e lista saem do mesmo conjunto

- **Binds:** FR-7, FR-8, FR-9, UJ-4
- **Prevents:** o total clicado diferir do tamanho da lista; um total vir da rota `/resumo` e a lista da listagem.
- **Rule:** O Resumo calcula os totais no painel, a partir da listagem completa (todas as páginas) do escopo e do período. Não usa `/nfe/resumo`. Abrir um total gera a Lista com o mesmo objeto de filtro. Todo conjunto devolvido pelos serviços carrega `consultadoEm` (ISO com offset), que a UI mostra como "consultado às HH:MM".

### AD-7: Cache curto, chaveado por argumento

- **Binds:** desempenho percebido (PRD §4.2, §5); "atualizar" (FR-9)
- **Prevents:** cache servir notas de um usuário a outro; atualização automática que o UX proíbe; uma base própria de notas.
- **Rule:**
  - As leituras do adaptador usam `'use cache'` com `cacheTag('nfe')` e `cacheLife` curto `[ASSUMPTION: minutos, rever após A8]`. A chave é só argumento explícito: CNPJs ordenados e filtro normalizado.
  - Cookie e sessão são resolvidos antes, fora da função cacheada (AD-3).
  - O "atualizar" é uma server action que chama `updateTag('nfe')`. Não há polling nem tabela de notas.

### AD-8: A Fila busca detalhe por nota rejeitada

- **Binds:** FR-19, FR-20, FR-21, FR-22, UJ-1
- **Prevents:** Fila sem código, motivo ou idade porque a listagem vem sem eventos; cada tela inventar o próprio N+1.
- **Rule:**
  - O serviço da Fila lista as notas rejeitadas e em processamento do escopo na janela, que é configurável e tem padrão de 30 dias (P10).
  - Depois busca o detalhe de cada rejeitada em paralelo, com limite de concorrência fixo no serviço.
  - Linha sem detalhe volta marcada como parcial, e a UI mostra o estado parcial do UX.
  - A Fila não tem filtro de período. `[ASSUMPTION]` até A2 e A3.

### AD-9: Período no fuso de Brasília

- **Binds:** FR-6, FR-10, A10
- **Prevents:** "hoje" diferente entre Resumo e Lista; nota da noite contada no dia seguinte.
- **Rule:** O período do painel é calculado em America/Sao_Paulo. O adaptador traduz para o recorte da API, que é em UTC hoje. Datas trafegam em ISO 8601 com offset, e a conversão só acontece no adaptador.

### AD-10: Autenticação sem cadastro aberto

- **Binds:** FR-1, FR-4, FR-18
- **Prevents:** criação de conta pública; link permanente que perde o destino depois do login; admin decidido no cliente.
- **Rule:**
  - Supabase Auth com e-mail e senha. O signup fica desligado no projeto, e as rotas e links de cadastro do template saem.
  - O `proxy.ts` `[ADOPTED]` mantém o redirecionamento sem sessão para `/auth/login`, agora com `?next=` preservado. A exceção que hoje libera `/` sem sessão sai, porque `/` passa a ser a Fila (FR-23) e substitui a página inicial provisória.
  - Papel e ativo são lidos de `perfis` no servidor a cada requisição, por `escopoDoUsuario()`.

### AD-11: Somente leitura para NF-e

- **Binds:** FR-24, PRD §7
- **Prevents:** botão ou endpoint de emitir, corrigir, reenviar, cancelar ou inutilizar.
- **Rule:** `FonteNfe` só tem métodos de leitura. As únicas server actions que escrevem são as de Acessos (AD-4) e o "atualizar" (AD-7).

### AD-12: Erro tipado e sem vazamento

- **Binds:** todos os serviços; estados de erro do UX
- **Prevents:** stack, URL interna ou corpo da API na tela; cada tela tratar falha de um jeito.
- **Rule:**
  - O adaptador traduz qualquer falha (rede, timeout, 4xx, 5xx) para `ErroFonte`, com `tipo` igual a `indisponivel`, `invalido` ou `nao_encontrada`.
  - A UI mapeia o tipo para o texto pt-BR do UX.
  - Log no servidor mascara CPF e CNPJ de destinatário.

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Idioma do código | Nomes de domínio em pt-BR, sem acento (`nota`, `situacao`, `escopo`, `consultadoEm`), como `lib/nfe-simulada` `[ADOPTED]` |
| Situação | `'autorizada' \| 'rejeitada' \| 'cancelada' \| 'denegada' \| 'em_processamento'` no domínio. Subdivisão da rejeitada (`aberta`, `resolvida`) é campo derivado, não situação |
| Chave | 44 caracteres normalizados (sem pontos e espaços) em todo o código. Formatação só na UI |
| CNPJ | 14 caracteres normalizados, aceitando alfanumérico (FR-12). Comparação sempre normalizada |
| Datas | ISO 8601 com offset. Exibição pelo helper de domínio em America/Sao_Paulo |
| Valores | Número em reais no domínio. Formatação `pt-BR` só na UI |
| Rotas | Ficha em `/notas/[chave]` (link permanente). Fila em `/` dentro do grupo `(painel)`. Resumo em `/resumo`. Acessos em `/acessos` `[ASSUMPTION]` |
| Mutação | Só por server action em `app/(painel)/**/actions.ts`, com checagem de papel no servidor |
| Config | `NFE_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (server-only). Nada secreto com prefixo `NEXT_PUBLIC_` |
| Testes | vitest, `**/*.test.ts` ao lado do módulo. Domínio e adaptador (contra a simulada) cobertos. Fixtures geradas como `lib/nfe-simulada/dados.ts` faz |
| Verificação | `pnpm lint && pnpm type-check && pnpm test && pnpm build` antes de dar algo por pronto (não há CI) `[ADOPTED]` |

## Stack

| Name | Version |
| --- | --- |
| Node.js | >= 22 |
| pnpm | lockfile do repo |
| Next.js (App Router, `cacheComponents`) | 16.4.6 |
| React | 19.3.1 |
| TypeScript | 5.9.3 |
| @supabase/ssr | 0.12.7 |
| @supabase/supabase-js | 2.120.0 |
| Tailwind CSS | 3.4.19 |
| shadcn/ui (new-york, neutral) | componentes copiados no repo |
| vitest | 3.2.7 |

## Structural Seed

```mermaid
erDiagram
  AUTH_USERS ||--|| PERFIS : "tem"
  PERFIS ||--o{ VINCULOS : "acompanha"
  EMPRESAS ||--o{ VINCULOS : "é acompanhada"
  PERFIS {
    uuid user_id
    text papel
    bool ativo
  }
  EMPRESAS {
    text cnpj
    text razao_social
    text uf
    text apelido
  }
  VINCULOS {
    uuid user_id
    text cnpj
  }
```

```mermaid
flowchart LR
  subgraph Local["Local: pnpm dev"]
    APPL["Next.js + API simulada na mesma origem"]
  end
  subgraph Prod["Produção [ASSUMPTION]"]
    VER["Vercel: Next.js"]
  end
  APPL --> SBP[("Supabase: Auth + Postgres")]
  VER --> SBP
  VER -- "NFE_API_URL" --> REAL["API do Grupo Skill (simulada até a troca)"]
```

```text
app/
  (painel)/            # Fila (/), resumo/, notas/[chave]/, acessos/, actions.ts
  auth/                # entrar, definir senha, esqueci a senha (sem sign-up)
  api/simulada/v1/     # sistema externo simulado, intocado pelo painel
components/painel/     # componentes do UX (selo, linha da fila, cartão, linha do tempo)
lib/painel/
  dominio/             # tipos e derivações puras + testes
  servicos/            # escopo, fila, resumo, lista, busca, ficha, acessos (server-only)
  porta.ts             # FonteNfe
  adaptador-http/      # única implementação da porta
lib/supabase/          # clientes (existente)
supabase/migrations/   # schema e RLS
proxy.ts               # sessão e redirecionamento (existente)
```

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| Entrada e convite (FR-1, FR-4) | `app/auth/`, `proxy.ts`, `servicos/acessos` | AD-4, AD-10 |
| Vínculo, apelido, Acessos (FR-2, FR-5) | `app/(painel)/acessos`, `servicos/acessos`, `supabase/migrations` | AD-4 |
| Isolamento (FR-3, FR-18) | `servicos/escopo` | AD-3 |
| Resumo e Lista (FR-6 a FR-9) | `servicos/resumo`, `servicos/lista` | AD-5, AD-6, AD-7, AD-9 |
| Busca (FR-10 a FR-13) | `servicos/busca`, `dominio/chave` | AD-3, AD-5, AD-9 |
| Ficha e arquivos (FR-14 a FR-18, FR-24) | `app/(painel)/notas/[chave]`, `servicos/ficha` | AD-3, AD-5, AD-11 |
| Fila de atenção (FR-19 a FR-23) | `app/(painel)/`, `servicos/fila` | AD-5, AD-8 |
| Troca da API (PRD §5) | `adaptador-http/`, `NFE_API_URL` | AD-2, AD-12 |

## Deferred

- **Estratégia do Resumo em volume real.** Ler todas as páginas serve para a simulada (3 empresas, 60 dias). Revisitar quando A8 trouxer volume e latência, já que pode exigir rota agregada na API real.
- **Detalhe por nota na Fila.** Revisitar quando A2 e A3 disserem se a listagem real traz vínculo de reenvio, código e motivo.
- **Origem de arquivos e valor.** A1 e A7 decidem se XML, DANFE e valor vêm da API. O domínio já trata "indisponível" (AD-5).
- **Regra do dígito com CNPJ alfanumérico.** Depende de R2. Até lá, o domínio aceita o formato e confere o dígito pela regra vigente.
- **Quem administra o acesso.** P4 pode mudar o fluxo de convite, mas não o dono dos dados (AD-4).
- **Observabilidade, limites de taxa e backup.** Para o piloto bastam os logs da plataforma. Revisitar antes da produção real.
- **Upgrade de vitest (5.x), Tailwind (4.x) e Next (16.5.x).** Fora do escopo da V1, porque a stack instalada atende.

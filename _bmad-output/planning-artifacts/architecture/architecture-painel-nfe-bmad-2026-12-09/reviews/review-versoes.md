# Revisão de versões e realidade (lente: pesquisado, não afirmado)

Spine revisado: `ARCHITECTURE-SPINE.md` (status draft, 2026-12-09). Data da checagem: 2026-12-09.
Fontes: pacotes instalados (`node_modules/*/package.json`), docs do Next da versão instalada em `node_modules/next/dist/docs/01-app/`, `pnpm view`, docs oficiais do Supabase e o `.d.ts` do `auth-js` 2.120.0 instalado.

Legenda: confirmado / desatualizado / não confirmado.

## Resumo

- Nenhuma tecnologia nomeada está obsoleta. Versões da tabela Stack batem com o instalado e, exceto Next, com o `latest`.
- Pontos que o spine afirma sem prova ou omite, em ordem de peso: cache em serverless (AD-7), origem da API (AD-2), `partialPrefetching` ausente, convite com chave `sb_secret_` (AD-4), `server-only` em testes, conflito de `app/page.tsx` com `app/(painel)/page.tsx`.

## Next.js 16

### N1. `'use cache'`, `cacheTag`, `cacheLife`, `cacheComponents` existem e têm esses nomes. Status: confirmado
- Evidência: `docs/01-app/03-api-reference/01-directives/use-cache.md`, `04-functions/cacheTag.md`, `04-functions/cacheLife.md`, `05-config/01-next-config-js/cacheComponents.md`. `next.config.ts` do repo já tem `cacheComponents: true` (confirma o `[ADOPTED]`). `next` instalado 16.4.6; `latest` 16.5.1 (`pnpm view next version`).
- Fix: nenhum.

### N2. `updateTag` chamável de server action e semântica. Status: confirmado
- Evidência: `04-functions/updateTag.md`: "can only be called from within Server Actions"; fora lança erro; expira a tag na hora e a próxima leitura espera dado novo (read-your-own-writes). `revalidateTag` serve em Route Handlers, com `profile="max"` é stale-while-revalidate, e sem perfil é o comportamento legado equivalente a `updateTag`.
- Observações para o spine: (a) a tag `nfe` é única e global, então o "atualizar" de um usuário expira o cache de todos. Aceitável no piloto, mas vale uma linha. (b) Server action que revalida limpa todo o cache do cliente do router (`cacheLife.md`, seção stale). (c) Se um dia houver webhook ou rota para invalidar, é `revalidateTag('nfe', 'max')`, nunca `updateTag`.
- Fix: acrescentar ao AD-7 que `updateTag` só vale em server action e que a tag é global por decisão.

### N3. `'use cache'` chamado de route handler e de server action. Status: confirmado, com limites
- Evidência: `15-route-handlers.md` ("With Cache Components"): `use cache` funciona em `GET` handlers. `use-cache.md` mostra função cacheada usada em `app/actions.ts`. Não há restrição de chamador; a restrição é sobre o que a função cacheada lê.
- Regras que o spine só cobre em parte (`use-cache.md`, Constraints e Serialization):
  - Não pode ler `cookies()`, `headers()`, `searchParams`, nem por helper chamado dentro (erro `next-request-in-use-cache`). O AD-7 já manda resolver sessão fora. Falta dizer que `headers()` também é vedado, o que pega o item N6.
  - Argumentos devem ser serializáveis: primitivos, objetos simples, arrays, Date, Map, Set. Sem instância de classe, função, `URL`. CNPJs ordenados e filtro normalizado (como objeto simples) servem.
  - Retorno também precisa ser serializável. Tipos do domínio têm de ser dados simples, não classes. `ErroFonte` não pode voltar como instância de `Error` subclasse: devolver objeto simples (`{ tipo }`) ou deixar lançar (lançamento não é cacheado).
  - Variáveis de escopo externo capturadas entram na chave.
- Fix: acrescentar ao AD-7 "argumentos e retorno são dados simples serializáveis; erro tipado volta como valor simples".

### N4. Cache em ambiente serverless (Vercel) com handler padrão. Status: não confirmado (risco)
- Evidência: `use-cache.md`, "Runtime caching considerations": no serverless "cache entries typically don't persist across requests". Em self-hosted persistem. O spine põe produção na Vercel `[ASSUMPTION]` e promete cache curto com "minutos".
- Consequência: o ganho do AD-7 (desempenho percebido) pode ser quase nulo na Vercel com o handler padrão, e o Resumo lê todas as páginas (AD-6). `use cache: remote` existe para isso, com custo de plataforma.
- Fix: no AD-7, declarar que o cache é otimização e que o desempenho do Resumo precisa passar sem ele (medir em A8). Ou escolher `'use cache: remote'` / hospedagem com processo persistente. Marcar como `[ASSUMPTION]` ligada ao alvo de deploy.

### N5. `cacheLife` "curto, minutos". Status: confirmado, com ressalva de valor
- Evidência: `cacheLife.md`, tabela de perfis: `minutes` = stale 5 min, revalidate 1 min, expire 1 h. Perfil com `revalidate` 0 ou `expire` < 5 min sai do prerender (vira "dynamic hole", resolvido na requisição). Cache aninhado curto dentro de outro sem `cacheLife` explícito falha o build em prerender.
- Fix: o spine pode fixar `cacheLife('minutes')` (perfil nativo) e exigir `cacheLife` explícito em todo escopo `use cache` (recomendação do próprio doc). Evita o erro de aninhamento.

### N6. Origem padrão de `NFE_API_URL` ("a própria origem + /api/simulada/v1"). Status: não confirmado (lacuna)
- Evidência: `use-cache.md` proíbe `headers()` dentro do escopo cacheado, logo o adaptador não deriva a origem do request. Durante `next build` não há servidor para o `fetch` próprio. Em Vercel, URL de preview pode estar sob proteção de deployment.
- Fix: o AD-2 deve dizer de onde vem a origem absoluta (env, por exemplo `NFE_API_URL` obrigatório em todo ambiente, inclusive local `http://localhost:3000/api/simulada/v1`) e que nenhuma página que dependa dela é prerenderizada no build. Hoje `.env.example` não tem `NFE_API_URL` nem `SUPABASE_SECRET_KEY` (checado com grep); a tabela Config do spine os lista, falta incluir no arquivo.

### N7. `partialPrefetching`. Status: desatualizado (omissão)
- Evidência: `cacheComponents.md` e `08-caching.md`: com `cacheComponents`, definir `partialPrefetching` explicitamente; omitido gera aviso. `next.config.ts` do repo só tem `cacheComponents: true`.
- Fix: o spine cita `cacheComponents`; acrescentar `partialPrefetching: true` (ou `false` com motivo) na stack.

### N8. Cache Components exige `Suspense` em torno de leitura de sessão. Status: não confirmado (omissão)
- Evidência: `02-guides/authentication-with-cache-components.md` linhas 117 e ss.: ler `cookies()` fora de `<Suspense>` é erro de build. O `(painel)/layout` e a Fila (`/`) leem sessão em toda requisição.
- Fix: registrar em AD-3 ou AD-10 que o layout do grupo `(painel)` renderiza o conteúdo autenticado atrás de `<Suspense>` e que não se usa `export const dynamic`/`runtime` (incompatíveis com `cacheComponents`; grep no repo não achou nenhum hoje).

### N9. `proxy.ts`. Status: confirmado
- Evidência: `03-file-conventions/proxy.md`: `middleware` foi renomeado para `proxy` no v16; runtime Node.js por padrão; `runtime` não configurável. O repo já tem `proxy.ts` exportando `proxy`. `use cache` não tem efeito no proxy.
- Detalhe do repo: o proxy hoje isenta `/` e `/login`, `/auth` e usa só `getClaims()`. Confere com o AD-10. Sem `?next=` hoje, como o spine diz.

### N10. Route group `(painel)`. Status: confirmado, com conflito no repo
- Evidência: `03-file-conventions/route-groups.md` (grupo não entra na URL). Conflito: `app/page.tsx` existe hoje (página inicial provisória). Duas rotas para `/` fazem o build falhar.
- Fix: a Structural Seed ou o AD-10 deve mandar apagar/mover `app/page.tsx` (e decidir o destino de `app/protected/`) quando criar `app/(painel)/page.tsx`.

### N11. `server-only`. Status: confirmado no Next, não confirmado no teste
- Evidência: o Next faz alias interno de `server-only` (`node_modules/next/dist/build/create-compiler-aliases.js` linhas 232 a 240), então o build funciona sem o pacote. O pacote não está em `package.json` nem em `node_modules`. O pacote real (`pnpm view server-only exports`) só exporta `empty.js` na condição `react-server`; o `default` lança erro. O vitest não aplica essa condição.
- Consequência: se os serviços (`import "server-only"`) forem testados no vitest, o import quebra.
- Fix: adicionar `server-only` como dependência e um alias no `vitest.config.ts` para `server-only/empty.js`; ou manter os testes só em domínio e adaptador e dizer isso. O spine já limita os testes a domínio e adaptador, então basta ressalvar que adaptador não importa `server-only`.

## Supabase

### S1. Chave secreta de servidor. Status: confirmado (nome) e não confirmado (uso com Admin API neste projeto)
- Evidência: https://supabase.com/docs/guides/api/api-keys: chaves novas `sb_publishable_...` e `sb_secret_...`; env de servidor `SUPABASE_SECRET_KEY`; a secret mapeia para o papel `service_role` e ignora RLS; a legada (`anon`, `service_role`) tem depreciação prevista para "early 2027" segundo essa página. Uma busca trouxe fontes que citam "fim de 2026"; a página oficial prevalece, e a data merece nova conferência antes da produção. `.env.local` do repo tem `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, coerente com o spine.
- A página de chaves não diz que `auth.admin` aceita `sb_secret_`. Busca web indica que o guia de usuários mostra `inviteUserByEmail` com `sb_secret_`, mas há relatos de `invalid JWT` e `Invalid API Key` (supabase-js issue 1568; threads no Answer Overflow) sem correção confirmada. Versão instalada: supabase-js 2.120.0 e auth-js 2.120.0, a mais recente (`pnpm view`).
- Fix: AD-4 ganha critério de pronto: um smoke test de convite com a chave `sb_secret_` do projeto real antes de fechar a história de Acessos. Se falhar, plano B é a `service_role` legada, com data de depreciação anotada. Cliente admin criado por requisição, sem sessão persistida (`auth: { persistSession: false, autoRefreshToken: false }`; não verificado nos docs, é prática do SDK).

### S2. Convite: `auth.admin.inviteUserByEmail`. Status: confirmado (API), não confirmado (com signup desligado)
- Evidência: `auth-js/dist/main/GoTrueAdminApi.d.ts` linha 129: `inviteUserByEmail(email, { data?, redirectTo? })`; PKCE não suportado nesse fluxo (linhas 75 a 76). O destino do link precisa tratar o token do convite sem PKCE; o template de Supabase usa `app/auth/confirm` (existe no repo).
- A página oficial não diz se o convite funciona com "Allow new users to sign up" desligado, nem o que ocorre se o e-mail já existe.
- Fix: incluir no smoke test: convite com signup desligado e reconvite de e-mail existente. O texto do spine ("convite usa a Admin API") não precisa mudar; só o critério de pronto.

### S3. Desativar usuário. Status: confirmado (mecanismo), com ressalva
- Evidência: `GoTrueAdminApi.d.ts` linha 571: `updateUserById(uid, { ban_duration: '876000h' })`; tipo em `lib/types.d.ts` linha 505: `ban_duration?: string | 'none'`. `getClaims()` valida o JWT localmente quando a chave é assimétrica (`GoTrueClient.d.ts` ~2530), e a documentação não afirma que detecta banimento. Logo um token já emitido segue válido até expirar.
- O spine já lê `perfis.ativo` do banco a cada requisição (AD-10), que cobre a lacuna. 
- Fix: dizer no AD-4 que desativar faz as duas coisas (`perfis.ativo = false` e `ban_duration`) e que o `ativo` é a barreira imediata.

### S4. Signup desligado por projeto. Status: confirmado (toggle), não confirmado (chave de config)
- Evidência: https://supabase.com/docs/guides/auth/general-configuration: toggle "Allow new users to sign up"; desligado, "only existing users can sign in". O doc não cita `disable_signup`/`enable_signup` nem o efeito sobre convite.
- Fix: AD-10 pode citar o toggle do painel. Se houver `supabase/config.toml` local, conferir o nome da chave na versão da CLI antes de citar. Rotas `app/auth/sign-up` e `sign-up-success` existem no repo e o spine manda removê-las: confirmado que existem.

### S5. `getClaims`. Status: confirmado
- Evidência: `GoTrueClient.d.ts` ~2530 a 2551 e https://supabase.com/docs/reference/javascript/auth-getclaims: verifica o JWT por JWKS (`/.well-known/jwks.json`, em cache) com chave assimétrica; com chave simétrica faz requisição ao servidor como `getUser`. O repo já usa `getClaims()` em `lib/supabase/proxy.ts` e `app/protected/page.tsx`.
- Ressalva: o spine não diz qual tipo de chave de assinatura o projeto usa. Com secret simétrico cada checagem é uma ida à rede.
- Fix: registrar o tipo de chave de assinatura do projeto Supabase como pré-requisito (Settings, JWT Signing Keys).

## Fuso America/Sao_Paulo (AD-9)

### F1. Intl sem biblioteca no Node 22+. Status: confirmado
- Evidência (comando): `new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'long'}).format(new Date('2026-12-08T02:30:00Z'))` devolveu `2026-12-08, 11:30:00 p.m. GMT-3`, com ICU 78.3 completo no Node v26.13.0 do ambiente. Node >= 22 já traz ICU completo (padrão desde o Node 13).
- Limite: `Intl` formata instante em fuso, mas não converte "dia civil em Brasília" para instante UTC. Para o recorte de período (início e fim do dia) o adaptador precisa construir o instante, e o spine não diz como. O Brasil não tem horário de verão desde 2019, então `T00:00:00-03:00` funciona hoje, mas amarra a uma regra que pode mudar. Alternativa sem biblioteca: obter o offset do dia por `formatToParts` com `timeZoneName: 'longOffset'`.
- Fix: AD-9 e o helper de domínio devem dizer que o dia civil vira instante via offset obtido do `Intl` (não constante), e que há teste cobrindo 23:30 em Brasília como "hoje". Teste roda com `TZ` diferente de Brasília no CI local para não depender da máquina.

## Tabela Stack (versões)

| Item | Spine | Instalado | `latest` (pnpm view) | Status |
| --- | --- | --- | --- | --- |
| Node.js | >= 22 | v26.13.0 (engines `>=22`) | n/a | confirmado |
| Next.js | 16.4.6 | 16.4.6 | 16.5.1 | confirmado (Deferred cita 16.5.x) |
| React | 19.3.1 | 19.3.1 | 19.3.1 | confirmado |
| TypeScript | 5.9.3 | 5.9.3 | 7.0.2 | confirmado (major 7 fora do escopo, não citado no Deferred) |
| @supabase/ssr | 0.12.7 | 0.12.7 | 0.12.7 | confirmado |
| @supabase/supabase-js | 2.120.0 | 2.120.0 | 2.120.0 | confirmado |
| Tailwind CSS | 3.4.19 | 3.4.19 | 4.3.5 | confirmado (Deferred cita 4.x) |
| shadcn/ui new-york neutral | sim | `components.json` confere | CLI 4.24.1 | confirmado |
| vitest | 3.2.7 | 3.2.7 | 5.1.2 | confirmado (Deferred cita 5.x) |

Achados laterais, fora do spine: `eslint-config-next` está em 15.3.1 com Next 16.4.6 (`pnpm outdated`); `@types/node` ^20 com Node >=22. Não bloqueiam, mas o `pnpm lint` do critério de pronto roda com config de outra major.

## Lista de correções propostas ao spine (sem editar o spine)

1. AD-7: dado simples serializável nos argumentos e no retorno; `cacheLife('minutes')` explícito; tag `nfe` é global; `updateTag` só em server action; risco de cache sem persistência em serverless e plano (medir sem cache ou `use cache: remote`).
2. AD-2: origem absoluta da API vinda de env, nunca de `headers()`; incluir `NFE_API_URL` e `SUPABASE_SECRET_KEY` em `.env.example`.
3. Stack: `partialPrefetching` explícito; `Suspense` no layout `(painel)`; apagar `app/page.tsx` ao criar `(painel)/page.tsx`.
4. AD-4: smoke test de convite com `sb_secret_`, com signup desligado e com e-mail existente; desativação com `ativo=false` mais `ban_duration`.
5. AD-10: tipo de chave de assinatura do projeto; toggle de signup citado pelo nome do painel.
6. AD-9: conversão de dia civil para instante pelo offset do `Intl`, com teste de borda.
7. Testes: `server-only` como dependência e alias no vitest, ou limitar o teste a módulos sem ele.

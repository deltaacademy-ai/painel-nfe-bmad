---
title: 'Entrar no painel sem cadastro aberto (história 1.1, issue #1)'
type: 'feature'
created: '2026-12-16'
status: 'done'
baseline_commit: 'ead7d6e977e923a9adf46d1b01866e22249a4631'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
  - '{project-root}/node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md'
  - '{project-root}/node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md'
  - '{project-root}/node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** O app ainda é o template Supabase: tem cadastro aberto, telas de entrada em inglês, `/` liberado sem sessão, `?next=` sem validação (open redirect em `app/auth/confirm`) e um proxy que libera tudo quando faltam as variáveis do Supabase. Também não há como testar telas: o vitest roda só `**/*.test.ts` em node.

**Approach:** Remover o cadastro e as sobras do template, traduzir as telas de entrada, validar o destino `next` numa função única e reescrever a decisão de acesso do proxy como função pura, com lista de rotas públicas e falha fechada. `/` vira uma casca mínima do painel. Junto, o vitest ganha um ambiente jsdom com Testing Library para `**/*.test.tsx`, que vira o padrão do repo e fecha o action item da 1.1.

## Boundaries & Constraints

**Always:**
- Seguir o texto exato dos critérios da história 1.1 em `_bmad-output/planning-artifacts/epics.md` (linhas 428 a 506). Microcopy em pt-BR, sem exclamação, sem emoji.
- Uma só função de destino seguro, usada pelo proxy, pelo login e por `app/auth/confirm`.
- Com `cacheComponents` ligado, todo acesso a `cookies()` ou à sessão fica sob `<Suspense>` e nunca dentro de `use cache`.
- Só dados sintéticos em teste (e-mails como `pessoa@exemplo.com`).
- `/api/simulada` fica fora do matcher e roda em `pnpm dev` sem configuração.

**Never:**
- Nada de `auth.signUp`, link "Cadastrar" ou rota `/auth/sign-up` em lugar nenhum.
- Não mostrar nem pôr na URL a mensagem do Supabase.
- Fora do escopo: menu, tema e layout do painel (2.1), perfis e convite (1.2 e 1.5), `escopoDoUsuario` (1.3), e qualquer mudança no projeto Supabase remoto (só documentar).
- Não tocar em `app/twitter-image.png` nem em `.mcp.json`, que estão pendentes no git e não são desta história.

**Decisões:**
- Ambiente de teste de UI: vitest com dois projetos. `**/*.test.ts` roda em node e `**/*.test.tsx` em jsdom com `@testing-library/react`, `@testing-library/user-event` e `@testing-library/jest-dom`. Componentes de servidor `async` não são testados no vitest, porque a doc do Next diz que não é suportado.
- Sem as variáveis do Supabase, o proxy recusa em qualquer modo, dev incluído, com 500 e um texto pt-BR que lista as variáveis ausentes. Em dev isso é mais estrito do que o critério exige, e a API simulada segue livre.
- Erros do login: credencial inválida mostra "E-mail ou senha incorretos.", e qualquer outra falha mostra "Não foi possível entrar agora. Tente de novo."

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Destino válido | `next=/nota/abc?x=1` | `/nota/abc?x=1` | N/A |
| Destino externo | `//evil.example`, `/\evil.example`, `https://evil.example`, `evil`, vazio, ausente | `/` | N/A |
| Destino com controle | `/\t/evil.example`, `/%0a/x` decodificado com quebra | `/` (navegador remove tab e quebra e vira `//`) | N/A |
| Sem sessão em rota privada | `GET /resumo?de=2026-12-01` | 307 para `/auth/login?next=%2Fresumo%3Fde%3D2026-12-01` | N/A |
| Sem sessão em `/` | `GET /` | 307 para `/auth/login?next=%2F` | N/A |
| Sem sessão em rota pública | `/auth/login`, `/auth/forgot-password`, `/auth/confirm`, `/auth/update-password`, `/auth/error` | passa | N/A |
| Prefixo parecido | `/auth/login-x`, `/auth/qualquer`, `/login` | trata como privada e redireciona | N/A |
| Env ausente | falta URL ou chave publicável | 500 com as variáveis ausentes | nunca libera a rota |
| Link expirado | `/auth/confirm` sem `type`, ou `verifyOtp` com erro | 307 para `/auth/error`, sem query | nenhuma sessão criada |

</frozen-after-approval>

## Code Map

- `proxy.ts` -- `export async function proxy` chama `updateSession`, e o matcher (:19) já exclui `api/simulada`. Manter o matcher.
- `lib/supabase/proxy.ts` -- `updateSession`. :12-14 falha aberta com `hasEnvVars`, :47 `getClaims()`, :50-59 libera `/`, `/login*` e `/auth*` e não grava `next`. Reescrever usando a decisão pura e mantendo o padrão de cookies getAll/setAll (:18-39).
- `lib/utils.ts:9-11` -- `hasEnvVars` ("tutorial purposes"). Trocar por um leitor de env que lista as ausentes.
- `app/auth/confirm/route.ts` -- :10 lê `next` sem validar, :21 faz o redirect aberto, :24 e :29 põem o erro na URL.
- `app/auth/error/page.tsx` -- lê `searchParams.error` (:15, :19, :38). Passa a ter texto fixo e não ler nada.
- `components/login-form.tsx` -- :36 `signInWithPassword`, :42 `push("/protected")`, :97-99 link de cadastro, textos em inglês.
- `components/forgot-password-form.tsx` -- :37-38 `redirectTo` vai para `/auth/update-password` e passa a ir para `/auth/confirm?next=/auth/update-password`.
- `components/update-password-form.tsx` -- :39 `push("/protected")`. Falta checar sessão no servidor e falta a conferência das duas senhas.
- `components/logout-button.tsx` -- já em pt ("Sair"). Reusar na casca.
- `app/layout.tsx` -- já tem `lang="pt-BR"` (:28) e `ThemeProvider`. O `title` passa a ser `{ template: "%s · Painel de NF-e", default: "Painel de NF-e" }`.
- Remover: `app/page.tsx`, `app/protected/**`, `app/auth/sign-up/**`, `app/auth/sign-up-success/**`, `components/sign-up-form.tsx`, `components/tutorial/**`, `components/hero.tsx`, `components/next-logo.tsx`, `components/supabase-logo.tsx`, `components/deploy-button.tsx`, `components/auth-button.tsx`, `components/env-var-warning.tsx`. Nenhum é importado fora desse conjunto.
- Manter: `components/theme-switcher.tsx` e `components/ui/*` (a 2.1 usa), além de `app/opengraph-image.png`.
- `vitest.config.ts` -- hoje é `include: ["**/*.test.ts"]` em node. `lib/nfe-simulada/dados.test.ts` é o único teste e tem de continuar passando.
- `.env.example`, `README.md:16-18` e `README.md:40` -- o README promete "o app abre e avisa", o que vai contradizer a falha fechada.
- `AGENTS.md` (seção "Rodar e verificar") -- registrar os dois ambientes de teste.

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `vitest.config.ts`, `vitest.setup.ts` -- instalar com pnpm `jsdom`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event` e `@testing-library/jest-dom`. Configurar dois projetos (node para `.test.ts`, jsdom para `.test.tsx`), mantendo o alias `@`.
- [x] `lib/auth/destino.ts` + `destino.test.ts` -- `destinoSeguro(next: string | null): string`, cobrindo a matriz de destino.
- [x] `lib/auth/acesso.ts` + `acesso.test.ts` -- função pura `decidirAcesso({ pathname, search, temSessao, envAusentes })` que devolve `passar`, `{ redirecionar }` ou `{ recusar, ausentes }`. A lista de rotas públicas é exata, sem prefixo. Testa as linhas de sessão e de env da matriz.
- [x] `lib/supabase/env.ts` -- `variaveisSupabaseAusentes()`. Remover `hasEnvVars` de `lib/utils.ts`.
- [x] `lib/supabase/proxy.ts` -- usar `decidirAcesso`. Na recusa, responder 500 em texto pt-BR. No redirect, montar `next` com caminho e query.
- [x] `next.config.ts` -- na fase de build de produção, falhar listando as variáveis ausentes.
- [x] `app/auth/confirm/route.ts` -- `destinoSeguro` no `next`, e qualquer falha vai para `/auth/error` sem query.
- [x] `app/auth/error/page.tsx` -- texto fixo do critério e título "Link inválido".
- [x] `components/login-form.tsx` + `login-form.test.tsx` -- textos pt-BR, "Entrando..." com o botão desabilitado, erros da decisão, link "Esqueci a senha", sucesso vai para `destinoSeguro(next)`. O `next` vem de prop passada pela página. O teste cobre rótulos, a ausência de "Cadastrar", a mensagem de erro e o estado de envio, com o cliente Supabase e `next/navigation` mockados.
- [x] `app/auth/login/page.tsx` -- `metadata.title = "Entrar"`, lê `searchParams.next` sob Suspense e passa ao form.
- [x] `components/forgot-password-form.tsx`, `app/auth/forgot-password/page.tsx` -- pt-BR, mensagem única sempre (com ou sem erro), `redirectTo` para `/auth/confirm?next=/auth/update-password`.
- [x] `components/update-password-form.tsx` + teste, `app/auth/update-password/page.tsx` -- campos "Nova senha" e "Confirmar senha", "As senhas não conferem." sem chamar o Supabase, sucesso vai para `/`. A página confere a sessão no servidor, sob Suspense, e manda para `/auth/login` quando não há.
- [x] `app/(painel)/page.tsx` -- título "Painel de NF-e", e-mail da sessão (via `getClaims`, sob Suspense) e `LogoutButton`.
- [x] `app/layout.tsx` -- template de título.
- [x] Remoções do Code Map.
- [x] `.env.example`, `README.md`, `AGENTS.md` -- comentários em pt-BR. No README: falha fechada; desligar "Allow new users to sign up" no projeto Supabase (a chave local nasce na 1.2); modelo de e-mail de recuperação e convite com `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/auth/update-password`. No AGENTS.md: os dois ambientes de teste.
- [x] `_bmad-output/implementation-artifacts/sprint-status.yaml` -- marcar como `done` o action item do ambiente de teste de UI.

**Acceptance Criteria:**
- Given o repositório, when se busca `signUp`, `sign-up` e `Cadastrar` fora de `node_modules`, `_bmad-output` e `docs`, then não há ocorrência em código.
- Given uma sessão válida, when abre `/`, then vê "Painel de NF-e", o e-mail e "Sair", e "Sair" leva a `/auth/login`.
- Given o login com sucesso vindo de `?next=/nota/abc`, when entra, then vai para `/nota/abc`, e sem `next` vai para `/`.
- Given `/auth/sign-up`, when requisitado com sessão, then responde 404.

## Design Notes

A decisão de acesso é pura para ser testada sem Next. O proxy só lê a sessão e as variáveis e aplica o resultado:

```ts
type Decisao = { tipo: "passar" } | { tipo: "redirecionar"; para: string } | { tipo: "recusar"; ausentes: string[] };
```

`destinoSeguro` rejeita qualquer caractere de controle (`/[\u0000-\u001f\\]/`) antes de checar `startsWith("/") && !startsWith("//")`, porque o navegador remove tab e quebra de linha e transformaria `/\t/x` em `//x`.

## Verification

**Commands:**
- `pnpm lint && pnpm type-check && pnpm test && pnpm build` -- passam, com `.env.local` preenchido.
- `env -u NEXT_PUBLIC_SUPABASE_URL pnpm build` -- falha listando a variável.
- `grep -rnE "signUp|sign-up|Cadastrar" app components lib proxy.ts` -- vazio.

**Manual checks:**
- Com `pnpm dev`: `curl -sI localhost:3000/` responde 307 com `location: /auth/login?next=%2F`; `curl -s localhost:3000/api/simulada/v1/empresas` responde 200; `curl -sI localhost:3000/auth/sign-up` responde 404 ou 307 para o login (sem sessão é privada).

## Implementation Notes

- Versões fixadas para casar com vitest 3.2 e vite 7: `@testing-library/jest-dom@^6.9.1` (a 8 pede vitest 5) e `@vitejs/plugin-react@^5` (a 6 puxa vite 8). Subir o vitest fica para outra hora.
- `env -u NEXT_PUBLIC_SUPABASE_URL pnpm build` não falha quando o `.env.local` tem a variável, porque o Next a carrega de lá. A falha foi conferida tirando a linha do `.env.local`: sai `Build interrompido: faltam as variáveis de ambiente NEXT_PUBLIC_SUPABASE_URL`.
- No README, o modelo de convite usa `type=invite`. O token de convite não é de recuperação, e com `type=recovery` o `verifyOtp` recusaria.
- No redirect para o login, o proxy copia os cookies que o Supabase acabou de gravar ou apagar.
- Sem sessão, `/auth/update-password` devolve 200 com redirect no stream (`NEXT_REDIRECT` mais meta refresh para `/auth/login`) e não mostra o formulário. É o que acontece com `redirect()` dentro de `<Suspense>` quando `cacheComponents` está ligado.
- Os títulos das telas são `<h1>` dentro do `CardTitle`, que renderiza `div`.
- Auditoria da matriz (orquestrador): a linha "Link expirado" não tinha teste automatizado, só checagem com curl. Acrescentado `app/auth/confirm/route.test.ts` (5 casos: sem `type`, sem `token_hash`, `verifyOtp` com erro, sucesso com `next` interno e com `next` externo). Total: 53 testes passando.

## Spec Change Log

## Review Triage Log

Passada 1 (blind-hunter B, edge-case-hunter E, verification-gap V).

| # | Achado | Veredito | Evidência | Rota |
|---|--------|----------|-----------|------|
| B1 | `/auth/update-password` pública faz redirect por stream, não 307 | false | A lista pública é texto da história (epics.md:486) e da matriz congelada; sem sessão a tela já leva ao login e não mostra o form, como o critério pede | rejeitado |
| B2/E1 | `/auth/confirm` não trata `?code=` (PKCE) | medium | O cliente do `@supabase/ssr` usa PKCE: com o modelo padrão do Supabase o link volta com `code` e sem `token_hash`, e toda redefinição cai em `/auth/error` até alguém trocar o modelo à mão | patch |
| B3 | README não escreve a linha do convite | low | O bloco só traz `type=recovery`; quem copia quebra o convite. Correção direta de texto | patch |
| B4 | `weak_password` e `same_password` caem na mensagem genérica | low | Real, mas raro com o mínimo padrão do Supabase, e a correção cria ramos e microcopy que a spec não define | rejeitado |
| B5/V3 | Form de esqueci a senha sem teste (mensagem única, `redirectTo`) | medium | Verification-gap pré-verificado: mover `setEnviado` para dentro do `try` volta a revelar se a conta existe e nenhum teste quebra | patch |
| B5b | `LogoutButton` sem teste ("Sair" é critério da casca) | low | Nenhum teste chama o botão; teste direto e barato | patch |
| B6/V1 | `updateSession` do proxy sem teste (307 com `next`, cookies no redirect, 500 sem env) | medium | Verification-gap pré-verificado: `grep updateSession` só acha `proxy.ts`; trocar `search` por `""` ou apagar a cópia de cookies passa nos 53 testes | patch |
| B7 | Teste do confirm não confere os argumentos de `verifyOtp` | low | O mock resolve com qualquer argumento; um `expect(...).toHaveBeenCalledWith` resolve | patch |
| B8 | `role="status"` nasce junto com o texto e pode não ser anunciado | low | Região viva inserida já com conteúdo é anunciada de forma irregular; deixar o contêiner sempre montado é correção direta | patch |
| B9 | "Sair" ignora erro de `signOut` e não dá `refresh` | maybe-false | Precisaria provar que o cache do router mostra o painel no voltar com `cacheComponents`; arquivo do template, fora do que a história mudou | rejeitado (seria low) |
| B10/E5 | Com sessão, `/auth/login` ainda mostra o form | low | Real, mas inofensivo (entrar de novo funciona) e a correção cria ramo novo na decisão de acesso | rejeitado |
| B11 | Redirects do servidor perdem `next`; Suspense sem fallback | low | Só ocorre se a sessão expirar entre o proxy e a renderização; fallback é cosmético | rejeitado |
| B12 | Login não distingue usuário banido | low | Desativação é por `perfis` (AR-37) e nasce na 1.3/1.6, não no ban do Auth | rejeitado |
| B13 | sprint-status em `in-progress` com spec em `in-review` | false | O passo 5 do Build sincroniza o status; não é defeito do diff | rejeitado |
| B14 | Diff de revisão sem a spec | false | Exclusão deliberada do fluxo de revisão | rejeitado |
| E2 | Convite ou recuperação sem `next` cai em `/` sem definir senha | low | Os modelos documentados sempre levam `next`; só um modelo fora do README chega aqui | rejeitado |
| E3 | Tela de erro manda pedir "novo convite" também na redefinição | false | O texto é o literal do critério da história (epics.md:478); mudar exige editar a intenção | rejeitado |
| E4 | `NEXT_PUBLIC_SUPABASE_URL` malformada derruba o proxy com 500 genérico | low | Continua falhando fechado; só a mensagem muda | rejeitado |
| E6 | `next=/auth/login` deixa o botão preso em "Entrando..." | low | Só com URL forjada: o proxy nunca gera `next` para rota pública | rejeitado |
| E7 | Claims sem e-mail deixam a casca vazia | false | O projeto só tem entrada por e-mail e senha (FR-1) | rejeitado |
| E8 | `ThemeSwitcher` some da tela até a 2.1 | low | Previsto na spec (menu e tema são da 2.1); nada quebra | rejeitado |
| V2 | `variaveisSupabaseAusentes` e o bloqueio do build sem teste | medium | Verification-gap pré-verificado: trocar `!valor?.trim()` por `!valor` ou errar a fase passa nos testes | patch |
| V4 | `next` da página de login e sessão da página de nova senha sem teste automatizado | medium | Verification-gap pré-verificado; componente de servidor `async` não roda no vitest e o repo não tem e2e | defer |

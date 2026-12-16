<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- bmad:context -->
<!-- Verificado em 2026-12-02 contra 2565e0f. Gerenciado por bmad-project-context; edições dentro deste bloco são substituídas no refresh. O que quiser preservar fica fora dos marcadores. -->

## painel-nfe-bmad

Painel de acompanhamento e consulta de NF-e de saída, multiempresa, conduzido de ponta a ponta pelo BMad Method 6.12.4. Next.js 16 (App Router), TypeScript, Tailwind e shadcn/ui, Supabase Auth, pnpm. O caso está em `docs/contexto/caso-painel-nfe.md`; os artefatos do BMad ficam em `_bmad-output/`.

## Política

- Use só dados sintéticos: nunca ponha NF-e, CNPJ, chave de acesso ou nome de pessoa ou empresa real em código, teste, fixture ou prompt. Gere como `lib/nfe-simulada/dados.ts` faz (dígito verificador válido, nomes do tipo "Empresa Exemplo").

## Onde ficam as coisas

- API de NF-e simulada: lógica em `lib/nfe-simulada/`, rotas em `app/api/simulada/v1/`. O contrato é provisório e está em `docs/contexto/api-nfe-simulada.md`; consulte-o antes de consumir ou alterar a API, porque módulo e contrato serão trocados pela API real do Grupo Skill.
- A API simulada devolve notas de qualquer CNPJ pedido; decidir quem vê qual CNPJ é trabalho do painel, nunca da API.

## Rodar e verificar

- Use pnpm (`pnpm-lock.yaml`), nunca npm ou yarn. Node 22 ou mais novo (`engines` e `.nvmrc`).
- Antes de dar algo por pronto, rode `pnpm lint && pnpm type-check && pnpm test && pnpm build`: não há CI, e `pnpm test` (vitest) não checa tipos.
- O vitest tem dois ambientes: `**/*.test.ts` roda em node, e `**/*.test.tsx` roda em jsdom com Testing Library (`@testing-library/react`, `user-event` e `jest-dom`, carregado em `vitest.setup.ts`). Teste de tela usa `.test.tsx`, ao lado do componente, com `next/navigation` e o cliente Supabase mockados. Componente de servidor `async` não roda no vitest.
- A API simulada roda em `pnpm dev` sem configuração. O resto exige `.env.local` copiado de `.env.example` com a URL e a chave publicável do Supabase: sem elas o proxy responde 500 e o build falha.

## Convenções que fogem do padrão

- Artefatos do BMad vão em `_bmad-output/` (`planning-artifacts/` e `implementation-artifacts/`), nunca em `docs/` nem na raiz.
- Idioma pt-BR do time está em `_bmad/custom/config.toml`; mude idioma ou outras respostas do time lá, nunca em `_bmad/config.toml`, que o instalador regrava.

<!-- /bmad:context -->

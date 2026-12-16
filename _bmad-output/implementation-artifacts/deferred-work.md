- source_spec: `_bmad-output/implementation-artifacts/spec-1-1-entrar-no-painel-sem-cadastro-aberto.md`
  summary: Teste automatizado ponta a ponta para o `next` da página de login e para a checagem de sessão de `/auth/update-password`.
  evidence: São componentes de servidor `async`, que não rodam no vitest; trocar `next={...}` por `next={null}` em `app/auth/login/page.tsx` ou apagar o `getClaims` de `app/auth/update-password/page.tsx` passa em todos os testes. Precisa de e2e (Playwright) ou de um harness de requisição do Next.

# Painel de NF-e · prática com BMad

Repositório base do projeto da prática com BMad do Grupo Skill com a Delta Academy: o painel de acompanhamento e consulta de NF-e emitida, levado de ponta a ponta pelo BMad Method 6.12.4.

## Em que fase está

| Encontro | Fase do BMad | Situação |
|---|---|---|
| 1 | Análise: brainstorm e brief | Rodada. O brief espera a aprovação do PO |
| 2 | Planejamento: PRD | Próximo passo |
| 3 | Solução: protótipo, arquitetura e histórias | A fazer |
| 4 | Implementação: código, testes e deploy | A fazer |

Os artefatos ficam em `_bmad-output/planning-artifacts/`. O texto do caso está em [docs/contexto/caso-painel-nfe.md](docs/contexto/caso-painel-nfe.md).

## O que já vem pronto

- **App:** Next.js 16 (App Router), TypeScript, Tailwind e shadcn/ui, com Supabase Auth por cookie. Nasceu do template oficial `with-supabase` da Vercel e do Supabase, já sem cadastro aberto: a entrada é só por convite, com telas de entrada em português. Sem sessão, toda rota do painel leva a `/auth/login`.
- **API de NF-e simulada:** em `/api/simulada/v1`, com dados sintéticos e o contrato provisório em [docs/contexto/api-nfe-simulada.md](docs/contexto/api-nfe-simulada.md). Ela faz o papel da API real do Grupo Skill até o contrato real chegar.
- **BMad Method 6.12.4** instalado para o Claude Code, com agentes e documentos em português do Brasil.
- **AGENTS.md** com as regras do repositório pros agentes. O `CLAUDE.md` só importa ele.

## Rodar

Precisa de Node 22 ou mais novo, pnpm, uv e o Claude Code.

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm test           # vitest: *.test.ts em node, *.test.tsx em jsdom
pnpm lint && pnpm type-check && pnpm build
```

A API simulada funciona sem configurar nada:

```bash
curl http://localhost:3000/api/simulada/v1/empresas
```

O login usa o Supabase. Copie `.env.example` para `.env.local` e preencha a URL e a chave publicável do projeto Supabase. O painel falha fechado: sem essas variáveis o proxy recusa toda requisição com 500 e diz quais faltam, inclusive em `pnpm dev`, e o `pnpm build` para com a mesma lista. Só a API simulada continua no ar.

### Configurar o projeto Supabase

O código não tem cadastro, mas o projeto Supabase também precisa recusar. Faça uma vez no painel do Supabase:

1. Em Authentication > Sign In / Providers, desligue "Allow new users to sign up". Quando o Supabase local nascer na história 1.2, o mesmo vale como `enable_signup = false` no `supabase/config.toml`.
2. Em Authentication > URL Configuration, ponha a URL do app em Site URL e acrescente `<URL do app>/auth/confirm` nas Redirect URLs.
3. Em Authentication > Emails, troque o link de cada modelo pela linha dele.

   "Reset Password":

   ```
   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/auth/update-password
   ```

   "Invite user":

   ```
   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/auth/update-password
   ```

   O `next` passa pela mesma validação do login: só caminho interno é aceito, o resto vira `/`.

## BMad

```bash
claude
> /bmad-help
```

O idioma do time está em `_bmad/custom/config.toml`. As respostas pessoais do instalador (`_bmad/config.user.toml` e `_bmad/custom/config.user.toml`) ficam fora do Git.

Uma sessão nova do Claude Code por workflow, e um commit ao terminar cada um.

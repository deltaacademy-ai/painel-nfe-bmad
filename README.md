# Painel de NF-e · prática com BMad

Repositório base do projeto da prática com BMad do Grupo Skill com a Delta Academy: o painel de acompanhamento e consulta de NF-e emitida, levado de ponta a ponta pelo BMad Method 6.12.4.

## Em que fase está

| Encontro | Fase do BMad | Situação |
|---|---|---|
| 1 | Análise: brainstorm e brief | Rodada. O brief espera a aprovação do PO no gate 1 |
| 2 | Planejamento: PRD | Próximo passo |
| 3 | Solução: protótipo, arquitetura e histórias | A fazer |
| 4 | Implementação: código, testes e deploy | A fazer |

Os artefatos ficam em `_bmad-output/planning-artifacts/`. O texto do caso está em [docs/contexto/caso-painel-nfe.md](docs/contexto/caso-painel-nfe.md).

## O que já vem pronto

- **App:** Next.js 16 (App Router), TypeScript, Tailwind e shadcn/ui, com Supabase Auth por cookie. Vem do template oficial `with-supabase` da Vercel e do Supabase. A tela do painel ainda não existe: ela nasce das histórias do encontro 3.
- **API de NF-e simulada:** em `/api/simulada/v1`, com dados sintéticos e o contrato provisório em [docs/contexto/api-nfe-simulada.md](docs/contexto/api-nfe-simulada.md). Ela faz o papel da API real do Grupo Skill até o contrato real chegar.
- **BMad Method 6.12.4** instalado para o Claude Code, com agentes e documentos em português do Brasil.
- **AGENTS.md** com as regras do repositório pros agentes. O `CLAUDE.md` só importa ele.

## Rodar

Precisa de Node 22 ou mais novo, pnpm, uv e o Claude Code.

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm test           # testes da API simulada
pnpm lint && pnpm type-check && pnpm build
```

A API simulada funciona sem configurar nada:

```bash
curl http://localhost:3000/api/simulada/v1/empresas
```

O login usa o Supabase. Pra ligar, copie `.env.example` para `.env.local` e preencha a URL e a chave publicável do projeto Supabase. Sem isso, o app abre e avisa que falta configurar.

## BMad

```bash
claude
> /bmad-help
```

O idioma do time está em `_bmad/custom/config.toml`. As respostas pessoais do instalador (`_bmad/config.user.toml` e `_bmad/custom/config.user.toml`) ficam fora do Git.

Uma sessão nova do Claude Code por workflow, e um commit ao terminar cada um.

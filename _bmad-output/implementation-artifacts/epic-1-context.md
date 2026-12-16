# Epic 1 Context: Acesso só às minhas empresas

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

O admin convida uma pessoa por e-mail, vincula as empresas dela e dá apelidos às empresas. A pessoa entra sem cadastro aberto e só vê o que foi liberado para ela. Desativação e o estado "sem empresas liberadas" funcionam. O épico entrega a base de que todos os outros dependem: dados próprios no Supabase (perfis, empresas, vínculos com RLS), o ponto único de isolamento `escopoDoUsuario()` com `Escopo` opaco, a porta `FonteNfe` mínima com adaptador HTTP e erro tipado, e a dívida de segurança da revisão de arquitetura. O isolamento por empresa é inegociável na V1 e vem antes de qualquer tela de nota.

## Stories

- Story 1.1: Entrar no painel sem cadastro aberto
- Story 1.2: Banco de perfis, empresas e vínculos que recusa o que deve recusar
- Story 1.3: Ver só as empresas vinculadas
- Story 1.3b: O painel conversa com a API de NF-e por uma porta só
- Story 1.4: Admin cadastra as empresas da API e dá apelido
- Story 1.5: Admin convida uma pessoa e vincula empresas
- Story 1.6: Admin desativa, reativa e reenvia convite

## Requirements & Constraints

- Entrada só por convite, com papel admin ou leitor. A pessoa define a senha pelo link do convite. Não existe tela nem chamada de cadastro, e convite usado ou expirado não abre conta nem cria sessão.
- O admin vincula e desvincula empresas por pessoa. Desvincular tira o acesso na próxima consulta. Usuário ativo sem vínculo vê "Você ainda não tem empresas liberadas. Peça acesso a quem administra o painel." e não gera nenhuma chamada à API de NF-e.
- Isolamento: a API devolve notas de qualquer CNPJ pedido, então o painel decide no servidor quem vê o quê. O painel nunca chama a API sem lista de CNPJs. Um teste automatizado de isolamento roda em todo `pnpm test`.
- Desativar recusa a pessoa já na próxima requisição, mesmo com sessão aberta. O admin não pode desativar a si mesmo nem deixar o painel sem admin ativo.
- Apelido curto por empresa (até 30 caracteres, vazio gravado como `null`). Listas mostram o apelido ou, na falta dele, a razão social. Nunca fica célula vazia.
- Só dados sintéticos em código, teste, fixture, seed e prompt, com dígito verificador válido e nomes do tipo "Empresa Exemplo".
- Verificação antes de dar por pronto: `pnpm lint && pnpm type-check && pnpm test && pnpm build`, e `supabase test db` (pgTAP) nas histórias que mexem no banco. Use pnpm e Node 22 ou mais novo. Não há CI.
- Operação adiada: separação de ambientes, SMTP de convite, primeiro admin em produção e deploy ficam fora do épico. O primeiro admin local sai de um script SQL documentado.

## Technical Decisions

- **Camadas:** UI em `app/(painel)/` e `components/painel/`. Serviços server-only em `lib/painel/servicos/`, com `import "server-only"` (pacote no `package.json` e alias vazio no `vitest.config.ts`). Domínio puro em `lib/painel/dominio/`. Porta em `lib/painel/porta.ts`, adaptador em `lib/painel/adaptador-http/` e dados próprios em `lib/supabase/`. A regra `no-restricted-imports` no `eslint.config.mjs` proíbe a UI de importar o adaptador, a porta, `lib/nfe-simulada` e o cliente admin. Importar o domínio puro é permitido.
- **Escopo:** `escopoDoUsuario()` é o único construtor de `Escopo`, um tipo marcado com só `cnpjs`. Ele lê sessão, `perfis` e `vinculos` a cada chamada, sem cache, e recebe cliente e resolvedor injetáveis para teste. Devolve uma recusa tipada (sem sessão, perfil ausente ou inativo) distinta de "sem empresas liberadas". `restringirEscopo(escopo, pedidos)` devolve a interseção: CNPJ fora do escopo some em silêncio, e interseção vazia vira "sem empresas". Recusa encerra a sessão e leva a `/auth/login`. Desativado vai com `?motivo=desativado` e vê um texto fixo.
- **Papel e ativo:** `perfis` é a fonte única. Nunca leia papel de `user_metadata`, de claim do JWT nem do ban do Auth. `perfis` nasce só por trigger em `auth.users` (`leitor`, `ativo = false`), e o convite promove. Perfil ausente conta como inativo. Toda server action e route handler do painel começa por `escopoDoUsuario()`, e as ações de Acessos começam por `exigirAdmin()`, que se apoia nele.
- **Banco:** `perfis` (`user_id`, `papel`, `ativo`), `empresas` (`cnpj`, `razao_social`, `uf`, `apelido`) e `vinculos` (`user_id`, `cnpj`), todas com RLS. O leitor lê só o próprio perfil, os próprios vínculos e as empresas vinculadas, e não escreve nada. O admin é identificado por `public.e_admin()` `security definer` com `search_path` fixo. Os CNPJs têm `check` `^[0-9A-Z]{12}[0-9]{2}$`, e `vinculos.cnpj` é chave estrangeira de `empresas.cnpj`. Todo schema vem de migração versionada em `supabase/migrations/`, e nenhuma migração insere empresa. `seed.sql` é só local. `enable_signup = false` no `supabase/config.toml`. Um trigger impede ficar sem admin ativo.
- **CNPJ:** `normalizarCnpj` no domínio é usado por toda entrada de CNPJ. Remove a pontuação, passa para maiúsculas, valida o padrão e aceita CNPJ alfanumérico. Vínculo é sempre por CNPJ completo. "Vincular por raiz" (8 caracteres) é atalho de tela que expande para as empresas cadastradas no momento.
- **Empresas:** só a server action "sincronizar empresas" escreve em `empresas`. Ela faz upsert de `razao_social` e `uf` a partir de `GET /empresas` da API, nunca toca `apelido` e nunca apaga empresa. `nomeCurtoDaEmpresa(empresa)` no domínio é o fallback único do apelido.
- **Porta e adaptador:** `FonteNfe` é só leitura e neste épico tem apenas `listarEmpresas()`. Ela não recebe `Escopo`, uma exceção aceita: só o serviço de sincronização a chama, depois de `exigirAdmin()`, e um teste de varredura garante isso. O adaptador é a única implementação. Lê `NFE_API_URL`, converte o JSON para tipos do domínio e não deixa nome de campo do contrato subir.
- **Erros:** o adaptador traduz falhas para `ErroFonte` serializável, com `tipo` `indisponivel` (rede, timeout, 5xx, JSON ruim), `invalido` (4xx) ou `nao_encontrada` (404). Nunca sai stack, URL interna nem corpo da API. A UI mapeia o tipo para um texto pt-BR com estilo `destructive`. Logs mascaram dado pessoal.
- **Ambiente:** `NFE_API_URL` é obrigatória e absoluta, e a falta dela derruba inicialização e build. Em dev vale `http://localhost:3000/api/simulada/v1`. O `.env.example` lista as quatro variáveis sem valor, incluindo `SUPABASE_SECRET_KEY`, que é server-only. As rotas `app/api/simulada/v1/` respondem 404 fora de `development`. O proxy falha fechado sem as variáveis do Supabase.
- **Cliente admin:** `lib/supabase/admin.ts` é server-only, usa a chave secreta e é importado só pelo serviço de acessos. Convite, desativação (`update perfis set ativo = false` como efeito principal, ban no Auth como complemento) e reativação passam pela Admin API.
- **Proxy e `next`:** sem sessão, redireciona para `/auth/login?next=<caminho e query>`. As rotas públicas formam uma lista fixa, não um prefixo `/auth`. `/` deixa de ser liberado. `/api/simulada` fica fora do matcher. Uma função única valida `next`: aceita só caminho que começa com `/`, sem `//` nem `\`, e qualquer outro valor vira `/`. Mensagens do Supabase nunca vão para a URL.
- **Cache:** sem cache entre requisições. As rotas de `(painel)` saem com `Cache-Control: private, no-store`, e nenhuma usa `generateStaticParams`.
- **Limpeza:** saem `app/auth/sign-up*`, `components/sign-up-form.tsx`, o `app/page.tsx` provisório, `app/protected`, `components/tutorial`, `deploy-button`, `hero` e as sobras do template. Nenhum arquivo chama `auth.signUp`.

## UX & Interaction Patterns

- Telas de entrada em pt-BR: Entrar, Esqueci a senha (resposta sempre igual, exista a conta ou não), Definir senha e Erro de link ("Este link expirou ou já foi usado. Peça um novo convite a quem administra o painel."). Os campos têm `<label>` visível, a página tem `lang="pt-BR"` e cada rota tem título próprio.
- Casca provisória em `app/(painel)/page.tsx` com título, e-mail, "Sair" e a lista de empresas do escopo. O link "Acessos" só aparece para admin. O layout definitivo com menu chega no Épico 2.
- Acessos (`/acessos`, só admin; leitor recebe 404) tem duas tabelas `<table>` com legenda: "Empresas" (CNPJ, Razão social, UF, Apelido) e "Pessoas com acesso" (Usuário, Papel, Situação, Empresas). A situação vale ativo, convite pendente (vem do Auth) ou desativado (vem de `perfis.ativo`). Use os componentes shadcn `table`, `dialog` e `select`.
- Diálogos: convite (e-mail e papel, leitor por padrão, vínculo na mesma etapa ou depois), vínculos com a raiz de CNPJ mostrando a lista afetada antes de confirmar, e desativação com o efeito "na próxima requisição" explícito. `Esc` fecha sem alterar nada.
- Erros de formulário e de API usam `destructive` e textos fixos, nunca texto do Supabase ou da API. Use português direto, sem exclamação nem emoji.

## Cross-Story Dependencies

- Ordem interna: 1.1 (auth e proxy), depois 1.2 (banco e RLS), depois 1.3 (`escopoDoUsuario`, `normalizarCnpj`, `nomeCurtoDaEmpresa`, `isolamento.test.ts`), depois 1.3b (porta, adaptador, `ErroFonte`, env, lint de fronteira), depois 1.4 (`exigirAdmin`, sincronizar, apelido, teste orientado a tabela das ações), depois 1.5 (cliente admin, convite, vínculos), depois 1.6 (desativar, reativar, reenviar).
- O teste orientado a tabela das ações de Acessos nasce na 1.4 e cresce na 1.5 e na 1.6. O fluxo de convite da 1.5 e da 1.6 reusa `/auth/confirm` e `/auth/update-password` da 1.1.
- Os Épicos 2 a 4 acrescentam caminhos de nota ao `isolamento.test.ts` e métodos de nota com `Escopo` obrigatório à `FonteNfe` (a partir da 2.2). A casca de `/` é substituída pelo layout da 2.1 e pela Fila do Épico 3.
- Pergunta em aberto (P4): se a entrada só por convite basta para decidir quem vê quais empresas. Convite, papéis, apelido e desativação seguem como suposição até a resposta.

# Insumos das fontes (extração de 2026-12-09)

Fontes lidas na íntegra: prd.md, addendum.md, caso-painel-nfe.md e api-nfe-simulada.md (PRD 2026-12-02, status final). O diretório ux-designs/ux-painel-nfe-bmad-2026-12-09/ já tinha DESIGN.md (17 palavras) e EXPERIENCE.md (18 palavras), só esqueletos, e imports/ vazia.

## 1. Usuários e jornadas

Papéis de negócio (fiscal, atendimento, responsável) orientam as jornadas, mas o sistema só registra admin e leitor (§3, FR-1). Nomes fictícios (§2.3).

| Protagonista | Papel | Jornada |
|---|---|---|
| Renata | Fiscal, acompanha cinco empresas | UJ-1 |
| Caio | Atendimento | UJ-2, UJ-3 |
| Sônia | Responsável pelas emissões | UJ-4 |
| Paulo | Administra o painel | UJ-5 |

Trabalho a fazer (§2.1): o fiscal evita "a ansiedade de terminar o dia sem saber se ficou pendência". Fora da V1 (§2.2): cliente final, contador ou auditor externo (P3), quem emite, corrige ou cancela.

- UJ-1, Renata zera a fila antes de ir embora: às 17h abre o painel, já autenticada, e cai na fila de atenção (P1). A fila mostra 2 rejeições em aberto; a mais antiga (empresa de Sergipe) vem primeiro, com idade de 3 horas, série, número, código e motivo. Copia a chave e corrige e reenvia no emissor. No dia seguinte a rejeição aparece como resolvida, com link para a nota autorizada. Clímax: as duas somem e a fila mostra "dia limpo". Borda: sem vínculo de reenvio na API, a rejeição desce para "aguardando confirmação", com link para o provável reenvio; Renata confirma olhando as duas.
- UJ-2, Caio entrega a segunda via sem saber o número: cliente só sabe o nome da empresa. Caio digita o nome, sem acento. O painel busca em todas as empresas de Caio e lista as notas do destinatário, da mais recente para a mais antiga, com valor e empresa emitente. Reconhece pelo valor, abre a ficha. Clímax: baixa o DANFE. Borda: nota denegada sem DANFE, botão desabilitado com o motivo, XML continua disponível.
- UJ-3, Caio confirma um cancelamento: cola a chave com pontos e espaços do e-mail. O painel mostra situação "cancelada" e, na linha do tempo, o evento de cancelamento com data e hora (protocolo só se a API real trouxer, A13). Clímax: manda o link permanente ao financeiro, que abre a mesma ficha depois de entrar.
- UJ-4, Sônia revisa o dia: resumo já vem com "hoje" e todas as empresas dela. Vê totais por situação e quebra por empresa (uma empresa com 3 rejeições, 2 resolvidas). Clica no total de rejeitadas em aberto e a lista tem exatamente 1 nota. Clímax: o resumo mostra "consultado às 17:42"; ela clica em atualizar antes de encerrar.
- UJ-5, Paulo libera o acesso de uma pessoa nova (suposição): convida a fiscal por e-mail, vincula 3 empresas e dá a cada uma um apelido curto. Clímax: a fiscal define a senha e, ao entrar, só enxerga notas das 3 empresas.

## 2. Superfícies implícitas

| Superfície | FRs | Jornadas |
|---|---|---|
| Entrada (login, definir senha pelo convite, esqueci a senha), sem cadastro aberto | FR-1, FR-4 | UJ-5, UJ-3 (volta ao link) |
| Fila de atenção (tela inicial), com bloco "aguardando confirmação" e rodapé da janela | FR-19 a FR-23 | UJ-1 |
| Busca (campo único, global, no topo de qualquer tela) e resultados | FR-10 a FR-13, FR-23 | UJ-2, UJ-3 |
| Resumo por situação e por empresa, seletor de empresas e período, botão atualizar | FR-6, FR-7, FR-9 | UJ-4 |
| Lista de notas (aberta de total, ocorrências da empresa ou pendência), paginada | FR-8 | UJ-4 |
| Ficha da nota (dados, linha do tempo, reenvios ligados, arquivos, link permanente) | FR-14 a FR-18, FR-24 | UJ-2, UJ-3, UJ-1 |
| Administração de acesso: convidar, vincular, desativar, apelido (só admin) | FR-1, FR-2, FR-4, FR-5 | UJ-5 |
| Estado "sem empresas liberadas" | FR-2 | UJ-5 |
| Resposta de nota inexistente (também para nota de empresa não vinculada) | FR-3, FR-18 | UJ-3 |

Sem tela própria: gráficos, exportação, alertas, "marcar como tratada" (§7, §8.2).

## 3. Vocabulário obrigatório

Glossário (§3): Painel, Empresa (CNPJ emitente, com razão social, UF e apelido), Apelido (usado em listas e fila; a ficha mostra a razão social), Raiz (8 primeiros caracteres do CNPJ), Nota (NF-e modelo 55 de saída), Chave (44 posições), Situação, Evento, Linha do tempo, Reenvio, Rejeição em aberto, Rejeição resolvida, Provável reenvio (nunca conta como resolvida), Ocorrência (rejeição, cancelamento ou nota em processamento acima do limite), Pendência, Fila de atenção (sem filtro de período), Resumo, Período, Arquivo (XML ou DANFE), Estado do arquivo (disponível, indisponível ou não se aplica), Vínculo (usuário e empresa), Vínculo de reenvio (não confundir), Ficha, Link permanente, Convite, Admin e leitor, Papel de negócio (não registrado na V1).

Situações (rótulos da API): autorizada, rejeitada, cancelada, denegada, em_processamento (PRD escreve "em processamento"). Rejeitada se subdivide em em aberto e resolvida (FR-7). Canceladas e denegadas têm visual próprio, distinto das rejeitadas (FR-7). R1 duvida que "denegada" exista em modelo 55.

Tipos de evento da API: envio, autorizacao, rejeicao, cancelamento, denegacao. PRD cita também carta de correção e inutilização como possíveis eventos (A11).

Textos fixados entre aspas: "dia limpo" / "dia limpo, nenhuma rejeição em aberto" (FR-22); "nenhuma rejeição em aberto, N prováveis reenvios para conferir" (FR-22); "aguardando confirmação" (UJ-1, FR-21); "chave inválida, confira os dígitos" (FR-11); "consultado às HH:MM" (FR-9, UJ-4); "provável reenvio" (FR-16); período "hoje" com atalhos ontem, últimos 7 dias, mês corrente (FR-6); tecla "/" (FR-13). Aviso de usuário sem vínculo (FR-2): texto exato não consta, só "ainda não tem empresas liberadas".
Fixado sem aspas: ficha da rejeitada em aberto diz que correção e reenvio são no emissor (FR-24); botão de arquivo desabilitado mostra o motivo (FR-17); busca sem resultado diz em quantas empresas procurou (FR-13).

## 4. Dados por tela

API, por nota na listagem: chave, numero, serie, cnpjEmitente, destinatario.documento, destinatario.nome, valorTotal, dataEmissao (ISO, UTC), situacao, arquivos.xml, arquivos.danfe (booleanos), reenviadaComo ou reenvioDe. Contrato diz listagem "sem eventos".
Detalhe (GET /nfe/{chave}): nota completa com eventos (tipo, dataHora, codigo, descricao; sem protocolo), arquivos, reenvioDe ou reenviadaComo.
Rotas: /empresas (cnpj, razaoSocial, uf; 3 empresas); /nfe/resumo (só total e porSituacao; sem quebra por empresa, valor nem rejeição aberta/resolvida); /nfe/{chave}/xml e /danfe (404 quando o arquivo não existe; DANFE simulado é texto, não PDF).
Filtros e limites: cnpj (repetível ou por vírgula), de/ate (AAAA-MM-DD, inclusivo, corte em UTC), situacao, numero, chave (44 dígitos), destinatario (nome sem acento e caixa, ou documento), pagina, porPagina (1 a 200, padrão 50). Inválido devolve 400 com {erro}. cnpj vazio devolve tudo, por isso o painel nunca chama sem lista de CNPJs (FR-3). Dados: 3 empresas, 60 dias até 01/12/2026 ("hoje" volta vazio desde 02/12). Chave 44 posições; dela saem UF, ano e mês, CNPJ, modelo, série, número. Na simulada a UF da chave é sempre 28 (SE), erro de dado (addendum A.1, I).

O PRD manda mostrar:
- Fila (FR-20): apelido, série, número, UF do emitente, código e motivo da rejeição, idade da pendência, link para a ficha.
- Lista (FR-8): apelido, série, número, destinatário, situação, data de emissão; emissão mais recente; paginada.
- Resultados da busca (FR-13): apelido, série, número, destinatário, valor (suposição, A7), situação, data.
- Resumo (FR-7): total por situação e por empresa; rejeitadas em aberto e resolvidas separadas; ocorrências por empresa; valor em reais só se a API trouxer (suposição).
- Ficha (FR-14 a FR-17): razão social e CNPJ do emitente, destinatário, série, número, chave (copiar com um clique), data de emissão, valor (suposição), situação, linha do tempo (data e hora, protocolo se houver, código e motivo literais da SEFAZ, sem dica de correção), reenvios ligados, XML e DANFE com estado.

## 5. Regras de comportamento com impacto de UX

- Vazios: fila com dois casos (FR-22); empresa sem ocorrência mostra zero e não some (FR-7); empresa sem apelido mostra razão social (FR-5); usuário sem vínculo vê aviso, sem notas e sem chamada à API (FR-2, FR-3); busca vazia diz em quantas empresas procurou (FR-13).
- Erro: chave inválida com mensagem do FR-11, sem consulta; nenhum download termina em erro sem explicação (FR-17). Texto de erro de API fora do ar, timeout ou 400: não consta.
- Carregando: resumo antes, lista depois sem bloquear os totais (§4.2). Esqueleto ou spinner: não consta.
- Dado datado: "consultado às HH:MM" e botão atualizar; sem consulta automática (FR-9, §5); atualizar muda total e lista juntos (FR-8).
- Estimado vs exato: provável reenvio aparece como "provável reenvio", nunca como certeza, em bloco separado no fim da fila, sem somar nas resolvidas (FR-16, FR-21, SM-C2). §1: prefere mostrar menos com certeza e sinalizar o estimado.
- Isolamento: nota de empresa não vinculada tem a mesma resposta de nota inexistente em ficha, link e download (FR-3, FR-18); usuário desativado é recusado na próxima requisição (FR-4).
- Link permanente: baseado na chave; sem autenticação, entra e volta à mesma ficha (FR-18).
- Só consulta: nenhum botão ou link para emitir, corrigir, reenviar, cancelar ou inutilizar (FR-24); ficha da rejeitada em aberto diz que correção e reenvio são no emissor; sem dica de correção (§7); marcar como tratada fora (§8.2).
- Números batem: tamanho da lista aberta igual ao número clicado (FR-8, FR-7); rejeição resolvida não conta como pendência (FR-7); SM-1 nenhuma divergência no piloto; contramétricas SM-C1 (tempo no painel) e SM-C2 (fila vazia a qualquer custo).
- Fila: sem filtro de período; janela suposta de 30 dias com aviso no rodapé; agrupada por empresa, da mais antiga para a mais nova, com idade em cada linha; sai por reenvio autorizado com vínculo (ou inutilização, se a API trouxer).
- Chave colada: aceita pontos, espaços e quebras; dígito conferido no painel, sem serviço externo; aceita CNPJ alfanumérico (FR-11, FR-12).
- Arquivo: botão desabilitado com motivo; denegada não tem DANFE (FR-17).

## 6. Requisitos não funcionais com impacto de UX

- Desempenho percebido: totais primeiro, lista depois (§4.2); busca "em segundos" (§1); consulta ao vivo com cache curto, sem base própria (§5); risco de latência no consolidado (A8). Meta numérica: não consta.
- Dispositivos: web. Busca, ficha e fila funcionam no celular; só o resumo pode ser desktop na V1 (§5, §4.2). A lista aberta a partir do resumo não é citada: não consta se precisa funcionar no celular.
- Idioma: pt-BR; horário de Brasília (FR-6).
- Acessibilidade: não consta nenhum requisito (WCAG, teclado, leitor de tela). Só o atalho "/" (suposição). Canceladas e denegadas pedem visual distinto, sem dizer como.
- Tema: não consta no PRD (o código já tem claro e escuro).
- Dados pessoais: CPF e nome de pessoa física só para usuário vinculado; nada vai a terceiros (suposição, §5); exportação fora da V1.
- Troca de API: simulada para real não pode exigir mudança nas telas (§5).

## 7. Lacunas e perguntas abertas que tocam UX

Produto: P1 papel de negócio muda a tela inicial? (hoje tela única, fila com busca no topo, FR-23, UJ-1); P2 papéis certos?; P3 contador/auditor externo usa? (hoje fora); P4 quem decide empresas por usuário, convite basta? (tela de administração, FR-1, FR-2, FR-4, FR-5); P7 fora de escopo bate?; P9 o que fazer com rejeição que ninguém reenvia (fila que nunca zera); P10 janela de 30 dias da fila serve? (rodapé do FR-19); P5, P6, P8 métricas e piloto.
API (* bloqueia arquitetura): A1* XML e DANFE vêm da API? (FR-17); A2* listagem traz vínculo de reenvio? (bloco "aguardando confirmação", FR-16, FR-21); A3 código e motivo da rejeição? (fila, ficha, FR-15, FR-20); A5 lista de empresas vem da API ou do painel? (apelido, administração); A6 busca por destinatário ignora acento e caixa, limite de paginação?; A7 valor e e-mail do destinatário na listagem? (FR-7, FR-13, FR-14); A8* volume e latência, consolidado exige cache? (carregamento do resumo); A9 janela máxima da busca (FR-10); A10 fuso da data (FR-6); A11 carta de correção e inutilização como eventos? (FR-15, FR-19); A12 tempo para "em processamento" virar ocorrência (FR-19); A13 eventos com protocolo? (FR-15, UJ-3).
Regulatórias: R1 "denegada" ainda existe em modelo 55? (visual de situação, regra de arquivo, UJ-2); R2 dígito da chave com CNPJ alfanumérico (FR-12).
Suposições de UX (§11.3): atalho "/" (FR-13); vínculo por raiz de uma vez (FR-2); apelido (FR-5); busca sem filtro de período (FR-10); valor em reais (FR-7, FR-13, FR-14).
Não definido em nenhuma fonte: texto exato do aviso sem vínculo; mensagens de erro de API; navegação global (menu, rotas nomeadas); rótulo visual para canceladas e denegadas; formato de exibição da idade (ex.: "3 horas"); se resumo e fila são telas separadas ou a mesma, e onde o usuário alcança cada uma, dado que a tela inicial é a fila (FR-23).

## 8. O que já existe no código

- Telas: app/page.tsx é página inicial provisória em pt-BR (fases do BMad em 4 encontros, links para 3 rotas da API simulada, link do contrato; texto diz "A tela do painel ainda não existe"). app/protected/ é do template Supabase (layout e dados do usuário via getClaims, aviso em inglês). app/auth/ tem login, sign-up, sign-up-success, forgot-password, update-password, confirm (rota) e error. app/api/simulada/v1/ tem empresas, nfe, nfe/[chave], resumo, xml, danfe.
- Nenhuma tela de painel: não há fila, busca, resumo, lista, ficha nem administração.
- Entrada ainda do template: components/login-form.tsx com "Login" e "Logging in..." em inglês e link para /auth/sign-up; components/auth-button.tsx mostra "Entrar" e "Cadastrar" (conflita com FR-1); hero.tsx do template em inglês.
- shadcn em components/ui/: badge, button, card, checkbox, dropdown-menu, input, label. Não há table, tabs, dialog, select, skeleton nem toast.
- Tema: next-themes com attribute="class" e defaultTheme="system" em app/layout.tsx; components/theme-switcher.tsx no rodapé; variáveis HSL em globals.css para :root e .dark em escala neutra de cinza, com --destructive e --chart-1 a --chart-5; sem cores semânticas de situação; raio base 0,5rem.
- Layout raiz: html lang="pt-BR", fonte Geist sans, antialiased; título "Painel de NF-e · prática com BMad"; home com nav max-w-5xl de altura h-16 com AuthButton e rodapé com ThemeSwitcher.
- API simulada em lib/nfe-simulada/ (consulta.ts, dados.ts, dados.test.ts, http.ts). Tipos de evento: envio, autorizacao, rejeicao, cancelamento, denegacao. Rejeições simuladas: 204 Duplicidade de NF-e; 225 Falha no schema XML; 539 Duplicidade de NF-e com diferença na chave de acesso; 778 Informado NCM inexistente. Cancelamento usa código 135, denegação 302.

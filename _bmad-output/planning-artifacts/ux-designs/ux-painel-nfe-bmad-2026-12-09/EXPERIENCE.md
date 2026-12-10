---
title: "EXPERIENCE: painel-nfe-bmad"
status: final
created: 2026-12-09
updated: 2026-12-09
sources:
  - _bmad-output/planning-artifacts/prds/prd-painel-nfe-bmad-2026-12-02/prd.md
  - docs/contexto/caso-painel-nfe.md
  - docs/contexto/api-nfe-simulada.md
---

# painel-nfe-bmad: Experience Spine

> Convenções: `[ASSUMPTION]` marca o que não está no memlog (registro de decisões desta rodada de UX, `.memlog.md`) nem nas fontes. FR, UJ, P, A e R referenciam o PRD (`prd.md`); o conteúdo de produto não é repetido aqui. Os textos entre aspas são literais do PRD, salvo quando marcados `[ASSUMPTION]`. Tokens visuais vêm de `DESIGN.md` pela sintaxe de chaves com o caminho do token.

## Foundation

Web responsivo (PRD §5). shadcn/ui estilo new-york, base neutral, ícones lucide, Next.js App Router, tema claro e escuro por `next-themes` com padrão do sistema. `DESIGN.md` é a referência de identidade visual. Este documento especifica só o que muda no comportamento do shadcn: onde o componente de fábrica basta, vale o de fábrica. Neste texto, "os spines" são os dois documentos, DESIGN.md e EXPERIENCE.md.

Postura: ferramenta interna B2B de consulta fiscal, sujeita a pouca regulação. Dado fiscal exige a linguagem exata de situação da nota. Piso de acessibilidade WCAG 2.2 AA (memlog).

Idioma pt-BR, horário de Brasília em toda data e hora exibida (FR-6, A10).

Componentes shadcn que as telas pedem e ainda não existem em `components/ui/`: `table`, `sheet`, `dialog`, `select`, `skeleton`, `tabs`. Hoje há `badge`, `button`, `card`, `checkbox`, `dropdown-menu`, `input`, `label`. A instalação é trabalho de implementação, não decisão de UX.

As telas de entrada do template (login, cadastro, esqueci a senha, definir senha) existem em inglês e com cadastro aberto. Passam para pt-BR e perdem o cadastro e o link "Cadastrar" (FR-1).

Há mocks HTML de referência só para a Fila (desktop e celular) e a Ficha, em `mockups/`. **Os spines prevalecem sobre os mocks em caso de conflito.** As demais superfícies serão construídas só a partir dos spines, sem mock: **Resumo, Lista de notas, Resultados da busca, Acessos e Entrada**.

## Inspiration & Anti-patterns

Não há produto de referência. Os princípios vêm das fontes (PRD §1, §2.1, §4.4, §4.5, §4.6, SM-C1) e guiam decisão de tela.

**Princípios**

- **A Fila responde a uma pergunta só: "o que ainda precisa de mim?"** O que não responde a ela não entra na tela inicial. Assim o fiscal não fecha o dia sem saber se ficou pendência.
- **Melhor menos dado, com certeza, do que mais dado, com estimativa.** Todo dado estimado ou com horário é marcado como tal ("provável reenvio", "consultado às HH:MM").
- **O painel bom é aberto, responde e é fechado** (SM-C1). Tempo de uso não é sucesso.
- **A ficha é um rastreio de encomenda.** Situação atual em destaque, e a linha do tempo vertical conta a história da nota.
- **Nenhum texto de tela vem do contrato da API.** Nomes como `em_processamento` e `reenviadaComo`, e mensagens de erro da API, nunca chegam ao usuário. Trocar a API não muda as telas (§5).
- **A interface deixa claro, em todas as telas, que é só consulta** (FR-24, §4.6).
- **A ficha de rejeitada sem vínculo diz "sem reenvio autorizado conhecido".** O usuário sabe o que o painel não sabe.

**Anti-padrões**

- Retenção e engajamento: notificação, destaque de novidade, contador de uso, qualquer recurso que prolongue a visita.
- Celebração: ilustração, confete, cor de sucesso para "dia limpo". O estado é um texto.
- Estimativa vestida de certeza: provável reenvio com visual de resolvida, ou somado nas resolvidas (SM-C2).
- Gráficos, indicadores de tendência e "marcar como tratada" (§7, §8.2).

## Information Architecture

Navegação (memlog): **Fila** e **Resumo** são duas telas separadas, cada uma um item de menu. A **busca** é global, no topo de todas as telas. **Acessos** aparece só para admin. A **Fila é a tela inicial de todos** (FR-23). Menu: barra lateral no desktop, gaveta (sheet) no celular. A conta e o seletor de tema ficam no menu do usuário.

Nomes de rota são `[ASSUMPTION]` (o memlog não os fixa). O link permanente (FR-18) é baseado na chave.

| Superfície | Rota `[ASSUMPTION]` | Alcançada de |
|---|---|---|
| Entrada (entrar, definir senha pelo convite, esqueci a senha) | `/auth/*` | Convite por e-mail, link permanente sem sessão |
| Fila de atenção (tela inicial) | `/` e `/fila` | Entrada, menu |
| Resumo | `/resumo?empresas=&de=&ate=` | Menu |
| Lista de notas | `/notas?...` | Totais e ocorrências do Resumo |
| Resultados da busca | `/busca?q=` | Campo de busca, em qualquer tela, ou tecla "/" |
| Ficha da nota (link permanente) | `/nota/[chave]` | Fila, Lista, Resultados, reenvio ligado, link recebido |
| Acessos (só admin) | `/acessos` | Menu |
| Aviso "sem empresas liberadas" | Estado de `/` | Entrada, quando o usuário não tem vínculo |
| Resposta de nota inexistente | Estado de `/nota/[chave]` | Ficha, link ou download de nota inexistente ou de empresa não vinculada |

→ Composição de referência: `mockups/key-fila.html` (Fila), `mockups/key-ficha.html` (Ficha).

### Fechamento: superfície, requisitos e jornadas

| Superfície | FRs | Jornadas |
|---|---|---|
| Entrada | FR-1, FR-4 | UJ-5; UJ-3 (volta ao link) |
| Fila de atenção | FR-19 a FR-23 | UJ-1 |
| Busca e resultados | FR-10 a FR-13, FR-23 | UJ-2, UJ-3 |
| Resumo | FR-6, FR-7, FR-9 | UJ-4 |
| Lista de notas | FR-7 (ocorrências), FR-8, FR-9 | UJ-4 |
| Ficha da nota | FR-14 a FR-18, FR-24 | UJ-1, UJ-2, UJ-3 |
| Acessos | FR-1, FR-2, FR-4, FR-5 | UJ-5 |
| Aviso sem empresas liberadas | FR-2, FR-3 | Sem jornada própria (ver Open Questions) |
| Resposta de nota inexistente | FR-3, FR-18 | Caminho de falha de UJ-3 (ver Key Flows e Open Questions) |

FR-3 (isolamento) e FR-24 (só consulta) não são telas: atravessam todas e têm seção própria abaixo. Toda superfície com tela tem jornada, exceto o aviso sem empresas liberadas. Toda necessidade declarada tem superfície; FR-9 na Fila é `[ASSUMPTION]` (ver Component Patterns).

Sem tela própria, por decisão do PRD: gráficos, exportação, alertas, "marcar como tratada" (§7, §8.2).

## Voice and Tone

Microcopy. A postura visual vive em `DESIGN.md.Brand & Style`.

Português direto, frases curtas, sem exclamação, sem emoji, sem tom de celebração. O dado fiscal é dito pelo nome exato. Texto de SEFAZ (código e motivo) é reproduzido literal e nunca acompanhado de dica de correção (§7).

| Situação | Fazer | Não fazer |
|---|---|---|
| Fila vazia | "dia limpo, nenhuma rejeição em aberto" | "Parabéns! Tudo certo por aqui" |
| Fila só com estimativas | "nenhuma rejeição em aberto, N prováveis reenvios para conferir" | "Tudo resolvido" |
| Estimativa | "provável reenvio" | "reenviada", "resolvida" |
| Bloco da fila | "aguardando confirmação" | "quase resolvido" |
| Dado com horário | "consultado às 17:42" | "atualizado agora", "ao vivo" |
| Chave inválida | "chave inválida, confira os dígitos" | "Erro 400", "formato inválido" |
| Busca vazia | "Nenhuma nota encontrada em N empresas." `[ASSUMPTION]` (o PRD só exige dizer em quantas procurou) | "Nada encontrado" |
| Sem vínculo | "Você ainda não tem empresas liberadas. Peça acesso a quem administra o painel." `[ASSUMPTION]` texto provisório | "Acesso negado" |
| Rejeitada sem reenvio ligado, na ficha | "sem reenvio autorizado conhecido" | "não reenviada", "ainda pendente de reenvio" |
| Número da Fila | "2 rejeições em aberto" `[ASSUMPTION]` quanto à frase; o número é obrigatório (SM-3) | "2 alertas" |
| Título do grupo | "N pendências" | "N erros" |
| Rejeitada em aberto, na ficha | "A correção e o reenvio são feitos no emissor." `[ASSUMPTION]` texto provisório (o PRD fixa o sentido, não a frase) | "Corrija e reenvie", "Clique para reenviar" |
| Erro de API | "Não foi possível consultar as notas agora." mais botão "tentar de novo". `[ASSUMPTION]` | Código HTTP, stack, nome de serviço |
| Nota inexistente | "Nota não encontrada." `[ASSUMPTION]` | "Você não tem acesso a esta nota" (revelaria que existe) |

Rótulos de situação, em minúsculas: autorizada, rejeitada, cancelada, denegada, em processamento. "Em aberto" e "resolvida" são subdivisões da situação rejeitada (FR-7), calculadas pelo painel, e não rótulos da API; o selo diz "rejeitada em aberto" ou "rejeitada resolvida". "Provável reenvio" não é situação: é etiqueta à parte.

Nenhum texto de tela vem do contrato da API. Mensagem de erro da API nunca vai ao usuário.

Microcopy provisório aceito (memlog): cabeçalhos de coluna "Série / número", "UF", "Código e motivo", "Idade"; "copiar chave" e "chave copiada"; nomes de evento Envio, Autorização, Rejeição, Cancelamento, Denegação. Idade da pendência em formato curto: "45 min", "3 h", "2 d" `[ASSUMPTION]`; o horário completo vem no atributo `title` e na ficha, no fuso de Brasília.

## Component Patterns

Comportamental. O visual vive em `DESIGN.md.Components`.

| Componente | Uso | Regras de comportamento |
|---|---|---|
| Campo de busca | Topo de todas as telas | Campo único; o tipo (número, chave, nome, CNPJ ou CPF) sai do formato (FR-10). Envia com Enter, sem consulta a cada tecla `[ASSUMPTION]`. A tecla "/" põe o cursor neste campo em qualquer tela (FR-13), exceto quando o foco já está num campo de texto. "Pronto para digitar" (FR-23): no desktop, o foco vai para o campo ao abrir a Fila `[ASSUMPTION]`; no celular, não, para o teclado não abrir sozinho. Ao colar uma chave com pontos, espaços ou quebras de linha, normaliza antes de conferir (FR-11). Dígito verificador errado: mostra "chave inválida, confira os dígitos" abaixo do campo e não consulta a API. Aceita chave com CNPJ alfanumérico (FR-12, R2). |
| Selo de situação | Fila (tabela e cartão), listas, resultados, ficha, resumo | Sempre ícone e rótulo de texto. Não é interativo. Uma situação por nota. Na rejeitada, o rótulo traz a subdivisão ("em aberto" ou "resolvida"). Cancelada tem selo neutro, mesmo contando como ocorrência no Resumo (FR-7). |
| Etiqueta de provável reenvio | Fila (bloco "aguardando confirmação"), ficha | Não é selo de situação: é etiqueta à parte, nunca substitui a situação da nota. Sempre marca estimativa (FR-16, FR-21). |
| Linha da fila / cartão de nota | Fila, Lista de notas, Resultados | Mesmo componente em dois layouts (tabela no desktop, cartão no celular). Na Fila, a linha da tabela traz selo de situação como o cartão, porque a Fila também lista nota em processamento (FR-19). No celular, o cartão dentro de um grupo da Fila omite o apelido (já está no título do grupo); em Lista e Resultados ele fica. O alvo principal é o link no número da nota; a linha ou o cartão inteiro também é clicável e abre a ficha. Ordem e campos por superfície na tabela abaixo. |
| Cabeçalho da Fila | Topo da Fila | Mostra o número de rejeições em aberto (SM-3). O número é a soma das linhas com selo "rejeitada em aberto" nos grupos; não inclui nota em processamento nem o bloco "aguardando confirmação". |
| Grupo de empresa | Fila | Título com apelido (ou razão social se não houver apelido, FR-5) e "N pendências". Os grupos vão da pendência mais antiga para a mais recente, e a posição do grupo é a da sua pendência mais antiga (UJ-1, FR-19). Dentro do grupo, também da mais antiga para a mais recente. |
| Bloco "aguardando confirmação" | Fim da Fila | Separado dos grupos, sempre por último. Colunas `[ASSUMPTION]`: empresa, série e número, idade e o link para o "provável reenvio". A idade conta a partir do evento de rejeição. Nunca soma em resolvidas (FR-21, SM-C2). Continua visível quando não há rejeição em aberto (FR-22). |
| Rodapé da janela | Fim da Fila | Aviso de que pendências mais antigas que a janela não aparecem nela (FR-19). Janela de 30 dias `[ASSUMPTION]`, valor lido da configuração (P10). Texto `[ASSUMPTION]`: "A fila mostra os últimos 30 dias. Pendências mais antigas não aparecem aqui." |
| Seletor de empresas | Resumo | Multi-seleção entre as empresas do usuário; padrão todas. Não aparece para usuário com uma empresa só (FR-6). Estado na URL. |
| Seletor de período | Resumo | Padrão "hoje". Atalhos: ontem, últimos 7 dias, mês corrente, mais intervalo livre (FR-6). Estado na URL. Contado em Brasília. |
| Total clicável | Resumo | Número em `{typography.total}`. Clicar abre a Lista de notas com exatamente o que o número conta (FR-8). Rejeitadas aparecem separadas em "em aberto" e "resolvidas" (FR-7). Empresa sem ocorrência mostra zero e não some. |
| Faixa de data e hora da consulta | Resumo, Lista, Resultados | "consultado às HH:MM" mais botão de atualizar (FR-9). Atualizar refaz a consulta e troca total e lista juntos. Também na Fila `[ASSUMPTION]`, pelo mesmo motivo (dado ao vivo, sem consulta automática). |
| Paginação | Lista, Resultados | Botões anterior e próxima, com "1 a 50 de N". Sem rolagem infinita. Em Resultados, a paginação é `[ASSUMPTION]`; na Lista, é exigida (FR-8). |
| Chave com copiar | Ficha | Um clique copia a chave **pura** (44 posições, sem agrupamento) (FR-14). O botão "copiar chave" troca o rótulo para "chave copiada" por 2 s, anunciado por `aria-live`. |
| Linha do tempo | Ficha | Ordem cronológica, data e hora. Evento com código e motivo mostra os dois literais. Protocolo só se a API trouxer (A13). Sem dica de correção. Carta de correção e inutilização aparecem como eventos se a API trouxer (A11). |
| Reenvio ligado | Ficha | Vínculo nas duas pontas, com link: da rejeitada para o reenvio, do reenvio para a rejeitada (FR-16). Se estimado, a etiqueta é "provável reenvio". |
| Botão de arquivo | Ficha | XML e DANFE têm, cada um, um dos estados: disponível, indisponível ou não se aplica (FR-17). Disponível baixa com um clique. Indisponível e não se aplica ficam desabilitados com o motivo em texto visível (por exemplo, nota denegada não tem DANFE). **Nota rejeitada:** os dois em "não se aplica", desabilitados, com o motivo "nota rejeitada não tem XML nem DANFE; os arquivos ficam no reenvio autorizado", mais o link para o reenvio quando houver. O estado "não se aplica" vem da situação da nota, não do booleano da API. Nenhum download termina em erro sem explicação. |
| Bloco informativo da rejeitada | Ficha | Só na rejeitada em aberto. Diz que a correção e o reenvio são feitos no emissor (FR-24). Sem reenvio ligado, acrescenta "sem reenvio autorizado conhecido". Não é erro nem alerta. |
| Voltar da ficha | Ficha | A ficha volta pelo histórico do navegador. Sem breadcrumb `[ASSUMPTION]`. |
| Menu | Todas as telas | Itens: Fila, Resumo e, só para admin, Acessos. O item ativo é marcado. Sem contador no item "Fila" `[ASSUMPTION]`: um número fora de uma lista pode divergir da lista. |
| Tabela de acessos | Acessos | Lista de usuários com papel (admin ou leitor), situação (ativo, convite pendente, desativado) e quantidade de empresas. Ações: convidar, editar vínculos, desativar. Desativar pede confirmação num diálogo, com efeito na próxima requisição do usuário (FR-4). |
| Diálogo de convite | Acessos | E-mail e papel. Vincula empresas na mesma etapa ou depois. Vínculo por raiz do CNPJ (os oito primeiros dígitos), de uma vez, com a lista das empresas afetadas visível antes de confirmar (FR-2). |
| Apelido da empresa | Acessos | Campo curto por empresa. Vazio mostra a razão social nas listas (FR-5). A ficha sempre mostra a razão social. |

Campos por superfície:

| Superfície | Campos, na ordem | Ordenação |
|---|---|---|
| Fila (FR-19, FR-20) | apelido (título do grupo), série e número, selo de situação, UF do emitente, código e motivo (não se aplica a nota em processamento), idade da pendência, link para a ficha | Grupos pela pendência mais antiga, da mais antiga para a mais recente; dentro, também |
| Lista de notas (FR-8) | apelido, série, número, destinatário, situação, data de emissão | Emissão mais recente primeiro |
| Resultados da busca (FR-13) | apelido, série, número, destinatário, valor `[ASSUMPTION]` (A7), situação, data | Emissão mais recente primeiro |

→ Composição de referência: `mockups/key-fila.html` (Fila, desktop e celular), `mockups/key-ficha.html` (Ficha).

Número que existe em duas empresas aparece como duas linhas, distinguidas por apelido e série (FR-13). Valor em reais entra nas telas só se a API real trouxer (A7); sem ele, a coluna não aparece, e não fica vazia.

## State Patterns

| Estado | Superfície | Tratamento |
|---|---|---|
| Carregando, primeira abertura | Resumo | Totais primeiro, em esqueleto com a forma de cada número; a lista abre depois, sem bloquear os totais (PRD §4.2). `Skeleton` do shadcn. `[ASSUMPTION]` |
| Carregando | Fila, Lista, Resultados | Esqueleto no formato de linha (tabela) ou de cartão (celular), 5 a 8 itens. |
| Linha parcial | Fila | A listagem da API não traz eventos, então código, motivo e idade chegam por consulta de detalhe, uma por rejeitada. Enquanto isso, a linha mostra empresa, série e número e selo, e esqueleto nos campos que faltam. Ver "Notas para a arquitetura". |
| Atualizando | Faixa de data e hora da consulta | Botão com indicador e desabilitado; os dados atuais ficam na tela até a nova consulta chegar; "consultado às" e o total só mudam juntos, quando a resposta chega. |
| Fila vazia, sem estimativa | Fila | "dia limpo, nenhuma rejeição em aberto" (FR-22). |
| Fila sem rejeição em aberto, com estimativas | Fila | "nenhuma rejeição em aberto, N prováveis reenvios para conferir", e o bloco "aguardando confirmação" fica visível (FR-22). |
| Empresa sem ocorrência | Resumo | Mostra zero. A empresa não some da quebra (FR-7). |
| Período sem notas | Resumo, Lista | Totais em zero; a faixa "consultado às" continua. Texto de vazio `[ASSUMPTION]`: "Nenhuma nota neste período." |
| Busca sem resultado | Resultados | "Nenhuma nota encontrada em N empresas." `[ASSUMPTION]` N conta só as empresas vinculadas (FR-13). |
| Chave inválida | Busca | "chave inválida, confira os dígitos", sem consulta (FR-11). |
| Sem empresas liberadas | Fila (`/`) | Aviso no lugar da fila, sem notas e sem chamada à API (FR-2, FR-3). A busca e o menu de Resumo continuam navegáveis e levam ao mesmo aviso. |
| Usuário desativado | Qualquer | Requisição recusada, sessão encerrada, volta à Entrada (FR-4). |
| Nota inexistente ou de empresa não vinculada | Ficha, link, download | Uma única resposta, idêntica nos dois casos (FR-3, FR-18). Ver "Isolamento por empresa". |
| Arquivo indisponível ou não se aplica | Ficha | Botão desabilitado e motivo visível (FR-17). |
| Erro de API (fora do ar, tempo esgotado, pedido inválido) | Qualquer lista ou total | Mensagem curta em pt-BR com botão "tentar de novo", sem código técnico (memlog). Dados anteriores, se houver, permanecem com o horário antigo e a mensagem acima. Nunca mistura total novo com lista antiga. |
| Dado antigo | Resumo, Lista, Fila | O horário em "consultado às HH:MM" é a única indicação; nada atualiza sozinho (FR-9, §5). |
| Foco | Todas | Anel `{colors.ring}`, sempre visível. |
| Offline | Todas | Cai em "erro de API" `[ASSUMPTION]`; sem modo offline na V1. |
| Sessão expirada | Qualquer | Vai para a Entrada e, depois de entrar, volta à tela que o usuário pedia (FR-18, vale para qualquer rota `[ASSUMPTION]`). |

## Interaction Primitives

Teclado e mouse são equivalentes; o celular recebe toque nos mesmos alvos.

- `/`: foca a busca em qualquer tela (FR-13), exceto dentro de campo de texto.
- `Enter`: envia a busca.
- `Esc`: fecha gaveta, diálogo ou menu; limpa a mensagem de "chave inválida" ao editar o campo.
- `Tab` segue a ordem de leitura. Em tabela, o foco entra no link do número da nota de cada linha.
- Copiar a chave: um clique ou `Enter` no botão.
- Colar no campo de busca: tira pontos, espaços e quebras antes de conferir.
- Mouse: clique em total abre a lista; clique em linha ou cartão abre a ficha; sem arrastar, sem pressão longa.
- Toque: alvo mínimo `{spacing.target-mobile}`. Nenhuma informação só no hover; o horário completo e o motivo do arquivo desabilitado são texto, não tooltip.

Proibido em toda a V1: consulta automática por intervalo; rolagem infinita (só paginação); gráficos; qualquer botão ou link para emitir, corrigir, reenviar, cancelar ou inutilizar (FR-24); "marcar como tratada" (§8.2); contador de pendência fora de uma lista; informação só em cor ou só em tooltip.

## Accessibility Floor

Comportamental. O contraste visual vive em `DESIGN.md.Colors`.

- WCAG 2.2 AA em todas as telas, nos dois temas.
- Situação nunca só por cor: ícone mais rótulo de texto em todo selo; a distinção entre rejeitada, cancelada e denegada tem três sinais (matiz, preenchimento, ícone e texto).
- Contraste: texto do selo 4,5:1 e borda 3:1 verificados em `DESIGN.md`. O par herdado `muted-foreground` sobre `muted` fica abaixo de 4,5:1 no tema claro; texto essencial não o usa.
- Tabelas com `<table>`, cabeçalhos de coluna e legenda acessível; no celular, a lista de cartões é uma `<ul>` com o mesmo nome acessível de cada linha ("apelido, série X número Y, situação, destinatário").
- Linha do tempo como lista ordenada (`<ol>`); datas em `<time datetime>`.
- Campos com `<label>` visível. A busca tem rótulo acessível mesmo com ícone. A mensagem "chave inválida, confira os dígitos" é associada ao campo por `aria-describedby` e anunciada.
- Regiões vivas educadas (`aria-live="polite"`): "consultado às HH:MM" e contagens depois de atualizar; "chave copiada"; resultados da busca ("N notas encontradas").
- Botão de arquivo desabilitado usa `aria-disabled` e mantém o foco, para o motivo ser lido; o motivo é texto na página.
- Link para pular ao conteúdo; título de página por rota.
- Reflow em 320 px sem rolagem horizontal da página; zoom de 200% sem perda.
- `prefers-reduced-motion`: esqueleto sem pulso, sem animação de troca de tema.
- Alvos de toque de 44 px `[ASSUMPTION]` (piso do WCAG 2.2: 24 px).
- Idioma da página `pt-BR` (já no layout raiz).

## Responsive & Platform

PRD §5: busca, ficha e fila funcionam no celular; só o Resumo pode ficar restrito ao desktop na V1.

| Faixa | Comportamento |
|---|---|
| `≥ lg` (1024 px) | Barra lateral fixa. Fila, Lista e Resultados em tabela. Resumo completo. |
| `md` a `< lg` | Menu em gaveta. Tabelas ainda em tabela, com a coluna de código e motivo quebrando linha. |
| `< md` | Menu em gaveta, busca em largura total no cabeçalho. Fila, Lista, Resultados e a Ficha em cartões e coluna única. Linha do tempo vertical, chave em duas linhas, botão de copiar em linha própria. |

Resumo no celular: fora do compromisso da V1 (memlog). Tratamento `[ASSUMPTION]`: o item de menu permanece e a tela mostra "O resumo foi pensado para tela grande. Abra no computador." Alternativa em Open Questions.

A Lista de notas aberta pelo Resumo também funciona no celular `[ASSUMPTION]`, porque usa o mesmo componente da Fila e da busca. O memlog registra isso como suposição, e o PRD não a exige.

## Números que batem

Seção própria, por ser regra de produto: basta um total que não bata com a lista para o fiscal voltar ao emissor (PRD §1, SM-1, FR-8).

| Regra | Comportamento na tela |
|---|---|
| Total igual à lista | O tamanho da lista aberta é igual ao número clicado, sempre (FR-8). A Lista mostra "N notas" no topo e o N é o do total clicado. Se a paginação cortar, o texto diz "1 a 50 de N". |
| Mesmo instante | A lista vem do mesmo instante de consulta do total que a originou. Nenhuma nota na lista fora do total. Atualizar muda os dois juntos (FR-8, FR-9). |
| Resolvida não é pendência | "Rejeitada resolvida" nunca entra na contagem de pendências, nem na Fila, nem em "em aberto" (FR-7, SM-1). Os dois números ficam separados no Resumo. |
| Estimado nunca soma | "Provável reenvio" não soma em resolvidas (FR-21, SM-C2). A Fila diz quantos são, em separado. |
| Ocorrências por empresa | O número de ocorrências de uma empresa abre a lista com o mesmo tamanho (FR-7). Zero aparece como zero. |
| Dado com horário | Toda tela com total ou lista mostra "consultado às HH:MM" (Brasília). Sem atualização automática (FR-9, §5). |
| Número da Fila | O cabeçalho da Fila mostra as rejeições em aberto (SM-3) e é a única exceção à regra de não ter número solto: ele é a soma exata das linhas "rejeitada em aberto" da própria lista, e muda só quando a Fila atualiza. |
| Sem número solto | Fora do cabeçalho da Fila, nenhum contador em menu, aba ou título que possa divergir da lista que ele resume `[ASSUMPTION]`. |
| Cancelada é ocorrência | A cancelada conta no número de ocorrências por empresa no Resumo (FR-7), mesmo com selo neutro. A Lista aberta dessas ocorrências mostra cada nota com o seu selo, para o número e o peso visual não se contradizerem. |
| Idade | A idade na Fila é calculada com a hora da consulta, e muda só quando se atualiza. |

## Só consulta

O painel mostra o que aconteceu com a nota e nunca age sobre ela (FR-24, §7).

- Nenhuma tela tem botão ou link para emitir, corrigir, reenviar, cancelar ou inutilizar nota.
- A ficha de uma rejeitada em aberto traz um bloco informativo: "A correção e o reenvio são feitos no emissor." `[ASSUMPTION]` quanto ao texto exato. O bloco não é erro nem alerta: usa borda neutra (`DESIGN.md.Components`, cabeçalho da ficha).
- Em todas as telas há um sinal discreto de que o painel é só consulta `[ASSUMPTION]`: uma linha fixa no rodapé do layout, "Painel de consulta. Emitir, corrigir e cancelar são feitos no emissor." (texto provisório, princípio de Inspiration).
- A ficha de rejeitada sem reenvio ligado diz "sem reenvio autorizado conhecido", além do aviso de correção.
- Sem dica de correção: a ficha mostra código e motivo da SEFAZ literais e mais nada.
- Download de arquivo e cópia de chave não são ação fiscal e continuam disponíveis.
- Sem "marcar como tratada" (§8.2): a Fila só esvazia por reenvio autorizado com vínculo ou, se a API trouxer, por inutilização (FR-19, FR-21).

## Isolamento por empresa

Vale para toda superfície (FR-3). A tela aplica; quem decide é o servidor.

- Nota de empresa não vinculada tem **a mesma resposta** de nota inexistente: mesma tela ("Nota não encontrada." `[ASSUMPTION]`), mesmo status, nenhuma pista de que existe. Vale para ficha, link permanente e download direto.
- A busca só procura nas empresas vinculadas; "em N empresas" conta só essas. Número, nome e chave de empresa não vinculada retornam o mesmo resultado vazio.
- Seletor de empresas, Fila e Resumo só mostram empresas do usuário; a API nunca é chamada sem lista de CNPJs (FR-3).
- Usuário sem vínculo vê o aviso de "sem empresas liberadas", sem nota alguma e sem chamada à API (FR-2).
- Desvincular tira o acesso na próxima consulta; desativar recusa a próxima requisição, mesmo com sessão ativa (FR-2, FR-4).
- Link permanente sem sessão: pede entrada e volta à mesma ficha; se o usuário não for vinculado à empresa, cai na resposta de nota inexistente (FR-18).

## Key Flows

### UJ-1. Renata zera a fila antes de ir embora (Renata, fiscal, cinco empresas, 17h)

→ Composição: `mockups/key-fila.html`.

1. Renata abre o painel, já autenticada. A Fila de atenção é a tela inicial, com a busca no topo (FR-23).
2. O cabeçalho da Fila diz "2 rejeições em aberto". Os grupos por empresa vão da pendência mais antiga para a mais recente; a mais antiga, a de Sergipe, vem primeiro: série e número, selo, UF, código e motivo, idade "3 h".
3. Ela abre a ficha, copia a chave com um clique `[ASSUMPTION]` (a cópia é feita na ficha; a linha da fila não tem chave, FR-20). A ficha diz "A correção e o reenvio são feitos no emissor."
4. Renata corrige e reenvia no emissor. O painel não oferece nenhuma ação sobre a nota.
5. No dia seguinte, a rejeição já não está na Fila: aparece como "rejeitada resolvida" no Resumo e na ficha, com link para a nota autorizada (FR-21).
6. **Clímax:** as duas rejeições somem da Fila e ela mostra "dia limpo, nenhuma rejeição em aberto". Renata fecha o painel sem a ansiedade de ter deixado pendência.

Falha (vínculo de reenvio ausente, A2): a rejeição desce para o bloco "aguardando confirmação", no fim da Fila, com link para o "provável reenvio". A Fila diz "nenhuma rejeição em aberto, 1 provável reenvio para conferir" e Renata confirma abrindo as duas fichas. O estimado nunca vira resolvido sozinho.

### UJ-2. Caio entrega a segunda via sem saber o número (Caio, atendimento)

→ Composição da ficha: `mockups/key-ficha.html`.

1. Um cliente liga pedindo a segunda via de uma nota de outubro e só sabe o nome da empresa dele.
2. Caio digita o nome no campo de busca, sem acento, e dá Enter.
3. O painel procura em todas as empresas de Caio e lista as notas do destinatário, da mais recente para a mais antiga, com apelido, série, número, valor `[ASSUMPTION]`, situação e data.
4. Caio reconhece a nota pelo valor e abre a ficha.
5. **Clímax:** na ficha, Caio baixa o DANFE com um clique e entrega a segunda via, sem precisar do fiscal.

Falha (nota denegada, R1): sem DANFE. O botão fica desabilitado com o motivo escrito logo abaixo, e o XML continua disponível (FR-17). Falha (sem resultado): "Nenhuma nota encontrada em N empresas."

### UJ-3. Caio confirma um cancelamento (Caio)

→ Composição da ficha: `mockups/key-ficha.html`.

1. O financeiro pergunta se uma nota foi cancelada. Caio cola a chave com pontos e espaços que vieram no e-mail.
2. O painel normaliza a chave, confere o dígito no próprio painel e encontra a nota (FR-11).
3. A ficha mostra a situação "cancelada" (cinza, ícone de proibido, rótulo de texto), distinta de rejeitada.
4. Na linha do tempo, o evento de cancelamento com data e hora; protocolo, se a API real trouxer (A13).
5. **Clímax:** Caio copia o link permanente da ficha e manda ao financeiro, que abre a mesma ficha depois de entrar.

Falha (dígito errado): "chave inválida, confira os dígitos", sem consulta. Falha (financeiro sem vínculo com a empresa da nota) `[ASSUMPTION]`, decorre de FR-18: vê "Nota não encontrada.", a mesma resposta de nota que não existe. Caminho alternativo (financeiro sem sessão): entra e volta à mesma ficha (FR-18).

### UJ-4. Sônia revisa o dia (Sônia, responsável pelas emissões, fim da tarde)

1. Sônia abre o Resumo pelo menu. Ele já vem com período "hoje" e todas as empresas dela (FR-6).
2. Os totais por situação aparecem primeiro; a quebra por empresa mostra uma empresa com três rejeições, duas resolvidas e uma em aberto, em linhas separadas.
3. Ela clica no total de rejeitadas em aberto. A Lista de notas abre com "1 nota" e exatamente uma linha (FR-8).
4. O Resumo mostra "consultado às 17:42". Antes de encerrar, Sônia clica em atualizar.
5. **Clímax:** a hora muda, o total e a lista mudam juntos e continuam batendo: o número que ela clicou é o tamanho da lista.

Falha (período sem notas): totais em zero e "Nenhuma nota neste período." Falha (API fora do ar): "Não foi possível consultar as notas agora." com "tentar de novo"; os números antigos ficam com o horário antigo.

### UJ-5. Paulo libera o acesso de uma pessoa nova (Paulo, admin)

1. Em Acessos, Paulo convida a fiscal por e-mail, com papel leitor (FR-1).
2. Ele vincula três empresas, escolhendo as da mesma raiz de uma vez, e dá a cada uma um apelido curto (FR-2, FR-5).
3. A fiscal recebe o convite, abre o link e define a senha na tela de Entrada, sem cadastro aberto.
4. **Clímax:** a fiscal entra na Fila e só enxerga notas das três empresas.

Falha (convite usado ou expirado): não abre conta nova (FR-1). Falha (ainda sem vínculo) `[ASSUMPTION]`, decorre de FR-2: a fiscal entra e vê "Você ainda não tem empresas liberadas. Peça acesso a quem administra o painel.", sem notas.

## Notas para a arquitetura

Restrições de UX a resolver pela arquitetura. Não decidem a solução. Vêm do contrato `docs/contexto/api-nfe-simulada.md` e do addendum do PRD; o contrato é provisório (§5).

1. **Listagem sem eventos.** `GET /nfe` devolve notas sem eventos; código, motivo e a data da rejeição (que dá a idade) estão só no detalhe (`GET /nfe/[chave]`). A Fila precisa dessas informações por rejeitada. Restrição: a tela aceita linha parcial enquanto o detalhe carrega (State Patterns, "Linha parcial") e nunca mostra código, motivo ou idade inventados.
2. **Idade da pendência.** A listagem tem só `dataEmissao`. A idade conta do evento de rejeição `[ASSUMPTION]`. Restrição: a fonte da data tem de ser o evento, não a emissão.
3. **Resumo sem quebra.** `GET /nfe/resumo` devolve só `total` e `porSituacao`, sem quebra por empresa, sem rejeitada em aberto ou resolvida e sem ocorrências. O painel calcula. Restrição: o cálculo e a lista que o total abre têm de sair do mesmo instante (FR-8); consultar por empresa dificulta cumprir esse requisito e afeta o estado "Atualizando".
4. **Totais antes da lista.** "Em aberto" e "resolvidas" dependem de cruzar as rejeitadas com os reenvios, que a listagem não entrega pronto. Restrição: "totais primeiro, lista depois" (§4.2) vale só para o que a API sustenta; o que depende do cruzamento aparece com esqueleto próprio.
5. **Ocorrências e filtro de situação.** O filtro `situacao` aceita uma por vez, e as ocorrências de uma empresa juntam mais de uma (FR-7). Restrição: a Lista aberta de ocorrências é a união, paginada e ordenada, com tamanho igual ao número clicado.
6. **Estado "não se aplica" do arquivo.** O contrato dá só booleano (`arquivos.xml`, `arquivos.danfe`) e 404. O estado "não se aplica" é derivado da situação da nota (decisão do memlog), e o motivo de cada estado é texto de tela.
7. **Chave com CNPJ alfanumérico.** O filtro `chave` espera 44 dígitos; o contrato não prevê letras, e a API pode devolver 400 antes de qualquer regra do painel (FR-12, R2). Restrição: a mensagem que o usuário vê nesse caso, "chave inválida, confira os dígitos", não pode vir do 400.
8. **Valor na listagem.** O contrato escrito não documenta `valorTotal`; a simulada o devolve (addendum B). Ponto de teste: a coluna aparece na demo e some se a API real não trouxer (A7).
9. **DANFE simulado.** O contrato diz que o DANFE é texto no lugar do PDF. Na demo, o download terá formato diferente do da segunda via real.
10. **UF do emitente.** A chave simulada traz UF 28 em toda nota (addendum A.1); a demo mostra Sergipe para empresas de outros estados. A regra de tirar a UF da chave (FR-20) vale; o dado simulado está errado.

## Open Questions

Perguntas do PRD que tocam a tela, com o impacto. Os identificadores são os do PRD §10.

- **P1.** Papel de negócio no cadastro muda a tela inicial? Hoje: Fila para todos (FR-23); se mudar, a tela inicial passa a depender do usuário e o cadastro em Acessos ganha o campo.
- **P4.** Convite basta para decidir quem vê quais empresas? Define o desenho de Acessos (convite, vínculo por raiz, apelido, desativação), hoje `[ASSUMPTION]`.
- **P9.** O que fazer com rejeição que ninguém vai reenviar? Sem resposta, a Fila nunca zera e "dia limpo" não chega; pode exigir uma saída (inutilização) ou texto no rodapé.
- **P10.** A janela de 30 dias da Fila serve? Muda o texto do rodapé e quais pendências desaparecem da tela.
- **A1.** XML e DANFE vêm da API? Se não, o bloco de arquivos da ficha mostra os dois como "indisponível" em toda nota e a segunda via (UJ-2) fica pela metade.
- **A2.** A listagem traz o vínculo de reenvio? Se não, todo item da Fila passa pelo bloco "aguardando confirmação" e a rejeição resolvida some do Resumo.
- **A3.** A API devolve código e motivo da rejeição? Se não, linha da fila, ficha e linha do tempo ficam sem esses dois campos.
- **A7.** A listagem traz valor e e-mail do destinatário? Define se a coluna de valor existe em Resultados, Resumo e ficha.
- **A11.** Carta de correção e inutilização chegam como eventos? Muda a linha do tempo e se a inutilização tira a nota da Fila.
- **A12.** Em quanto tempo uma nota em processamento vira ocorrência? Define quando ela entra na Fila e no número de ocorrências.
- **A13.** Os eventos trazem protocolo? Define se a linha do tempo mostra o protocolo (UJ-3).
- **R1.** "Denegada" ainda existe em modelo 55? Se não, o visual violeta só aparece em nota antiga e a regra "denegada sem DANFE" perde peso.
- **R2.** Qual a regra do dígito verificador da chave com CNPJ alfanumérico? Enquanto não houver, a busca recusa essas chaves com "chave inválida, confira os dígitos" (FR-12).

Lacunas de UX levantadas ao fechar a cobertura (não vêm do PRD):

- **Estado "sem empresas liberadas" não tem jornada.** Nenhuma UJ chega a ele como destino. Foi tratado como caminho de falha de UJ-5. Decidir se vale uma jornada própria.
- **Resposta de nota inexistente não tem jornada.** Foi tratada como caminho de falha de UJ-3.
- **Resumo no celular.** O memlog permite só desktop. Texto "O resumo foi pensado para tela grande. Abra no computador." é `[ASSUMPTION]`. Alternativa: Resumo empilhado, com totais em lista.
- **Fila com "consultado às" e atualizar.** FR-9 cita só Resumo e listas. Estendido à Fila por coerência, `[ASSUMPTION]`.
- **Rotas.** Nomes e parâmetros de rota são provisórios; dependem da arquitetura.
- **Textos provisórios.** Aviso sem vínculo, erro de API, nota inexistente, busca sem resultado, aviso de correção no emissor, rodapé da janela, número da Fila e sinal de só consulta estão como `[ASSUMPTION]`; o PRD fixa o sentido, não a frase. O microcopy dos mocks (cabeçalhos de coluna, "copiar chave", nomes de evento, "N pendências") foi aceito como provisório.
- **Idade de nota em processamento.** A idade conta do evento de rejeição; para nota em processamento acima do limite (FR-19) a origem da contagem não está definida.
- **Código e motivo de nota em processamento.** A linha da Fila não tem os dois; a célula fica vazia com rótulo acessível "sem código" `[ASSUMPTION]`.

**Resolvidas (registro)**

- **Cores das situações:** decisão aceita (memlog), sem `[ASSUMPTION]`, todas com contraste AA nos dois temas.
- **Tensão com o caso (`docs/contexto/caso-painel-nfe.md`), "em uma tela" (tabela, linha 1):** o caso diz que o fiscal consulta as emissões de todas as empresas "em uma tela", no sentido de consolidar várias empresas. A separação entre Fila e Resumo segue a decisão de navegação; a consolidação existe dentro de cada tela, pelo agrupamento por empresa. Registrada e mantida.
- **Arquivos da nota rejeitada** e **ordem dos grupos da Fila:** decididos (Component Patterns).
- **Validação por revisores:** pulada na finalização; só a primeira passada da rubrica.

---
name: painel-nfe-bmad
description: Identidade visual do painel de NF-e de saída. Base neutra do shadcn/ui (new-york, neutral, Geist, raio 0,5rem) já presente no repo. A única cor semântica é a situação da nota.
status: final
created: 2026-12-09
updated: 2026-12-09
sources:
  - _bmad-output/planning-artifacts/prds/prd-painel-nfe-bmad-2026-12-02/prd.md
  - docs/contexto/caso-painel-nfe.md
  - docs/contexto/api-nfe-simulada.md
colors:
  # 1. Herdados de app/globals.css (shadcn neutral). Listados só para que as
  #    referências abaixo resolvam. Não redefinir: a fonte é o CSS do repo.
  #    Equivalentes em hex das variáveis HSL existentes.
  background: '#FFFFFF'
  foreground: '#0A0A0A'
  muted: '#F5F5F5'
  muted-foreground: '#737373'
  border: '#E5E5E5'
  primary: '#171717'
  primary-foreground: '#FAFAFA'
  ring: '#0A0A0A'
  background-dark: '#0A0A0A'
  foreground-dark: '#FAFAFA'
  muted-dark: '#262626'
  muted-foreground-dark: '#A3A3A3'
  border-dark: '#262626'
  primary-dark: '#FAFAFA'
  primary-foreground-dark: '#171717'
  ring-dark: '#D4D4D4'
  # 2. Extensão: situação da nota. Cores aceitas como decisão no memlog, o registro de decisões desta rodada de UX (`.memlog.md`).
  #    Contraste texto/fundo do selo (meta 4,5:1) ao lado de cada par.
  #    Borda do selo contra {colors.background} (meta 3:1).
  #    Tema claro.
  situacao-autorizada-bg: '#DCFCE7'        # fg 8,30:1 | borda 5,02:1
  situacao-autorizada-fg: '#14532D'
  situacao-autorizada-borda: '#15803D'
  situacao-rejeitada-aberta-bg: '#FEE2E2'  # fg 8,20:1 | borda 6,47:1
  situacao-rejeitada-aberta-fg: '#7F1D1D'
  situacao-rejeitada-aberta-borda: '#B91C1C'
  situacao-rejeitada-resolvida-bg: '#FFFFFF'  # fg 10,02:1 | borda 6,47:1
  situacao-rejeitada-resolvida-fg: '#7F1D1D'
  situacao-rejeitada-resolvida-borda: '#B91C1C'
  situacao-cancelada-bg: '#E5E7EB'         # fg 11,86:1 | borda 7,56:1
  situacao-cancelada-fg: '#1F2937'
  situacao-cancelada-borda: '#4B5563'
  situacao-denegada-bg: '#EDE9FE'          # fg 9,23:1 | borda 7,10:1
  situacao-denegada-fg: '#4C1D95'
  situacao-denegada-borda: '#6D28D9'
  situacao-processamento-bg: '#FEF3C7'     # fg 8,15:1 | borda 5,02:1
  situacao-processamento-fg: '#78350F'
  situacao-processamento-borda: '#B45309'
  # Etiqueta de provável reenvio: não é situação, ver Components.
  provavel-reenvio-bg: '#FFFFFF'          # fg 10,37:1 | borda 4,74:1
  provavel-reenvio-fg: '#404040'
  provavel-reenvio-borda: '#737373'
  # Tema escuro. Borda contra {colors.background-dark}.
  situacao-autorizada-bg-dark: '#14532D'        # fg 8,30:1 | borda 11,36:1
  situacao-autorizada-fg-dark: '#DCFCE7'
  situacao-autorizada-borda-dark: '#4ADE80'
  situacao-rejeitada-aberta-bg-dark: '#7F1D1D'  # fg 8,20:1 | borda 7,16:1
  situacao-rejeitada-aberta-fg-dark: '#FEE2E2'
  situacao-rejeitada-aberta-borda-dark: '#F87171'
  situacao-rejeitada-resolvida-bg-dark: '#0A0A0A'  # fg 13,68:1 | borda 7,16:1
  situacao-rejeitada-resolvida-fg-dark: '#FECACA'
  situacao-rejeitada-resolvida-borda-dark: '#F87171'
  situacao-cancelada-bg-dark: '#374151'         # fg 9,37:1 | borda 7,80:1
  situacao-cancelada-fg-dark: '#F3F4F6'
  situacao-cancelada-borda-dark: '#9CA3AF'
  situacao-denegada-bg-dark: '#4C1D95'          # fg 9,23:1 | borda 7,27:1
  situacao-denegada-fg-dark: '#EDE9FE'
  situacao-denegada-borda-dark: '#A78BFA'
  situacao-processamento-bg-dark: '#78350F'     # fg 8,15:1 | borda 11,86:1
  situacao-processamento-fg-dark: '#FEF3C7'
  situacao-processamento-borda-dark: '#FBBF24'
  provavel-reenvio-bg-dark: '#0A0A0A'          # fg 13,36:1 | borda 7,85:1
  provavel-reenvio-fg-dark: '#D4D4D4'
  provavel-reenvio-borda-dark: '#A3A3A3'
typography:
  # Família herdada: Geist Sans (app/layout.tsx). Sem fonte nova.
  # Escala herdada do Tailwind; só os papéis usados pelo painel são nomeados.
  page-title:
    fontFamily: 'Geist, sans-serif'
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '32px'
  section-title:
    fontFamily: 'Geist, sans-serif'
    fontSize: 18px
    fontWeight: '600'
    lineHeight: '28px'
  body:
    fontFamily: 'Geist, sans-serif'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '20px'
  label-small:
    fontFamily: 'Geist, sans-serif'
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '16px'
  total:
    # Número clicável do Resumo. Sempre com algarismos tabulares (tabular-nums, ver Typography).
    fontFamily: 'Geist, sans-serif'
    fontSize: 30px
    fontWeight: '600'
    lineHeight: '36px'
  chave:
    # Chave de 44 posições. Monoespaçada do sistema [ASSUMPTION], sem baixar fonte.
    fontFamily: 'ui-monospace, monospace'
    fontSize: 13px
    fontWeight: '400'
    lineHeight: '20px'
rounded:
  # Herdado: --radius 0.5rem. Escala do shadcn new-york.
  sm: 4px
  md: 6px
  lg: 8px
  full: 9999px
spacing:
  # Escala de 4 px do Tailwind, herdada. Só os tamanhos de superfície ganham nome.
  row-desktop: 44px
  row-mobile-min: 64px
  target-mobile: 44px
  gutter-mobile: 16px
  content-max: 1152px
components:
  situacao-badge:
    radius: '{rounded.md}'
    typography: '{typography.label-small}'
    padding: '2px 8px'
    border: '1px solid'
  situacao-badge-autorizada:
    background: '{colors.situacao-autorizada-bg}'
    foreground: '{colors.situacao-autorizada-fg}'
    border: '{colors.situacao-autorizada-borda}'
  situacao-badge-rejeitada-aberta:
    background: '{colors.situacao-rejeitada-aberta-bg}'
    foreground: '{colors.situacao-rejeitada-aberta-fg}'
    border: '{colors.situacao-rejeitada-aberta-borda}'
  situacao-badge-rejeitada-resolvida:
    background: '{colors.situacao-rejeitada-resolvida-bg}'
    foreground: '{colors.situacao-rejeitada-resolvida-fg}'
    border: '{colors.situacao-rejeitada-resolvida-borda}'
  situacao-badge-cancelada:
    background: '{colors.situacao-cancelada-bg}'
    foreground: '{colors.situacao-cancelada-fg}'
    border: '{colors.situacao-cancelada-borda}'
  situacao-badge-denegada:
    background: '{colors.situacao-denegada-bg}'
    foreground: '{colors.situacao-denegada-fg}'
    border: '{colors.situacao-denegada-borda}'
  situacao-badge-processamento:
    background: '{colors.situacao-processamento-bg}'
    foreground: '{colors.situacao-processamento-fg}'
    border: '{colors.situacao-processamento-borda}'
  etiqueta-provavel-reenvio:
    background: '{colors.provavel-reenvio-bg}'
    foreground: '{colors.provavel-reenvio-fg}'
    border: '{colors.provavel-reenvio-borda}'
    borderStyle: dashed
  fila-cabecalho:
    typography: '{typography.section-title}'
    border: '{colors.border}'
  linha-fila:
    minHeight: '{spacing.row-desktop}'
    border: '{colors.border}'
    background: '{colors.background}'
    hoverBackground: '{colors.muted}'
  cartao-nota:
    minHeight: '{spacing.row-mobile-min}'
    radius: '{rounded.lg}'
    border: '{colors.border}'
    background: '{colors.background}'
  ficha-cabecalho:
    background: '{colors.background}'
    border: '{colors.border}'
    chave: '{typography.chave}'
  linha-do-tempo:
    trilho: '{colors.border}'
    marcador: '{colors.foreground}'
  botao-arquivo-desabilitado:
    foreground: '{colors.muted-foreground}'
    background: '{colors.muted}'
    radius: '{rounded.md}'
    minHeight: '{spacing.target-mobile}'
---

## Brand & Style

O painel é uma ferramenta de consulta fiscal, não uma marca. Não há identidade do cliente a respeitar (decisão do memlog), então a postura é a do shadcn/ui new-york em escala neutra: superfícies brancas ou quase pretas, texto de alto contraste, bordas finas, nenhum gradiente, nenhuma sombra como hierarquia. O que o fiscal precisa ver, em segundos, é a situação das notas. Por isso a cor é um recurso escasso: **toda a cor da interface mora na situação da nota** e em nenhum outro lugar.

Este arquivo não reinventa o shadcn. Ele herda os tokens de `app/globals.css` (neutral, raio 0,5rem, Geist) e especifica só o delta: os tokens de situação, alguns papéis tipográficos de dado fiscal e o visual dos componentes próprios do painel. Componentes do shadcn que o painel usa sem mudança (Button, Input, Card, Checkbox, DropdownMenu, e os que entrarem depois, como Table, Sheet, Dialog, Skeleton) mantêm o visual de fábrica.

Postura de dado fiscal: sóbrio, exato, sem tom de celebração. O estado "dia limpo" não ganha ilustração nem cor de sucesso própria; é um texto.

## Colors

Cor neutra herdada (fundo, texto, bordas, foco) vem do shadcn e não muda. A extensão é um conjunto de pares fundo, texto e borda por situação, em tema claro e escuro (sufixo `-dark`, o mesmo padrão dos tokens herdados acima). Os valores foram aceitos como decisão (memlog): todos passam AA nos dois temas.

| Situação | Matiz | Peso visual | Papel |
|---|---|---|---|
| autorizada | verde | fundo suave | Estado normal. Discreto de propósito, para não competir com o que pede atenção. |
| rejeitada em aberto | vermelho | fundo saturado, borda forte | A única que pede ação. É o item mais pesado da tela. Subdivisão da situação rejeitada (FR-7). |
| rejeitada resolvida | vermelho | só contorno, fundo da página | Mesma família da rejeição, peso menor. Nunca conta como pendência. Subdivisão da situação rejeitada (FR-7). |
| cancelada | cinza azulado | fundo cinza, borda cinza | Evento terminal. Conta como ocorrência no Resumo (FR-7), mas o selo é neutro de propósito: o número a conta, o visual não alarma. |
| denegada | violeta | fundo suave, borda forte | Terminal e raro (R1); precisa ser distinta de rejeitada e de cancelada (FR-7). |
| em processamento | âmbar | fundo suave | Transitória. Só vira ocorrência acima do limite (A12). |

A tabela cobre as seis situações do selo. "Em aberto" e "resolvida" são subdivisões da situação rejeitada, calculadas pelo painel, e não rótulos da API. O **provável reenvio** não é situação: é uma etiqueta à parte (ver Components), com tokens próprios `provavel-reenvio-*`.

**Contraste, texto do selo contra o fundo do selo (meta 4,5:1).** Todos os pares passam nos dois temas. Razões, tema claro: autorizada 8,30, rejeitada em aberto 8,20, rejeitada resolvida 10,02, cancelada 11,86, denegada 9,23, em processamento 8,15, provável reenvio 10,37. Tema escuro: autorizada 8,30, rejeitada em aberto 8,20, rejeitada resolvida 13,68, cancelada 9,37, denegada 9,23, em processamento 8,15, provável reenvio 13,36. Os mesmos números estão como comentário ao lado de cada par no frontmatter. A borda do selo contra a página passa 3:1 (componente não textual) em todos os casos, e o menor valor é 4,74 (provável reenvio, claro).

**Por que a estimativa não tem matiz.** Provável reenvio é a única informação que o painel infere. Se tivesse o verde da autorizada, seria lido como certeza. Fica neutro, com borda tracejada e rótulo em itálico, e nunca assume o visual de "resolvida" (SM-C2).

**Cancelada e denegada distintas de rejeitada (FR-7).** Três sinais independentes por situação: matiz (cinza, violeta, vermelho), forma de preenchimento (cinza chapado, violeta suave, vermelho cheio) e ícone com rótulo de texto. O matiz sozinho nunca carrega o significado, porque vermelho e violeta se aproximam para parte dos daltônicos.

**Cor neutra de apoio.** `{colors.muted-foreground}` sobre `{colors.muted}` no tema claro dá 4,35:1, abaixo de 4,5:1. É um par herdado do shadcn. Regra deste painel: texto essencial (idade, motivo, valor, "consultado às") nunca usa `muted-foreground` sobre `muted`; usa `{colors.foreground}`. `muted-foreground` sobre `{colors.background}` passa (4,74 claro, 7,85 escuro) e fica liberado para texto secundário.

**Erro de formulário e de API** usam o `destructive` do shadcn, nunca os tokens de situação. Vermelho de rejeição significa nota, não falha do sistema.

Não usar: cor para decorar, para marcar empresa, para marcar papel de usuário ou para tendência. Não usar `chart-1` a `chart-5` (não há gráficos na V1).

## Typography

Geist Sans, herdada de `app/layout.tsx`. Nenhuma fonte nova. Papéis nomeados:

- `{typography.page-title}` e `{typography.section-title}`: títulos de tela e de bloco (por exemplo o grupo de uma empresa na fila).
- `{typography.body}`: tabelas, cartões, formulários.
- `{typography.label-small}`: texto do selo de situação e legendas.
- `{typography.total}`: o número clicável do Resumo, com algarismos tabulares. Todo número que o usuário vai comparar (totais, contagens, valores, idade) usa `tabular-nums`, para que colunas alinhem e o olho confira "total igual à lista".
- `{typography.chave}`: a chave de 44 posições, em monoespaçada do sistema **[ASSUMPTION]**, agrupada de 4 em 4 para leitura. O texto copiado é sempre a chave pura, sem agrupamento.

Texto de SEFAZ (código e motivo da rejeição) aparece literal, em `{typography.body}`, sem truncar com reticências na ficha. Na fila e nos cartões, quebra de linha em vez de corte.

## Layout & Spacing

Escala de 4 px do Tailwind, herdada. Largura máxima do conteúdo `{spacing.content-max}`, centrada, com margem lateral `{spacing.gutter-mobile}` no celular.

- **Desktop (a partir de `lg`):** barra lateral fixa com o menu, cabeçalho com a busca, área de conteúdo. Tabelas com linha de `{spacing.row-desktop}`.
- **Celular (abaixo de `md`):** sem barra lateral; o menu abre como gaveta. A busca ocupa a largura do cabeçalho. Tabelas viram lista de cartões de `{spacing.row-mobile-min}` no mínimo. Todo alvo de toque tem pelo menos `{spacing.target-mobile}` **[ASSUMPTION]** (o piso do WCAG 2.2 é 24 px; 44 px é a escolha para dedo).
- **Entre `md` e `lg`:** tabela sem barra lateral fixa; o menu continua em gaveta.

Regra de densidade: a Fila, a Lista de notas e os Resultados da busca são o mesmo componente em dois layouts (decisão do memlog). A diferença é só de arranjo, nunca de dado: o cartão mostra os mesmos campos da linha.

## Elevation & Depth

Herdado do shadcn: sem sombra como recurso de hierarquia. Separação por borda de 1 px (`{colors.border}`) e por tom (`{colors.muted}` no hover da linha). Gaveta do menu e diálogos usam o overlay padrão do shadcn. Nada flutua sobre a lista.

## Shapes

`{rounded.lg}` (0,5rem, herdado de `--radius`) para cartões e a gaveta; `{rounded.md}` para botões, campos e selos. O selo de situação **não** é pílula: usa `{rounded.md}`, para ler como etiqueta de dado e não como botão ou filtro.

## Components

Só o visual. O comportamento mora em `EXPERIENCE.md.Component Patterns`.

**Selo de situação (`situacao-badge`).** Etiqueta de `{typography.label-small}`, borda de 1 px, `{rounded.md}`, altura de uma linha, com ícone lucide de 14 px à esquerda e rótulo de texto sempre presente. Anatomia: ícone, rótulo. Seis variantes, uma por situação ou subdivisão, cada uma lendo o par de tokens correspondente. Uma nota tem um selo só; "em aberto" e "resolvida" são subdivisões da situação rejeitada, e o rótulo diz a situação seguida da subdivisão:

| Variante | Rótulo | Ícone lucide **[ASSUMPTION]** | Preenchimento |
|---|---|---|---|
| autorizada | autorizada | `circle-check` | fundo suave |
| rejeitada em aberto | rejeitada em aberto | `circle-alert` | fundo saturado, borda forte |
| rejeitada resolvida | rejeitada resolvida | `check-check` | só contorno |
| cancelada | cancelada | `ban` | cinza chapado |
| denegada | denegada | `shield-x` | violeta suave |
| em processamento | em processamento | `loader` (estático, sem giro) | âmbar suave |

**Etiqueta de provável reenvio (`etiqueta-provavel-reenvio`).** Não é selo de situação e não substitui o selo da nota; aparece ao lado dele ou no bloco "aguardando confirmação". Contorno tracejado, fundo da página, rótulo "provável reenvio" em itálico, ícone `circle-dashed` **[ASSUMPTION]**. Tokens `provavel-reenvio-*`, neutros, sem matiz.

O ícone tem `aria-hidden`; o rótulo é o texto acessível. Estado de foco e hover: o selo não é interativo. Em tabela, o selo fica na coluna Situação; em cartão, na primeira linha, à direita.

**Linha da fila (`linha-fila`).** Linha de tabela de `{spacing.row-desktop}`, borda inferior `{colors.border}`, fundo `{colors.background}`, `{colors.muted}` no hover. Colunas, da esquerda: série e número, selo de situação (a Fila também traz nota em processamento, FR-19), UF do emitente, código e motivo (quebra de linha, sem corte; nota em processamento não tem os dois), idade da pendência (`{typography.body}`, algarismos tabulares), seta para a ficha. O apelido da empresa não é coluna: é o título do grupo (`{typography.section-title}`) acima das linhas, com "N pendências". Acima de todos os grupos, o **cabeçalho da Fila** (`fila-cabecalho`) traz, em `{typography.section-title}`, o número de rejeições em aberto (SM-3), separado por uma borda `{colors.border}`. Foco: anel `{colors.ring}` de 2 px com deslocamento, envolvendo a linha.

**Cartão de nota no celular (`cartao-nota`).** Cartão `{rounded.lg}`, borda `{colors.border}`, mínimo `{spacing.row-mobile-min}`. Primeira linha: apelido, à esquerda, e selo de situação, à direita. Dentro de um grupo da Fila o apelido é omitido, porque já está no título do grupo; em Lista e Resultados ele fica. Segunda: "série / número" e data. Terceira: destinatário (ou código e motivo, na fila) e, quando houver, valor. Idade da pendência no canto inferior direito, na fila. O cartão inteiro é o alvo de toque. Mesmos campos da linha de tabela, na mesma ordem de leitura.

**Cabeçalho da ficha (`ficha-cabecalho`).** Bloco no topo da ficha. Mostra a razão social do emitente (`{typography.page-title}`) e o CNPJ, "série / número" e o selo de situação no tamanho do texto de corpo. Mostra também a chave em `{typography.chave}`, com o botão de copiar ao lado, a data de emissão e, quando houver, destinatário e valor. No celular a chave quebra em duas linhas de 22 posições e o botão de copiar vai para uma linha própria. Quando a nota é rejeitada em aberto, um bloco informativo com ícone `info` e borda `{colors.border}` (não vermelho) traz o aviso de que a correção é feita no emissor e, se não há reenvio ligado, a frase "sem reenvio autorizado conhecido".

**Linha do tempo (`linha-do-tempo`).** Lista vertical, ordem cronológica, trilho de 2 px em `{colors.border}` e marcador circular de 10 px em `{colors.foreground}`. Cada evento: tipo do evento em `{typography.body}` com peso 500, data e hora em `{colors.muted-foreground}` (par que passa sobre `{colors.background}`), e, quando houver, código e motivo literais. O marcador do evento final usa o par de cores da situação atual só no contorno; o conteúdo continua em texto neutro.

**Botão de arquivo desabilitado (`botao-arquivo-desabilitado`).** Botão de contorno com `{colors.muted}` de fundo e `{colors.muted-foreground}` no texto. Texto desabilitado é isento de contraste, mas aqui ele é lido como informação. Por isso o **motivo** vem escrito logo abaixo, em `{colors.foreground}`, nunca só em tooltip. Na nota rejeitada, os dois botões ficam desabilitados, e o link para o reenvio, quando houver, aparece depois do motivo. Mesma altura e largura do botão habilitado, para a ficha não saltar. Ícone `download` com traço cortado não é usado; o estado se lê pelo texto do motivo.

## Do's and Don'ts

| Do | Don't |
|---|---|
| Mostrar a situação sempre com ícone e rótulo de texto, além da cor | Usar só cor para dizer a situação (nunca só cor) |
| Herdar os tokens do shadcn e do `globals.css` para tudo que não é situação | Criar cor nova para empresa, papel, filtro ou decoração |
| Tratar provável reenvio como etiqueta à parte, nunca como selo de situação | Dar a ele um lugar de situação ou de resolvida |
| Dar a rejeitada em aberto o maior peso visual da tela | Dar o mesmo peso a rejeitada em aberto e a resolvida |
| Mostrar provável reenvio com borda tracejada, sem matiz e em itálico | Pintar provável reenvio de verde ou com o visual de resolvida |
| Manter cancelada (cinza) e denegada (violeta) distintas de rejeitada (vermelho) | Usar vermelho para cancelada ou denegada |
| Usar `tabular-nums` em todo número que se compara | Alinhar números com fonte proporcional |
| Escrever o motivo do botão desabilitado em texto visível | Esconder o motivo em tooltip |
| Usar `destructive` do shadcn para erro de formulário ou de API | Usar o vermelho de situação para erro do sistema |
| Verificar o contraste de qualquer cor nova de situação nos dois temas antes de entrar | Usar `muted-foreground` sobre `muted` para texto essencial |
| Texto de SEFAZ literal, com quebra de linha | Cortar código e motivo com reticências |

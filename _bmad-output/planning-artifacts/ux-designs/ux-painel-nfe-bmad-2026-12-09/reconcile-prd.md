---
title: "Reconciliação: PRD (prd.md + addendum.md) contra os spines de UX"
created: 2026-12-09
sources:
  - _bmad-output/planning-artifacts/prds/prd-painel-nfe-bmad-2026-12-02/prd.md
  - _bmad-output/planning-artifacts/prds/prd-painel-nfe-bmad-2026-12-02/addendum.md
spines: [DESIGN.md, EXPERIENCE.md]
---

# Reconciliação: PRD e addendum

Siglas: EXP = EXPERIENCE.md, DES = DESIGN.md. Seções do PRD citadas por FR, UJ, § ou pergunta (P, A, R).

## 1. Coberto

| Item da fonte | Onde aparece |
|---|---|
| FR-1, FR-4, UJ-5 (convite, sem cadastro, desativação) | EXP Foundation, Component Patterns (Tabela de acessos, Diálogo de convite), State Patterns (usuário desativado), Key Flows UJ-5 |
| FR-2, FR-5 (vínculo, raiz de uma vez, apelido, aviso sem empresas) | EXP Component Patterns (Diálogo de convite, Apelido), Voice and Tone, State Patterns |
| FR-3 (isolamento, mesma resposta de nota inexistente) | EXP "Isolamento por empresa", State Patterns, Voice and Tone ("Nota não encontrada.") |
| FR-6 (seletor, padrão hoje, atalhos, URL, Brasília, uma empresa sem seletor) | EXP Component Patterns (Seletor de empresas, de período), Foundation |
| FR-7 (em aberto e resolvidas separadas, cancelada e denegada distintas, ocorrências por empresa, zero não some) | EXP Component Patterns (Total clicável), "Números que batem", State Patterns; DES Colors e Components (selo, sete variantes) |
| FR-8, FR-9 (total igual à lista, mesmo instante, consultado às, atualizar, sem consulta automática) | EXP "Números que batem", Component Patterns (Faixa de dado datado, Paginação), Interaction Primitives |
| FR-10 a FR-13 (campo único, chave colada, dígito, "chave inválida, confira os dígitos", "/", número em duas empresas, busca vazia diz N empresas) | EXP Component Patterns (Campo de busca), Voice and Tone, State Patterns |
| FR-14 a FR-18 (chave copiável, linha do tempo, reenvio nas duas pontas, XML e DANFE com motivo, link permanente com retorno após entrar) | EXP Component Patterns, Key Flows UJ-3, "Isolamento por empresa"; DES Components (ficha, linha do tempo, botão desabilitado) |
| FR-19 a FR-23 (fila agrupada, mais antiga primeiro, rodapé da janela, bloco "aguardando confirmação", dia limpo, tela inicial com busca no topo) | EXP Information Architecture, Component Patterns (Grupo, Bloco, Rodapé), State Patterns, Key Flows UJ-1 |
| FR-24 e §7 (sem ação fiscal, sem dica de correção, aviso de correção no emissor) | EXP "Só consulta", Interaction Primitives (Proibido na V1) |
| §5 plataforma (busca, ficha e fila no celular, Resumo pode ser só desktop) | EXP Responsive & Platform; DES Layout & Spacing |
| §8.2 e §7 (sem gráficos, exportação, alertas, marcar como tratada) | EXP Information Architecture (última linha), Interaction Primitives |
| SM-1, SM-C2 (números batem, estimado nunca soma) | EXP "Números que batem"; DES Colors ("Por que a estimativa não tem matiz") |
| P1, P4, P9, P10, A1, A2, A3, A7, A11, A12, A13, R1, R2 | EXP Open Questions |
| Addendum A.1 (chave normalizada, dígito conferido no painel) | EXP Component Patterns (Campo de busca) |
| Addendum B (data em UTC, Brasília na tela; evento sem protocolo) | EXP Foundation, Component Patterns (Linha do tempo) |
| Addendum D (cenários da API) | EXP Open Questions (A1, A2), State Patterns (arquivo indisponível, fila só com estimativa) |

## 2. Divergências

1. **Rótulo de situação composto.** EXP Voice and Tone diz "Rótulos de situação, exatamente como o PRD escreve". O glossário do PRD (§3) define Situação como autorizada, rejeitada, cancelada, denegada ou em processamento, e fala em "Rejeição em aberto" e "Rejeição resolvida". FR-7 usa "em aberto" e "resolvidas". Os spines criam o rótulo "rejeitada em aberto" e "rejeitada resolvida" (DES Components, tabela do selo). Não é literal do PRD. Decidir se o selo diz "rejeitada" mais um subrótulo, ou manter o composto e retirar a frase "exatamente como o PRD escreve".
2. **Fila sem coluna de situação.** FR-19 inclui "notas em processamento há mais tempo que o limite" na fila. DES `linha-fila` e a tabela "Campos por superfície" (EXP, Fila) não têm situação nem selo, e a coluna "código e motivo" não existe para nota em processamento. No celular, `cartao-nota` tem selo na primeira linha, e a regra de densidade diz que o cartão mostra os mesmos campos da linha. Contradição interna dos spines e lacuna de FR-19.
3. **Narrativa de UJ-1.** O PRD diz "Ela copia a chave, corrige e reenvia no emissor", a partir da fila. FR-20 não põe chave na linha. EXP Key Flows UJ-1 passo 3 resolve com a ficha e marca `[ASSUMPTION]`. Divergência declarada, mas muda o caminho do PRD: um passo a mais no momento mais frequente da fila.
4. **Ordem dos grupos da fila.** UJ-1: "A mais antiga ... aparece primeiro". FR-19: "agrupadas por empresa e ordenadas da mais antiga para a mais nova". EXP Campos por superfície: "Por empresa; dentro, da mais antiga". A ordem entre os grupos não está dita em nenhum spine.
5. **Busca pronta para digitar.** FR-23: "o usuário vê a fila de atenção com o campo de busca no topo, pronto para digitar". EXP só trata a tecla "/" (FR-13) e não diz se o campo vem com foco ao entrar, nem como isso fica no celular (teclado abrindo sozinho).
6. **SM-3 contra "sem número solto".** SM-3: "o número de rejeições em aberto no fim do dia fica visível". EXP "Números que batem" proíbe contador fora de uma lista e a Fila só tem contagem por grupo (Component Patterns, Grupo de empresa). Não há número total de pendências no topo da fila. Não é contradição de FR, mas a métrica pede um número que o spine evita.
7. **FR-10, pontuação e acento.** Consequências testáveis: nome sem diferença de acento e caixa, CNPJ ou CPF com ou sem pontuação. EXP Campo de busca só normaliza a chave. Acento aparece só na fala do UJ-2. CNPJ e CPF com pontuação não são citados.
8. **FR-10, janela da busca.** A busca não usa o período do Resumo (suposição de FR-10, A9). EXP não diz que o resultado ignora o período, nem mostra isso ao usuário.
9. **FR-7, valor nos totais.** "O valor em reais aparece nos totais se a API trouxer". EXP Total clicável não prevê o valor. Só Open Questions A7 cita "Resumo".
10. **FR-17, download com falha.** "Nenhum download termina em erro sem explicação." EXP trata o botão desabilitado. Não há estado para o clique que falha (por exemplo, o arquivo some entre a ficha e o clique).
11. **FR-21 e o selo.** O PRD trata "provável reenvio" como nota estimada ligada à rejeição. DES lista "provável reenvio" como sétima variante de `situacao-badge`, enquanto EXP Component Patterns diz que é "uma etiqueta à parte, nunca substitui a situação". Os dois spines divergem entre si sobre o que o selo é.
12. **Ocorrência e tom da cancelada.** FR-7 conta cancelamento como ocorrência por empresa. DES Colors diz que cancelada é "evento terminal e neutro, sem alarme". Não contradiz o PRD, mas o número de ocorrências do Resumo mistura itens que o visual trata com pesos opostos. Verificar se a Lista de ocorrências deixa isso legível.

## 3. Ideias qualitativas que ficaram de fora

1. **A fila responde a uma pergunta só: "o que ainda precisa de mim?"** (§4.5). O spine descreve a mecânica, mas não registra a intenção. Consequência prática: título e abertura da Fila, e o critério para decidir o que entra na tela inicial (corta o que não responde a essa pergunta).
2. **A meta do dia é esvaziar a fila** (§4.5) e **a sensação a evitar é a ansiedade de terminar o dia sem saber se ficou pendência** (§2.1). EXP UJ-1 usa a frase no clímax, mas nenhum princípio de tela a assume. Por exemplo: o rodapé da janela de 30 dias (FR-19) pode recriar exatamente essa ansiedade; o texto atual é neutro e não diz o que fazer com o que está fora da janela.
3. **Menos com certeza do que mais com estimativa** (§1). Princípio de produto que governa toda tela com dado inferido. EXP cobre o caso do provável reenvio, mas não escreve a regra geral (todo dado estimado ou datado é marcado como tal).
4. **O painel bom é aberto, responde e é fechado** (SM-C1). Anti-padrão: tempo de uso não é sucesso. Nenhum spine proíbe retenção, notificação, destaque de novidade ou qualquer recurso de engajamento. Falta no Do's and Don'ts.
5. **A ficha funciona como rastreio de encomenda: a linha do tempo vertical conta a história da nota** (§4.4). EXP e DES descrevem a linha do tempo como lista cronológica. A metáfora (estado atual em destaque, história abaixo, próximo passo conhecido ou ausente) não aparece.
6. **"A interface precisa deixar isso claro para que ninguém espere emitir, corrigir ou cancelar por ali"** (§4.6). Os spines só garantem a ausência de botões e o aviso na ficha de rejeitada em aberto. A intenção pede um sinal de expectativa fora dessa ficha (por exemplo, na Fila e na Entrada).
7. **Achar qualquer nota "em segundos", do jeito que o cliente fala dela** (§1, §4.3). Sem orçamento de interação (quantos toques da tela inicial até o DANFE) em nenhum spine. UJ-2 e UJ-3 têm clímax, mas não critério de tempo ou de passos.
8. **"Uma nota emitida entre as duas consultas quebraria a SM-1 sem erro de ninguém"** (addendum H). A regra "mesmo instante" está em EXP, mas a experiência de ver "1 nota" e a lista com 2 depois de atualizar parcialmente (falha na segunda chamada) só é tratada em "Erro de API". Falta dizer como a tela se comporta quando total e lista não puderam sair do mesmo instante.
9. **"A fila nunca zera"** (addendum H, P9): a intenção é que "dia limpo" seja alcançável. EXP deixa em Open Questions e não prevê texto ou saída enquanto P9 estiver aberta. Risco de a tela prometer "dia limpo" que o usuário nunca vê.
10. **CPF de destinatário pessoa física circula nas telas** (§6.2, §5 Dados pessoais). Risco declarado pelo PRD; os spines não registram nenhuma decisão de exibição (o que aparece em lista, o que só na ficha).
11. **Demonstração e "hoje" vazio** (addendum I): os dados terminam em 01/12/2026, então o padrão "hoje" do Resumo abre vazio. EXP trata "Período sem notas", mas não antecipa que a primeira impressão da demo é uma tela de zeros.
12. **Espaço que o painel ocupa: controle por CNPJ e visão consolidada** (addendum F). Diferencial de produto; nenhum spine o transforma em prioridade de tela (por exemplo, a visão consolidada ser o padrão visível, não uma opção).
13. **Ideias do brainstorm descartadas** (addendum G): semáforo por empresa, barrinhas de 30 dias, subtotal por dia, filtro por valor, "fechar o dia", papel Comercial. Corretamente fora da V1; só um registro: EXP não as menciona como não adotadas.

## 4. Fora de escopo de UX

- FR-3, parte de servidor (teste automatizado de isolamento, API chamada só pelo servidor, nunca sem lista de CNPJ).
- §5 sem cópia permanente, cache curto, troca de API por adaptador, dados sintéticos.
- §6 e §6.2 desempenho e volume (A8), exceto o ponto de carregamento acima.
- §9 métricas SM-2, SM-4, piloto, P5, P6, P8.
- P2, P3, P5, P7 (perguntas de produto sem efeito de tela).
- A4, A5, A6, A8, A9 (autenticação da API, origem da lista de empresas, limite de paginação, volume, janela máxima).
- Addendum A.2 (geração de DANFE a partir do XML), C (critério do provável reenvio), E (notas de arquitetura), I (lacunas do gerador).
- FR-12 e R2 no que toca a regra do dígito verificador (fica na implementação).

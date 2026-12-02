---
title: "Reconciliação: brainstorm x PRD e addendum"
created: 2026-12-02
insumo: _bmad-output/brainstorming/brainstorm-painel-nfe-saida-2026-12-02/ (brainstorm-intent.md, .memlog.md, brainstorm.html)
alvo: prd.md e addendum.md desta pasta (nenhum dos dois foi alterado)
---

# Reconciliação: brainstorm x PRD e addendum

## Método

Li o intent, o log completo (.memlog.md) e o texto do HTML do brainstorm, e comparei com o `prd.md` e o `addendum.md`. Procurei o que o brainstorm decidiu ou destacou (núcleo, chapéu vermelho, riscos, decisões de síntese, aceites por direção, perguntas abertas) e que o PRD ou o addendum perdeu sem registro. Não listei como lacuna o que está na seção G do addendum, o que o PRD declara fora de escopo (seção 7 e 8.2) nem o que foi decidido de forma explícita na sala de guerra (seção H do addendum, como a tela inicial única e a pergunta P1).

## O que já está coberto (conferido, sem lacuna)

- As quatro direções e seus aceites: fila (FR-19 a FR-22), busca e ficha (FR-10 a FR-18), resumo (FR-6 a FR-9), acesso (FR-1 a FR-5).
- Confiança no número como valor central (PRD seção 1, SM-1, FR-8 com mesmo instante de consulta).
- Ansiedade de fim de dia e fila zerada (UJ-1, descrição da seção 4.5, "dia limpo" em FR-22).
- Estado derivado "rejeição resolvida", provável reenvio e a contramétrica SM-C2 (FR-21, addendum C).
- Cenários do contrato real (addendum D) e perguntas à API (A1 a A12).
- Consulta ao vivo com cache curto, sem polling, download só autenticado, dica de correção fora.

## Lacunas

### 1. Nenhum requisito diz que o painel só consulta (princípio de interface)

**Insumo:** "Painel só consulta. Toda ação fiscal (emitir, corrigir, reenviar, cancelar) continua no emissor/ERP, e isso deve estar claro na interface." (intent, seção 3). No Reverse Brainstorming: "Falha: usuário acha que o painel emite ou cancela nota. Inverso: deixar claro que é consulta."

**Situação no PRD:** a seção 1 diz "a interface deixa isso claro" e a seção 7 lista "não emite, não corrige", mas nenhum FR traduz isso em comportamento testável. Nenhuma jornada mostra a fronteira na tela, e ninguém recebe a tarefa de desenhá-la.

**Onde entra:** novo FR na seção 4.4 (ficha) ou requisito transversal na seção 5, com consequência testável, por exemplo: na fila e na ficha de uma rejeição, um texto fixo informa que correção e reenvio são feitos no emissor, e não existe nenhum botão de ação fiscal. Hoje o texto "copia a chave, corrige e reenvia no emissor" só existe dentro da UJ-1.

**Gravidade:** alta. É o risco de produto que o brainstorm apontou duas vezes (Reverse e chapéu preto) e a UX não tem de onde derivá-lo.

### 2. Prioridade de corte e as duas dores que definem o núcleo se perderam

**Insumo:** One Feature Only: "achar uma nota e baixar o arquivo (segunda via), a dor mais frequente" e "lista de rejeições em aberto do dia por empresa, a dor de maior risco". Kill the Crown Jewel: consolidado, busca por destinatário e controle de acesso são núcleo; controle de acesso é "núcleo inegociável"; download é "importante, mas depende da API".

**Situação no PRD:** a seção 8.1 põe cinco blocos como "Dentro" sem ordem. Só o acesso é chamado de inegociável (seção 4.1). O addendum D diz o que vence em cada cenário da API, mas não diz o que cortar primeiro se o prazo apertar, nem que a V1 se apoia em duas dores (frequência de um lado, risco do outro). Quem montar os épicos não sabe a ordem de entrega nem o que sacrificar.

**Onde entra:** seção 8.1, com marcação de núcleo e de dependente de API, ou nota nova no addendum D com a ordem de corte. Pode alimentar o sequenciamento de épicos.

**Gravidade:** alta. O brainstorm gastou duas técnicas para decidir isso e a decisão não chegou ao documento que vai gerar os épicos.

### 3. Estado de busca e filtros na URL, e retorno após a sessão expirar

**Insumo:** "Busca e filtros ficam na URL e sobrevivem ao login" (intent, D2). Worst Possible Idea: "Sessão que expira no meio do atendimento e perde a busca. Inverso: filtro e busca guardados na URL, voltam depois do login."

**Situação no PRD:** FR-6 põe empresas e período do resumo na URL. FR-18 faz o link permanente da nota voltar para a ficha depois do login. Nada cobre a busca digitada, os filtros de situação da lista nem o retorno ao mesmo ponto depois de a sessão cair no meio de um atendimento.

**Onde entra:** consequência testável em FR-10 (a consulta da busca vai na URL) e em FR-8 (filtro da lista na URL), mais uma frase em FR-18 ou na seção 5 sobre retorno após novo login.

**Gravidade:** média. Incomoda o atendimento no dia a dia, que é quem mais cola link e perde sessão.

### 4. Razão da separação visual entre cancelada, denegada e rejeitada

**Insumo:** "Canceladas e denegadas com tratamento visual próprio, porque respondem perguntas diferentes (cancelamento é pedido da empresa, denegação é problema do destinatário)" (intent D3 e SCAMPER).

**Situação no PRD:** FR-7 exige visual próprio para canceladas e denegadas, sem o porquê. Sem a razão, o time de UX pode tratar tudo como "outro status" com cores diferentes. A diferença de significado também some: a rejeição pede ação do fiscal, a cancelada é decisão da empresa, a denegada é problema do destinatário e não pede ação do fiscal.

**Onde entra:** frase em FR-7 ou no glossário, junto de "Situação". Se R1 for confirmada (denegação deixou de existir em 2024), a razão da denegada ainda vale para notas antigas.

**Gravidade:** média. Princípio de interface de baixo custo que orienta o desenho.

### 5. Fato que justifica o núcleo: rejeição é rotina (17 de 175 na simulação)

**Insumo:** chapéu branco: "Em novembro, na simulação, 17 de 175 notas foram rejeitadas (quase 10%); se a realidade for parecida, rejeição é rotina e a fila de atenção é o coração." Está também na seção 1 do intent.

**Situação no PRD:** nenhum número aparece. A seção 1 diz que o fiscal "termina o dia sabendo que não ficou rejeição para trás" mas não explica por que a fila é o coração. A seção 6 diz "sem meta numérica", o que é verdade para o cliente, mas o dado do brainstorm não é meta, é premissa de dimensionamento e de prioridade.

**Onde entra:** seção 1 ou addendum B, marcado como [SUPOSIÇÃO] e como dado do gerador simulado, não do cliente. Ajuda a calibrar SM-3 e o limite de "em processamento" (A12).

**Gravidade:** média. Cuidado: é dado sintético, então precisa do rótulo para não virar afirmação sobre o negócio real.

### 6. Matriz e filiais agrupadas na visualização, não só no vínculo

**Insumo:** "CNPJs agrupados pela raiz (matriz e filiais)" na tela de admin (intent D4). Worst Possible Idea: "Filiais tratadas como empresas soltas. Inverso: agrupar CNPJs pela raiz para o grupo ver matriz e filiais juntas."

**Situação no PRD:** o glossário define Raiz e FR-2 aceita vincular por raiz, como [SUPOSIÇÃO]. Mas nenhum FR agrupa matriz e filiais no seletor de empresas, no resumo por empresa ou na fila. Pelo texto do PRD, a raiz serve só para facilitar o vínculo.

**Onde entra:** FR-5 (admin vê as empresas agrupadas por raiz) e, se o PO confirmar, FR-6 e FR-7 (seletor e quebra do resumo). Pode ser pergunta nova ao PO.

**Gravidade:** média para baixa. Afeta a leitura do resumo para grupos com muitas filiais.

### 7. E-mail do destinatário na ficha, para o caso "não recebi o XML"

**Insumo:** Empathy Map, "Ouve": "não recebi o XML". "O detalhe mostra o e-mail do destinatário se a API trouxer, para confirmar o envio (condicional)."

**Situação no PRD:** só a pergunta A7 menciona o e-mail do destinatário. FR-14 (dados principais) não o lista, nem como [SUPOSIÇÃO]. A necessidade que motivou a pergunta (confirmar para onde foi) ficou sem requisito. O envio de XML por e-mail está fora (seção 8.2); exibir o endereço não está.

**Onde entra:** FR-14, como suposição condicional a A7, com cuidado de dado pessoal (seção 5, "Dados pessoais").

**Gravidade:** baixa a média. Condicional à API e restrita a mostrar um dado.

### 8. Riscos a vigiar e demo antes da API real sem registro

**Insumo:** chapéu preto, dois riscos: "escopo crescer para gestão fiscal e virar ERP" e "depender de API ainda não compartilhada; mitigar com adaptador e lista de perguntas ao Grupo Skill já na próxima reunião". Restrição virada em ativo: o gerador serve de "demo para o Leandro antes da API real existir". Intent seção 6: "Risco a vigiar: escopo virar gestão fiscal/ERP".

**Situação no PRD:** o PRD não tem seção de riscos. A mitigação técnica (adaptador) está na seção 5 e no addendum E, e as perguntas à API estão na seção 10. Faltam o risco de deriva de escopo como item vigiado e a demo com a API simulada como marco de validação antes da API real (hoje o piloto na seção 9 pressupõe dado real).

**Onde entra:** subseção em 6 (Restrições) ou nova "Riscos", com os dois itens; demo como marco na seção 9.

**Gravidade:** baixa a média. Ajuda o planejamento, mas o conteúdo está disperso e não se perde nada técnico.

### 9. Princípio de alerta para a V2 (só rejeição sem reenvio, depois de um tempo)

**Insumo:** Cursed Genie: "Desejo 'nunca perder uma rejeição': o gênio dispara um alerta por rejeição para todos. Correção: só vira alerta a rejeição sem reenvio autorizado depois de um tempo."

**Situação no PRD:** a seção 8.2 diz "alertas por e-mail ou WhatsApp. V2", sem a regra que o brainstorm já havia achado. Alertas estão fora de escopo, mas a regra de disparo é decisão de síntese que a V2 reaproveitaria, e que reaproveita o limite de FR-19.

**Onde entra:** nota na seção 8.2 ou no addendum G.

**Gravidade:** baixa.

### 10. Contador ou auditor externo: o modelo já o atende, e isso não está dito

**Insumo:** papel "Contador/auditor externo: leitura de um CNPJ específico, sem ver as outras empresas" (intent seção 1, Role Playing).

**Situação no PRD:** a seção 2.2 deixa o contador fora como [SUPOSIÇÃO] e P3 pergunta ao PO. É decisão explícita, então não é lacuna de escopo. O que se perdeu é a observação de que o papel leitor mais um vínculo a uma única empresa já cobrem o caso, sem funcionalidade nova. Isso muda a pergunta P3: não é "construir ou não", é "convidar ou não".

**Onde entra:** frase em P3 ou na seção 2.2.

**Gravidade:** baixa.

## Resumo por gravidade

| # | Lacuna | Gravidade |
|---|---|---|
| 1 | Princípio "só consulta" sem requisito de interface | alta |
| 2 | Prioridade de corte e duas dores do núcleo | alta |
| 3 | Busca e filtros na URL, retorno após login | média |
| 4 | Razão da separação visual cancelada, denegada e rejeitada | média |
| 5 | Fato 17 de 175 que justifica a fila como coração | média |
| 6 | Matriz e filiais agrupadas na visualização | média para baixa |
| 7 | E-mail do destinatário na ficha | baixa a média |
| 8 | Riscos a vigiar e demo com a API simulada | baixa a média |
| 9 | Regra de disparo de alerta para a V2 | baixa |
| 10 | Leitor com um vínculo já atende o contador | baixa |

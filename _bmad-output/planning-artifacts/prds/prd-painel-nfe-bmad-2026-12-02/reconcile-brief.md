# Reconciliação: brief contra PRD

**Insumo:** `briefs/brief-painel-nfe-bmad-2026-12-02/` (`brief.md`, `addendum.md`, `.memlog.md`).
**Alvo:** `prds/prd-painel-nfe-bmad-2026-12-02/prd.md` e `addendum.md`. Nenhum arquivo do PRD foi alterado.
**Data:** 2026-12-02.

## Como ler

Cada lacuna traz o trecho do insumo, o que o PRD faz hoje, onde corrigir e a gravidade. Mudanças do PRD que têm justificativa escrita foram tratadas como decisão, não como lacuna (ver seção final).

Visão geral: o PRD cobriu bem os requisitos funcionais, os aceites D1 a D4, o fora de escopo, os cenários do contrato real e as perguntas técnicas. As perdas estão em quatro frentes: rótulo de suposição, riscos, uma capacidade que o cliente pediu e o comportamento no celular.

## Lacunas

### 1. Rótulo [SUPOSIÇÃO] perdido em acesso, papéis e tela de admin (alta)

**Insumo (brief, "A solução"):** "E a base que o multiusuário exige. O cliente pede que cada usuário veja os CNPJs aos quais tem acesso. **[SUPOSIÇÃO]** A restrição é aplicada pelo sistema, não pela tela. **[SUPOSIÇÃO]** Entrada só por convite, com papéis admin e leitor. **[SUPOSIÇÃO]** Uma tela de admin define quem vê qual CNPJ." O addendum do brief diz: "Tudo aqui é [SUPOSIÇÃO], exceto o §5".

**PRD hoje:** a seção 0 promete que "texto sem rótulo vem do caso enviado pelo cliente". Mesmo assim FR-1 (convite), FR-4 (desativar), FR-5 (apelido), o papel Administrador (2.1), os papéis admin e leitor (glossário) e a UJ-5 aparecem sem rótulo. A descrição de 4.1 chama a funcionalidade de "inegociável na V1". O que o cliente pediu foi só que cada usuário veja os CNPJs a que tem acesso. Convite, papéis, tela de admin e apelido são inferência. A lista de 11.3 também não os inclui.

**Onde entra:** marcar [SUPOSIÇÃO] em FR-1, FR-4, FR-5, no papel Administrador e nos papéis de sistema. Trocar "inegociável" por algo como "o cliente exige o isolamento; o desenho por convite, papéis e tela de admin é suposição (P2, P4)". Acrescentar essas linhas ao índice 11.3. Sem isso, o PO pode aprovar o PRD achando que convite e papéis foram pedidos por ele.

### 2. Acompanhamento de cancelamentos sem requisito próprio (alta)

**Insumo (brief, capacidade 4, texto do cliente):** "Acompanhamento de ocorrências. Cancelamentos e tentativas rejeitadas, com a ligação entre a rejeição e o reenvio autorizado". Problema 3: "Alguém precisa confirmar se uma nota foi cancelada". Problema 4: "ver em quais empresas houve ocorrências".

**PRD hoje:** o glossário define Ocorrência como "rejeição, cancelamento ou nota em processamento", mas a Fila de atenção (4.5) só lista rejeições em aberto e notas em processamento. Cancelamento aparece só como contagem no resumo (FR-7) e como evento na ficha (FR-15). Não há requisito que diga como o fiscal ou o responsável acompanha cancelamentos (ver os cancelamentos do dia por empresa, por exemplo). Esta é capacidade pedida pelo cliente, sem rótulo de suposição no brief.

**Onde entra:** em 4.2 ou 4.5, um FR dizendo que o total de canceladas abre a lista e que a quebra por empresa destaca cancelamentos. A alternativa é uma linha explícita na seção 7 ou 10 dizendo que, na V1, "acompanhar cancelamentos" se resolve pelo resumo e pela busca, e pedir ao PO que confirme. Hoje a decisão não está escrita.

### 3. Seção de riscos ausente (alta)

**Insumo (brief, "Dependências e riscos"):** três riscos nomeados. "Risco de valor. Sem arquivos e sem a ligação de reenvio, o painel ainda vale para situação e busca. A segunda via fica pela metade, e a fila passa a depender de estimativa." "Risco de escopo. O painel pode virar 'gestão fiscal' ou um ERP paralelo." "Risco de desempenho. O plano é consultar a API na hora, sem guardar cópia das notas. Volume e latência reais podem obrigar a rever essa abordagem."

**PRD hoje:** o PRD não tem seção de riscos. O risco de valor sobrevive só no addendum D (cenários). O de desempenho vira suposição em §5 e a pergunta A8. O de escopo sobrevive de forma indireta em §7 (Não objetivos), sem ser nomeado como risco nem trazer a razão: o brief diz que o fora de escopo existe para a V1 não virar gestão fiscal antes de provar valor no piloto.

**Onde entra:** nova seção "Riscos e dependências" no PRD (depois da 6 ou dentro dela), com os três riscos, o gatilho de cada um e a mitigação já decidida (cenários D, janela de 30 dias, cache curto). Gravidade alta porque é a seção que o PO e a arquitetura usam para decidir o que bloqueia.

### 4. Fila de atenção como tela inicial de todos, mas "só desktop" (média)

**Insumo (addendum do brief §2):** "Busca e detalhe funcionam no celular; **a visão por empresa e situação** pode ficar só no desktop." O brief dá à fila a função de tela inicial do fiscal e à busca a de tela inicial do atendimento.

**PRD hoje:** §5 diz "resumo e fila podem ser só desktop". O insumo só liberou o resumo (visão por empresa e situação). Ao mesmo tempo FR-23 faz da fila a tela inicial de todos os usuários, inclusive do atendimento, que no UJ-2 é quem tende a usar busca no celular. Resultado: quem abre o painel no celular cai numa tela que pode não funcionar. A ampliação para a fila não tem justificativa escrita.

**Onde entra:** corrigir §5 para só "resumo pode ser só desktop", ou justificar a fila no desktop e dizer o que o celular mostra de tela inicial (a busca, por exemplo). Ajustar FR-23.

### 5. Pergunta 14 do brief perdida: quando a documentação da API real chega (média)

**Insumo (brief, pergunta 14):** "Quando a documentação da API real fica disponível para o time?" O brief também afirma que a documentação "ainda não foi compartilhada".

**PRD hoje:** a seção 6 registra a restrição, mas a seção 10 tem A1 a A12 e nenhuma pergunta sobre prazo da documentação. O PRD marca A1, A2, A4 e A8 como bloqueantes da arquitetura, e o prazo do contrato real é justamente o que decide quando elas serão respondidas.

**Onde entra:** nova pergunta A13 (ou P10) na seção 10. Aproveitar para dizer quem responde cada bloco: o brief mandou as perguntas técnicas para a equipe técnica do Grupo Skill, e o PRD as lista sob "Sobre a API real" sem destinatário.

### 6. Fila e totais "em aberto" sem aviso de que dependem de estimativa em cenário degradado (média, parcialmente coberta)

**Insumo (addendum do brief §4 e brief "Risco de valor"):** "Arquivos, sem vínculo: Fila e totais 'em aberto' dependem da heurística de provável reenvio." "Sem a ligação de reenvio, a heurística aparece sempre como 'provável reenvio'."

**PRD hoje:** a tabela D do addendum e FR-21/FR-22 cobrem o cenário. O que não aparece é o efeito sobre a métrica SM-1 e sobre a vitória do piloto: se a API não trouxer o vínculo, "rejeição resolvida" nunca será contada e o total "resolvidas" do FR-7 fica zerado. A SM-3 ("a pendência cai ao longo do piloto") não diz como se mede nesse cenário.

**Onde entra:** uma nota em 9 (SM-1 e SM-3) dizendo como as métricas se comportam sem vínculo, ou um critério de piloto condicionado à resposta de A2.

### 7. Versões "V2" e "V3" atribuídas ao fora de escopo (média)

**Insumo (brief, "Visão"):** "O texto não define ordem nem prazo." O fora de escopo do brief e do addendum §3 não atribui versões. O brief diz que a evolução para outros documentos é inferência.

**PRD hoje:** §8.2 acrescenta "V2 e V3" a cada item ("NF-e de entrada... *V2 e V3.*", "Alertas... *V2.*", "Gráficos... *V3.*"). Isso cria uma ordem de roadmap que nem o cliente nem o brief deram, e o PRD a apresenta sem rótulo próprio (o rótulo [SUPOSIÇÃO: P7] está só no título da seção).

**Onde entra:** remover as marcas de versão, ou marcá-las como [SUPOSIÇÃO] e acrescentar uma pergunta ao PO sobre a ordem. A razão comum do fora de escopo (V1 como consulta e acompanhamento, sem virar gestão fiscal antes do piloto) também deveria abrir §8.2; hoje cada item traz uma razão curta e a comum se perdeu.

### 8. Plano de demo com a API simulada para o cliente (média)

**Insumo (addendum do brief §5):** "Plano: demo com a API simulada para o Leandro antes de a API real existir." O brief também traz o contrato simulado como base do trabalho.

**PRD hoje:** só a frase de §6 sobre dados sintéticos em "demos". Não existe a decisão de que a primeira entrega visível ao cliente roda sobre a simulada, nem o critério de aceite dessa demo. O PRD tampouco nomeia o cliente que valida.

**Onde entra:** seção 6 (Restrições) ou 9: "A primeira demo ao cliente roda sobre a API simulada. Critério: os totais de novembro do gerador (175, 153, 17, 2, 3) batem com as listas". Esses números do brief addendum §5 também não estão em lugar nenhum do PRD ou do addendum dele; serviriam como dado de teste do SM-1.

### 9. O convite não carrega os CNPJs já escolhidos (média)

**Insumo (addendum do brief D4):** "Entrada só por convite, com os CNPJs já escolhidos."

**PRD hoje:** FR-1 convida com "papel admin ou leitor" e FR-2 vincula depois. A UJ-5 faz os dois passos separados. FR-2 prevê o usuário sem vínculo, com aviso. Não é contradição grave, mas muda o fluxo: no insumo, ninguém entra sem acesso definido; no PRD, entra e vê tela vazia.

**Onde entra:** FR-1 ou FR-2, dizendo se o convite carrega os vínculos. Se a mudança foi proposital, registrar no addendum por quê.

### 10. "O painel só consulta, e a interface deixa isso claro" sem requisito de interface (baixa)

**Insumo (addendum do brief §2):** "Painel só consulta, e a interface deixa isso claro."

**PRD hoje:** está na Visão e em §7, mas nenhum FR ou consequência testável pede isso na tela (sem botão que sugira emitir ou reenviar; texto de apoio na fila dizendo que a correção é no emissor).

**Onde entra:** consequência testável em 4.5 ou nota de UX em §5.

### 11. Premissa "rejeição é rotina" e o número de ilustração (baixa)

**Insumo (brief, "O problema"):** "Rejeição é rotina. Na API simulada, 17 de 175 notas de novembro (quase 10%) saem rejeitadas, mas o número vem do gerador sintético e não diz nada sobre o volume real."

**PRD hoje:** a premissa que sustenta a fila como tela inicial não aparece, nem como suposição. A Visão afirma que o fiscal "termina o dia sabendo que não ficou rejeição para trás" sem a ressalva.

**Onde entra:** uma linha em §1 ou 11.3: "[SUPOSIÇÃO] rejeição é frequente a ponto de justificar uma fila própria; o volume real é desconhecido (A8)".

### 12. Estado de busca e filtros na URL só vale para o resumo (baixa)

**Insumo (addendum do brief D2 e D3):** "Busca e filtros ficam na URL e sobrevivem ao login." "Cada total abre a lista com o mesmo filtro, guardado na URL."

**PRD hoje:** FR-6 guarda empresas e período na URL e FR-18 cobre o link da nota. FR-8 (lista aberta a partir do total) e FR-10 (busca) não dizem que o filtro e o termo ficam na URL.

**Onde entra:** uma consequência testável em FR-8 e FR-10.

### 13. Situação "em destaque" na ficha (baixa, qualitativa)

**Insumo (addendum do brief D2):** "Detalhe com situação em destaque e linha do tempo de eventos."

**PRD hoje:** FR-14 lista a situação entre os dados principais, sem pedir destaque. O PRD já usa a metáfora do rastreio de encomenda, o que ajuda, mas o princípio "a situação é a primeira coisa que se lê" não virou requisito.

**Onde entra:** consequência testável em FR-14 ou nota na descrição de 4.4.

### 14. Agrupamento por raiz (matriz e filiais) só como atalho de vínculo (baixa)

**Insumo (addendum do brief D4):** "CNPJs agrupados pela raiz (matriz e filiais)" na tela de admin.

**PRD hoje:** a raiz está no glossário e em FR-2 como [SUPOSIÇÃO: vincular todas de uma raiz de uma vez]. O agrupamento visual na tela de admin não é dito.

**Onde entra:** FR-2 ou FR-5.

### 15. Contador ou auditor externo: detalhe de "leitura de um CNPJ só" (baixa)

**Insumo (brief, "Para quem"):** "Contador ou auditor externo com leitura de um CNPJ só."

**PRD hoje:** §2.2 só diz que o externo fica fora da V1 (P3) e perdeu a descrição de como ele usaria (um CNPJ). A informação ajuda o PO a responder P3 e a decidir se o modelo de vínculo precisa suportar terceiros.

**Onde entra:** §2.2 ou P3.

### 16. "Assistente de rejeição" e demais itens do fora de escopo do addendum (baixa)

**Insumo (addendum do brief §3):** "Marcar rejeição como 'tratada'; dica de correção por código; assistente de rejeição."

**PRD hoje:** §7 e §8.2 cobrem a dica de correção e a marcação como tratada, mas "assistente de rejeição" não aparece. Item menor, mas o brief o deixou explícito como fora.

**Onde entra:** §7 ou §8.2.

### 17. Piloto como condição para abrir a todos (baixa)

**Insumo (brief, critérios):** "Um piloto de duas semanas, com um fiscal e uma pessoa de atendimento, antecede a abertura para todos."

**PRD hoje:** §9 cita o piloto, mas só como moldura das métricas. Não aparece como condição de liberação nem na seção de escopo.

**Onde entra:** §8 ou §9: "A V1 só abre para todos os usuários depois do piloto e da resposta a P6".

### 18. Perguntas técnicas que "precisam de resposta antes do PRD" (baixa)

**Insumo (addendum do brief §6):** "Precisam de resposta antes do PRD."

**PRD hoje:** o PRD avança com todas em aberto, o que é coerente com o modo rápido registrado no `.memlog.md` do PRD, mas a seção 0 do PRD não diz que a ordem do brief foi invertida de propósito. O leitor vê A1 a A12 em aberto e o brief dizendo que isso devia ter vindo antes.

**Onde entra:** uma linha em §0 ou §6: "O PRD segue sem as respostas de A1 a A12; as suposições marcadas valem até elas chegarem."

## Contradições com justificativa no PRD (não contam como lacuna)

- **Tela inicial única** (brief: fila para o fiscal, busca para o atendimento): justificada na seção H do addendum do PRD e em FR-23, porque o sistema só conhece admin e leitor. P1 foi reescrita. Ressalva: a justificativa existe, mas a consequência para o celular não foi tratada (lacuna 4).
- **Janela de 30 dias da fila e saída por inutilização** (brief: fila sem limite de idade): justificadas em H ("fila que nunca zera") e na pergunta P9.
- **Período no horário de Brasília** (brief: "hoje" sem fuso): justificado em B e H, com a prova no código da simulada.
- **Provável reenvio em bloco "aguardando confirmação"** (brief: uma fila só): justificado em H.
- **Total e lista do mesmo instante** (FR-8): requisito novo, justificado em H.
- **Duas suposições retiradas** (chave com pontos e espaços; série, número, UF e CNPJ saem da chave): justificadas com evidência na seção A do addendum e em 11.1. Observação: o brief tratava a busca da chave formatada como suposição própria; o PRD a marca [CONFIRMADO] com base em um teste offline em chaves sintéticas, o que é coerente com a política de dados do projeto.
- **Fatos da API simulada além do contrato escrito** (série, valor, destinatário, `reenviadaComo` na listagem): registrados em B, com a ressalva de que não retiram A2 e A7.
- **Contramétricas SM-C1 e SM-C2, glossário, UJ-1 a UJ-5, R1 e R2, FR-12:** acréscimos do PRD, não perdas.

## Itens do insumo conferidos e cobertos (sem lacuna)

Quatro capacidades pedidas (resumo, busca, ficha, fila), campo único de busca com chave formatada, arquivos com estado explícito e motivo, link permanente, filtro por empresa no servidor, API só pelo backend, adaptador trocável, desativação de usuário, apelido curto, consulta ao vivo com cache curto, sem polling, download só autenticado, código e motivo sem dica de correção, métricas de sucesso (números batem, segunda via, rejeições em aberto, teste de isolamento), perguntas 1 a 13 do brief, fora de escopo (alertas, export, lote, gráficos, auditoria de download, marcar tratada, DANFE a partir do XML, portal do cliente, ação fiscal), cenários do contrato real, critério do provável reenvio.

## Nota sobre um erro no PRD, fora do insumo

O glossário (termo Ocorrência) remete a "P12" para o limite de processamento; a pergunta correta é A12. Observação lateral, sem relação com o brief.

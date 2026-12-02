---
title: "Product Brief: Painel de acompanhamento e consulta de NF-e emitida"
status: draft
created: 2026-12-02
updated: 2026-12-02
gate: 1
aprovador: PO do Grupo Skill
fontes:
  - docs/contexto/caso-painel-nfe.md
  - _bmad-output/brainstorming/brainstorm-painel-nfe-saida-2026-12-02/brainstorm-intent.md
  - docs/contexto/api-nfe-simulada.md
---

# Product Brief: Painel de acompanhamento e consulta de NF-e emitida

> **Rascunho para o gate 1.** Pedimos ao PO do Grupo Skill: confirmar o escopo da V1 e responder às perguntas do fim. Texto sem rótulo vem do caso enviado por Leandro, do Grupo Skill, em 24/11/2026. Tudo que não está nesse texto leva **[SUPOSIÇÃO]**, inclusive números da API simulada. O detalhe para o PRD está em `addendum.md`.

## Resumo executivo

O Grupo Skill emite NF-e de saída por vários CNPJs e quer um painel de gestão de documentos fiscais, multiempresa e multiusuário, que aproveite as APIs já desenvolvidas. A primeira versão cobre só NF-e de saída: o usuário acompanha a situação das emissões e identifica rápido quais foram rejeitadas e precisam de atenção.

**[SUPOSIÇÃO]** O painel só consulta. Emitir, corrigir, reenviar e cancelar continuam no emissor ou ERP. O texto do cliente fala apenas em acompanhar e consultar.

## O problema

O texto do cliente aponta quatro situações do dia a dia que o painel resolve:

1. O fiscal acompanha vários CNPJs e precisa consultar as emissões de todas as empresas autorizadas em uma tela.
2. Um cliente pede a segunda via de uma nota, e o pedido pode chegar sem o número dela.
3. Alguém precisa confirmar se uma nota foi cancelada.
4. O responsável quer revisar as emissões do dia e ver em quais empresas houve ocorrências.

**[SUPOSIÇÃO]** Hoje cada CNPJ é consultado um a um, no emissor ou no portal da SEFAZ. O cliente não descreve o processo atual.

**[SUPOSIÇÃO]** Rejeição é rotina. Na API simulada, 17 de 175 notas de novembro (quase 10%) saem rejeitadas, mas o número vem do gerador sintético e não diz nada sobre o volume real.

## A solução (V1)

As quatro capacidades pedidas pelo cliente:

1. **Visão por empresa ou consolidada.** O usuário escolhe o período e vê os totais por situação dos CNPJs a que tem acesso. Clicar num total abre a lista correspondente.
2. **Busca de documentos.** Por número, chave de acesso ou destinatário.
   - **[SUPOSIÇÃO]** Um único campo de busca, que consulta todos os CNPJs do usuário e aceita a chave com ou sem pontos e espaços.
3. **Detalhe da nota.** Dados principais, situação atual, eventos e download de XML e DANFE, se a API entregar os arquivos.
   - **[SUPOSIÇÃO]** Quando um arquivo não existe, o painel diz por quê (nota denegada não tem DANFE, por exemplo).
4. **Acompanhamento de ocorrências.** Cancelamentos e tentativas rejeitadas, com a ligação entre a rejeição e o reenvio autorizado, se for possível.
   - **[SUPOSIÇÃO]** Uma fila "precisa de atenção" como tela inicial do fiscal: rejeições sem reenvio autorizado e notas paradas em processamento, da mais antiga para a mais nova.
   - **[SUPOSIÇÃO]** Se a API não ligar a rejeição ao reenvio, o painel estima a ligação (mesma série e número, por exemplo) e sempre mostra como "provável reenvio".

E a base que o multiusuário exige. O cliente pede que cada usuário veja os CNPJs aos quais tem acesso.
- **[SUPOSIÇÃO]** A restrição é aplicada pelo sistema, não pela tela.
- **[SUPOSIÇÃO]** Entrada só por convite, com papéis admin e leitor.
- **[SUPOSIÇÃO]** Uma tela de admin define quem vê qual CNPJ.

## Para quem

- **Fiscal que acompanha vários CNPJs.** **[SUPOSIÇÃO]** Começa pelo que exige ação, em todas as empresas de uma vez.
- **Quem atende segunda via e confirmação de cancelamento.** O cliente descreve as situações, não a área. **[SUPOSIÇÃO]** Atendimento é uma área separada do fiscal e começa pela busca.
- **Responsável que revisa as emissões do dia.**
- **[SUPOSIÇÃO]** Contador ou auditor externo com leitura de um CNPJ só, e um admin que gerencia usuários e acessos.

## Critérios de sucesso

O cliente não deu metas. **[SUPOSIÇÃO]** Todos os critérios abaixo pedem validação do PO:

- Os números batem: o total no cartão é igual ao tamanho da lista aberta, e uma rejeição já resolvida por reenvio não conta como pendência. Nenhuma divergência durante o piloto.
- O tempo para atender uma segunda via cai em relação ao processo atual (linha de base a medir).
- A quantidade de rejeições em aberto no fim do dia fica visível e cai ao longo do piloto.
- Um teste automatizado prova que nenhum usuário vê nota de CNPJ não liberado para ele.
- Um piloto de duas semanas, com um fiscal e uma pessoa de atendimento, antecede a abertura para todos.

## Escopo

**Dentro da V1:** NF-e de saída, as quatro capacidades acima e o acesso por usuário e CNPJ.

**Fora da V1:** o cliente diz que a primeira versão é voltada só para NF-e de saída. **[SUPOSIÇÃO]** Também ficam fora:
- Qualquer ação fiscal.
- Alertas, export e download em lote.
- Gráficos e indicadores.
- Marcar rejeição como tratada.
- Portal do cliente final.

A lista completa está no addendum, §3.

## Dependências e riscos

O próprio cliente condiciona duas capacidades à API: o download de arquivos ("se as APIs disponibilizarem") e a ligação entre rejeição e reenvio ("se for possível"). **[SUPOSIÇÃO]** A documentação da API real ainda não foi compartilhada com o time. O trabalho segue sobre um contrato simulado e provisório (`docs/contexto/api-nfe-simulada.md`).

- **[SUPOSIÇÃO] Risco de valor.** Sem arquivos e sem a ligação de reenvio, o painel ainda vale para situação e busca. A segunda via fica pela metade, e a fila "precisa de atenção" passa a depender de estimativa.
- **[SUPOSIÇÃO] Risco de escopo.** O painel pode virar "gestão fiscal" ou um ERP paralelo.
- **[SUPOSIÇÃO] Risco de desempenho.** O plano é consultar a API na hora, sem guardar cópia das notas. Volume e latência reais podem obrigar a rever essa abordagem.

## Visão

**[SUPOSIÇÃO]** O cliente fala em "painel de gestão de documentos fiscais" e em "primeira versão". Isso indica que o painel cresce para outros documentos (NF-e de entrada, CT-e, NFC-e, NFS-e), mas o texto não define ordem nem prazo.

## Perguntas para o PO do Grupo Skill

**Produto**
1. A tela inicial deve mudar por papel? A proposta é a fila "precisa de atenção" para o fiscal e a busca para o atendimento. A alternativa é a visão por situação para todos.
2. Os papéis estão certos? A lista é fiscal, atendimento, responsável e admin.
3. Contador ou auditor externo usa o painel na V1?
4. Quem decide quais CNPJs cada usuário vê? Entrada só por convite atende?
5. Existe medida atual do tempo para atender uma segunda via?
6. Que resultado do piloto conta como sucesso?
7. O fora de escopo bate com a expectativa? Algum item, como alerta ou export, é obrigatório na V1?
8. Quem participa do piloto, e quando?

**API real** (a lista técnica completa está no addendum, §6)

9. A API devolve XML e DANFE?
10. A API liga a rejeição ao reenvio autorizado?
11. A API traz o código e o motivo da rejeição?
12. A lista de CNPJs vem da API, ou o painel mantém esse cadastro?
13. Qual o volume diário de notas?
14. Quando a documentação da API real fica disponível para o time?

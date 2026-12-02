---
title: "Addendum: Painel de acompanhamento e consulta de NF-e emitida"
status: draft
created: 2026-12-02
updated: 2026-12-02
---

# Addendum do brief

Detalhe que não cabe no brief, guardado para o PRD e a arquitetura. **Tudo aqui é [SUPOSIÇÃO], exceto o §5**, que registra fatos do contrato simulado. O resto vem do brainstorm interno de 02/12/2026 (`brainstorm-intent.md`), não do texto do cliente, e precisa da validação do PO antes de virar requisito.

## 1. Direções da V1 com critério de aceite

Detalhe para o PRD, não para aprovação no gate 1.

### D1. Fila "precisa de atenção"
- Lista rejeições sem reenvio autorizado e notas presas em "em processamento", por empresa.
- Ordena pela idade da pendência, da mais antiga para a mais nova, e não depende do período escolhido.
- Cada linha mostra empresa (apelido curto), série, número, UF, código e motivo da rejeição.
- Rejeição com reenvio autorizado sai da fila e vira "resolvida", com link para a nota autorizada.
- Fila vazia mostra "dia limpo".
- **Aceite:** uma rejeição com reenvio autorizado não aparece na fila; uma rejeição sem reenvio aparece com a sua idade.

### D2. Busca única e detalhe da nota
- Um campo só busca em todos os CNPJs do usuário: número, chave (com ou sem espaços e pontos), CNPJ ou CPF do destinatário, ou nome do destinatário.
- Resultados da emissão mais recente para a mais antiga, com valor e empresa emitente.
- Detalhe com situação em destaque e linha do tempo de eventos (envio, rejeição, reenvio, autorização, cancelamento com data, hora e protocolo). A nota rejeitada aponta para a reenviada, e a reenviada aponta de volta.
- Cada arquivo tem estado explícito: disponível, indisponível ou não se aplica. Botão desabilitado mostra o motivo. Copiar a chave com um clique.
- Cada nota tem link permanente (URL com a chave). Busca e filtros ficam na URL e sobrevivem ao login.
- **Aceite:** chave colada com pontos ou espaços encontra a nota; nenhum download devolve 404 sem explicação.

### D3. Resumo por situação
- Consolidado ou por empresa. Seletor de CNPJs com "todas as minhas" como padrão; some quando o usuário tem uma empresa só.
- Período padrão "hoje", com atalhos para ontem, 7 dias e mês.
- Cada total abre a lista com o mesmo filtro, guardado na URL.
- Rejeitadas divididas em "em aberto" e "resolvidas". Canceladas e denegadas com visual próprio.
- O resumo carrega primeiro e a lista vem paginada. A tela mostra "consultado às HH:MM" e um botão de atualizar.
- Sem gráficos. Valor em reais nos cartões só se a API trouxer o valor.
- **Aceite:** o número do cartão é igual ao tamanho da lista aberta ao clicar nele.

### D4. Acesso e fundação
- Filtro por CNPJ no servidor, a partir do vínculo usuário e empresa guardado no Supabase. Nunca confiar em parâmetro vindo do navegador.
- A API é chamada só pelo backend; a rota simulada não fica exposta em produção.
- Entrada só por convite, com os CNPJs já escolhidos. Sem autocadastro. Papéis admin e leitor, com desativação de usuário.
- Tela de admin para vincular usuário a CNPJs e dar apelido curto à empresa (a razão social aparece só no detalhe). CNPJs agrupados pela raiz (matriz e filiais).
- Adaptador entre painel e API, com a versão simulada e a real trocáveis por variável de ambiente. O gerador determinístico serve de base para teste e demo.
- **Aceite:** teste automatizado prova que o usuário não vê nota de CNPJ não vinculado.

## 2. Princípios de produto e arquitetura

- Consultar a API ao vivo, com cache curto e sem cópia permanente das notas, até que volume ou latência provem o contrário.
- Painel só consulta, e a interface deixa isso claro.
- Atualização sob demanda, sem polling agressivo.
- "Rejeição resolvida" sustenta a fila, os totais e a confiança no número. Sem a ligação entre rejeição e reenvio na API, a heurística (mesma série e número, ou mesmo destinatário e valor numa janela curta) aparece sempre como "provável reenvio".
- Download só para usuário autenticado.
- Busca e detalhe funcionam no celular; a visão por empresa e situação pode ficar só no desktop.
- Código e motivo da rejeição aparecem como vêm da SEFAZ, sem dica de correção.

## 3. Fora da V1, lista completa

- NF-e de entrada e manifestação; CT-e, NFC-e e NFS-e.
- Alertas por e-mail ou WhatsApp; resumo diário por e-mail.
- Export CSV ou Excel; download em lote.
- Indicadores e gráficos de rejeição; comparação com a média dos dias.
- Log de auditoria de download (LGPD).
- Marcar rejeição como "tratada"; dica de correção por código; assistente de rejeição.
- DANFE gerado a partir do XML; envio de XML por e-mail.
- Portal do cliente final.
- Qualquer ação fiscal no painel.

Racional comum: manter a V1 como consulta e acompanhamento e evitar que vire ferramenta de gestão fiscal antes de provar valor no piloto.

## 4. Cenários do contrato real

| A API real entrega | Efeito na V1 |
|---|---|
| Arquivos e vínculo de reenvio | Todas as direções completas |
| Arquivos, sem vínculo | Fila e totais "em aberto" dependem da heurística de provável reenvio |
| Vínculo, sem arquivos | Segunda via pela metade: o painel localiza, mas não entrega o arquivo |
| Nem arquivos nem vínculo | Ainda vale situação, busca, detalhe com eventos e controle de acesso |

O que vence em qualquer cenário: busca, detalhe com eventos, filtro por situação e controle de acesso.

## 5. Contrato simulado em uso

- Rotas `/empresas`, `/nfe`, `/nfe/resumo`, `/nfe/{chave}`, `/nfe/{chave}/xml` e `/nfe/{chave}/danfe`, sem login.
- Situações: autorizada, rejeitada, cancelada, denegada e em_processamento.
- Dados sintéticos: 3 empresas, 60 dias até 01/12/2026. Os totais de novembro (175 notas, 153 autorizadas, 17 rejeitadas, 2 canceladas, 3 denegadas) servem de demo e teste, não de estimativa de volume.
- Plano: demo com a API simulada para o Leandro antes de a API real existir.

## 6. Perguntas técnicas sobre a API real

As perguntas 9 a 14 do brief, mais as que pedem resposta da equipe técnica do Grupo Skill. Precisam de resposta antes do PRD.

1. A API devolve XML e DANFE?
2. A API devolve a ligação entre a rejeição e o reenvio autorizado (ou um campo equivalente a `reenviadaComo` na listagem)?
3. A API devolve código e motivo da rejeição (cStat e xMotivo)?
4. A autenticação usa um token do grupo ou um token por empresa?
5. A lista de CNPJs vem de uma rota de empresas, ou o painel mantém o cadastro?
6. Existem filtro por destinatário sem diferença de acento e caixa, e paginação de até 200 itens, como na API simulada?
7. A listagem traz o valor da nota e o e-mail do destinatário?
8. Qual o volume diário de notas e a latência esperada? Um consolidado de vários CNPJs em 60 dias exige cache?
9. Qual a janela máxima de consulta, em meses?
10. Em que fuso vem a data de emissão? Uma nota das 23h50 cai em qual dia?
11. Carta de correção e inutilização aparecem como eventos?
12. A partir de quanto tempo uma nota parada em "em processamento" vira ocorrência?

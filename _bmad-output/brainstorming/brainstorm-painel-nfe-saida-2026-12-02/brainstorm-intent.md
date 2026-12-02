---
topic: Painel de acompanhamento e consulta de NF-e emitida do Grupo Skill, multiempresa e multiusuário, V1 só NF-e de saída
goal: Direções de produto mais valiosas para a V1 e o que fica fora dela
source: _bmad-output/brainstorming/brainstorm-painel-nfe-saida-2026-12-02/.memlog.md
date: 2026-12-02
---

# Intenção: Painel NF-e de saída (V1)

## 1. Problema e usuários

Hoje cada CNPJ é consultado um a um, no emissor ou no portal da SEFAZ. Falta uma tela só para ver a situação das notas, achar uma nota e baixar o arquivo. Rejeição é rotina: na simulação de novembro, 17 de 175 notas (quase 10%) foram rejeitadas.

| Papel | Começa por | Precisa |
|---|---|---|
| Fiscal multi-CNPJ | Pendência (fila "precisa de atenção") | Ver o que exige ação em todos os CNPJs, sem abrir emissor por emissor |
| Atendimento | Busca | Resolver segunda via e "a nota saiu? foi cancelada?" sozinho |
| Gestor | Resumo por situação | Revisar o dia por empresa e situação |
| Contador/auditor externo | Busca ou lista | Leitura de um CNPJ específico, sem ver as outras empresas |
| Admin | Gestão de usuários | Vincular usuário a CNPJs, convidar e desativar |

Duas portas de entrada: o fiscal começa pela pendência, o atendimento pela busca (tela inicial por papel).

## 2. Direções da V1

### D1. Fila "precisa de atenção" (núcleo)
- Tela inicial lista rejeições sem reenvio autorizado e notas presas em "em processamento", por empresa.
- Ordenada pela idade da pendência (mais antiga primeiro) e independente de período.
- Linha mostra empresa (apelido curto), série, número, UF, código e motivo da rejeição.
- Rejeição com reenvio autorizado não entra (estado derivado "resolvida", com link para a nota autorizada).
- Fila vazia mostra estado de "dia limpo" (nenhuma rejeição em aberto).
- Aceite: rejeição com reenvio autorizado não aparece na fila; rejeição sem reenvio aparece com sua idade.

### D2. Busca única e detalhe da nota (núcleo)
- Um campo atravessa todos os CNPJs do usuário: número, chave (normalizada, com ou sem espaços e pontos), CNPJ/CPF ou nome do destinatário.
- Resultados ordenados por emissão mais recente, com valor e empresa emitente na linha.
- Detalhe com situação em destaque, linha do tempo de eventos (envio, rejeição, reenvio, autorização, cancelamento com data, hora e protocolo) e cadeia de reenvio nas duas pontas.
- Download de XML e DANFE com estado explícito por arquivo (disponível, indisponível, não se aplica); botão desabilitado com o motivo (ex.: denegada não tem DANFE). Copiar chave com um clique.
- Link permanente por nota (URL com a chave). Busca e filtros ficam na URL e sobrevivem ao login.
- Aceite: chave colada com pontos ou espaços encontra a nota; nenhum download devolve 404 seco.

### D3. Resumo por situação (núcleo)
- Consolidado ou por empresa; seletor multi-CNPJ com "todas as minhas" como padrão e seletor oculto se há uma só empresa.
- Período padrão "hoje", com atalhos ontem, 7 dias e mês.
- Cada total é clicável e abre a lista com o mesmo filtro, guardado na URL (totais e lista usam o mesmo filtro).
- Rejeitadas divididas em "em aberto" e "resolvidas". Canceladas e denegadas com tratamento visual próprio.
- Resumo carrega primeiro; lista paginada sob demanda. Mostra "consultado às HH:MM" e botão atualizar.
- Sem gráficos. Valores em reais nos cartões só se o contrato da API trouxer valor.
- Aceite: o número do cartão é igual ao tamanho da lista aberta ao clicar.

### D4. Acesso e fundação (inegociável)
- Filtro por CNPJ aplicado no servidor a partir do vínculo usuário x empresa (tabela no Supabase); nunca confiar em parâmetro do navegador.
- API chamada só pelo backend; a rota simulada não fica exposta em produção.
- Entrada só por convite com CNPJs escolhidos, sem autocadastro; papéis admin e leitor; desativação de usuário.
- Tela de admin para vincular usuário a CNPJs e definir apelido curto da empresa (razão social só no detalhe). CNPJs agrupados pela raiz (matriz e filiais).
- Adaptador entre painel e API, com implementação simulada e real trocáveis por variável de ambiente; o gerador determinístico serve de base de teste e demo.
- Aceite: teste automatizado prova que usuário não vê nota de CNPJ não vinculado.

## 3. Decisões e princípios

- Consultar a API ao vivo com cache curto, sem cópia permanente das notas, até que volume ou latência provem o contrário.
- Painel só consulta. Toda ação fiscal (emitir, corrigir, reenviar, cancelar) continua no emissor/ERP, e isso deve estar claro na interface.
- Controle de acesso no servidor, desde o primeiro dia.
- Atualização sob demanda, nunca por polling agressivo.
- "Rejeição resolvida" é a peça que sustenta fila, totais e confiança no número. Sem vínculo na API, usar heurística (mesma série e número, ou mesmo destinatário e valor em janela curta) marcada sempre como "provável reenvio".
- Download só para usuário autenticado.
- Responsivo para busca e detalhe no celular; a matriz pode ficar só no desktop.
- Código e motivo da rejeição exibidos crus; dica de correção fica fora.

## 4. Fora da V1

- NF-e de entrada e manifestação; CT-e, NFC-e, NFS-e.
- Alertas por e-mail ou WhatsApp; resumo diário por e-mail.
- Export CSV/Excel; download em lote.
- Indicadores e gráficos de rejeição; comparação com a média dos dias.
- Log de auditoria de download (LGPD).
- Marcar rejeição como "tratada"; dica de correção por código; assistente de rejeição.
- DANFE gerado a partir do XML; envio de XML por e-mail.
- Portal do cliente final.
- Qualquer ação fiscal no painel.

## 5. Dependências do contrato real e perguntas ao Grupo Skill

Resolver antes do PRD:
1. A API devolve XML e DANFE?
2. Devolve o vínculo rejeitada -> reenvio autorizado (ou "reenviadaComo" na listagem)?
3. Devolve código e motivo da rejeição (cStat, xMotivo)?
4. Autenticação: token do grupo ou por empresa?
5. Os CNPJs vêm de rota de empresas ou o painel mantém o cadastro?
6. Filtros de destinatário (sem acento e caixa) e paginação (máx. 200) existem como na simulada?
7. A lista traz valor e e-mail do destinatário?
8. Volume diário de notas e latência (consolidado de vários CNPJs em 60 dias precisa de cache?).
9. Janela máxima de consulta em meses.
10. Fuso da data de emissão (nota das 23h50 cai em qual dia?).
11. Carta de correção e inutilização entram como eventos? "Em processamento" parado há horas vira ocorrência?

Cenários: sem arquivos e sem vínculo, o painel ainda vale como situação e busca, mas a segunda via cai pela metade. O que vence em qualquer cenário: busca, detalhe com eventos, filtro por situação e controle de acesso.

## 6. Métricas e piloto

- Piloto de duas semanas com um fiscal e uma pessoa de atendimento antes de abrir para todos.
- Demo com a API simulada para o Leandro antes da API real existir.
- Métricas: tempo para atender uma segunda via; quantidade de rejeições em aberto no fim do dia.
- Confiança: nenhum total divergente da lista durante o piloto.
- Risco a vigiar: escopo virar "gestão fiscal"/ERP.

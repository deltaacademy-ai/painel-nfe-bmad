---
title: "Addendum do PRD: Painel de NF-e emitida"
created: 2026-12-02
updated: 2026-12-02
---

# Addendum do PRD

Material que sustenta o PRD mas não cabe nele: evidências, detalhes técnicos para a arquitetura e alternativas descartadas.

## A. Evidências dos testes com o MCP `fiscal-brasil`

**Ferramenta:** `mcp-fiscal-brasil` 0.5.1 (repositório DeHor-Labs/mcp-fiscal-brasil, licença MIT), configurado no `.mcp.json` do projeto como `uvx mcp-fiscal-brasil`. Os testes usaram só funções offline. Nenhuma chave foi enviada a serviço externo.

**Insumo:** chaves sintéticas tiradas da API simulada rodando localmente (`GET /api/simulada/v1/nfe?situacao=rejeitada&porPagina=1`).

### A.1 Validação de chave (`validar_chave_nfe`)

| Caso | Entrada | Resultado |
|---|---|---|
| Chave limpa | `28261277888999000181550010000011221597396560` | válida; UF SE, emissão 12/26, CNPJ `77888999000181`, modelo 55, série 001, número 000001122 |
| Com pontos e espaços | `2826.1277.8889 9900 0181 5500 1000 0011 2215 9739 6560` | válida; mesmos campos |
| Dígito verificador errado | último dígito trocado de 0 para 1 | inválida |
| CNPJ alfanumérico | letra `A` na 15ª posição | inválida, sem chave formatada |

**Leitura:**
- Normalizar a chave e conferir o dígito no próprio painel funciona. Isso retira a suposição de FR-11.
- Série, número, UF do emitente e CNPJ do emitente saem da chave. Isso retira a suposição de FR-14 e FR-20.
- Ressalva sobre a UF: o gerador da simulada fixa `cUF = "28"` em toda chave (`lib/nfe-simulada/dados.ts:122`), embora as empresas sejam de SE, SP e BA. O validador leu "SE" corretamente; o dado é que está errado. Na NF-e real a UF da chave é a do emitente, então a regra se mantém. Correção do gerador fica como tarefa separada (seção I).
- O validador descarta tudo que não é dígito antes de validar (`"".join(c for c in chave if c.isdigit())` em `nfe/tools.py`). Por isso não aceita chave com CNPJ alfanumérico. O painel não pode copiar essa regra: daí FR-12 e a pergunta R2.

### A.2 DANFE a partir do XML (`gerar_danfe`)

- **Insumo:** XML da nota denegada `28261111222333000181550010000011081501602110`, que tem XML e não tem DANFE na API simulada.
- **Resultado:** `DanfeGenerationError`. O XML não contém o namespace `http://www.portalfiscal.inf.br/nfe`.
- **Leitura:** o XML simulado é mínimo (só `nNF`, `serie`, CNPJs e `vNF`) e não serve para testar a geração. A suposição de FR-17 continua valendo até o XML real chegar.

## B. Fatos observados na API simulada

O contrato escrito não documenta todos os campos da listagem. Uma chamada real a `GET /nfe` devolveu, por item:

- `chave`
- `numero`
- `serie`
- `cnpjEmitente`
- `destinatario.documento`
- `destinatario.nome`
- `valorTotal`
- `dataEmissao` (ISO, em UTC)
- `situacao`
- `arquivos.xml`
- `arquivos.danfe`
- `reenviadaComo` (na rejeitada com reenvio) e `reenvioDe` (no reenvio)

Outros comportamentos do código que pesam nos requisitos:

- **Filtro de CNPJ vazio devolve tudo.** Parâmetro `cnpj` vazio ou só com caracteres não numéricos é descartado (`http.ts:8`) e a listagem volta sem filtro, com notas das três empresas (`consulta.ts:41`). Daí a consequência nova do FR-3.
- **Eventos sem protocolo.** O evento tem `tipo`, `dataHora`, `codigo` e `descricao` (`dados.ts:25-30`). Daí a pergunta A13.
- **Resumo sem quebra por empresa e sem valor.** Para FR-7 o painel precisa contar a partir da listagem ou chamar o resumo uma vez por empresa. Pesa na pergunta A8.
- **Data de emissão em UTC.** A data vem como `2026-12-01T14:05:00Z`. O filtro `de`/`ate` corta pela data UTC (`dataEmissao.slice(0, 10)` em `lib/nfe-simulada/consulta.ts:30`). Uma nota emitida às 22h em Brasília cai no dia seguinte do filtro. O FR-6 exige período no horário de Brasília, então o painel ajusta a consulta (pergunta A10).
- **Resumo sem rejeição em aberto.** O `GET /nfe/resumo` devolve só `total` e `porSituacao`. Não separa rejeição em aberto de resolvida. Para o FR-7, o painel lista as rejeitadas do período e confere o vínculo de cada uma. Como total e lista vêm de chamadas diferentes, o FR-8 exige que os dois saiam do mesmo instante de consulta. Ver seção H.

Tudo isso vale só para o contrato simulado. Não retira as suposições A2 e A7 sobre a API real, que continuam em aberto por decisão do Hugo nesta etapa. Vale registrar esses campos e comportamentos na próxima versão do contrato em `docs/contexto/api-nfe-simulada.md`.

## C. Critério do provável reenvio (FR-21)

Quando a API não informa o vínculo, o brainstorm propôs considerar provável reenvio uma nota autorizada da mesma empresa que atenda a uma destas condições:

- mesma série e número da rejeitada;
- mesmo destinatário e mesmo valor, emitida pouco depois da rejeição (janela a definir).

O provável reenvio nunca conta como rejeição resolvida (SM-C2). O critério é ponto de partida para a arquitetura, não requisito fechado.

## D. Cenários do contrato real

| A API real entrega | Efeito na V1 |
|---|---|
| Arquivos e vínculo | Todas as funcionalidades completas |
| Arquivos, sem vínculo | Fila e totais "em aberto" dependem do provável reenvio |
| Vínculo, sem arquivos | Segunda via pela metade: acha a nota, não entrega o arquivo |
| Nem um nem outro | Continuam valendo situação, busca, ficha com eventos e isolamento |

Em qualquer cenário entram busca, ficha com eventos, filtro por situação e isolamento entre empresas.

## E. Notas para a arquitetura

Vindas do brief e do brainstorm, sem decisão de arquitetura tomada:

- A tabela de vínculo usuário e empresa fica no Supabase, e o filtro por empresa é aplicado no servidor antes de chamar a API.
- A API de notas é chamada só pelo backend. A rota simulada não fica exposta em produção.
- Um adaptador troca a API simulada pela real por variável de ambiente.
- O gerador determinístico da API simulada serve de base para testes e demo.
- Para marcar "resolvida" na lista, ou a API traz o vínculo na listagem, ou o painel busca a ficha só das rejeitadas.
- O template de autenticação do Supabase vem com cadastro aberto, que precisa ser desligado (FR-1).

## F. Pesquisa de mercado (resumo)

Fontes secundárias, levantadas em 2026-12-02. As afirmações regulatórias precisam ser confirmadas no MOC e no Portal da NF-e.

**Comparáveis:**
- Qive, SIEG, Omie, Bling e NFe.io resolvem busca por chave, filtro por período e download de XML e DANFE, inclusive em lote.
- Nenhuma fonte encontrada documenta controle de acesso por CNPJ nem visão consolidada de vários CNPJs. É o espaço que o painel ocupa.

**Fatos regulatórios:**
- A denegação foi eliminada para o modelo 55 em 2024 (NT 2024.001, Ajuste SINIEF 43/2023) e virou rejeição. Ver R1.
- O CNPJ alfanumérico mantém a chave em 44 posições, com letras na parte do CNPJ e mudança no cálculo do dígito. Ver R2.
- O prazo de cancelamento varia por UF; a regra geral é 24 horas. O painel não cancela, então isso só pesa na explicação de eventos.

## G. Ideias do brainstorm não adotadas na V1

As ideias abaixo não aparecem no brief nem como escopo nem como fora de escopo. Ficam registradas para revisão:

- semáforo por empresa;
- barrinhas de 30 dias;
- subtotal por dia;
- filtro por valor;
- botão "fechar o dia";
- "voos atrasados" (nota em processamento há mais de X minutos), que virou o limite de FR-19;
- papel Comercial ("a nota do cliente X saiu?").

## H. Sala de guerra (elicitação, 2026-12-02)

Elicitação avançada com John (PM), Sally (UX) e Winston (arquiteto) sobre o rascunho. Mudanças aceitas pelo Hugo:

- **Fila que nunca zera.** Sem "marcar como tratada", uma rejeição abandonada ficaria na fila para sempre e o "dia limpo" nunca chegaria. Daí a janela de 30 dias, a saída por inutilização e a pergunta P9.
- **Total e lista divergentes por construção.** Saem de chamadas diferentes. Uma nota emitida entre as duas quebraria a SM-1 sem erro de ninguém.
- **"Hoje" em UTC.** Confirmado no código da simulada.
- **Tela inicial por papel sem papel no sistema.** O sistema só conhece admin e leitor. Tela única e P1 reescrita.
- **Provável reenvio como ruído.** Fica na fila, em bloco separado, sem contar como resolvido.

## I. Lacunas do gerador da API simulada para teste e demo

A conferência contra o código (`reconcile-api.md`) mostrou cenários que o PRD exige e que os dados simulados não exercitam. Ficam como tarefa separada no gerador, fora do PRD:

- UF fixa em 28 em toda chave (`dados.ts:122`), apesar de empresas em SE, SP e BA.
- Nota em processamento só no último dia e com chance de 2%; nos dados atuais não aparece nenhuma. FR-19 e A12 não são exercitáveis.
- Nenhum caso de provável reenvio: todo reenvio vem com vínculo. FR-21 sem vínculo não é exercitável.
- Nenhuma nota emitida entre 21h e 23h59 de Brasília, o horário que cruza o dia em UTC. FR-6 sem caso de teste.
- Os dados terminam em 01/12/2026, então o período padrão "hoje" volta vazio a partir de 02/12.

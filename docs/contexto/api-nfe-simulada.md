# API de NF-e simulada (contrato provisório)

> A API real de NF-e é do Grupo Skill e ainda não foi compartilhada. Esta API simulada faz o papel dela enquanto o contrato real não chega. Quando chegar, o contrato real substitui este arquivo e o módulo `lib/nfe-simulada/`. Tudo aqui é provisório.

Roda dentro do próprio app, em `/api/simulada/v1`, sem login. Os dados são sintéticos: 3 empresas, 60 dias de notas de saída até 01/12/2026, CNPJ e chave de acesso com dígito verificador válido e sem nenhum dado real. O gerador é determinístico, então a mesma chamada devolve sempre o mesmo resultado.

A API simulada não controla acesso por usuário. Ela devolve as notas de qualquer CNPJ pedido. Decidir quem vê qual CNPJ é trabalho do painel.

## Situações

`autorizada`, `rejeitada`, `cancelada`, `denegada` e `em_processamento`.

## Rotas

| Rota | O que devolve |
|---|---|
| `GET /empresas` | As 3 empresas: `cnpj`, `razaoSocial`, `uf` |
| `GET /nfe` | Lista paginada de notas, sem eventos: `total`, `pagina`, `porPagina`, `itens` |
| `GET /nfe/resumo` | Totais por situação: `total`, `porSituacao` |
| `GET /nfe/{chave}` | Nota completa, com `eventos`, `arquivos` e, quando houver, `reenvioDe` ou `reenviadaComo` |
| `GET /nfe/{chave}/xml` | O XML (simulado). 404 quando `arquivos.xml` é falso |
| `GET /nfe/{chave}/danfe` | O DANFE (texto simulado no lugar do PDF). 404 quando `arquivos.danfe` é falso |

Filtros de `GET /nfe` e `GET /nfe/resumo`:

| Parâmetro | Exemplo | Observação |
|---|---|---|
| `cnpj` | `cnpj=11222333000181` | Repetível ou separado por vírgula |
| `de`, `ate` | `de=2026-11-01&ate=2026-11-30` | Data de emissão, `AAAA-MM-DD`, inclusiva |
| `situacao` | `situacao=rejeitada` | Uma das situações acima |
| `numero` | `numero=1042` | Número da nota |
| `chave` | `chave=2826...` | Chave de acesso, 44 dígitos |
| `destinatario` | `destinatario=industria teste` | Nome (sem diferença de acento e caixa) ou documento |
| `pagina`, `porPagina` | `pagina=2&porPagina=20` | `porPagina` vai de 1 a 200, padrão 50 |

Parâmetro inválido devolve 400 com `{ "erro": "..." }`.

## Cenários que os dados cobrem

- **Rejeição com reenvio autorizado:** a rejeitada aponta pra nova em `reenviadaComo`, e a nova aponta de volta em `reenvioDe`.
- **Rejeição sem reenvio:** a rejeitada fica sem `reenviadaComo`.
- **Arquivo indisponível:** nota autorizada com `arquivos.danfe` falso (a pergunta aberta "a API devolve XML e DANFE?").
- **Denegada:** tem XML, mas não tem DANFE.
- **Em processamento:** aparece só no último dia.

## Exemplo

```bash
curl "http://localhost:3000/api/simulada/v1/nfe/resumo?de=2026-11-01&ate=2026-11-30"
# {"total":175,"porSituacao":{"autorizada":153,"rejeitada":17,"cancelada":2,"denegada":3,"em_processamento":0}}
```

## O que trocar quando o contrato real chegar

1. Este arquivo, pelo contrato real (endpoints, campos, autenticação e o que devolve arquivo).
2. O módulo `lib/nfe-simulada/`, por um cliente da API real. As rotas em `app/api/simulada/` podem continuar como ambiente de teste.
3. As perguntas abertas do PRD que dependiam da API.

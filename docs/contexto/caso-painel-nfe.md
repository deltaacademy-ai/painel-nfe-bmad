# Caso de uso: painel de acompanhamento e consulta de NF-e emitida

> Texto do Leandro (Grupo Skill), enviado no grupo C040 em 24/11/2026. Copiado sem edição; é a entrada da fase de análise.


Painel de acompanhamento e consulta de NF-e emitida 

Criar um painel de gestão de documentos fiscais, multiempresa e multiusuário, aproveitando as APIs já desenvolvidas. 

A primeira versão seria voltada para NF-e de saída, permitindo ao usuário acompanhar a situação das emissões e identificar rapidamente quais foram rejeitadas e precisam de atenção. 

Como o painel funcionaria? 

Visão por empresa ou consolidada. O usuário seleciona o período e acompanha as emissões dos CNPJs aos quais tem acesso. Pode clicar nos totais por situação para abrir a lista correspondente. 

Busca de documentos. O usuário localiza uma NF-e por número ou chave de acesso. Pode buscar também pelo destinatário, o que ajudaria quando chega um pedido de segunda via sem o número da nota. 

Detalhe da nota. Ao abrir o documento, o usuário consulta os dados principais, a situação atual e os eventos disponíveis. Se as APIs disponibilizarem os arquivos, pode baixar o XML e o DANFE na mesma tela. 

Acompanhamento de ocorrências. O painel mostra cancelamentos e tentativas rejeitadas. Se for possível relacionar uma rejeição ao reenvio que foi autorizado, ficando claro se aquele documento seguiu para autorização ou não. 

 

O  valor 

Situação do dia a dia 

O que o painel resolve 

O Fiscal acompanha vários CNPJs 

Consulta as emissões de todas as empresas autorizadas em uma tela. 

Um cliente pede a segunda via de uma nota 

Localiza o documento e baixa o arquivo, se disponível. 

Alguém precisa confirmar se uma nota foi cancelada 

Consulta a situação e o evento no detalhe da nota. 

O responsável quer revisar as emissões do dia 

Filtra o período e identifica em quais empresas houve ocorrências. 

 ```

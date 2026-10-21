# Como contribuir com o levantamento

Use **Contribuir com o mapa** ou **Informar ou corrigir software** na ficha de um município. O formulário abre uma issue neste repositório; é necessário entrar no GitHub. A publicação da informação depende de revisão e incorporação à `main`.

Também é possível propor uma alteração em `data/levantamentos.json` por pull request.

## Registrar uma evidência

Cada item de `registros` documenta um software, órgão e escopo de uso em um município. Um município pode ter vários itens, inclusive para diferentes órgãos ou sistemas simultâneos. Use o código IBGE de sete dígitos disponível na ficha e em `data/municipios.json`.

Campos obrigatórios:

| Campo | Conteúdo |
| --- | --- |
| `municipio_ibge` | Código IBGE como string, por exemplo `"3303302"`. |
| `software` | Nome do produto, com grafia consistente (`e-Cidade`, `e-CIGA` etc.). Não confundir produto com fornecedor. |
| `orgao` | Órgão que utiliza o sistema. |
| `escopo` | Áreas ou módulos documentados pela fonte. |
| `situacao` | `evidencia` ou `indicio`, conforme critérios abaixo. |
| `data_fonte` | Data da publicação em `AAAA-MM-DD`, ou `null` se não informada. |
| `consultado_em` | Data real da consulta, em `AAAA-MM-DD`. |
| `fontes` | Lista de objetos com `titulo` e `url` pública HTTP(S). |
| `observacoes` | Resumo próprio da evidência, seu contexto e limitações. |

Prefira páginas institucionais, serviços municipais, contratos e diários oficiais. Uma licitação de implantação, uma apresentação ou uma notícia antiga não bastam para confirmar uso atual. Não registre credenciais nem dados pessoais; a investigação deve se limitar a fontes públicas, sem tentativa de acesso a sistemas restritos.

## Situação do levantamento

- **Com evidência (`evidencia`):** a fonte descreve uso ou disponibiliza o sistema identificado. Registre exatamente o órgão e o escopo demonstrados. Isso não garante continuidade futura ou uso por toda a prefeitura. Se a consulta foi por conteúdo indexado e houve falha no acesso direto, documente essa limitação.
- **A confirmar (`indicio`):** anúncio, intenção de implantação, menção histórica ou evidência insuficiente. Não entra na contagem de presença do e-Cidade.
- **Não pesquisado:** calculado automaticamente quando não há registro do município. Não crie um item para esta situação e não deduza que o município não usa e-Cidade.

Ao descobrir troca de software, revise o registro e preserve a referência histórica nas observações com a data e fonte da substituição. Não mantenha uma implantação encerrada como evidência de uso atual. Revalide registros antigos periodicamente.

## Verificar antes de propor

Execute `npm test` com Node.js 18 ou superior. Confira também a ficha do município e os filtros no navegador, servindo a raiz com `npm run serve`. Não abra o HTML com `file://`, pois a página carrega os arquivos JSON por HTTP.

Os dados são uma pesquisa inicial. Novos registros devem ampliar o conhecimento documentado, sem apresentar o levantamento como completo.

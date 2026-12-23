# modulos-ecidade
Observatório dos softwares de gestão utilizados pelos municípios brasileiros: [abrir a página](https://e-cidade.github.io/modulos-ecidade/).

Procura a lista de módulos do e-Cidade? Veja o [catálogo de módulos](https://github.com/e-cidade/base-conhecimento/blob/main/modulos/README.md).

## Observatório de softwares de gestão municipal

A raiz do repositório contém uma página estática para mapear os sistemas utilizados pelos municípios brasileiros, com foco na presença do **e-Cidade**.

- Base territorial completa da [API de Localidades do IBGE](https://servicodados.ibge.gov.br/api/docs/localidades): 5.571 entradas nas 27 UFs, consultadas em 21/10/2026. Inclui Brasília e Fernando de Noronha como unidades equivalentes.
- Busca por nome sem distinção de acentos ou código IBGE, seleção de estado e filtros por software e situação do levantamento.
- Fichas com órgão, escopo, fontes e datas de consulta; suporte a vários softwares por município.
- Exportação CSV de todos os municípios filtrados, com uma linha por registro de software; cada linha preserva sua situação e fontes. A ficha e o CSV incluem todos os registros do município selecionado, inclusive sistemas adicionais aos do filtro.
- Contribuições por formulário de issue no GitHub, sujeitas a revisão antes de publicação.

O levantamento inicial documenta **cinco municípios com evidências públicas do e-Cidade**, além de uma menção histórica a confirmar. As demais entradas estão como **não pesquisadas**. A lista territorial é completa; a identificação dos softwares está em construção. Ausência de levantamento não significa ausência do e-Cidade. As fontes e limitações individuais ficam em [`data/levantamentos.json`](data/levantamentos.json).

### Executar e verificar

Sem dependências de instalação ou etapa de build. Requer Python 3 para servir a página e Node.js 18+ para os testes:

```sh
npm run serve
# Abrir http://localhost:8080
```

```sh
npm test
```

### GitHub Pages

Publique a branch `main`, pasta **`/ (root)`**, em **Settings → Pages → Build and deployment → Deploy from a branch**. O arquivo `index.html` é a entrada e `.nojekyll` dispensa processamento pelo Jekyll. Se a configuração existente usa um workflow próprio, publique a raiz como artefato estático, incluindo `assets/` e `data/`.

Todos os caminhos internos são relativos para funcionar no subdiretório do projeto no GitHub Pages. Não há backend nem escrita direta pelo site; as contribuições são incorporadas por revisão no GitHub. Alterações locais só são publicadas depois de enviadas à `main`.

### Atualizar os dados

Veja [CONTRIBUTING.md](CONTRIBUTING.md) para incluir e revisar registros de software. A base territorial fica separada dos levantamentos. Para atualizar somente a lista do IBGE:

```sh
npm run update:municipios
```

O script exige 27 UFs, códigos únicos e pelo menos 5.571 entradas; recusa remoções de códigos e preserva os levantamentos. Uma alteração territorial que remova códigos exige revisão manual. O diretório funciona com uma cópia versionada dos dados, sem consultar serviços externos durante a navegação.

# Catálogo de módulos do e-Cidade

O catálogo agora é mantido na [Base de Conhecimento e-Cidade](https://github.com/e-cidade/base-conhecimento/blob/main/modulos/README.md).

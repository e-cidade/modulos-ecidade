# modulos-ecidade
Lista dos módulos implementados no e-cidade.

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

O e-Cidade reúne módulos e recursos para apoiar a gestão pública municipal. Este catálogo apresenta **69 módulos e conjuntos funcionais**, organizados em nove áreas, com uma breve descrição de suas finalidades.

Funcionalidades relacionadas são apresentadas em conjunto, como ISSQN/NFS-e, Contratos/Acordos e Agenda/Contatos. A disponibilidade e a abrangência de cada recurso dependem da versão, da configuração e da implantação adotadas. Integrações com órgãos externos dependem das respectivas configurações e homologações.

## Índice

- Financeiro e prestação de contas (9)
- Compras, contratos e suprimentos (5)
- Recursos Humanos e Pessoal (6)
- Saúde (8)
- Educação (6)
- Tributação e arrecadação (9)
- Patrimônio e infraestrutura (6)
- Atendimento e serviços ao cidadão (10)
- Configuração, administração e recursos transversais (10)

## Financeiro e prestação de contas

| Módulo / conjunto funcional | Finalidade |
| --- | --- |
| Contabilidade | Escrituração, lançamentos, contas e demonstrativos. |
| Empenho e execução orçamentária | Empenhos, liquidações e ciclo da despesa. |
| Tesouraria (Caixa) | Contas, movimentações, pagamentos e conciliação. |
| Planejamento e Orçamento | PPA, LDO, LOA e dotações orçamentárias. |
| Custos | Apuração e critérios de rateio de custos. |
| Controle Interno | Rotinas e relatórios de controle interno. |
| STN / SICONFI e relatórios fiscais | Rotinas de prestação de contas, integração e relatórios fiscais. |
| TCE/MG / SICOM | Arquivos e relatórios de prestação de contas para Minas Gerais. |
| EFD-Reinf | Eventos e rotinas de escrituração de retenções. |

## Compras, contratos e suprimentos

| Módulo / conjunto funcional | Finalidade |
| --- | --- |
| Compras | Solicitações e processos de aquisição. |
| Licitações | Processos licitatórios, documentos e integração com PNCP. |
| Contratos e acordos | Contratos, aditamentos e acompanhamento de acordos. |
| Material / Almoxarifado | Estoque, movimentações e requisições de materiais. |
| Cadastro de fornecedores e materiais | Cadastros de apoio às compras. |

## Recursos Humanos e Pessoal

| Módulo / conjunto funcional | Finalidade |
| --- | --- |
| Pessoal e Folha de Pagamento | Servidores, cálculos de folha e rotinas de pessoal. |
| Recursos Humanos | Cargos, lotações e rotinas de gestão de pessoal. |
| eSocial | Formatação, fila e processamento de eventos. |
| Estágio Probatório | Comissões, critérios, agendas e avaliações de estágio. |
| Ponto Eletrônico | Importação de marcações, justificativas, espelho e cálculo de horas. |
| Ipasem | Rotinas específicas de previdência municipal. |

## Saúde

| Módulo / conjunto funcional | Finalidade |
| --- | --- |
| Ambulatorial | Atendimentos e rotinas ambulatoriais. |
| Agendamento de Saúde | Agenda e parâmetros de atendimento. |
| Farmácia | Medicamentos, estoque e dispensação. |
| Laboratório | Exames e rotinas laboratoriais. |
| TFD — Tratamento Fora do Domicílio | Solicitações e rotinas de tratamento fora do município. |
| Vacinas | Cadastros e rotinas de vacinação. |
| Hiperdia | Acompanhamento de pacientes e medicamentos vinculados ao programa. |
| Tele Atendimento | Rotinas de atendimento a distância. |

## Educação

| Módulo / conjunto funcional | Finalidade |
| --- | --- |
| Escola | Matrículas e gestão escolar. |
| Secretaria de Educação | Rotinas de gestão da rede educacional. |
| Docente | Cadastros e atividades de professores. |
| Alimentação Escolar / Merenda | Rotinas de alimentação escolar. |
| Transporte Escolar | Rotinas de transporte de alunos. |
| Biblioteca | Acervo e rotinas de biblioteca. |

## Tributação e arrecadação

| Módulo / conjunto funcional | Finalidade |
| --- | --- |
| Cadastro Imobiliário / IPTU | Cadastro e processamento de rotinas do IPTU. |
| Arrecadação | Débitos, emissão e rotinas de arrecadação. |
| Dívida Ativa | Inscrição, cobrança e certidões de dívida. |
| ISSQN / NFS-e | Rotinas de ISS e nota fiscal de serviços. |
| ITBI | Solicitações e rotinas do imposto de transmissão. |
| Contribuição de Melhoria | Cadastros e rotinas de contribuição. |
| Fiscalização Tributária | Fiscalização e processos tributários. |
| Água e Esgoto | Gestão de saneamento, com cadastro, leitura, faturamento e atendimento. |
| Inflatores | Índices e atualização monetária. |

## Patrimônio e infraestrutura

| Módulo / conjunto funcional | Finalidade |
| --- | --- |
| Patrimônio | Bens, movimentações e inventário. |
| Veículos / Frotas | Veículos, abastecimentos e manutenção. |
| Obras | Cadastros e acompanhamento de obras. |
| Habitação | Programas, inscrições e candidatos. |
| Meio Ambiente | Cadastros e rotinas ambientais. |
| Trânsito | Rotinas de trânsito e processamento de infrações. |

## Atendimento e serviços ao cidadão

| Módulo / conjunto funcional | Finalidade |
| --- | --- |
| Prefeitura On-line | Serviços municipais on-line. |
| Site Institucional | Rotinas de conteúdo e portal institucional. |
| Ouvidoria | Manifestações e acompanhamento de processos. |
| Protocolo e processos | Cadastro, tramitação e consulta de processos. |
| Portal da Transparência | Documentos e integração para publicação de informações. |
| Atendimento e Projetos | Atendimentos e cadastros de projetos relacionados. |
| Agenda e Contatos | Cadastros de contatos e rotinas de agenda. |
| Assistência Social | Cadastros e rotinas de atendimento social. |
| Cemitério | Cadastros e rotinas de gestão de cemitérios. |
| Marcas e Sinais | Cadastros de marcas e sinais. |

## Configuração, administração e recursos transversais

| Módulo / conjunto funcional | Finalidade |
| --- | --- |
| Configuração | Usuários, acessos e parâmetros do sistema. |
| Cadastro Geral | Cadastros compartilhados e pessoas físicas/jurídicas. |
| DBpref | Parâmetros e cadastros específicos das rotinas DBpref. |
| Gestor / BI | Indicadores e rotinas gerenciais. |
| Diversos | Utilitários e rotinas administrativas diversas. |
| Jurídico | Rotinas e processos jurídicos. |
| Notificações | Rotinas de notificações. |
| Workflow | Atividades e fluxos de trabalho. |
| Formulários Dinâmicos | Modelagem, respostas, importação e exportação de formulários. |
| Autenticação, sessões e auditoria | Políticas de acesso, MFA, identidade externa e trilha de auditoria. |

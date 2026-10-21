import { STATUS, isEcidade, joinRecords, filterMunicipalities, summarize, toCSV } from './model.mjs';

const $ = selector => document.querySelector(selector);
const format = number => number.toLocaleString('pt-BR');
const date = value => value ? new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`)) : '—';
const PAGE_SIZE = 50;
let allRows = [], filteredRows = [], page = 1;
const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
function externalLink(text, url) {
  const link = element('a', '', text);
  const parsed = new URL(url);
  if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('Protocolo de fonte inválido');
  link.href = parsed.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}
function badge(status) { return element('span', `badge ${status}`, STATUS[status]); }
function contributionURL(row) {
  const params = new URLSearchParams({ template: 'informar-software.yml', title: `[Levantamento] ${row.nome} / ${row.uf}`, municipio: `${row.nome} / ${row.uf} — IBGE ${row.ibge}` });
  return `https://github.com/e-cidade/modulos-ecidade/issues/new?${params}`;
}

function showDetails(row) {
  $('#detail-title').textContent = `${row.nome} / ${row.uf}`;
  $('#detail-location').textContent = `${row.estado} · Código IBGE ${row.ibge}`;
  const records = $('#detail-records');
  records.replaceChildren();
  if (!row.registros.length) {
    const article = element('article');
    article.append(badge('nao_pesquisado'), element('p', '', 'Ainda não há fontes cadastradas para este município. Você pode iniciar o levantamento informando o software, o órgão que o utiliza e uma fonte pública.'));
    records.append(article);
  }
  for (const record of row.registros) {
    const article = element('article');
    article.append(element('h3', '', record.software), badge(record.situacao), element('p', '', `${record.orgao} · ${record.escopo}`));
    article.append(element('p', '', record.observacoes));
    const sources = element('ul');
    for (const source of record.fontes) {
      const item = element('li');
      item.append(externalLink(`${source.titulo} ↗`, source.url));
      sources.append(item);
    }
    article.append(sources, element('p', 'subtle', `Data da fonte: ${record.data_fonte ? date(record.data_fonte) : 'não informada'} · Consulta: ${date(record.consultado_em)}`));
    records.append(article);
  }
  $('#detail-contribute').href = contributionURL(row);
  $('#details').showModal();
}

function render() {
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  page = Math.min(page, totalPages);
  const start = (page - 1) * PAGE_SIZE;
  const fragment = document.createDocumentFragment();
  for (const row of filteredRows.slice(start, start + PAGE_SIZE)) {
    const tr = element('tr');
    const nameCell = element('td');
    const name = element('span', 'municipality', row.nome);
    name.append(element('small', '', row.uf));
    nameCell.append(name, element('span', 'ibge', `IBGE ${row.ibge}`));
    const softwareCell = element('td');
    const softwares = [...new Set(row.registros.map(record => record.software))];
    for (const software of softwares) softwareCell.append(element('div', `software-name ${isEcidade(software) ? 'ecidade' : ''}`, software));
    if (!softwares.length) softwareCell.append(element('span', 'unknown', 'Ainda não identificado'));
    const statusCell = element('td');
    // A municipality can contain evidence and tentative records for different systems.
    for (const status of [...new Set(row.registros.length ? row.registros.map(record => record.situacao) : ['nao_pesquisado'])]) statusCell.append(badge(status));
    const detailCell = element('td');
    const button = element('button', 'row-detail', 'Ver ficha ↗');
    button.type = 'button';
    button.setAttribute('aria-label', `Ver ficha de ${row.nome}, ${row.uf}`);
    button.addEventListener('click', () => showDetails(row));
    detailCell.append(button);
    tr.append(nameCell, softwareCell, statusCell, element('td', 'subtle', date(row.consulta)), detailCell);
    fragment.append(tr);
  }
  $('#rows').replaceChildren(fragment);
  $('#results-count').textContent = `${format(filteredRows.length)} ${filteredRows.length === 1 ? 'município encontrado' : 'municípios encontrados'} · ${$('#uf').value ? $('#uf').selectedOptions[0].textContent : 'Todo o Brasil'}`;
  $('#empty').hidden = filteredRows.length > 0;
  $('#page-info').textContent = filteredRows.length ? `${format(start + 1)}–${format(Math.min(start + PAGE_SIZE, filteredRows.length))} de ${format(filteredRows.length)} · Página ${page} de ${totalPages}` : '0 resultados';
  $('#previous').disabled = page <= 1;
  $('#next').disabled = page >= totalPages;
  $('#export').disabled = filteredRows.length === 0;
  for (const button of $('#states').children) button.setAttribute('aria-pressed', String(button.dataset.uf === $('#uf').value));
}
function applyFilters() {
  page = 1;
  filteredRows = filterMunicipalities(allRows, { query: $('#search').value, uf: $('#uf').value, software: $('#software').value, status: $('#status').value });
  render();
}
function reset() { $('#filters').reset(); applyFilters(); }

async function load() {
  $('#error').hidden = true;
  $('#stats').setAttribute('aria-busy', 'true');
  try {
    const [territory, surveys] = await Promise.all(['municipios', 'levantamentos'].map(async file => {
      const response = await fetch(new URL(`../data/${file}.json`, import.meta.url));
      if (!response.ok) throw new Error(`Falha ao carregar ${file}`);
      return response.json();
    }));
    allRows = joinRecords(territory, surveys);
    const summary = summarize(allRows);
    for (const key of ['total', 'ecidade', 'researched', 'unknown']) $(`#stat-${key}`).textContent = format(summary[key]);
    $('#base-date').textContent = `Base territorial consultada em ${date(territory.consultado_em)}. Estatísticas nacionais, independentes dos filtros. Registros de software com datas de consulta individuais.`;
    $('#uf').replaceChildren(element('option', '', 'Todas as UFs'));
    $('#uf').firstChild.value = '';
    $('#software').replaceChildren(element('option', '', 'Todos os softwares'));
    $('#software').firstChild.value = '';
    $('#states').replaceChildren();
    const stateButton = (label, value, count, title) => {
      const button = element('button', 'state-button');
      button.type = 'button'; button.dataset.uf = value;
      button.setAttribute('aria-label', `${title}: ${format(count)} municípios`);
      button.append(element('strong', '', label), element('span', '', format(count)));
      button.addEventListener('click', () => { $('#uf').value = value; applyFilters(); });
      $('#states').append(button);
    };
    stateButton('Brasil', '', allRows.length, 'Todo o Brasil');
    for (const state of territory.estados) {
      const option = element('option', '', `${state.nome} (${state.sigla})`);
      option.value = state.sigla; $('#uf').append(option);
      stateButton(state.sigla, state.sigla, allRows.filter(row => row.uf === state.sigla).length, state.nome);
    }
    for (const software of [...new Set(surveys.registros.map(record => record.software))].sort((a,b) => a.localeCompare(b,'pt-BR'))) {
      const option = element('option', '', software); option.value = software; $('#software').append(option);
    }
    applyFilters();
  } catch (error) {
    console.error(error);
    $('#error').hidden = false;
    $('#results-count').textContent = 'Dados indisponíveis.';
  } finally { $('#stats').setAttribute('aria-busy', 'false'); }
}
$('#filters').addEventListener('submit', event => event.preventDefault());
$('#search').addEventListener('input', applyFilters);
for (const selector of ['#uf', '#software', '#status']) $(selector).addEventListener('change', applyFilters);
for (const selector of ['#reset', '#empty-reset']) $(selector).addEventListener('click', reset);
$('#retry').addEventListener('click', load);
for (const [selector, delta] of [['#previous', -1], ['#next', 1]]) $(selector).addEventListener('click', () => { page += delta; render(); $('#municipios').scrollIntoView({ block: 'start' }); });
$('#close-dialog').addEventListener('click', () => $('#details').close());
$('#details').addEventListener('click', event => { if (event.target === $('#details')) { const rect = $('#details').getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) $('#details').close(); } });
$('#export').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([toCSV(filteredRows)], { type: 'text/csv;charset=utf-8;' }));
  const link = element('a'); link.href = url; link.download = `gestao-publica-${$('#uf').value || 'brasil'}.csv`;
  document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
});
load();

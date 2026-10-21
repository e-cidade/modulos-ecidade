import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { joinRecords, filterMunicipalities, summarize, toCSV, isEcidade } from '../assets/model.mjs';

const territory = JSON.parse(await readFile(new URL('../data/municipios.json', import.meta.url)));
const surveys = JSON.parse(await readFile(new URL('../data/levantamentos.json', import.meta.url)));
const rows = joinRecords(territory, surveys);

test('base completa, códigos únicos e cobertura de todas as UFs', () => {
  assert.ok(rows.length >= 5571);
  assert.equal(new Set(rows.map(row => row.ibge)).size, rows.length);
  assert.equal(territory.estados.length, 27);
  assert.equal(new Set(rows.map(row => row.uf)).size, 27);
  for (const row of rows) {
    assert.match(row.ibge, /^\d{7}$/);
    assert.ok(row.nome && row.estado);
  }
  assert.equal(rows.find(row => row.ibge === '5101837').nome, 'Boa Esperança do Norte');
  assert.equal(rows.find(row => row.ibge === '5300108').uf, 'DF');
  assert.equal(rows.find(row => row.ibge === '2605459').nome, 'Fernando de Noronha');
});

test('todo levantamento referencia município existente, fonte válida e data real', () => {
  const ids = new Set(rows.map(row => row.ibge));
  for (const record of surveys.registros) {
    assert.ok(ids.has(record.municipio_ibge));
    for (const key of ['software', 'orgao', 'escopo', 'observacoes']) assert.ok(record[key]?.trim());
    assert.ok(['evidencia', 'indicio'].includes(record.situacao));
    assert.ok(record.fontes.length > 0);
    for (const source of record.fontes) {
      assert.ok(source.titulo);
      assert.ok(['https:', 'http:'].includes(new URL(source.url).protocol));
    }
    for (const value of [record.consultado_em, record.data_fonte].filter(Boolean)) {
      assert.match(value, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(new Date(value).toISOString().slice(0,10), value);
      assert.ok(value <= territory.consultado_em);
    }
  }
});

test('busca sem acentos, por código, UF e combinação de filtros', () => {
  assert.equal(filterMunicipalities(rows, { query: ' NITEROI ' })[0].ibge, '3303302');
  assert.equal(filterMunicipalities(rows, { query: '3303302' })[0].nome, 'Niterói');
  assert.ok(filterMunicipalities(rows, { query: 'sao' }).some(row => row.nome === 'São Paulo'));
  const result = filterMunicipalities(rows, { uf: 'RJ', software: 'e-Cidade', status: 'evidencia' });
  assert.ok(result.length > 0);
  assert.ok(result.every(row => row.uf === 'RJ'));
  assert.equal(filterMunicipalities(rows, { query: 'cidade-inexistente-zzzzz' }).length, 0);
});

test('não confunde e-CIGA com e-Cidade e não conta indícios históricos como uso', () => {
  assert.equal(isEcidade('e-Cidade'), true);
  assert.equal(isEcidade('E CIDADE'), true);
  assert.equal(isEcidade('e-CIGA'), false);
  const pirapora = rows.find(row => row.ibge === '3151206');
  assert.equal(summarize([pirapora]).ecidade, 0);
  assert.equal(filterMunicipalities([pirapora], { status: 'indicio' }).length, 1);
  const summary = summarize(rows);
  assert.equal(summary.researched + summary.unknown, summary.total);
  assert.equal(summary.ecidade, new Set(surveys.registros.filter(record => record.situacao === 'evidencia' && isEcidade(record.software)).map(record => record.municipio_ibge)).size);
});

test('software e situação precisam corresponder ao mesmo registro', () => {
  const mixed = [{ nome: 'Teste', ibge: '1234567', uf: 'RS', registros: [
    { software: 'e-Cidade', situacao: 'indicio' }, { software: 'Outro', situacao: 'evidencia' },
  ] }];
  assert.equal(filterMunicipalities(mixed, { software: 'e-Cidade', status: 'evidencia' }).length, 0);
  assert.equal(filterMunicipalities(mixed, { software: 'e-Cidade', status: 'indicio' }).length, 1);
  assert.equal(filterMunicipalities(rows, { software: 'e-Cidade', status: 'nao_pesquisado' }).length, 0);
});

test('CSV preserva múltiplos sistemas, fontes e municípios não pesquisados', () => {
  const niteroi = rows.find(row => row.ibge === '3303302');
  const csv = toCSV([niteroi]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.equal(csv.split('\r\n').length, niteroi.registros.length + 1);
  assert.ok(csv.includes('e-Cidade') && csv.includes('e-CIGA'));
  assert.ok(csv.includes('https://niteroi.rj.gov.br/processo-eletronico/'));
  const unknown = rows.find(row => row.registros.length === 0);
  assert.ok(toCSV([unknown]).includes('Não pesquisado'));
});

test('CSV escapa aspas, separadores, quebras de linha e fórmulas de planilha', () => {
  const mock = [{ ibge: '1234567', nome: '=TESTE();"A"\nB', uf: 'RS', registros: [] }];
  assert.ok(toCSV(mock).includes('"\'=TESTE();""A""\nB"'));
});

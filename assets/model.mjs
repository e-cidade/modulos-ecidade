export const STATUS = { evidencia: 'Com evidência', indicio: 'A confirmar', nao_pesquisado: 'Não pesquisado' };
export const normalize = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const isEcidade = (value) => normalize(value).replace(/[^a-z0-9]/g, '') === 'ecidade';

export function joinRecords(territory, surveys) {
  const states = new Map(territory.estados.map(state => [state.sigla, state]));
  const records = new Map();
  for (const record of surveys.registros) {
    const id = String(record.municipio_ibge);
    if (!records.has(id)) records.set(id, []);
    records.get(id).push(record);
  }
  return territory.municipios.map(municipality => {
    const entries = records.get(municipality.ibge) ?? [];
    return {
      ...municipality,
      estado: states.get(municipality.uf).nome,
      registros: entries,
      status: entries.some(record => record.situacao === 'evidencia') ? 'evidencia' : entries.length ? 'indicio' : 'nao_pesquisado',
      consulta: entries.map(record => record.consultado_em).sort().at(-1) ?? '',
    };
  }).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR') || a.uf.localeCompare(b.uf));
}

export function filterMunicipalities(rows, { query = '', uf = '', software = '', status = '' } = {}) {
  const search = normalize(query);
  return rows.filter(row => {
    // Software and evidence must match the same record, even in a mixed-system municipality.
    const recordMatch = row.registros.some(record => (!software || record.software === software) && (!status || record.situacao === status));
    return (!search || normalize(`${row.nome} ${row.ibge}`).includes(search))
      && (!uf || row.uf === uf)
      && (software ? recordMatch : !status || (status === 'nao_pesquisado' ? row.registros.length === 0 : recordMatch));
  });
}

export function summarize(rows) {
  return {
    total: rows.length,
    ecidade: rows.filter(row => row.registros.some(record => isEcidade(record.software) && record.situacao === 'evidencia')).length,
    researched: rows.filter(row => row.registros.length > 0).length,
    unknown: rows.filter(row => row.registros.length === 0).length,
  };
}

export function toCSV(rows) {
  const columns = ['Código IBGE', 'Município', 'UF', 'Software', 'Órgão', 'Escopo', 'Levantamento', 'Data da fonte', 'Consultado em', 'Fontes', 'Observações'];
  const escape = value => {
    let text = String(value ?? '');
    // Avoid formula execution when opening contributions in a spreadsheet.
    if (/^[\s]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  const lines = [columns, ...rows.flatMap(row => (row.registros.length ? row.registros : [null]).map(record => [
    row.ibge, row.nome, row.uf, record?.software ?? '', record?.orgao ?? '', record?.escopo ?? '',
    STATUS[record?.situacao ?? 'nao_pesquisado'], record?.data_fonte ?? '', record?.consultado_em ?? '',
    record?.fontes.map(source => source.url).join(' | ') ?? '', record?.observacoes ?? '',
  ]))];
  return '\uFEFF' + lines.map(line => line.map(escape).join(';')).join('\r\n');
}

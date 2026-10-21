#!/usr/bin/env python3
"""Atualiza a cópia territorial do IBGE sem alterar os levantamentos."""
import argparse
from datetime import date
import json
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
SOURCE = "https://servicodados.ibge.gov.br/api/v1/localidades/municipios"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="Resposta JSON do IBGE já baixada")
    args = parser.parse_args()
    if args.input:
        raw = json.loads(args.input.read_text(encoding="utf-8"))
    else:
        with urlopen(SOURCE, timeout=60) as response:
            raw = json.load(response)
    states = {}
    municipalities = []
    for item in raw:
        # Novos municípios podem não ter a antiga divisão em microrregiões.
        state = item["regiao-imediata"]["regiao-intermediaria"]["UF"]
        states[state["sigla"]] = {"sigla": state["sigla"], "nome": state["nome"], "regiao": state["regiao"]["nome"]}
        municipalities.append({"ibge": str(item["id"]), "nome": item["nome"], "uf": state["sigla"]})
    identifiers = {item["ibge"] for item in municipalities}
    if len(states) != 27 or len(identifiers) != len(municipalities) or len(municipalities) < 5571:
        raise ValueError("Resposta incompleta ou duplicada; base local preservada.")
    target = ROOT / "data" / "municipios.json"
    if target.exists():
        previous = json.loads(target.read_text(encoding="utf-8"))
        if {item["ibge"] for item in previous["municipios"]} - identifiers:
            raise ValueError("O IBGE removeu ou alterou códigos. Revise antes de substituir a base.")
    surveys_path = ROOT / "data" / "levantamentos.json"
    if surveys_path.exists():
        surveys = json.loads(surveys_path.read_text(encoding="utf-8"))
        if any(record["municipio_ibge"] not in identifiers for record in surveys["registros"]):
            raise ValueError("Há levantamentos com códigos ausentes da nova base.")
    output = {
        "fonte": SOURCE,
        "consultado_em": date.today().isoformat(),
        "observacao": "Base do endpoint de municípios do IBGE, incluindo Brasília e Fernando de Noronha como unidades equivalentes.",
        "estados": sorted(states.values(), key=lambda state: state["sigla"]),
        "municipios": sorted(municipalities, key=lambda municipality: (municipality["uf"], municipality["nome"])),
    }
    target.parent.mkdir(exist_ok=True)
    temporary = target.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(target)
    print(f"Base atualizada: {len(municipalities)} municípios / unidades equivalentes e {len(states)} UFs.")


if __name__ == "__main__":
    main()

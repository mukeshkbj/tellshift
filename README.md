# TellShift

TellShift is a VALORANT scouting tool for Cloud9 analysts. It shows where an opponent places Sentinel utility, how often, and whether each setup still holds in recent matches.

Entry for the Cloud9 x JetBrains "Sky's The Limit" Hackathon 2026, Category 1.

## Status

Work in progress. See `progress.md` and `docs/plans/`.

## Data

TellShift reads the official GRID data from the hackathon starter repo. The data is licensed and is not part of this repo.

```bash
git clone https://github.com/cloud9esports/stl-hackathon-2026-grid-starter.git ../stl-hackathon-2026-grid-starter
export STL_DATA_DIR=../stl-hackathon-2026-grid-starter
```

## Pipeline

Requires Python 3.14 and [uv](https://docs.astral.sh/uv/).

```bash
cd pipeline
uv sync
uv run pytest -q
```

## License

MIT. See `LICENSE`.

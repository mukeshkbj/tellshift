import csv
from pathlib import Path


def _rows(data_dir: Path, name: str):
    with open(data_dir / name, newline="", encoding="utf-8") as f:
        yield from (r for r in csv.DictReader(f) if r.get("title", "val") == "val")


def valid_games(data_dir: Path) -> set[str]:
    return {r["game_id"] for r in _rows(data_dir, "meta/games.csv") if r["session_valid"] == "True" and r["finished"] == "True"}


def roster(data_dir: Path) -> dict[tuple[str, str], tuple[str, str]]:
    return {(r["game_id"], r["player_id"]): (r["team_id"], r["character_name"].lower()) for r in _rows(data_dir, "meta/rosters.csv")}


def series(data_dir: Path) -> dict[str, dict]:
    return {
        r["series_id"]: {**r, "low_rate": r["event"].startswith("VCT Americas") and "2025" in r["event"]}
        for r in _rows(data_dir, "val/series.csv")
    }


def data_dir() -> Path:
    import os

    default = Path(__file__).resolve().parents[3] / "stl-hackathon-2026-grid-starter"
    return Path(os.environ.get("STL_DATA_DIR", default))


def player_names(data_dir: Path) -> dict[str, str]:
    return {r["player_id"]: r["player_name"] for r in _rows(data_dir, "meta/rosters.csv")}

import pytest

from tellshift import meta
from tellshift.casts import build_casts
from tellshift.rounds import build_rounds
from tellshift.setup_rounds import setup_casts
from tellshift.setups import best_anchor, matches

DATA = meta.data_dir()
pytestmark = pytest.mark.skipif(not (DATA / "val/series.csv").exists(), reason="GRID data not present")

C9GC, YUNIE = "3429", "15253"
LOTUS_SERIES = ["2972877", "2972893", "2972904", "2972913", "2972924", "2972926", "2972936"]


def yunie_lotus_defense():
    valid, roster = meta.valid_games(DATA), meta.roster(DATA)
    windows = []
    for sid in LOTUS_SERIES:
        rounds = [r for r in build_rounds(DATA / f"val/events_{sid}_grid.jsonl.zst")
                  if r["map"] == "lotus" and r["game_id"] in valid]
        eligible = {(r["game_id"], r["round_no"]) for r in rounds
                    if r["sides"].get(C9GC) == "defender" and roster.get((r["game_id"], YUNIE)) == (C9GC, "vyse")}
        casts = [c for c in setup_casts(build_casts(DATA / f"val-ability-supplements/{sid}.jsonl.zst", rounds, roster))
                 if c["player_id"] == YUNIE and c["ability"] == "shear" and c["side"] == "defender"]
        windows.append((eligible, casts))
    return windows


def test_yunie_shear_setup_frozen_on_first_five_lotus_maps():
    windows = yunie_lotus_defense()
    earlier, later = windows[:5], windows[5:]
    anchor = best_anchor([c for _, cs in earlier for c in cs])

    def score(ws):
        return sum(len(matches(anchor, cs) & e) for e, cs in ws), sum(len(e) for e, _ in ws)

    assert (anchor["series_id"], anchor["round_no"]) == ("2972904", 19)
    assert score(earlier) == (14, 47)
    assert score(later) == (2, 24)

import pytest

from tellshift import meta
from tellshift.casts import build_casts
from tellshift.rounds import build_rounds
from tellshift.setup_rounds import setup_casts
from tellshift.setups import best_anchor, matches

DATA = meta.data_dir()
pytestmark = pytest.mark.skipif(not (DATA / "val/series.csv").exists(), reason="GRID data not present")


def lotus_defense(team, player, agent, ability, series_ids):
    valid, roster = meta.valid_games(DATA), meta.roster(DATA)
    windows = []
    for sid in series_ids:
        rounds = [r for r in build_rounds(DATA / f"val/events_{sid}_grid.jsonl.zst")
                  if r["map"] == "lotus" and r["game_id"] in valid]
        eligible = {(r["game_id"], r["round_no"]) for r in rounds
                    if r["sides"].get(team) == "defender" and roster.get((r["game_id"], player)) == (team, agent)}
        casts = [c for c in setup_casts(build_casts(DATA / f"val-ability-supplements/{sid}.jsonl.zst", rounds, roster))
                 if c["player_id"] == player and c["ability"] == ability and c["side"] == "defender"]
        windows.append((eligible, casts))
    return windows


def frozen_scores(windows, split):
    earlier, later = windows[:split], windows[split:]
    anchor = best_anchor([c for _, cs in earlier for c in cs])

    def score(ws):
        return sum(len(matches(anchor, cs) & e) for e, cs in ws), sum(len(e) for e, _ in ws)

    return anchor, score(earlier), score(later)


def any_cast(windows):
    return sum(len({(c["game_id"], c["round_no"]) for c in cs} & e) for e, cs in windows), sum(len(e) for e, _ in windows)


YUNIE = ("3429", "15253", "vyse", "shear",
         ["2972877", "2972893", "2972904", "2972913", "2972924", "2972926", "2972936"])
ELAB0RATE = ("55261", "13917", "vyse", "shear", ["2934541", "2934548", "2934559", "2972904"])


def test_yunie_setup_drops_while_shear_use_stays():
    windows = lotus_defense(*YUNIE)
    anchor, earlier, later = frozen_scores(windows, 5)

    assert (anchor["series_id"], anchor["round_no"]) == ("2972904", 19)
    assert (earlier, later) == ((14, 47), (2, 24))
    assert (any_cast(windows[:5]), any_cast(windows[5:])) == ((39, 47), (22, 24))


def test_elab0rate_setup_holds_on_the_one_later_vyse_map():
    windows = lotus_defense(*ELAB0RATE)
    anchor, earlier, later = frozen_scores(windows, 2)

    assert (anchor["series_id"], anchor["round_no"]) == ("2934541", 10)
    assert (earlier, later) == ((16, 24), (6, 12))
    assert [len(e) for e, _ in windows[2:]] == [12, 0]

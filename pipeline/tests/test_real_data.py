import pytest

from tellshift import meta
from tellshift.export import build_preset

DATA = meta.data_dir()
pytestmark = pytest.mark.skipif(not (DATA / "val/series.csv").exists(), reason="GRID data not present")


def setup(preset, player_id, ability, series_id, round_no):
    return next(s for s in preset["setups"] if s["player_id"] == player_id and s["ability"] == ability
                and (s["anchor"]["series_id"], s["anchor"]["round_no"]) == (series_id, round_no))


def test_yunie_setup_drops_while_shear_use_stays():
    s = setup(build_preset(DATA, "yunie"), "15253", "shear", "2972904", 19)

    assert (s["earlier"], s["later"], s["label"]) == ((14, 47), (2, 24), "dropped")
    assert s["any_cast"] == {"earlier": (39, 47), "later": (22, 24)}
    assert [(m["k"], m["n"]) for m in s["strip"]] == [(0, 9), (4, 11), (1, 8), (7, 12), (2, 7), (1, 12), (1, 12)]


def test_elab0rate_setup_holds_on_the_one_later_vyse_map():
    s = setup(build_preset(DATA, "elab0rate"), "13917", "shear", "2934541", 10)

    assert (s["earlier"], s["later"], s["label"]) == ((16, 24), (6, 12), "holds")
    assert [(m["eligible"], m["agent_played"]) for m in s["strip"][2:]] == [(True, "vyse"), (False, "chamber")]

import pytest

from tellshift import meta
from tellshift.export import build_preset

DATA = meta.data_dir()
pytestmark = pytest.mark.skipif(not (DATA / "val/series.csv").exists(), reason="GRID data not present")


@pytest.fixture(scope="module")
def presets():
    return {name: build_preset(DATA, name) for name in ("yunie", "elab0rate")}


def setup(preset, setup_id):
    return next(s for s in preset["setups"] if s["id"] == setup_id)


def test_yunie_setup_declines_while_shear_use_stays(presets):
    s = setup(presets["yunie"], "15253-shear-2972904-19")

    assert (s["frozen"], s["revealed"]["k"], s["revealed"]["n"], s["revealed"]["any"]) == ({"k": 14, "n": 47, "any": 40}, 2, 24, 22)
    assert (s["revealed"]["label"], s["revealed"]["shuffle_p"]) == ("declined_uncertain", 4 / 21)
    assert [(m["k"], m["n"]) for m in s["strip"]] == [(0, 9), (4, 11), (1, 8), (7, 12), (2, 7), (1, 12), (1, 12)]


def test_elab0rate_setup_holds_on_the_one_later_vyse_map(presets):
    p = presets["elab0rate"]
    s = setup(p, "13917-shear-2934541-10")

    assert (s["frozen"]["k"], s["frozen"]["n"], s["revealed"]["k"], s["revealed"]["n"], s["revealed"]["label"]) == (16, 24, 6, 12, "holds")
    assert [(m["eligible"], m["agent_played"]) for m in s["strip"][2:]] == [(True, "vyse"), (False, "chamber")]
    assert [m["opponent"] for m in p["maps"]][3] == "Cloud9 GC"

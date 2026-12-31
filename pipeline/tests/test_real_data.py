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


def test_elab0rate_setup_repeats_on_the_one_later_vyse_map(presets):
    p = presets["elab0rate"]
    s = setup(p, "13917-shear-2934541-10")

    assert (s["frozen"]["k"], s["frozen"]["n"], s["revealed"]["k"], s["revealed"]["n"], s["revealed"]["label"]) == (16, 24, 6, 12, "one_map")
    assert [(m["eligible"], m["agent_played"]) for m in s["strip"][2:]] == [(True, "vyse"), (False, "chamber")]
    assert [m["opponent"] for m in p["maps"]][3] == "Cloud9 GC"


def test_tied_razorvine_anchors_disclose_sensitivity(presets):
    [s] = [s for s in presets["yunie"]["setups"] if s["ability"] == "razorvine" and s["frozen"]["k"] == 6]
    assert s["revealed"]["later_range"] == [1, 3]
    assert s["revealed"]["label"] == "sensitive"


def test_evidence_accounts_for_every_cast_round(presets):
    outside = set()
    for p in presets.values():
        for s in p["setups"]:
            for later, key in [(False, "frozen"), (True, "revealed")]:
                rows = [r for r in s["rounds"] if p["maps"][r["map"]]["later"] == later]
                assert sum(r["cast"] is not None or r["outside_window"] for r in rows) == s[key]["any"]
                assert sum(r["hit"] for r in rows) == s[key]["k"]
                for r in rows:
                    if r["outside_window"]:
                        assert not r["hit"] and r["cast"] is None and r["t"] > 20
                        outside.add((p["id"], r["map"], r["round"], s["ability"]))
    assert len(outside) == 3

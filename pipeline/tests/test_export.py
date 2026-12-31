from tellshift.export import score_setups

MAPS = [{"series_id": "s1", "later": False}, {"series_id": "s2", "later": False}, {"series_id": "s3", "later": True}]


def cast(series, rnd, x, yaw=0.0):
    return {"series_id": series, "game_id": series, "round_no": rnd, "player_id": "p", "agent": "vyse", "ability": "shear",
            "x": x, "y": 0.0, "z": 0.0, "yaw": yaw, "t_freeze_s": -5.0}


def played(series, agent, rounds):
    return {(series, "p"): {"agent": agent, "rounds": {(series, r) for r in rounds}}}


def test_setup_is_frozen_on_earlier_maps_and_scored_on_every_map():
    casts = [cast("s1", r, 0) for r in (1, 2, 3)] + [cast("s2", r, 0) for r in (1, 2)] + [cast("s3", 1, 0), cast("s3", 2, 900)]
    p = played("s1", "vyse", range(1, 6)) | played("s2", "vyse", range(1, 6)) | played("s3", "vyse", range(1, 11))

    [setup] = score_setups(MAPS, casts, casts + [cast("s3", 3, 5000)], p)

    assert [(m["k"], m["n"]) for m in setup["strip"]] == [(3, 5), (2, 5), (1, 10)]
    assert setup["frozen"] == {"k": 5, "n": 10, "any": 5}
    assert {k: setup["revealed"][k] for k in ("k", "n", "any", "maps", "label", "delta_pts")} == \
        {"k": 1, "n": 10, "any": 3, "maps": 1, "label": "declined_uncertain", "delta_pts": -40}
    assert [(r["map"], r["round"], r["hit"]) for r in setup["rounds"]][:4] == [(0, 1, True), (0, 2, True), (0, 3, True), (0, 4, False)]
    assert setup["rounds"][11]["cast"]["x"] == 900


def test_map_with_another_agent_is_not_eligible():
    casts = [cast("s1", r, 0) for r in range(1, 6)]
    p = played("s1", "vyse", range(1, 6)) | played("s3", "chamber", range(1, 11))

    [setup] = score_setups(MAPS, casts, casts, p)

    assert setup["strip"][2] == {"k": 0, "n": 0, "eligible": False, "agent_played": "chamber"}
    assert setup["strip"][1]["agent_played"] is None
    assert setup["revealed"]["label"] == "no_later_data"


def test_a_cast_counts_for_its_nearest_setup_only():
    casts = [cast("s1", r, 0) for r in range(1, 6)] + [cast("s1", r, 300) for r in range(6, 11)] + [cast("s3", 1, 160)]
    p = played("s1", "vyse", range(1, 11)) | played("s3", "vyse", range(1, 11))

    setups = score_setups(MAPS, casts, casts, p)

    assert sorted(s["strip"][2]["k"] for s in setups) == [0, 1]


def test_equal_coverage_is_stable_under_reordering():
    casts = [cast("s1", r, r * 10) for r in range(1, 6)] + [cast("s3", 1, 240)]
    p = played("s1", "vyse", range(1, 11)) | played("s3", "vyse", range(1, 11))
    [a] = score_setups(MAPS, casts, casts, p)
    [b] = score_setups(MAPS, casts[::-1], casts[::-1], p)
    assert a == b
    assert a["anchor"]["x"] == 30
    assert a["revealed"]["later_range"] == [0, 1]

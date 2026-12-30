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

    [setup] = score_setups(MAPS, casts, p)

    assert [(m["k"], m["n"]) for m in setup["strip"]] == [(3, 5), (2, 5), (1, 10)]
    assert (setup["earlier"], setup["later"]) == ((5, 10), (1, 10))
    assert setup["any_cast"] == {"earlier": (5, 10), "later": (2, 10)}
    assert setup["label"] == "dropped"


def test_map_with_another_agent_is_not_eligible():
    casts = [cast("s1", r, 0) for r in (1, 2, 3)]
    p = played("s1", "vyse", range(1, 6)) | played("s3", "chamber", range(1, 11))

    [setup] = score_setups(MAPS, casts, p)

    assert setup["strip"][2] == {"series_id": "s3", "later": True, "k": 0, "n": 0, "eligible": False, "agent_played": "chamber"}
    assert setup["strip"][1]["agent_played"] is None

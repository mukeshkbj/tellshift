from tellshift.setups import best_anchor, matches


def c(rnd, x, yaw=0.0):
    return {"game_id": "g", "round_no": rnd, "x": x, "y": 0.0, "z": 0.0, "yaw": yaw}


def test_best_anchor_covers_most_distinct_rounds():
    casts = [c(1, 0), c(2, 50), c(3, 120), c(3, 130), c(4, 900), c(5, 910)]

    anchor = best_anchor(casts)

    assert anchor["x"] in (0, 50, 120, 130)
    assert matches(anchor, casts) == {("g", 1), ("g", 2), ("g", 3)}


def test_yaw_distance_wraps_and_limits_matches():
    anchor = c(1, 0, yaw=179.0)

    assert matches(anchor, [c(2, 0, yaw=-178.0), c(3, 0, yaw=150.0)]) == {("g", 2)}


def test_no_anchor_for_empty_input():
    assert best_anchor([]) is None

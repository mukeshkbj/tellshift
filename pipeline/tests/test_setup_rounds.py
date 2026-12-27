from tellshift.setup_rounds import setup_casts


def c(t, x=0, ability="shear", round_no=1):
    return {"game_id": "g1", "round_no": round_no, "player_id": "p1", "ability": ability, "t_freeze_s": t, "x": x}


def test_keeps_last_cast_before_barrier_and_first_early_cast():
    casts = [c(-30, x=1), c(-5, x=2), c(4, x=3), c(12, x=4), c(25, x=5), c(-8, x=6, ability="razorvine")]

    got = sorted((r["ability"], r["x"]) for r in setup_casts(casts))

    assert got == [("razorvine", 6), ("shear", 2), ("shear", 3)]


def test_cast_without_barrier_time_is_dropped():
    assert setup_casts([c(None)]) == []

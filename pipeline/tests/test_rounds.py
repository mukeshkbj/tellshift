from conftest import envelope
from tellshift.rounds import build_rounds


def round_start(game, n, sides, map_name="lotus", patch="12.11"):
    return {
        "type": "game-started-round",
        "actor": {"type": "game", "id": game, "state": {
            "id": game,
            "map": {"name": map_name},
            "titleVersion": {"name": patch},
            "teams": [{"id": t, "side": s} for t, s in sides.items()],
        }},
        "target": {"type": "round", "id": f"round-{n}", "state": {"sequenceNumber": n}},
    }


def freeze_end(n):
    return {"type": "round-ended-freezetime", "actor": {"type": "round", "id": f"round-{n}"}}


def won(team, n):
    return {"type": "team-won-round", "actor": {"type": "team", "id": team}, "target": {"type": "round", "id": f"round-{n}"}}


def rollback(game):
    return {"type": "series-!started-game", "target": {"type": "game", "id": game}}


SIDES = {"A": "defender", "B": "attacker"}


def test_round_row_has_sides_freeze_end_and_winner(write_zst):
    path = write_zst("s.zst", [
        envelope(1, "t0", {"type": "grid-started-feed"}),
        envelope(2, "t1", round_start("g1", 1, SIDES)),
        envelope(3, "t2", freeze_end(1)),
        envelope(4, "t3", won("A", 1)),
    ])

    [row] = build_rounds(path)

    assert row == {
        "series_id": "1", "session": 1, "game_id": "g1", "round_no": 1,
        "map": "lotus", "patch": "12.11", "started_at": "t1", "freeze_end_at": "t2",
        "sides": {"A": "defender", "B": "attacker"}, "winner_team_id": "A", "bounds": None,
    }


def test_rolled_back_game_is_dropped_and_restarted_round_keeps_latest(write_zst):
    path = write_zst("s.zst", [
        envelope(1, "t0", {"type": "grid-started-feed"}),
        envelope(2, "t1", round_start("g1", 1, SIDES)),
        envelope(3, "t2", round_start("g1", 1, SIDES)),
        envelope(4, "t3", freeze_end(1)),
        envelope(5, "t4", round_start("g2", 1, SIDES)),
        envelope(6, "t5", rollback("g2")),
    ])

    rows = build_rounds(path)

    assert [(r["game_id"], r["started_at"], r["freeze_end_at"]) for r in rows] == [("g1", "t2", "t3")]


def test_each_feed_session_is_kept_apart(write_zst):
    path = write_zst("s.zst", [
        envelope(1, "t0", {"type": "grid-started-feed"}),
        envelope(2, "t1", round_start("g1", 1, SIDES)),
        envelope(1, "t2", {"type": "grid-started-feed"}),
        envelope(2, "t3", round_start("g1", 1, SIDES)),
    ])

    assert [(r["session"], r["started_at"]) for r in build_rounds(path)] == [(1, "t1"), (2, "t3")]

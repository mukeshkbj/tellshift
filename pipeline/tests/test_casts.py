import pytest

from tellshift.casts import build_casts

ROUNDS = [
    {"series_id": "1", "game_id": "g1", "round_no": 1, "started_at": "2026-01-01T00:00:00.000Z",
     "freeze_end_at": "2026-01-01T00:00:45.000Z", "ended_at": "2026-01-01T00:01:50.000Z",
     "sides": {"A": "defender", "B": "attacker"}},
    {"series_id": "1", "game_id": "g1", "round_no": 2, "started_at": "2026-01-01T00:02:00.000Z",
     "freeze_end_at": "2026-01-01T00:02:45.000Z", "ended_at": None, "sides": {"A": "defender", "B": "attacker"}},
]
ROSTER = {("g1", "p1"): ("A", "killjoy")}


def frame(offset, x, view=(1.0, 0.0)):
    return {"offset_ms": offset, "position": {"x": x, "y": 0, "z": 0},
            "view": {"x": view[0], "y": view[1], "z": 0}, "velocity": {"x": 0, "y": 0, "z": 0}}


def cast(at, quality="ok", ability="turret", in_grid=False, before=frame(-50, 100), after=frame(150, 300), interp=None):
    return {"game_id": "g1", "player_id": "p1", "ability": ability, "occurred_at": at, "quality": quality,
            "in_grid": in_grid, "frame_before": before, "frame_after": after,
            "interpolated": interp if interp is not None else {**frame(0, 150), "weight": 0.25}}


def test_cast_outside_grid_gets_team_side_round_and_time_from_barrier(write_zst):
    path = write_zst("sup.zst", [cast("2026-01-01T00:02:30.000Z")])

    [row] = build_casts(path, ROUNDS, ROSTER)

    assert (row["team_id"], row["agent"], row["side"], row["round_no"]) == ("A", "killjoy", "defender", 2)
    assert row["t_freeze_s"] == pytest.approx(-15.0)
    assert row["x"] == 150


def test_gap_exceeded_uses_nearer_frame(write_zst):
    path = write_zst("sup.zst", [cast("2026-01-01T00:00:50.000Z", quality="gap_exceeded",
                                      before=frame(-40, 111), after=frame(900, 999))])

    [row] = build_casts(path, ROUNDS, ROSTER)

    assert row["x"] == 111


def test_yaw_is_in_degrees_and_wraps(write_zst):
    path = write_zst("sup.zst", [cast("2026-01-01T00:00:50.000Z", interp=frame(0, 0, view=(-1.0, -1e-9)))])

    [row] = build_casts(path, ROUNDS, ROSTER)

    assert row["yaw"] == pytest.approx(-180.0)


def test_non_placeable_frameless_and_between_round_casts_are_dropped(write_zst):
    path = write_zst("sup.zst", [
        cast("2026-01-01T00:00:50.000Z", ability="dark-cover"),
        cast("2026-01-01T00:01:55.000Z"),
        cast("2026-01-01T00:00:50.000Z", quality="missing_both", before=None, after=None, interp={}),
    ])

    assert build_casts(path, ROUNDS, ROSTER) == []

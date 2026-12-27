import json
import math
from bisect import bisect_right
from collections import defaultdict
from compression import zstd
from datetime import datetime
from pathlib import Path

from tellshift.abilities import PLACEABLES


def build_casts(path: Path, rounds: list[dict], roster: dict[tuple[str, str], tuple[str, str]]) -> list[dict]:
    by_game = defaultdict(list)
    for r in sorted(rounds, key=lambda r: r["started_at"]):
        by_game[r["game_id"]].append(r)
    starts = {g: [r["started_at"] for r in rs] for g, rs in by_game.items()}

    rows = []
    with zstd.open(path, "rt", encoding="utf-8") as f:
        for line in f:
            c = json.loads(line)
            if c["ability"] not in PLACEABLES or (c["game_id"], c["player_id"]) not in roster:
                continue
            i = bisect_right(starts.get(c["game_id"], []), c["occurred_at"]) - 1
            frame = _frame(c)
            if i < 0 or frame is None:
                continue
            rnd = by_game[c["game_id"]][i]
            team, agent = roster[(c["game_id"], c["player_id"])]
            pos, view = frame["position"], frame["view"]
            rows.append({
                "series_id": rnd["series_id"], "game_id": c["game_id"], "round_no": rnd["round_no"],
                "player_id": c["player_id"], "team_id": team, "agent": agent, "side": rnd["sides"].get(team),
                "ability": c["ability"], "occurred_at": c["occurred_at"],
                "t_freeze_s": _seconds(rnd["freeze_end_at"], c["occurred_at"]) if rnd["freeze_end_at"] else None,
                "x": pos["x"], "y": pos["y"], "z": pos["z"],
                "yaw": math.degrees(math.atan2(view["y"], view["x"])),
                "quality": c["quality"], "in_grid": c["in_grid"],
            })
    return rows


def _frame(c: dict) -> dict | None:
    if c["quality"] != "gap_exceeded" and c["interpolated"]:
        return c["interpolated"]
    frames = [f for f in (c["frame_before"], c["frame_after"]) if f]
    return min(frames, key=lambda f: abs(f["offset_ms"]), default=None)


def _seconds(start: str, end: str) -> float:
    return (datetime.fromisoformat(end) - datetime.fromisoformat(start)).total_seconds()

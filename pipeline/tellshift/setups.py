import math

RADIUS_CM = 200
YAW_DEG = 15


def _near(a: dict, b: dict) -> bool:
    d = math.dist((a["x"], a["y"], a["z"]), (b["x"], b["y"], b["z"]))
    dyaw = abs((a["yaw"] - b["yaw"] + 180) % 360 - 180)
    return d <= RADIUS_CM and dyaw <= YAW_DEG


def matches(anchor: dict, casts: list[dict]) -> set[tuple]:
    return {(c["game_id"], c["round_no"]) for c in casts if _near(anchor, c)}


def best_anchor(casts: list[dict]) -> dict | None:
    return max(casts, key=lambda a: len(matches(a, casts)), default=None)

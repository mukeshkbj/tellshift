import math

RADIUS_CM = 200
YAW_DEG = 15


def near(a: dict, b: dict) -> bool:
    d = math.dist((a["x"], a["y"], a["z"]), (b["x"], b["y"], b["z"]))
    dyaw = abs((a["yaw"] - b["yaw"] + 180) % 360 - 180)
    return d <= RADIUS_CM and dyaw <= YAW_DEG


def matches(anchor: dict, casts: list[dict]) -> set[tuple]:
    return {(c["game_id"], c["round_no"]) for c in casts if near(anchor, c)}


def cast_order(c: dict) -> tuple:
    return (c["game_id"], c["round_no"], c.get("t_freeze_s") or 0, *(c.get(k, 0) for k in ("x", "y", "z", "yaw")))


def top_anchors(casts: list[dict]) -> list[dict]:
    """Rank equal coverage by compactness, giving each round one distance."""
    def rank(a):
        distances = {}
        for c in casts:
            if near(a, c):
                key = c["game_id"], c["round_no"]
                distance = math.dist((a["x"], a["y"], a["z"]), (c["x"], c["y"], c["z"]))
                distances[key] = min(distance, distances.get(key, math.inf))
        return -len(distances), math.fsum(distances.values()), cast_order(a)

    ranked = sorted((rank(c), i) for i, c in enumerate(casts))
    return [casts[i] for score, i in ranked if score[0] == ranked[0][0][0]]


def best_anchor(casts: list[dict]) -> dict | None:
    return next(iter(top_anchors(casts)), None)

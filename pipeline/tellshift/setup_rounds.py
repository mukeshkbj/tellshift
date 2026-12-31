from tellshift.setups import cast_order

EARLY_WINDOW_S = 20


def setup_casts(casts: list[dict]) -> list[dict]:
    keep: dict[tuple, dict] = {}
    for c in sorted((c for c in casts if c["t_freeze_s"] is not None), key=lambda c: (c["t_freeze_s"], cast_order(c))):
        t = c["t_freeze_s"]
        key = (c["game_id"], c["round_no"], c["player_id"], c["ability"], t >= 0)
        if t < 0:
            keep[key] = c
        elif t <= EARLY_WINDOW_S:
            keep.setdefault(key, c)
    return list(keep.values())

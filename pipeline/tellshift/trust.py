MIN_ROUNDS = 10
MIN_DECLINE_PTS = 10
MAX_SHUFFLE_P = 0.1
HOLD_RATIO = 0.6
HOLD_EARLIER_HITS = 5
HOLD_LATER_HITS = 3


def label(earlier: tuple[int, int], later: tuple[int, int], *, earlier_maps_hit: int, later_maps: int,
          shuffle_p: float | None) -> str:
    (k1, n1), (k2, n2) = earlier, later
    if n2 == 0:
        return "no_later_data"
    if n1 < MIN_ROUNDS or n2 < MIN_ROUNDS:
        return "too_little_data"
    decline = 100 * (k1 / n1 - k2 / n2)
    if decline >= MIN_DECLINE_PTS and later_maps >= 2 and shuffle_p is not None and shuffle_p <= MAX_SHUFFLE_P:
        return "dropped"
    if k1 >= HOLD_EARLIER_HITS and earlier_maps_hit >= 2 and k2 >= HOLD_LATER_HITS and k2 / n2 >= HOLD_RATIO * k1 / n1:
        return "holds" if later_maps >= 2 else "one_map"
    return "declined_uncertain" if decline >= MIN_DECLINE_PTS else "inconclusive"

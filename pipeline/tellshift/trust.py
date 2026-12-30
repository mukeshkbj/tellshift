from scipy.stats import fisher_exact

MIN_ROUNDS = 10
DROP_P = 0.1
HOLD_RATIO = 0.6


def label(earlier: tuple[int, int], later: tuple[int, int]) -> str:
    (k1, n1), (k2, n2) = earlier, later
    if n1 < MIN_ROUNDS or n2 < MIN_ROUNDS:
        return "too little data"
    if fisher_exact([[k1, n1 - k1], [k2, n2 - k2]], alternative="greater").pvalue < DROP_P:
        return "dropped"
    if k2 / n2 >= HOLD_RATIO * k1 / n1:
        return "holds"
    return "observed decline, uncertain"

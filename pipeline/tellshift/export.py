import math
from collections import defaultdict
from functools import cache
from itertools import combinations
from pathlib import Path

from tellshift import meta
from tellshift.casts import build_casts
from tellshift.presets import MAP, PRESETS
from tellshift.rounds import build_rounds
from tellshift.setup_rounds import setup_casts
from tellshift.setups import RADIUS_CM, YAW_DEG, cast_order, matches, near, top_anchors
from tellshift.trust import label

MIN_SETUP_ROUNDS = 5
LABEL_TEXT = {
    "one_map": "Repeated on one map",
    "sensitive": "Depends on setup choice",
    "holds": "Holds",
    "dropped": "Dropped",
    "declined_uncertain": "Observed decline, uncertain",
    "inconclusive": "No clear change",
    "too_little_data": "Too little data",
    "no_later_data": "No later map on this agent",
}


def _rounds(c: dict) -> tuple:
    return c["game_id"], c["round_no"]


def _dist(a: dict, b: dict) -> float:
    return math.dist((a["x"], a["y"], a["z"]), (b["x"], b["y"], b["z"]))


def _discover(casts: list[dict], ties: list | None = None) -> list[dict]:
    anchors, remaining = [], casts
    while candidates := top_anchors(remaining):
        anchor = candidates[0]
        covered = matches(anchor, remaining)
        if len(covered) < MIN_SETUP_ROUNDS:
            break
        if ties is not None:
            ties.append((remaining, candidates[1:]))
        anchors.append(anchor)
        remaining = [c for c in remaining if _rounds(c) not in covered]
    return anchors


def _assign(anchors: list[dict], casts: list[dict]) -> list[list[dict]]:
    assigned = [[] for _ in anchors]
    for c in casts:
        hits = [i for i, a in enumerate(anchors) if near(a, c)]
        if hits:
            assigned[min(hits, key=lambda i: _dist(anchors[i], c))].append(c)
    return assigned


def _hits(rounds: set[tuple], eligible: dict[str, set]) -> dict[str, int]:
    return {sid: len(rounds & r) for sid, r in eligible.items()}


def _rate(hits: dict[str, int], eligible: dict[str, set], sids) -> float:
    n = sum(len(eligible[s]) for s in sids)
    return sum(hits[s] for s in sids) / n if n else 0.0


def _shuffle_p(group: list[dict], eligible: dict[str, set], later: set[str], observed: float) -> float | None:
    sids = sorted(eligible)
    if len(later) < 2 or len(later) >= len(sids):
        return None
    splits = list(combinations(sids, len(later)))
    extreme = 0
    for split in splits:
        earlier = [s for s in sids if s not in split]
        anchors = _discover([c for c in group if c["series_id"] in earlier])
        declines = [_rate(h, eligible, earlier) - _rate(h, eligible, split)
                    for h in (_hits({_rounds(c) for c in a}, eligible) for a in _assign(anchors, group))]
        extreme += max(declines, default=0.0) >= observed - 1e-9
    return extreme / len(splits)


def score_setups(maps: list[dict], setup: list[dict], every: list[dict], played: dict[tuple[str, str], dict]) -> list[dict]:
    groups, all_casts = defaultdict(list), defaultdict(dict)
    for c in setup:
        groups[(c["player_id"], c["agent"], c["ability"])].append(c)
    for c in sorted(every, key=cast_order):
        all_casts[(c["player_id"], c["agent"], c["ability"])].setdefault(_rounds(c), c)
    index = {m["series_id"]: i for i, m in enumerate(maps)}
    later = {m["series_id"] for m in maps if m["later"]}

    setups = []
    for key, group in groups.items():
        player, agent, ability = key
        agents = {m["series_id"]: played.get((m["series_id"], player), {}).get("agent") for m in maps}
        eligible = {sid: played[(sid, player)]["rounds"] for sid, a in agents.items() if a == agent}
        if not eligible:
            continue
        group.sort(key=cast_order)
        ties = []
        anchors = _discover([c for c in group if c["series_id"] not in later], ties)
        for pos, (anchor, assigned) in enumerate(zip(anchors, _assign(anchors, group))):
            by_round = {_rounds(c): c for c in assigned}
            hits, any_hits = _hits(set(by_round), eligible), _hits(set(all_casts[key]), eligible)
            frozen, revealed = ([s for s in eligible if (s in later) == side] for side in (False, True))

            def totals(sids, counts):
                return sum(counts[s] for s in sids), sum(len(eligible[s]) for s in sids)

            (k1, n1), (k2, n2) = totals(frozen, hits), totals(revealed, hits)
            decline = _rate(hits, eligible, frozen) - _rate(hits, eligible, revealed)
            shuffle = _shuffle_p(group, eligible, set(revealed), decline) if n2 else None
            verdict = label((k1, n1), (k2, n2), earlier_maps_hit=sum(hits[s] > 0 for s in frozen),
                            later_maps=len(revealed), shuffle_p=shuffle)
            # Vary only this discovery step. Rebuild subsequent anchors and
            # rerun nearest assignment without using later rounds to choose a winner.
            remaining, alternatives = ties[pos]
            later_counts = {k2}
            for alt in alternatives:
                covered = matches(alt, remaining)
                rest = _discover([c for c in remaining if _rounds(c) not in covered])
                variant = _assign(anchors[:pos] + [alt] + rest, group)[pos]
                alt_hits = _hits({_rounds(c) for c in variant}, eligible)
                later_counts.add(totals(revealed, alt_hits)[0])
            if len(later_counts) > 1 and verdict not in ("too_little_data", "no_later_data"):
                verdict = "sensitive"
            farthest_first = sorted(group, key=lambda c: -_dist(anchor, c))
            shown = {_rounds(c): c for c in farthest_first} | by_round
            setups.append({
                "id": f"{player}-{ability}-{anchor['series_id']}-{anchor['round_no']}",
                "player_id": player, "agent": agent, "ability": ability,
                "anchor": {k: anchor[k] for k in ("x", "y", "z", "yaw")} | {"map": index[anchor["series_id"]], "round": anchor["round_no"]},
                "strip": [{"k": hits.get(m["series_id"], 0), "n": len(eligible.get(m["series_id"], ())),
                           "eligible": m["series_id"] in eligible, "agent_played": agents[m["series_id"]]} for m in maps],
                "frozen": {"k": k1, "n": n1, "any": totals(frozen, any_hits)[0]},
                "revealed": {"k": k2, "n": n2, "any": totals(revealed, any_hits)[0], "maps": len(revealed),
                             "later_range": [min(later_counts), max(later_counts)],
                             "label": verdict, "label_text": LABEL_TEXT[verdict],
                             "delta_pts": round(-100 * decline) if n2 else None, "shuffle_p": shuffle},
                "rounds": [_round_row(index[sid], rnd, shown.get(rnd), rnd in by_round, all_casts[key].get(rnd))
                           for sid in sorted(eligible, key=index.get) for rnd in sorted(eligible[sid], key=lambda r: r[1])],
            })
    return sorted(setups, key=lambda s: -s["frozen"]["k"])


def _round_row(map_index: int, rnd: tuple, cast: dict | None, hit: bool, any_cast: dict | None) -> dict:
    event = cast or any_cast
    return {"map": map_index, "round": rnd[1], "hit": hit, "t": event and event["t_freeze_s"],
            "outside_window": cast is None and any_cast is not None,
            "cast": cast and {k: cast[k] for k in ("x", "y", "z", "yaw")}}


@cache
def _map_rounds(path: Path) -> list[dict]:
    return [r for r in build_rounds(path) if r["map"] == MAP]


def build_preset(data_dir: Path, name: str) -> dict:
    preset = PRESETS[name]
    team = preset["team"]
    games, series, names = meta.valid_games(data_dir), meta.series(data_dir), meta.player_names(data_dir)
    roster, by_game = meta.roster(data_dir), defaultdict(dict)
    for (game, player), entry in roster.items():
        by_game[game][player] = entry
    maps, setup, every, played, bounds, later = [], [], [], {}, None, False
    for sid in preset["series"]:
        rounds = [r for r in _map_rounds(data_dir / f"val/events_{sid}_grid.jsonl.zst") if r["game_id"] in games]
        bounds = bounds or next((r["bounds"] for r in rounds if r["bounds"]), None)
        game = games[rounds[0]["game_id"]]
        opponent = game["team2_name"] if game["team1_id"] == team else game["team1_name"]
        maps.append({"series_id": sid, "date": series[sid]["scheduled_start"][:10], "opponent": opponent, "later": later})
        for r in rounds:
            if r["sides"].get(team) != "defender":
                continue
            for player, (t, agent) in by_game[r["game_id"]].items():
                if t == team:
                    played.setdefault((sid, player), {"agent": agent, "rounds": set()})["rounds"].add((r["game_id"], r["round_no"]))
        casts = [c for c in build_casts(data_dir / f"val-ability-supplements/{sid}.jsonl.zst", rounds, roster)
                 if c["team_id"] == team and c["side"] == "defender"]
        every += casts
        setup += setup_casts(casts)
        later = later or sid == preset["cutoff"]
    setups = score_setups(maps, setup, every, played)
    for s in setups:
        s["player"] = names.get(s["player_id"], s["player_id"])
    return {
        "schema": 1, "id": name, "team": preset["label"], "map": MAP, "bounds": bounds,
        "geometry": {"radius_cm": RADIUS_CM, "yaw_deg": YAW_DEG},
        "cutoff_index": next(i for i, m in enumerate(maps) if m["later"]), "maps": maps, "setups": setups,
    }


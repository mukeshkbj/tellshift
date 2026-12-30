from collections import defaultdict
from pathlib import Path

from tellshift import meta
from tellshift.casts import build_casts
from tellshift.presets import MAP, PRESETS
from tellshift.rounds import build_rounds
from tellshift.setup_rounds import setup_casts
from tellshift.setups import best_anchor, matches
from tellshift.trust import label

MIN_SETUP_ROUNDS = 3
ANCHOR_KEYS = ("x", "y", "z", "yaw")


def score_setups(maps: list[dict], casts: list[dict], played: dict[tuple[str, str], dict]) -> list[dict]:
    groups = defaultdict(list)
    for c in casts:
        groups[(c["player_id"], c["agent"], c["ability"])].append(c)
    later_series = {m["series_id"] for m in maps if m["later"]}

    setups = []
    for (player, agent, ability), group in groups.items():
        remaining = [c for c in group if c["series_id"] not in later_series]
        while (anchor := best_anchor(remaining)) and len(covered := matches(anchor, remaining)) >= MIN_SETUP_ROUNDS:
            remaining = [c for c in remaining if (c["game_id"], c["round_no"]) not in covered]
            setups.append(_score(maps, group, played, player, agent, ability, anchor))
    return sorted(setups, key=lambda s: -s["earlier"][0])


def _score(maps, group, played, player, agent, ability, anchor):
    strip, any_hits = [], []
    for m in maps:
        p = played.get((m["series_id"], player))
        eligible = bool(p) and p["agent"] == agent
        rounds = p["rounds"] if eligible else set()
        in_map = [c for c in group if c["series_id"] == m["series_id"]]
        strip.append({**m, "k": len(matches(anchor, in_map) & rounds), "n": len(rounds), "eligible": eligible,
                      "agent_played": p["agent"] if p else None})
        any_hits.append(len({(c["game_id"], c["round_no"]) for c in in_map} & rounds))

    def total(later, values):
        return sum(v for v, m in zip(values, maps) if m["later"] == later), sum(s["n"] for s in strip if s["later"] == later)

    earlier, later = total(False, [s["k"] for s in strip]), total(True, [s["k"] for s in strip])
    return {
        "player_id": player, "agent": agent, "ability": ability,
        "anchor": {k: anchor[k] for k in ANCHOR_KEYS} | {"series_id": anchor["series_id"], "round_no": anchor["round_no"]},
        "strip": strip, "earlier": earlier, "later": later, "label": label(earlier, later),
        "any_cast": {"earlier": total(False, any_hits), "later": total(True, any_hits)},
        "evidence": [{k: c[k] for k in ("series_id", "round_no", "t_freeze_s", "x", "y")}
                     for c in group if (c["game_id"], c["round_no"]) in matches(anchor, [c])],
    }


def build_preset(data_dir: Path, name: str) -> dict:
    preset = PRESETS[name]
    team = preset["team"]
    valid, roster, names, series = meta.valid_games(data_dir), meta.roster(data_dir), meta.player_names(data_dir), meta.series(data_dir)
    maps, casts, played, bounds = [], [], {}, None
    later = False
    for sid in preset["series"]:
        rounds = [r for r in build_rounds(data_dir / f"val/events_{sid}_grid.jsonl.zst") if r["map"] == MAP and r["game_id"] in valid]
        bounds = bounds or next((r["bounds"] for r in rounds if r["bounds"]), None)
        maps.append({"series_id": sid, "date": series[sid]["scheduled_start"][:10], "teams": series[sid]["teams"], "later": later})
        for r in rounds:
            if r["sides"].get(team) != "defender":
                continue
            for (game, player), (t, agent) in roster.items():
                if game == r["game_id"] and t == team:
                    played.setdefault((sid, player), {"agent": agent, "rounds": set()})["rounds"].add((game, r["round_no"]))
        casts += [c for c in setup_casts(build_casts(data_dir / f"val-ability-supplements/{sid}.jsonl.zst", rounds, roster))
                  if c["team_id"] == team and c["side"] == "defender"]
        later = later or sid == preset["cutoff"]
    setups = score_setups(maps, casts, played)
    for s in setups:
        s["player"] = names.get(s["player_id"], s["player_id"])
    return {"preset": name, "team": preset["label"], "map": MAP, "bounds": bounds, "cutoff": preset["cutoff"], "maps": maps, "setups": setups}

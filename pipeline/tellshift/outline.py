import csv
import json
from compression import zstd
from pathlib import Path

import numpy as np
from scipy import ndimage
from scipy.cluster.vq import kmeans2

from tellshift.read import iter_events

CELL_CM = 100
MIN_HOLE_CELLS = 6
MIN_PART_CELLS = 30


def walkable_rings(points: np.ndarray, bounds: dict) -> list[list[list[int]]]:
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    (x0, y0), (x1, y1) = (bounds["min"]["x"], bounds["min"]["y"]), (bounds["max"]["x"], bounds["max"]["y"])
    xe, ye = np.arange(x0, x1 + CELL_CM, CELL_CM), np.arange(y0, y1 + CELL_CM, CELL_CM)
    counts, _, _ = np.histogram2d(points[:, 0], points[:, 1], bins=[xe, ye])
    occ = ndimage.binary_closing(counts >= 2)
    holes = ndimage.binary_fill_holes(occ) & ~occ
    hole_ids, n = ndimage.label(holes)
    occ |= np.isin(hole_ids, 1 + np.flatnonzero(ndimage.sum(holes, hole_ids, range(1, n + 1)) < MIN_HOLE_CELLS))
    part_ids, n = ndimage.label(occ)
    occ = np.isin(part_ids, 1 + np.flatnonzero(ndimage.sum(occ, part_ids, range(1, n + 1)) >= MIN_PART_CELLS))
    smooth = ndimage.gaussian_filter(occ.astype(float), 0.6).T
    cs = plt.contour((xe[:-1] + xe[1:]) / 2, (ye[:-1] + ye[1:]) / 2, smooth, levels=[0.5])
    plt.close()
    return [np.round(r).astype(int).tolist() for r in cs.allsegs[0] if len(r) >= 6]


def site_labels(plants: np.ndarray, attacker_spawn: np.ndarray) -> list[dict]:
    centres, _ = kmeans2(plants, 3, seed=1, minit="++")
    facing = np.array([1.0, 0.0]) if attacker_spawn[0] < plants[:, 0].mean() else np.array([-1.0, 0.0])
    left = np.array([-facing[1], facing[0]])
    ordered = sorted(centres, key=lambda c: -float(np.dot(c - attacker_spawn, left)))
    return [{"text": f"{s} Site", "x": round(float(c[0])), "y": round(float(c[1]))} for s, c in zip("ABC", ordered)]


def build_outline(data_dir: Path, map_name: str) -> dict:
    games = [r for r in csv.DictReader(open(data_dir / "meta/games.csv", encoding="utf-8"))
             if r["title"] == "val" and r["map"] == map_name and r["session_valid"] == "True"]
    ids, series = {r["game_id"] for r in games}, sorted({r["series_id"] for r in games})
    casts, plants, spawns, bounds = [], [], {"attacker": [], "defender": []}, None
    for sid in series:
        sup = data_dir / f"val-ability-supplements/{sid}.jsonl.zst"
        if sup.exists():
            with zstd.open(sup, "rt", encoding="utf-8") as f:
                for line in f:
                    c = json.loads(line)
                    if c["game_id"] in ids and c["quality"] == "ok" and c["interpolated"]:
                        casts.append((c["interpolated"]["position"]["x"], c["interpolated"]["position"]["y"]))
        game = None
        for _, e in iter_events(data_dir / f"val/events_{sid}_grid.jsonl.zst", {"game-started-round", "player-completed-plantBomb"}):
            if e["type"] == "game-started-round":
                game = e["actor"]["id"]
                bounds = bounds or e["actor"]["state"]["map"].get("bounds")
            if game not in ids:
                continue
            if e["type"] == "player-completed-plantBomb" and (p := e["actor"]["state"]["game"].get("position")):
                plants.append((p["x"], p["y"]))
            elif e.get("includesFullState"):
                g = next(x for x in e["seriesState"]["games"] if x["id"] == game)
                for t in g["teams"]:
                    spawns[t["side"]] += [(p["position"]["x"], p["position"]["y"]) for p in t["players"] if p.get("position")]
    attacker, defender = (np.median(np.array(spawns[s]), axis=0) for s in ("attacker", "defender"))
    labels = site_labels(np.array(plants), attacker) + [
        {"text": "Attacker Spawn", "x": round(float(attacker[0])), "y": round(float(attacker[1]))},
        {"text": "Defender Spawn", "x": round(float(defender[0])), "y": round(float(defender[1]))},
    ]
    return {"map": map_name, "bounds": bounds, "rings": walkable_rings(np.array(casts), bounds), "labels": labels,
            "source": f"{len(casts)} cast positions and {len(plants)} plants from {len(games)} games"}

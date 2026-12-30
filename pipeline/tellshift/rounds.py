from pathlib import Path

from tellshift.read import iter_events

TYPES = {"game-started-round", "round-ended-freezetime", "team-won-round", "series-!started-game"}


def build_rounds(path: Path) -> list[dict]:
    rounds: dict[tuple, dict] = {}
    rolled_back: set[tuple] = set()
    game = None
    for env, e in iter_events(path, TYPES):
        match e["type"]:
            case "game-started-round":
                g = e["actor"]["state"]
                game = g["id"]
                n = e["target"]["state"]["sequenceNumber"]
                rounds[(env.session, game, n)] = {
                    "series_id": env.series_id, "session": env.session, "game_id": game, "round_no": n,
                    "map": g["map"]["name"], "patch": g["titleVersion"]["name"], "started_at": env.occurred_at,
                    "freeze_end_at": None, "sides": {t["id"]: t["side"] for t in g["teams"]}, "winner_team_id": None, "bounds": g["map"].get("bounds"),
                }
            case "round-ended-freezetime":
                rounds[(env.session, game, _round_no(e["actor"]))]["freeze_end_at"] = env.occurred_at
            case "team-won-round":
                rounds[(env.session, game, _round_no(e["target"]))]["winner_team_id"] = e["actor"]["id"]
            case "series-!started-game":
                rolled_back.add((env.session, e["target"]["id"]))
    return [r for k, r in rounds.items() if k[:2] not in rolled_back]


def _round_no(entity: dict) -> int:
    return int(entity["id"].removeprefix("round-"))

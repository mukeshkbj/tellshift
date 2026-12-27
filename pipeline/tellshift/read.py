import json
from collections.abc import Iterator
from compression import zstd
from dataclasses import dataclass
from pathlib import Path

SESSION_START = "grid-started-feed"


@dataclass(frozen=True)
class Envelope:
    series_id: str
    occurred_at: str
    sequence: int
    session: int


def iter_events(path: Path, types: set[str]) -> Iterator[tuple[Envelope, dict]]:
    wanted = types | {SESSION_START}
    session = 0
    with zstd.open(path, "rt", encoding="utf-8") as f:
        for line in f:
            if not any(t in line for t in wanted):
                continue
            env = json.loads(line)
            for event in env["events"]:
                if event["type"] == SESSION_START:
                    session += 1
                if event["type"] in types:
                    yield Envelope(env["seriesId"], env["occurredAt"], env["sequenceNumber"], session), event

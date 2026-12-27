import json
from compression import zstd

import pytest


@pytest.fixture
def write_zst(tmp_path):
    def write(name, lines):
        path = tmp_path / name
        with zstd.open(path, "wt", encoding="utf-8") as f:
            for line in lines:
                f.write(json.dumps(line) + "\n")
        return path

    return write


def envelope(seq, occurred_at, *events, series_id="1"):
    return {
        "id": f"env-{seq}",
        "occurredAt": occurred_at,
        "seriesId": series_id,
        "sequenceNumber": seq,
        "events": [{"id": f"ev-{seq}-{i}", **e} for i, e in enumerate(events)],
    }

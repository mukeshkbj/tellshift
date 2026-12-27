from conftest import envelope
from tellshift.read import iter_events


def test_yields_only_requested_types_in_order_with_session(write_zst):
    path = write_zst("s.jsonl.zst", [
        envelope(1, "t1", {"type": "grid-started-feed"}),
        envelope(2, "t2", {"type": "player-used-ability"}, {"type": "player-damaged-player"}),
        envelope(3, "t3", {"type": "player-damaged-player"}),
        envelope(1, "t4", {"type": "grid-started-feed"}),
        envelope(2, "t5", {"type": "player-used-ability"}),
    ])

    got = [(m.occurred_at, m.session, e["type"]) for m, e in iter_events(path, {"player-used-ability"})]

    assert got == [("t2", 1, "player-used-ability"), ("t5", 2, "player-used-ability")]

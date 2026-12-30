import numpy as np

from tellshift.outline import site_labels, walkable_rings


def test_square_room_with_pillar_gives_outer_ring_and_hole():
    xs, ys = np.meshgrid(np.arange(1000, 3000, 25), np.arange(1000, 3000, 25))
    pts = np.c_[xs.ravel(), ys.ravel()]
    pts = pts[~((abs(pts[:, 0] - 2000) < 400) & (abs(pts[:, 1] - 2000) < 400))]

    rings = walkable_rings(pts, {"min": {"x": 0, "y": 0}, "max": {"x": 4000, "y": 4000}})

    assert len(rings) == 2


def test_sites_are_lettered_left_to_right_from_attacker_spawn():
    plants = np.array([[5000, 4000], [5000, 0], [5000, -4000]] * 5, dtype=float)

    labels = site_labels(plants, np.array([0.0, 0.0]))

    assert [(l["text"], l["y"]) for l in labels] == [("A Site", 4000), ("B Site", 0), ("C Site", -4000)]

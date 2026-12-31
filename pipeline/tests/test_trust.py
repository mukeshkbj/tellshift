import pytest

from tellshift.trust import label


@pytest.mark.parametrize("earlier, later, maps_hit, later_maps, shuffle_p, expected", [
    ((14, 47), (2, 24), 4, 2, 0.05, "dropped"),
    ((14, 47), (2, 24), 4, 2, 0.19, "declined_uncertain"),
    ((10, 24), (0, 12), 2, 1, 0.33, "declined_uncertain"),
    ((16, 24), (6, 12), 2, 1, 0.67, "one_map"),
    ((16, 24), (12, 24), 2, 2, 0.67, "holds"),
    ((3, 47), (1, 24), 2, 2, 0.5, "inconclusive"),
    ((16, 24), (2, 12), 1, 1, 0.33, "declined_uncertain"),
    ((8, 9), (1, 12), 2, 2, 0.05, "too_little_data"),
    ((8, 20), (0, 0), 2, 0, None, "no_later_data"),
])
def test_label(earlier, later, maps_hit, later_maps, shuffle_p, expected):
    assert label(earlier, later, earlier_maps_hit=maps_hit, later_maps=later_maps, shuffle_p=shuffle_p) == expected

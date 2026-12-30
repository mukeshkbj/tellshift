import pytest

from tellshift.trust import label


@pytest.mark.parametrize("earlier, later, expected", [
    ((14, 47), (2, 24), "dropped"),
    ((16, 24), (6, 12), "holds"),
    ((3, 8), (1, 5), "too little data"),
    ((8, 20), (1, 6), "too little data"),
    ((12, 30), (2, 12), "observed decline, uncertain"),
    ((5, 20), (8, 12), "holds"),
])
def test_label(earlier, later, expected):
    assert label(earlier, later) == expected

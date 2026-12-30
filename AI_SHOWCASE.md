# How AI and JetBrains tools built TellShift

This file records each agent task: the goal, the tool, the prompt, what the agent produced, what the human corrected, and the test result.

## Tools

| Tool | Used for |
|---|---|
| PyCharm | Pipeline code, tests, profiling |
| WebStorm | Web app |
| JetBrains Air | Agent workspace (Junie, Claude) |

## Log

### 2026-12-20: Idea selection and design review
- **Goal:** pick the category and idea with the best chance to win.
- **What happened:** three models (Claude Sonnet 5.5, GPT-6.3 Astra, Grok 4.7) proposed ideas independently from one shared brief. All three chose Category 1. A second round reviewed the design as a pro analyst and as a judge.
- **Human correction:** two models disagreed on whether the yunie Vyse result could be reproduced. A check of `meta/games.csv` showed 7 Cloud9 GC Lotus maps, which matched the split one model used.
- **Result:** design revision 2, which adds frozen setup definitions, the pre-barrier rule and backtesting.

### 2026-12-27: Stream reader, round index, cast table, setup rule (Tasks 1.1–1.4)
- **Tool:** Claude agent, test-first.
- **What happened:** the agent inspected real event shapes before writing code. It found that `round-ended-freezetime` and `team-won-round` name only the round, so the round index takes the game from the last `game-started-round`. It also found that GRID rules block all `.zst` files in git, so test fixtures are built in a temporary folder.
- **Check:** series 2972904 gives Lotus 20, Summit 19 and Split 24 rounds, the same as `meta/games.csv`. The rolled-back game is dropped.

### 2026-12-27: Reproducing a claim from another model (Task 1.6)
- **Goal:** confirm GPT-6.3 Astra's yunie Vyse shear result before using it in the demo. Grok 4.7 had said the result could not be reproduced.
- **What happened:** `tests/test_real_data.py` re-derives it from raw data. The test finds the same anchor (series 2972904, round 19) and the same counts: 14/47 on the first 5 Lotus maps and 2/24 on the last 2.
- **Human judgement:** the per-map counts (0/9, 4/11, 1/8, 7/12, 2/7) show that the earlier rate comes mostly from 2 maps. A single "fading" headline would mislead, so the UI shows a match strip.

### 2026-12-30: First test run in PyCharm (first JetBrains tool evidence)
- **Tool:** PyCharm 2026.3 (Pro, hackathon All Products Pack), interpreter `pipeline/.venv` (Python 3.14.7).
- **What happened:** the developer ran "Python tests in tests" from PyCharm's test runner. PyCharm's saved test history (`testHistory`, run at 15:33 on 30 Dec 2026) records 15 total, 15 passed, duration 5983 ms. The run covered test_casts (4), test_read (1), test_real_data (2), test_rounds (3), test_setup_rounds (2) and test_setups (3).
- **Note:** PyCharm also logged `ImportError: No module named pip` (exit code 4) when it tried to inspect packages, because uv environments do not include pip. The test run was not affected.
- **Earlier entries:** the work logged above for 20–27 Dec was done with Claude in T3 Code, before the JetBrains tools were set up. From this point, tasks start in PyCharm, WebStorm or Air.

### 2026-12-30: Trust labels and preset export (R1, R2)
- **Tool:** Claude in T3 Code. Junie and Air have no command-line tool, so this agent could not drive them. The tests were run with `uv run pytest`.
- **What happened:** `trust.py` labels each setup with a one-sided Fisher test. `export.py` freezes setups on the earlier Lotus maps and scores them on every map. The data test now checks the exported JSON itself, so the demo numbers come from the same code the app reads.
- **Decision:** the label `new` was dropped, because a setup defined on earlier maps is never absent there.
- **Finding:** Elab0rate's razorvine setup goes from 10/24 to 0/12 (`dropped`), next to her shear setup that holds (16/24 to 6/12).

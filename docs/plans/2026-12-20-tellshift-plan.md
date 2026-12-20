# TellShift Implementation Plan (revision 2)

> **For Claude:** REQUIRED SUB-SKILL: Use `executing-plans` to implement task-by-task.

**Goal:** Ship a Category 1 submission by **10 Jan 2027**. The hard deadline is 12 Jan 2027, 19:00 GMT. The tool tells an analyst which opponent setups still hold and which ones a naive count gets wrong.
**Architecture:** A Python pipeline streams the GRID feed and the ability supplement. It builds a round index and a per-round setup table, then freezes setup definitions on earlier maps and scores later maps. The output is aggregate JSON. A static React app shows the prep workflow on hand-labelled map outlines. Design: [2026-12-20-tellshift-design.md](2026-12-20-tellshift-design.md).
**Tech Stack:** Python 3.14, polars, scipy, pytest · Vite, React, TypeScript, Vitest, Playwright, html-to-image · PyCharm, WebStorm, JetBrains Air + Junie.

## Ground rules for every task

- Do not put any data file or derived dataset in git. Before each commit, run `git diff --cached --name-only | grep -Ei '\.(zst|jsonl|parquet|sqlite|duckdb)$|^out/'`. The expected output is empty.
- Do agent work in JetBrains Air or Junie. After each task, add one entry to `AI_SHOWCASE.md`: the task, the prompt, the agent output, the human correction and the test result.
- Data path: `STL_DATA_DIR`. The default is `../stl-hackathon-2026-grid-starter`.
- Tests build small synthetic `.jsonl.zst` fixtures in `tmp_path`. The gitignore blocks `*.zst`, so no fixture file is committed.

## Schedule

| Dates | Phase | Exit check |
|---|---|---|
| 20–21 Dec | 0. Setup | Repo public with license; IDEs and Air work; clarification request sent; user-test person found |
| 22–24 Dec | 1a. Round index + setup table | `pytest` passes; yunie numbers reproduced |
| 25–27 Dec | 1b. Freeze, trust labels, story search | 3 defensible demo stories recorded in `progress.md` |
| 28 Dec–3 Jan | 2. Web: home, map view, setup detail | Prep flow works on 3 maps with real data |
| 4–6 Jan | 3. Brief card, backtest, snapshot diff | All 6 screens work |
| 7 Jan | 3b. User test | Timed task and a quote recorded |
| 8–10 Jan | 4. Ship | Site or judge build live; video public; form submitted |
| 11–12 Jan | Buffer | Fixes only |

---

## Phase 0: Setup

### Task 0.1: Accounts and tools
- Check email for the JetBrains All Products Pack and AI Ultimate codes. If they have not arrived, start the 30-day trial.
- Install PyCharm and WebStorm. Enable JetBrains Air and Junie.
- Join the Cloud9 Discord.

### Task 0.2: Data location
- Move the GRID clone to `/Users/mukeshagrawal/.t3/projects/stl-hackathon-2026-grid-starter`. A copy exists in this session's scratchpad.
- Run `ls $STL_DATA_DIR/val/series.csv`. The file must exist.

### Task 0.3: Repo skeleton
**Files:** `LICENSE` (MIT), `.gitignore`, `README.md`, `AI_SHOWCASE.md`, `.junie/guidelines.md`, `pipeline/pyproject.toml`, `web/` (Vite React TS), `maps/`.
- `.gitignore`: add the full block from the GRID README, plus `out/`, `node_modules/` and `.venv/`. Do not ignore `.idea/`, `.junie/` or `.air/`.
- `.junie/guidelines.md` holds the data rule, the test command, and the "never claim landing spots" rule.
- Create the public GitHub repo. Confirm that the license shows in About.
- Commit: `chore: project skeleton, MIT license, data-safe gitignore`.

### Task 0.4: Clarification request and user tester
- Ask the organizers in writing: "May a hosted demo include aggregate counts, rates and evidence references (series id, round, time) derived from GRID data, with no raw events?" Record the answer in `progress.md`.
- Find one person for the 7 Jan user test: a VALORANT analyst, a coach, or a high-rank player who reviews VODs. Ask in the Cloud9 Discord or a local esports club.

---

## Phase 1a: Round index and setup table

Package `pipeline/tellshift/`, tests in `pipeline/tests/`.

### Task 1.1: Stream reader with prefilter
**Files:** `tellshift/read.py`, `tests/test_read.py`.
- `iter_events(path, types: set[str]) -> Iterator[tuple[envelope_meta, event]]`.
- Skip the JSON parse for a line that has none of the type strings as a substring.
- Test: a fixture with 5 envelopes yields only the requested types, in order.

### Task 1.2: Round index
**Files:** `tellshift/rounds.py`, `tests/test_rounds.py`.
- One row per (series_id, game_id, round_no) with:
  - `map`, `patch`, `started_at`;
  - `freeze_end_at` (from `round-ended-freezetime`);
  - the team ids with their sides;
  - `winner_team_id`;
  - `low_rate` (true when the event is VCT Americas 2025).
- Tests:
  1. Sides come from the `game-started-round` state.
  2. A game id rolled back by `series-!started-game` is dropped. Series 2972904 has one.
  3. Each feed session is handled separately.
  4. A game with `session_valid = False` in `meta/games.csv` is excluded.

### Task 1.3: Cast table
**Files:** `tellshift/casts.py`, `tellshift/abilities.py`, `tests/test_casts.py`.
- Read all supplement rows, including `in_grid: false`.
- Team and agent come from `meta/rosters.csv` (`game_id` + `player_id`). The side and round come from the round index (`game_id` + `occurred_at`).
- Position:
  - `quality = ok`: use `interpolated`.
  - `gap_exceeded`: use the nearer of `frame_before` and `frame_after`.
  - `missing_both`: drop the row.
  - Count the dropped rows for each team and map.
- `abilities.py`: `FEET = {...}` and `THROWN = {...}`. Confirm each id with one pass over the supplement, and print the counts in the test log.
- Tests:
  1. An `in_grid: false` turret gets the right team and side.
  2. A `gap_exceeded` row uses the nearer frame.
  3. The yaw wraps correctly at ±180°.

### Task 1.4: Setup per round
**Files:** `tellshift/setup_rounds.py`, `tests/test_setup_rounds.py`.
- For each (round, player, ability), keep the last cast before `freeze_end_at` and the first cast in the first 20 s.
- Test: two shear casts before barriers drop, 39 m apart, keep only the later one.

### Task 1.5: Callout zones
**Files:** `maps/{lotus,haven,<third>}.json`, `tellshift/zones.py`, `tests/test_zones.py`.
- To make each outline: plot cast positions for one map (local PNG, not committed), then draw the outline and 8–12 named zone polygons by hand in world cm.
- `zone_of(map, x, y) -> str | None` uses a point-in-polygon test.
- Test: a point inside a hand-made square zone returns its name, and a point outside returns None.
- Visual check: draw the zones over the cast density and inspect the screenshot. Use the `computer-use` skill.

### Task 1.6: Reproduce yunie (gate)
- Run the CLI: `python -m tellshift query --team 3429 --map lotus --player 15253 --ability shear --split-after 2972924`.
- Expected result: about 14/47 earlier and 2/24 recent with the pre-barrier rule. Record the actual numbers. If the numbers differ, find the reason before you continue.

## Phase 1b: Freeze, trust, stories

### Task 1.7: Anchors and the freeze
**Files:** `tellshift/setups.py`, `tests/test_setups.py`.
- Feet-placed abilities: a greedy anchor uses 2 m XYZ and 15° wrapped yaw. Repeat: take the anchor that covers the most distinct rounds, remove those rounds, and stop when an anchor covers fewer than 3 rounds.
- Thrown abilities: the key is (origin zone, aim bucket of 30°).
- 1 Hz data uses zone keys only.
- `freeze(rounds_before_cutoff) -> list[SetupDef]` and `score(defs, rounds_after) -> counts`.
- Tests:
  1. A synthetic setup present in 8 of 10 earlier rounds and 1 of 10 later rounds scores 8/10 and 1/10.
  2. The definitions do not change when later rounds are added.

### Task 1.8: Trust labels
**Files:** `tellshift/trust.py`, `tests/test_trust.py`.
- Implement the rules in the design's "Statistics rules" section with `scipy.stats.fisher_exact`.
- Test one case for each label, including the yunie counts (14/47 against 2/24). Assert the label that the rules give, and write that label into `progress.md`.

### Task 1.9: Export
**Files:** `tellshift/export.py`, `tests/test_export.py`.
- `python -m tellshift build --out ../out` writes:
  - `index.json`: teams, coverage, map pool per team;
  - `{team}/{map}.json`: setups, the match strip, labels, evidence refs, dropped-cast share;
  - `backtest/{series_id}.json` for each Cloud9 and Cloud9 GC series.
- Evidence refs hold only series id, date, round, side, `t_round_s`, the zone and the cast point.
- Test: the output validates against `web/src/schema.ts`. That file is the single source of the types, and the test checks it through JSON Schema generated from the TS types.
- Record the full build time. Add per-series caching if the build takes more than 15 minutes.

### Task 1.10: Story search
- List the top setups for 5 high-coverage opponents and for Cloud9 GC.
- Choose 3 demo stories: one `holds`, one decline (labelled `observed decline, uncertain` or `dropped`), and one backtest of a real Cloud9 GC match. Write them in `progress.md` with the real numbers.
- **Gate:** if no `holds` setup with recent n ≥ 10 exists for any opponent of Cloud9 or Cloud9 GC, use the highest-coverage team in the data for the demo, and say so in the video.

---

## Phase 2: Web

### Task 2.1: Types and loading
- `src/schema.ts` holds the types and `src/data.ts` loads the data. In development, Vite serves `../out` as `/data`.
- Vitest test: a fixture file parses.

### Task 2.2: Home (opponent prep)
- Show the opponent picker, the map pool with side win rates, the coverage meter, and a self-scout preset (Cloud9 GC).
- Playwright test: picking an opponent lists its maps, sorted by maps played.

### Task 2.3: Map view
- Draw the outline and zones from `maps/*.json`, with world-to-screen from `map.bounds`.
- The ranked sidebar shows each setup's name, k/n and label. Only the selected setups are drawn, with an aim arrow and a "cast from" marker.
- Use `design-engineering` for colour and type. Inspect the screenshots yourself.

### Task 2.4: Setup detail
- The match strip has one cell per map, with k/n, in date order. A cell is grey when its n is below 3.
- Show the evidence list with a mini-map per round and the counterexamples.
- "Copy jump list" copies lines such as `2972913 · R7 · 0:23`.

## Phase 3: Workflow

### Task 3.1: Brief card
- Pin up to 3 setups per map, then write the counterplay in a free-text field.
- Export to PNG at 1080×1350 for Discord, and to PDF through print CSS.
- Pins are stored in localStorage.
- Playwright test: pin, then export. A file is downloaded.

### Task 3.2: Backtest
- Pick a past series. Show the setups frozen before that date, each marked "appeared / did not appear" in that series.
- The headline reads "k of m pinned-worthy setups appeared".

### Task 3.3: Snapshot diff
- "Save snapshot" stores the current setups for an opponent in localStorage. A later visit marks each setup new, gone or changed.
- Test the diff function with Vitest.

### Task 3.4: User test (7 Jan)
- Task for the tester: "Prep the 3 setups to counter for team X on Lotus." Time the task, and record what they used and one quote. If the tester agrees, include the quote and their first name in the video.

## Phase 4: Ship

### Task 4.1: Deploy
- Follow the Task 0.4 answer: host the static site, or provide the judge build (3 commands in the README).

### Task 4.2: Video (under 3:00, public on YouTube)
Use no Riot art, logos or music. Follow the design's demo story:
1. 0:00–0:15 The problem.
2. 0:15–0:45 Opponent prep and a setup that holds.
3. 0:45–1:30 The yunie decline: a naive count against TellShift.
4. 1:30–2:00 Backtest.
5. 2:00–2:25 Brief card and the user-test quote.
6. 2:25–2:50 JetBrains tools and agents.

### Task 4.3: Write-ups
- Fill in the Devpost description, the methodology and the tooling explanation.
- Finish `AI_SHOWCASE.md` and link it as the bonus entry.

### Task 4.4: Final checks, then submit by 10 Jan
- The repo is public, and the license shows in About.
- `git log --all --name-only | grep -Ei '\.(zst|jsonl)$'` prints nothing.
- The README steps work on a clean clone.
- The video is under 3:00 and public.
- The demo link opens in a private browser window.

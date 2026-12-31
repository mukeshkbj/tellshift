# TellShift Implementation Plan (revision 3)

> Historical planning document. For current labels and evidence rules see [the implemented methodology](../methodology.md).

> **For Claude:** REQUIRED SUB-SKILL: Use `executing-plans` to implement task-by-task.

**Goal:** Ship a Category 1 submission by **10 Jan 2027**. The hard deadline is 12 Jan 2027, 19:00 GMT. The scope is one Lotus screen: a frozen report, a reveal of later maps, and a practice card.
**Architecture:** The Python pipeline (done: reader, rounds, casts, setup rule, anchors) exports one JSON file for each team preset. A static React app draws the setups on a hand-traced Lotus outline. Design: [2026-12-20-tellshift-design.md](2026-12-20-tellshift-design.md), section "Revision 3".
**Tech Stack:** Python 3.14, polars, scipy, pytest · Vite, React, TypeScript, Vitest, Playwright, html-to-image · PyCharm, WebStorm, JetBrains Air + Junie.

## Ground rules for every task

- Do not put any data file or derived dataset in git. Before each commit, run `git diff --cached --name-only | grep -Ei '\.(zst|jsonl|parquet|sqlite|duckdb)$|^out/'`. The expected output is empty.
- Start every task in PyCharm with Junie, in WebStorm, or in JetBrains Air. After each task, add one entry to `AI_SHOWCASE.md`: the prompt, the agent output, the human correction and the test result. Do not invent entries for earlier work.
- Keep a screen recording running during agent work, so the video can use real clips.
- Data path: `STL_DATA_DIR`. The default is `../stl-hackathon-2026-grid-starter`.
- Tests build synthetic `.jsonl.zst` fixtures in `tmp_path`. Data tests in `pipeline/tests/test_real_data.py` skip when the data is missing.

## Done

| Task | Result |
|---|---|
| 0.1–0.3 | Repo public with MIT; `.idea/` committed; both JetBrains codes redeemed (active to 28 Feb 2027) |
| 1.1–1.4 | `read.py`, `rounds.py`, `casts.py`, `setup_rounds.py`, `setups.py`, `meta.py` |
| 1.6 + stories | Data tests pass for yunie (14/47 → 2/24; any shear 39/47 → 22/24) and Elab0rate (16/24 → 6/12) |

## Schedule

| Date | Task | Exit check |
|---|---|---|
| 30 Dec | R0: interpreter, test run in PyCharm, hosting question | 15 tests pass in PyCharm's runner |
| 31 Dec | R1: trust labels · R2: preset export | `out/lotus/*.json` exists for 2 presets |
| 1 Jan | R3: Lotus outline · R4: web scaffold | Outline matches the cast-density plot |
| 2 Jan | R5: map view and setup list | Both presets render with real data |
| 3 Jan | R6: match strip and reveal | Reveal changes the counts and labels |
| 4 Jan | R7: evidence list and eligibility | The Chamber map shows "not eligible" |
| 5 Jan | R8: practice card | **Minimum shippable version complete** |
| 6 Jan | R9: judge build or hosting; README on a clean clone | Works from a fresh clone |
| 7 Jan | R10: user test and fixes | Timed task and one quote recorded |
| 8 Jan | R11: feature freeze, write-ups, record footage | All Devpost text drafted |
| 9 Jan | R12: edit and upload video | Public on YouTube, under 3:00 |
| 10 Jan | R13: final audit, submit | Devpost confirmation saved |
| 11–12 Jan | Buffer | Fixes only |

**Minimum shippable version (if days run out):** R1, R2, R3, R5, R6 and R8, the judge-build README, the video and the write-ups. Drop R7 and the user test first.

---

### R0: PyCharm setup (user, 30 Dec)
- Settings → Project → Python Interpreter → Add → Existing → `pipeline/.venv/bin/python`. This interpreter is machine-specific, so do not commit `.idea/misc.xml`.
- Right-click `pipeline/tests` → Run 'pytest in tests'. Expected: 15 passed. Take a screenshot for `AI_SHOWCASE.md`.
- Send the hosting question to the organizers. Record the answer in `progress.md`.

### R1: Trust labels
**Files:** `pipeline/tellshift/trust.py`, `pipeline/tests/test_trust.py`.
- `label(earlier: tuple[int, int], later: tuple[int, int]) -> str` uses the rules in the design section "Statistics rules", with `scipy.stats.fisher_exact(..., alternative="greater")`.
- Tests: `(14, 47), (2, 24)` gives `dropped`. `(16, 24), (6, 12)` gives `holds`. `(3, 8), (1, 5)` gives `too little data`. One case for `observed decline, uncertain`.
- Decision 2026-12-30: the label `new` is dropped. Setups are defined on the earlier maps, so a frozen setup is never absent there. A window with fewer than 10 eligible rounds gives `too little data`.
- **Done 2026-12-30.**
- Commit: `feat(pipeline): trust labels`.

### R2: Preset export
**Files:** `pipeline/tellshift/presets.py`, `pipeline/tellshift/export.py`, `pipeline/tellshift/__main__.py`, `pipeline/tests/test_export.py`.
- `PRESETS`: `yunie` = team 3429, cutoff after series 2972924. `elab0rate` = team 55261, cutoff after series 2934548. Each preset lists its Lotus series in date order.
- For each (player, agent, ability) in the preset team, run greedy anchors on the earlier maps: pick `best_anchor`, remove its rounds, and repeat while an anchor covers 3 or more rounds. Score each anchor on every map.
- Output `out/lotus/{preset}.json`:
  - `setups[]`: player, agent, ability, anchor (x, y, z, yaw), `earlier` k/n, `later` k/n, `label`, `any_cast` earlier and later, and `strip[]` with one entry per map: series_id, date, k, n, eligible.
  - `evidence[]`: series_id, round_no, `t_freeze_s`, x, y, and a matched flag.
  - `bounds` from the GRID map state.
- `python -m tellshift build` writes both files and prints the run time.
- Unit test: a synthetic two-map input gives the expected strip and label. Data test: `out` for `yunie` contains the 14/47 → 2/24 setup.
- Commit: `feat(pipeline): preset export`.
- **Revised 2026-12-30 after review (GPT-6.3 Astra, Sonnet 5.5):** labels and JSON shape below supersede the bullets above.
  - Each cast counts for its nearest setup only. Discovery needs 5 earlier rounds. "Any" counts every in-round cast of the ability.
  - Labels are machine ids: `holds`, `dropped`, `declined_uncertain`, `inconclusive`, `too_little_data`, `no_later_data`. `label_text` holds the display words.
  - `dropped` needs a decline of 10 points or more, 2 or more later maps, and a map-shuffle p ≤ 0.1. The shuffle repeats discovery for every way to pick the later maps from the eligible maps and counts splits with a decline as large. Yunie shear: p = 4/21, so `declined_uncertain`.
  - `holds` needs earlier k ≥ 5 on 2 or more maps, later k ≥ 3, and a later rate ≥ 0.6 × the earlier rate.
  - JSON: `schema`, `id`, `team`, `map`, `bounds`, `geometry`, `cutoff_index`, `maps[]` (series_id, date, opponent, later), `setups[]` (id, player, agent, ability, anchor with map index, `strip[]`, `frozen`, `revealed`, `rounds[]` with one row per eligible round: hit flag and the setup cast or the nearest other cast).
  - Result: yunie 4 setups, Elab0rate 2 setups, 7.1 s.
- **Done 2026-12-30.** Build time 6.1 s for both presets. Yunie: 8 setups; Elab0rate: 4 setups, including a razorvine setup at 10/24 → 0/12 (`dropped`). Open: the UI shows only setups with at least 5 earlier rounds (R5).

### R3: Lotus outline
**Files:** `maps/lotus.json` (committed, original work), local plot only in `out/`.
- Plot all Lotus cast positions from the supplement to `out/lotus_density.png`. Do not commit the plot.
- Trace the outline as SVG path data in world cm by hand. Place 8–10 text labels (A Site, B Main, C Link and similar) at fixed points.
- Visual check: draw the outline over the density plot, take a screenshot, and inspect it yourself.
- **Changed and done 2026-12-30:** the outline is traced by code, not by hand (`tellshift/outline.py`, `python -m tellshift outline`, 196 s). It holds 14 rings from 243,047 casts in 330 Lotus games, plus 5 labels: A, B and C Site from plant clusters, and the two spawns. Visual check passed. Open: the user confirms the site letters against the in-game minimap.

### R4: Web scaffold (WebStorm)
**Files:** `web/` (Vite React TS), `web/src/schema.ts`, `web/src/data.ts`.
- `web/src/data.ts` loads `out/lotus/*.json` with `import.meta.glob`, so the JSON is bundled into the static build. Vitest test: a made-up fixture JSON parses into the `Preset` type.
- Built by the user in WebStorm with Junie, step by step: `docs/guides/r4-webstorm.md`.
- **Done 2026-12-31** (Junie, GPT-6.1 Terra). Step 5 (Air) skipped.

### R5: Map view and setup list
- Draw the outline and labels. World-to-screen uses `bounds`.
- The setup list is ranked by earlier k. The selected setup draws a cast-from marker and an aim arrow. It never claims a landing spot.
- Yaw convention (checked 2026-12-31): `yaw` = atan2(view.y, view.x) in world coordinates, 0° along +x, positive toward +y. Evidence: on 2,037 moving casts in 3 series, 956 have yaw within ±15° of the velocity direction; with y mirrored the spread is flat. In SVG (y down), draw the arrow at angle −yaw after flipping y. The minimap orientation (y up or mirrored) still needs the user's check against the game.
- Use the `design-engineering` skill. Check screenshots yourself.
- **Done 2026-12-31** with Junie in WebStorm (`docs/guides/r5-webstorm.md`). Added zoom to the selected setup after the screenshot review.

### R6: Match strip and reveal
- The strip has one cell per map, k/n, in date order. Cells after the cutoff are hidden until the user presses "Reveal later maps".
- After the reveal, the setup shows its label, both counts, the change in points, and the any-cast rate.
- Test: Vitest render tests for hidden and revealed states (the plan's Playwright test was replaced; agent-browser screenshots cover the click).
- **Done 2026-12-31** with Junie in WebStorm (`docs/guides/r6-webstorm.md`).

### R7: Evidence list and eligibility
- Show the list of matched rounds and counterexamples. "Copy jump list" copies lines such as `2972913 · R7 · −0:15 before barriers`.
- A map where the player played another agent shows "not eligible: played Chamber".

### R8: Practice card
- Pin one setup and write the instruction. Export a 1080×1350 PNG with html-to-image. The card holds the map crop, k/n before and after, the label and 3 round references.
- Test: Vitest render test for the card; the PNG download was checked with agent-browser (1080×1350).
- **R7 and R8 done 2026-12-31** with Junie in WebStorm (`docs/guides/r7-r8-webstorm.md`).

### R9: Judge build
- Hosting is allowed with aggregates (organiser answer, 30 Dec; see `progress.md`). Deploy the static build with the two preset files and `maps/lotus.json`. Read the Riot legal terms and developer policies first.
- Riot terms (read 2026-12-31 at riotgames.com/en/legal and developer.riotgames.com/policies.html):
  - Show both notices in the site footer and the README: the "Legal Jibber Jabber" notice ("TellShift was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.") and the developer-policy notice ("TellShift isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc."). Check the exact wording on the pages before shipping.
  - Keep "VALORANT" and Riot marks out of the app name, domain and meta keywords. No Riot art, icons, logos or music. No ads, donations or paywall. No ranking that imitates an MMR or Elo system.
  - Open risk: the legal page asks fans not to use Riot maps "in a game or app". Our outline is derived from player positions, not from Riot art. The user decides whether to accept this or ask the organisers.
- The README also gives the local path: clone the data, `uv run python -m tellshift build`, `pnpm dev`.
- Test the README on a fresh clone in a temporary folder.

### R10–R13: Test, write, record, submit
- R10: give the tester the task "Which Lotus setup should we practice against, and why?" Time it and record one quote.
- R11: Devpost description, methodology, tooling explanation, and `AI_SHOWCASE.md` as the bonus entry.
- R12: follow the video beats in the design, section "Revision 3". Use no Riot art, logos or music.
- R13: the repo is public with the license; `git log --all --name-only | grep -Ei '\.(zst|jsonl)$'` prints nothing; the video is public; the demo or judge build works in a private window.

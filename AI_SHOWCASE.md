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

### 2026-12-30: Two-model review of the export (R2 revision) and the Lotus outline (R3)
- **Tools:** GPT-6.3 Astra and Claude Sonnet 5.5 reviewed commit 683d963 independently. Claude in T3 Code applied the fixes.
- **What the reviews found:** "any cast" counted only setup casts. One cast could count for two setups (Elab0rate razorvine shared 4 casts). A Fisher test on rounds ignores that rounds within a map are not independent.
- **Fix:** each cast counts for its nearest setup only. A map-level shuffle test repeats discovery for every choice of later maps. Yunie's shear setup now gives p = 4/21, so its label changed from `dropped` to `declined_uncertain`. GPT's corrected count, any shear 40/47 → 22/24, is now a data test.
- **Human judgement:** the weaker label stays. The demo says "observed decline, uncertain" and shows that the shears moved to A and C on the later maps.
- **Outline:** the Lotus outline is traced by code from 243,047 cast positions, and the site letters come from plant clusters. A rendered check showed walls and sites in the expected places.

### 2026-12-31: Web scaffold with Junie in WebStorm (R4)
- **Tool:** Junie in WebStorm 2026.3 (model GPT-6.1 Terra, JetBrains AI Ultimate). The developer ran step 1. Claude in T3 Code pasted steps 2–4 into Junie through the macOS accessibility API, approved or declined Junie's shell commands, and reviewed each step before committing it. Prompts: `docs/guides/r4-webstorm.md`.
- **What Junie built:** the Vite + React + TypeScript app, `schema.ts` (types read from the real preset and outline files), `data.ts` (presets bundled with `import.meta.glob`), and a Vitest test with an invented fixture.
- **Corrections:**
  - Junie's shell stayed in `web/`, so it wrote `schema.ts` and later `data.ts` to `web/web/src/`. Its summary still said `web/src/`. A follow-up prompt moved the file. Later prompts state that paths are relative to the repo root.
  - In step 3 Junie added an unrequested `node:test` harness that started a Vite server and created symlinks. The reviewer declined Junie's command to run it, and Junie deleted the harness.
  - Junie paused 7 minutes on a permission prompt for a read-only command. The reviewer approved it.
- **Check:** `pnpm build` and `pnpm test` (2 passed). A headless Chrome screenshot shows ":3: 2 setups" and "Cloud9 GC: 4 setups". Commits ee001a8, d965406, 795fa20, ec8194f.

### 2026-12-31: Map view and setup list with Junie in WebStorm (R5)
- **Tool:** Junie in WebStorm (GPT-6.1 Terra). Claude in T3 Code wrote the design direction and the step prompts (`docs/guides/r5-webstorm.md`), sent them to Junie, and reviewed each step with headless Chrome screenshots at 1440 and 390 px.
- **What Junie built:** colour and spacing tokens, the layout shell with both Riot notices, the Lotus map from `maps/lotus.json`, the setup list, the true-scale match zone (2 m circle, ±15° aim wedge), and zoom to the selected setup. 11 Vitest tests.
- **Review loop:** the step 3 screenshot showed the match zone was a few pixels wide at whole-map scale. A new step 4 added zoom to the selected setup. The step 4 screenshots showed the header cut off on phones and the zoom toggle reading as a label. Step 5 fixed both.
- **Air:** in step 5 Junie called the JetBrains Air IDE tool to open the app in WebStorm's built-in browser and check it. The reviewer approved two calls and declined the later repeats.
- **Tooling finding:** headless Chrome on macOS renders at least 500 px wide, so a `--window-size=390` screenshot is a cropped 500 px page. Phone screenshots now load the app in a 390 px iframe.

### 2026-12-31: Match strip and reveal with Junie in WebStorm (R6)
- **Tool:** Junie in WebStorm (GPT-6.1 Terra), driven from T3 Code with prompts in `docs/guides/r6-webstorm.md`. Each step was checked with agent-browser screenshots before and after clicking "Reveal later maps", at 1440 and 390 px.
- **What Junie built:** the match strip (one cell per map, cutoff divider, hidden later cells, "Played Chamber" for ineligible maps), the reveal result (label, k/n change in points, any-cast rate), later casts drawn as rings, and marks that scale up on the whole map.
- **Review loop:** screenshots showed the zoomed map hid the later casts, the cutoff label broke the cell alignment, the active preset looked inactive, and the marks were too small at whole-map scale. Steps 3 and 4 fixed each one.
- **Repeated corrections encoded:** Junie wrote into `web/web/` three times and twice added tests that mocked React's `useState`. Both tests were removed, and `.junie/guidelines.md` now forbids both.
- **Result:** the two demo stories render from real data. Yunie: "Observed decline, uncertain, 14/47 → 2/24 (−21 pts)", any shear 40/47 → 22/24, with the later shears at A and C. Elab0rate: "Holds, 16/24 → 6/12", the Chamber map marked "Played Chamber".

### 2026-12-31: Evidence list and practice card with Junie in WebStorm (R7, R8)
- **Tool:** Junie in WebStorm (GPT-6.1 Terra), prompts in `docs/guides/r7-r8-webstorm.md`. Review used agent-browser: click through the reveal, fill the instruction, download the PNG, and inspect the 1080×1350 file itself.
- **What Junie built:** the round-by-round evidence list with "Copy jump list" (series · round · timing), and a practice card dialog that exports a PNG with html-to-image.
- **Review loop:** screenshots showed the evidence list cut off with its copy button hidden, the card preview running off the dialog, the anchor marker covering the "B SITE" label, and empty space on the card. Two polish steps fixed them.
- **Guidelines worked:** after the `.junie/guidelines.md` update, Junie checked for `web/web/` itself, and no new test mocked React.
- **Milestone:** R8 completes the minimum shippable version: frozen report, reveal, evidence, practice card.

### 2026-12-31 — R9 review and corrections

Muse Ember flagged a tie in setup selection. The independent OpenCode review highlighted instruction carry-over and clipping. Codex reproduced the tied outcomes against the match data and the UI problems in Chrome. Codex implemented these revisions in T3 Code. The WebStorm and Junie evidence above covers the earlier implementation.

One correction changed the interpretation of a result. Three candidate positions explained six earlier Razorvine rounds equally well but gave one to three later matches. The revised UI discloses that range. A separate test checks that reversing the cast input preserves the selected anchor and counts.

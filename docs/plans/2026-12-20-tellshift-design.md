# TellShift: design (revision 3)

> Historical planning document. For current labels and evidence rules see [the implemented methodology](../methodology.md).

Date: 2026-12-20. Category 1 (VALORANT / Game Changers tactical scouting). Facts about the hackathon are in [../hackathon-brief.md](../hackathon-brief.md).

## Revision 3 (2026-12-30): scope for the last 11 days

This section overrides the later sections where they conflict. Claude Sonnet 5.5 and GPT-6.3 Astra advised on it. Grok 4.7 and Gemini could not run (a paid plan is needed, and the quota was used up).

**Scope:** Lotus only, defense, Game Changers data (5 Hz). The product is one screen and one export:

1. **Frozen report.** Pick a team preset. The map shows the setups found on the earlier Lotus maps, each with k/n. The definitions are frozen at a cutoff.
2. **Reveal later maps.** A control reveals the maps after the cutoff. The match strip gains the new cells, each setup gets its label, and the "any cast of this ability" rate shows next to the frozen setup. This answers "did they stop, or did they move it?". The control replaces the separate backtest screen.
3. **Practice card.** Pin a setup, write one practice instruction, and export a PNG with the evidence and the round references.

**Windows:** "later" means the maps after a fixed cutoff for each preset, not "the last 3 maps".

**Cut:** Haven and any third map, 1 Hz data, the map-pool home page, filters except team and ability, the snapshot diff, PDF export, outcome correlation, callout-zone polygons (fixed text labels on the outline replace them), and per-round mini-maps (a text evidence list replaces them).

**Verified demo stories** (`pipeline/tests/test_real_data.py`, 2026-12-30):

| Preset | Frozen setup | Earlier | Later | Any shear cast, earlier → later | Label |
|---|---|---|---|---|---|
| Cloud9 GC, yunie, Vyse shear | 2972904 R19 (B Site) | 14/47 (5 maps) | 2/24 (2 maps) | 40/47 → 22/24 | `declined_uncertain` (map-shuffle p = 4/21): the setup moved to A and C, the ability stayed |
| :3, Elab0rate, Vyse shear | 2934541 R10 | 16/24 (2 maps) | 6/12 (1 map) | 24/24 → 12/12 | `holds`, one later eligible map |

Revised on 2026-12-30 after review. The label rules are in the plan, task R2. The yunie headline is "observed decline, uncertain", not "dropped".

On the second later map for :3 (2972904, against Cloud9 GC), Elab0rate played Chamber. The UI marks that map "not eligible: different agent".

**Video, under 3:00:**
1. The problem: one practice session before Lotus, so which habit is still worth practicing?
2. The :3 preset: Elab0rate's shear setup at 16/24, freeze, reveal 6/12, label `holds`. The Chamber map shows as not eligible.
3. The yunie preset: 14/47, reveal 2/24, but any shear cast stays at 22/24. The setup moved.
4. The match strip: 0/9, 4/11, 1/8, 7/12, 2/7 | 1/12, 1/12. Most earlier hits come from 2 maps.
5. Pin, write the instruction, export the card. Add the tester quote if one exists.
6. JetBrains: PyCharm debugger and tests, WebStorm, one real Junie or Air correction.

## Promise

**TellShift tells an analyst which opponent tendencies deserve practice time, and which ones a naive scouting report would get wrong.**

Most scouting tools count events. TellShift defines a setup on earlier matches, freezes that definition, and then checks it against later matches. It shows the evidence and says how sure it is. Restraint is part of the product: a "do not trust this yet" result is a valid output.

## How the design was chosen

Round 1 (ideation): Claude Sonnet 5.5, GPT-6.3 Astra and Grok 4.7 chose Category 1 independently. The core idea came from Sonnet and Grok (a setup map with evidence). The hook came from GPT (is the tendency still true).

Round 2 (critique): each model reviewed revision 1 as a tier-1 analyst and as a judge. They agreed on these changes:

| Change | Source | Why |
|---|---|---|
| Freeze setup definitions on earlier matches, then test later matches | GPT, Sonnet | Clustering both windows together uses the future to judge the future |
| Shift test reports counts and the difference; tags need minimum samples | All three | Wilson overlap fires rarely and is not a test. The yunie example tags `stable` under revision 1's own rule |
| Count the last cast before barriers drop as the setup | GPT | Players re-cast before barriers drop. With this rule the yunie result becomes 14/47 → 2/24 |
| Keep supplement casts with `in_grid: false` | Grok | In series 2748746, 25 of 93 turrets and 10 of 43 alarmbots are `in_grid: false`. These are buy-phase defaults, the setups coaches care about most |
| Treat feet-placed and thrown utility differently | Grok, Sonnet | A trapwire origin is where the player stood, not where the wire is |
| Named callout zones on hand-labelled maps | All three | An occupancy blob does not read as a map in a video |
| 1 Hz data in a separate, lower-confidence layer | All three | At 1 Hz, a running player moves several metres between samples |
| First screen is the prep workflow, not a filter lab | All three | Analysts open a tool each week only if it answers "what do we prep for this opponent" |
| Player-facing export (PNG/PDF card) and a VOD jump list | All three | Players read images and clips, not dashboards |
| Backtest mode | Sonnet | It proves the tool works on a real past match. It uses the same freeze mechanism, so it costs little extra |
| One real user test | GPT | Impact is judged on evidence that the tool helps a real user |

## Verified data facts (2026-12-20)

- Supplement: one line per cast with `player_id`, `game_id`, `ability`, `interpolated.position` (cm), `view`, `velocity`, `quality` and `in_grid`. Join key: `grid_event_id` = GRID `events[].id`.
- The GRID ability event has `actor.state.teamId`, `side` and `name`. The game state has `map.name`, `map.bounds` and `titleVersion.name` (the patch). The data also has `round-ended-freezetime`, `team-won-round`, and team money and loadout per round.
- `meta/rosters.csv` maps `player_id` and `game_id` to team and agent. Use it for `in_grid: false` casts.
- Coverage is thin. 1,983 valid VALORANT games exist, and only about 55 team-and-map pairs have 10 or more games.
  - Cloud9 (VCT): 19 series and 45 games, all VCT Americas 2025, all 1 Hz.
  - Cloud9 GC: 9 series and 21 games, all Game Changers NA Split 2 2026, 5 Hz. Lotus: 7 maps.
  - The 7 Cloud9 GC Lotus maps, in date order: 2972877, 2972893, 2972904, 2972913, 2972924 | 2972926, 2972936.
- GPT reproduced the yunie Vyse shear setup: anchor at series 2972904, round 19, (6509.6, 248.5, 317.8) cm, yaw −124.8°. Defense rounds with the setup: 14/47 on the first 5 Lotus maps, 3/24 on the last 2, or 2/24 with the pre-barrier rule. **Verified on 2026-12-27** by `pipeline/tests/test_real_data.py`: same anchor, 14/47 and 2/24. Per map: 0/9, 4/11, 1/8, 7/12, 2/7 | 1/12, 1/12. Fisher one-sided p = 0.036, so the rules below give `dropped`. The match strip must show that the earlier rate comes mostly from 2 of 5 maps.

## Users and the weekly loop

| Day before match | Work | TellShift output |
|---|---|---|
| D−6 | Predict veto and maps | Map-pool page: maps played, side, win rate per side |
| D−5 to D−3 | Find repeatable setups, choose what to counter | Setup map, match strip, evidence, trust label |
| D−3 | Write counterplay with the IGL | Brief card: the analyst pins 3 findings per map and writes the counterplay |
| D−2 to D−1 | Players review | PNG/PDF card for each map, and a jump list ("series, round, 0:23") to paste into Discord |
| After the match | Check the prep | Backtest: which pinned setups appeared |

Weekly reason to return: "Changed since your last prep". The analyst saves a snapshot in the browser. The next visit marks setups that are new, gone or changed.

## Product scope

**Placeable utility only.** Decision 2026-12-27: all placeables use one method, an anchor of position (2 m) plus aim (15°). A cast from the same spot with the same aim places the same utility, so a separate zone method for thrown utility is not needed. Zones remain for labels and for 1 Hz data. The two kinds below still decide the UI label:

- **Feet-placed** (the origin is near the placement): Killjoy alarmbot and turret, Deadlock sonic sensor, Vyse razorvine. Use anchor clusters: 2 m in XYZ, plus 15° of wrapped yaw where aim matters.
- **Thrown or wall** (the origin is a throw spot): Cypher trapwire and cage, Killjoy nanoswarm, Chamber trademark, Vyse shear. Group by **callout zone of the origin, plus aim direction**. The label says "cast from zone X, aimed toward Y" and never claims a landing spot.

The ability ids are confirmed against the supplement in Task 1.3.

**Setup per round** = the last cast of each ability before `round-ended-freezetime`, plus the first cast in the first 20 s of the round. Mid-round casts are excluded from the setup count.

**Screens:**
1. **Opponent prep (home).** Pick an opponent. The page shows map pool and side results from `meta/games.csv`, a data-coverage meter, and a link into each map.
2. **Map view.** A hand-labelled outline with callout zones. A ranked sidebar lists the setups as "k/n rounds". The map draws only the selected setups, so labels do not crowd.
3. **Setup detail.**
   - Match strip: one cell per map played, k/n, in date order.
   - Trust label.
   - Evidence list with a mini-map per round, the counterexamples, and the jump list.
4. **Brief card.** The analyst pins up to 3 setups per map and writes the counterplay. Export to PNG/PDF.
5. **Backtest.** Pick a past match. The app freezes setups from the data before that date, then shows which appeared in the match.
6. **Self-scout** is a preset on screen 1 (Cloud9 GC by default), not a separate screen.

**Excluded:** generated counterplay advice (a wrong tactical instruction destroys trust), chatbot UI, win-rate prediction, landing reconstruction, Operator, smokes and recon, round replay, accounts and a backend.

**Stretch, in order:** setup → outcome (round win rate with and without the setup, n shown), a roster-change marker on the match strip, a fourth map.

## Statistics rules

- **Unit:** a round. **Denominator:** defense rounds on that map in which the casting player played that agent. A roster or agent change therefore does not lower the rate. The label states the denominator.
- **Windows:** windows count maps, not series. "Recent" = the last 3 maps on that map for that team, or the maps after the backtest date.
- **Freeze:** discover anchors and zones on the earlier window only, then count matches in the recent window.
- **Trust label**, shown with both counts and the change in percentage points:
  - `holds`: recent n ≥ 10 and recent rate ≥ 0.6 × earlier rate.
  - `observed decline, uncertain`: the rate fell by more than 10 points, but the Fisher exact test gives p ≥ 0.1, or recent n < 10.
  - `dropped`: Fisher one-sided p < 0.1 and recent n ≥ 10.
  - `new`: the setup was absent earlier and appears in 2 or more recent maps.
  - `too little data`: earlier n < 10.
- Rounds in one map are not independent. The match strip shows the variation from map to map, so the analyst sees it directly.
- Many setups are tested for each team and map. The UI sorts by evidence and does not show p-values. The label "uncertain" covers the multiple-test risk.
- **1 Hz** (VCT Americas 2025): zones only, no anchor clusters, and a "low-precision positions" stamp.
- **Coverage:** the UI reports the share of casts dropped for `quality` reasons (the survivor-bias check).

## Architecture

```
../stl-hackathon-2026-grid-starter/   licensed data, never committed
tellshift/
  pipeline/   Python 3.14 (compression.zstd), polars, scipy (Fisher test), pytest
              → out/ (gitignored) aggregates per team × map; per-series cache
  maps/       hand-made SVG outlines + callout-zone polygons (original art, committed)
  web/        Vite + React + TypeScript, SVG, html-to-image for PNG export
```

- The site is static and has no backend. Snapshots and pinned cards are stored in the browser's localStorage. The user can export them as a JSON file.
- Map outlines are drawn by hand over a cast-density plot from the supplement, which has about 1.4 M points. The outlines use no Riot art, and the plot itself is never committed. Use 3 maps: Lotus, Haven and one more, chosen by coverage.
- Ingest speed: a line is parsed only if the raw text contains `player-used-ability`, `started-round`, `freezetime` or `won-round`. Series are processed in parallel, and each result is cached.

## Hosting and the data license

Day 1: ask the organizers in writing whether a hosted demo may show aggregate counts and evidence references.

- **Yes:** host the static site with real aggregates.
- **No:** submit a judge build. The repo README has 3 commands that run the pipeline on the judge's own GRID clone (judges receive the data from the starter repo), then open the site. The video shows the real data. A synthetic-only demo is not acceptable, because it fails Impact.

## Demo story (target; confirm in Task 1.6)

1. A coach preps Cloud9 GC versus an opponent on Lotus. The home page shows that the opponent's best map is Lotus.
2. A setup card reads "Killjoy turret at B Main, 11/14 rounds, holds". It shows the evidence and a jump list.
3. The yunie self-scout: a naive count says "Vyse shear at A, a default". The match strip and the pre-barrier rule show 14/47 then 2/24: "observed decline, uncertain". TellShift warns that this tendency is not safe to rely on.
4. Backtest: a report frozen before a real match predicted k of m setups that did appear.
5. The brief card exports, and a quote from the user test follows.

The numbers in steps 2 and 4 show the format only. They are not measured.

## JetBrains usage

- PyCharm: the pipeline, its tests and the profiler for the ingest speed-up.
- WebStorm: the web app.
- JetBrains Air: the agent workspace, which runs Junie and Claude.
- `.idea/`, `.junie/guidelines.md` and `.air/` are committed.
- `AI_SHOWCASE.md` records three real problems and how they were solved:
  - the pre-barrier re-cast bug;
  - the `in_grid: false` join;
  - the ingest profiling.
- The video shows about 15 s of IDE and agent use.

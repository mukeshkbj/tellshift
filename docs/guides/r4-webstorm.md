# R4 in WebStorm: web app scaffold

Goal: a Vite + React + TypeScript app in `web/` that loads the preset files and the Lotus outline, with one Vitest test. R5 (the map view) starts from this.

Each step is one Junie prompt. Run them in order. After each step, run its check, then tell the T3 thread "step N done". The T3 agent checks the step and commits it.

## Before you start (5 minutes)

1. Open WebStorm. Choose **File → Open** and pick the repo root: `~/.t3/projects/jetbrain`. Open the root, not `web/`, so Junie reads `.junie/guidelines.md` and the docs.
2. If WebStorm asks, choose **Trust Project**.
3. Check Node in the WebStorm terminal (**View → Tool Windows → Terminal**):
   ```
   node -v && pnpm -v
   ```
   Expected: `v24.23.0` and `10.14.0`. Junie runs its commands in this terminal, so this is enough. The Node.js settings page is optional: open **Settings** (⌘,), type `Node.js` in the search box, and pick `~/.nvm/versions/node/v24.23.0/bin/node` from the interpreter list. In the file picker, press ⌘⇧. to show the hidden `.nvm` folder. If the search finds no Node.js page, check the window title: the project may have opened in PyCharm, not WebStorm.
4. Open Junie from the right tool window bar. Make sure you are signed in (AI Ultimate).
5. Check that the pipeline output exists. In the WebStorm terminal:
   ```
   ls out/lotus
   ```
   Expected: `elab0rate.json  yunie.json`. If the folder is missing, run `cd pipeline && uv run python -m tellshift build`.

**Rules for every step:**
- Tell Junie not to commit. The T3 agent commits each step.
- Read the diff Junie shows before you accept it. If Junie changes files outside `web/`, reject those changes, unless the step names the file.
- If Junie gets something wrong and you correct it, write down one line about it. A real correction is the best evidence for `AI_SHOWCASE.md`.
- Take one screenshot of the Junie panel at the end of each step. Save it in `~/Desktop/tellshift-evidence/` (not in the repo).

## Step 1: Create the app

Paste into Junie:

```
Create a Vite + React + TypeScript app in a new folder web/ at the repo root, using pnpm (create-vite, template react-ts). If create-vite asks to install or start the dev server, answer no, then run pnpm install in web/ yourself. Remove the Vite and React demo content: the counter, the logos, src/assets, and App.css. App.tsx renders only <h1>TellShift</h1>. Keep index.css but empty it. Do not add any other dependencies. Do not commit.
```

Accept when: the diff only adds files under `web/`, and `web/.gitignore` lists `node_modules` and `dist`.

Check in the terminal:
```
cd web && pnpm build
```
Expected: `✓ built in …` and no errors. Then `git status --short` shows `?? web/` and no `node_modules` entries.

## Step 2: Types for the preset file

Paste into Junie:

```
Create web/src/schema.ts with TypeScript types that match the preset files in out/lotus/*.json and the outline in maps/lotus.json. Open one file of each to read the real shape. Types only, no runtime code:
- Preset: schema (literal 1), id, team, map, bounds {min {x,y}, max {x,y}}, geometry {radius_cm, yaw_deg}, cutoff_index, maps: MapPlayed[], setups: Setup[].
- MapPlayed: series_id, date, opponent, later.
- Setup: id, player, player_id, agent, ability, anchor {x,y,z,yaw,map,round}, strip: StripCell[], frozen {k,n,any}, revealed {k,n,any,maps,label,label_text,delta_pts (number | null),shuffle_p (number | null)}, rounds: RoundRow[].
- StripCell: k, n, eligible, agent_played (string | null).
- RoundRow: map, round, hit, t (number | null), cast ({x,y,z,yaw} | null).
- Label: the union "holds" | "dropped" | "declined_uncertain" | "inconclusive" | "too_little_data" | "no_later_data", used for revealed.label.
- Outline: map, bounds, rings (array of [x, y] point arrays), labels ({text, x, y}[]), source.
Do not commit.
```

Accept when: only `web/src/schema.ts` is new, and `label` uses the `Label` union, not `string`.

Check:
```
cd web && pnpm build
```
Expected: builds with no type errors.

## Step 3: Load the data

Paste into Junie:

```
Create web/src/data.ts. Load the presets with import.meta.glob('../../out/lotus/*.json', { eager: true, import: 'default' }) and the outline by importing ../../maps/lotus.json. Export a function parsePreset(value: unknown): Preset that throws an Error naming the file when schema is not 1 or setups is not an array, and returns the value typed as Preset otherwise. Export presets: Preset[] (parsed, sorted by id) and outline: Outline. Do not add a Vite plugin or server config; the glob bundles the JSON into the build, which is what we deploy. If out/lotus is empty, presets is an empty array. Then make App.tsx list each preset as "<team>: <number of setups> setups". Do not commit.
```

Accept when: `vite.config.ts` is unchanged, and `App.tsx` imports from `./data`.

Check:
```
cd web && pnpm build && pnpm dev
```
Open the printed URL (usually http://localhost:5173). Expected page:
```
TellShift
:3: 2 setups
Cloud9 GC: 4 setups
```
Stop the dev server with Ctrl+C.

## Step 4: One Vitest test

Paste into Junie:

```
Add Vitest to web/ as a dev dependency with a "test": "vitest run" script. Create a small made-up fixture web/src/fixtures/preset.json that follows the Preset type: 2 maps, 1 setup, 3 rounds, invented ids and numbers (do not copy from out/, that data is licensed). Create web/src/data.test.ts with two tests: parsePreset returns the fixture with setups[0].revealed.label equal to the fixture's label, and parsePreset throws for an object with schema 2. Run pnpm test and show me the result. Do not commit.
```

Accept when: the fixture has invented numbers, not values from `out/`.

Check: run the test from WebStorm's gutter icon next to `describe` or `test` in `data.test.ts` (this puts the run in WebStorm's test history). Then in the terminal:
```
cd web && pnpm test
```
Expected: `Test Files  1 passed (1)` and `Tests  2 passed (2)`.

## Step 5 (optional): Try Air on one small task

If time allows, open the repo in Air and give it this:

```
In web/, add a "typecheck": "tsc -b" script to package.json and run it. Do not commit.
```

Check: `cd web && pnpm typecheck` exits with no output. This gives one Air entry for the tooling write-up.

## What the T3 agent does after each step

| After | Checks | Commit |
|---|---|---|
| Step 1 | `pnpm build` passes; no `node_modules`, `dist` or data files staged; the demo content is gone | `chore(web): scaffold Vite React TS app (Junie in WebStorm)` |
| Step 2 | `pnpm build` passes; types match a real preset file field by field | `feat(web): preset and outline types (Junie)` |
| Step 3 | `pnpm build` passes; the page shows both presets with 2 and 4 setups (screenshot check); `dist/` stays out of git | `feat(web): load presets and outline (Junie)` |
| Step 4 | `pnpm test` gives 2 passed; the fixture holds no values from `out/` | `test(web): parsePreset fixture test (Junie)` |
| Step 5 | `pnpm typecheck` passes | `chore(web): typecheck script (Air)` |

Before every commit the agent runs the data check from `.junie/guidelines.md`; its output must be empty. After the last step the agent records the steps, your screenshots and your correction notes in `AI_SHOWCASE.md` and `progress.md`.

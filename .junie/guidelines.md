# TellShift guidelines for agents

## Data rule
- The GRID data is licensed for this hackathon only. Never commit it, and never commit anything derived from it except aggregate results.
- The data lives outside the repo, at `$STL_DATA_DIR` (default `../stl-hackathon-2026-grid-starter`).
- Write pipeline output to `out/`, which is gitignored.
- Before each commit, run `git diff --cached --name-only | grep -Ei '\.(zst|jsonl|parquet|sqlite|duckdb)$|^out/'`. The output must be empty.
- Tests build their synthetic `.jsonl.zst` fixtures in a temporary directory. Do not commit fixture files.

## Domain rules
- The data has no landing position for abilities. Show cast origin and aim only. Never label a point as the place where utility landed.
- A setup is counted per round. The denominator is the set of defense rounds in which the casting player played that agent.
- VCT Americas 2025 positions are sampled at 1 Hz. Keep them in a separate, lower-confidence layer.

## Commands
- Pipeline tests: `cd pipeline && uv run pytest -q`
- Design and plan: `docs/plans/2026-12-20-tellshift-design.md`, `docs/plans/2026-12-20-tellshift-plan.md`

## Web app (`web/`)
- Paths in prompts are relative to the repo root. Your shell often starts in `web/`; check `pwd` before writing files, and never create `web/web/`.
- Tests: Vitest with `renderToStaticMarkup` on components and the invented fixture `web/src/fixtures/preset.json`. Never mock React or its hooks (`vi.mock('react')`). Add a test only for the behaviour the prompt names.
- Never copy values from `out/` into fixtures; that data is licensed.
- Commands: `cd web && pnpm build && pnpm test`.

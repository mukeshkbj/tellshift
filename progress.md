# Progress

Repo: https://github.com/mukeshkbj/tellshift (public, MIT detected by GitHub).

## Done
- 2026-12-20 Research: rules, resources and submission pages summarized in `docs/hackathon-brief.md`.
- 2026-12-20 Ideation and two critique rounds with Claude Sonnet 5.5, GPT-6.3 Astra and Grok 4.7. Design and plan are at revision 2 in `docs/plans/`.
- 2026-12-20 Confirmed: Cloud9 GC has 7 Lotus maps (5 earlier, 2 later), which matches GPT's yunie split. Reproduced on 2026-12-27 (see below).
- 2026-12-20 Phase 0:
  - Task 0.2: GRID data moved to `/Users/mukeshagrawal/.t3/projects/stl-hackathon-2026-grid-starter`.
  - Task 0.3: skeleton committed and pushed. It holds LICENSE, `.gitignore`, `.junie/guidelines.md`, `AI_SHOWCASE.md`, and `pipeline/` (uv, Python 3.14, polars 2.2, scipy 1.18, pytest).
  - Task 0.1, part: PyCharm, WebStorm and JetBrains Air installed with Homebrew.
- Decision: test fixtures are built in `tmp_path` because `.gitignore` blocks `*.zst`. `web/` and `maps/` are created in their own tasks (2.1, 1.5).

- 2026-12-27 Phase 1a, Tasks 1.1–1.4 and 1.6 done; 14 tests pass (`cd pipeline && uv run pytest -q`).
  - The yunie result is reproduced: 14/47 earlier, 2/24 later, Fisher one-sided p = 0.036, label `dropped`.
  - Decision: one anchor method (2 m + 15°) for all placeables. See the design.
  - Schedule: about 3 days behind the plan (Phase 1b was due 27 Dec).

- 2026-12-30 Both hackathon codes redeemed: All Products Pack and JetBrains AI Ultimate, each active until 28 Feb 2027. No payment method is on file, so neither should renew; cancel both before 28 Feb to be sure.

- 2026-12-30 `.idea/` committed. Round 3 replan (Sonnet 5.5, GPT-6.3 Astra) written as design revision 3 and plan revision 3: Lotus only, frozen report, reveal, practice card, core build by 5 Jan.
- 2026-12-30 GPT's two new stories verified as data tests (15 tests pass): yunie any shear 39/47 → 22/24; Elab0rate 16/24 → 6/12, `holds`.

- 2026-12-30 R1 trust labels and R2 preset export done; 23 tests pass. `uv run python -m tellshift build` writes `out/lotus/{yunie,elab0rate}.json` in 6.1 s. Built in T3 Code (Junie and Air have no CLI to drive from there).
- 2026-12-30 Air signed in (Air log: OAuth sign-in at 15:35).

- 2026-12-30 Review fixes (GPT-6.3 Astra, Sonnet 5.5) applied: exclusive setups, all-cast "any", map-shuffle labels, schema 1 JSON. 28 tests pass. Yunie shear is now `declined_uncertain` (p = 4/21). polars removed.
- 2026-12-30 R3 done: `maps/lotus.json` traced by code (14 rings, 5 labels). Rendered and checked.

- 2026-12-30 Task 0.4 answered (relayed from the hub thread; Cloud9 Discord #hackathon-2026-general). The user asked at 15:46 whether a hosted public demo may show aggregate counts with series, round and time references. C9 staff (Julien C.) replied:
  - about 17:4x: "You can include processed GRID data with your build. No difference in restrictions."
  - 17:50: "You can include aggregate data. You are responsible for legal and policy compliance for your app's use of 3rd party IP and services. Read the Riot legal terms and developer policies."
  - Raw data: keep it out of the repo; the script plus the public starter repo is enough.
  - Caveat: Discord showed the reply targets as "could not be loaded", so the mapping of each reply to a question is not certain.
  - Decision: host the static site with the two preset files and `maps/lotus.json`. Raw GRID data stays out of git. Check the Riot legal terms and developer policies before R9 (no Riot art, logos or music).
- 2026-12-31 R4 guide for WebStorm and Junie written (`docs/guides/r4-webstorm.md`). Yaw convention checked against movement direction (see plan, R5).
- 2026-12-31 R4 done with Junie in WebStorm (4 commits, ee001a8 to ec8194f). `pnpm build` and `pnpm test` pass; the page lists both presets. Evidence screenshots in `~/Desktop/tellshift-evidence/` (outside the repo).
- 2026-12-31 User decisions: the Lotus site letters (A top, B middle, C bottom, attackers on the left) are correct; keep the data-derived outline with both Riot notices.
- 2026-12-31 R5 done with Junie in WebStorm (70132d9 to the step 5 commit): map, setup list, true-scale match zone, zoom. 11 web tests pass; checked at 1440 and 390 px.
- 2026-12-31 R6 done with Junie (6a0165e to 6474ee2): match strip, reveal, later casts, readable marks. 19 web tests pass. Both demo stories checked by screenshot. R7's "Played Chamber" cell is also done.
- 2026-12-31 R7 and R8 done with Junie (fa215e0 to the step 2b commit): evidence list, copy jump list, practice card PNG (1080×1350, checked by download). 24 web tests pass. **Minimum shippable version complete (plan target was 5 Jan).**
- 2026-12-31 R9 hosted on MMHV via Tailscale Funnel. Public HTML, CSS and JS match the local build with Tailscale stopped on the client. Fresh clone using the existing GRID checkout reproduced the entire dist directory byte for byte. 28 pipeline and 24 web tests passed. Cloudflare backup pending Pages edit access.

- 2026-12-31 R9.1–R9.4 implemented and checked locally. Stable anchor selection, tied-anchor ranges, late-only casts, one-map verdict, isolated drafts, export fit checks, mobile evidence order, confidence details and role-specific drills. 32 pipeline tests and 28 web tests pass. Local Chrome checks cover all six setups at 320, 390 and 1440 CSS pixels. MMHV still serves the preceding build.

## Waiting on the user
- Join the Cloud9 Discord.
- R0: interpreter set and 15/15 tests passed in PyCharm (30 Dec 15:33, from PyCharm test history).
- Task 0.4: find one tester for 7 Jan.

## Next
- R10 user test (7 Jan), R11 write-ups, R12 video, R13 submit. Run R4 onward in WebStorm or Air for real JetBrains evidence.

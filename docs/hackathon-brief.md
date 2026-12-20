# Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 — brief

Source pages (captured 2026-12-20): cloud9.devpost.com overview, /resources, /rules, /details/submission-specifics.

## Dates

- Submission deadline: **12 Jan 2027, 19:00 GMT+0** (23 days from 2026-12-20).
- Judging: 27 Jan 2027 to 3 Feb 2027. Winners announced about 8 Feb 2027.
- 4,469 registered participants.

## Hard requirements (Stage One is pass/fail on these)

- Build with at least one JetBrains tool: an IDE (IntelliJ IDEA, PyCharm, WebStorm, Rider, DataGrip), JetBrains Air (app, IDE plugin, web or CLI) or the Junie agent. Other editors are allowed alongside.
- The project must fit one category and "reasonably apply" the JetBrains tools.
- Public GitHub/GitLab/Bitbucket repo with all source, assets and run instructions.
- Open-source LICENSE file at the repo root, visible in the GitHub About section.
- Committing `.idea`, `.junie` or `.air` folders is encouraged as evidence.
- Working project: a live demo link for a website, otherwise a judge-accessible build.
- Demo video under 3 minutes, public on YouTube. No third-party trademarks or copyrighted music without permission.
- Text description: features, plus which JetBrains tools were used and what each did.
- Methodology write-up: approach, and how the tool solves the category problem.
- English. One category per submission. Multiple submissions are allowed if each is substantially different.

## Categories ($6,000 best + $2,000 runner-up each)

Best-of-category also gets a GDC 2027 ticket with flight and hotel, a JetBrains All Products Pack, a GRID Premium Media package and a $100 Cloud9 gift card.

1. **VALORANT / Game Changers tactical scouting.** Blueprints: Utility Placement & Ability Analysis Engine, or Operator Tendency & Sniper Profiler. Priority utility: placeables (Cypher trapwires, Killjoy alarmbot, Vyse walls, Chamber trips), then recon, smokes, stall, flashes. Wanted: heatmaps, filters (team, map, player, agent, comp, patch, side, weapon, ability), visible sample sizes. Next level: anti-strat suggestions for Cloud9, and self-scouting of Cloud9. Judges require at least one data-backed insight with evidence, shown **visually, not through a chatbot prompt**. Example: "Opponent A uses Sentinel utility at point (X, Y) on map B in 60% of rounds."
2. **League of Legends macro scouting and draft management.** Blueprints: automated macro scouting tool, or modular draft organizer with Fearless Draft rules. Next level: data-backed "how to win" counter-strategy, live draft win-rate impact. Judges require a clearly useful draft capability that answers questions such as "Which pick/ban tendencies repeat for this opponent?" and "How does their draft change in Fearless Game 3, 4, 5?"
3. **Event mini game** for a Cloud9 booth. Rider recommended. Session under 3 minutes, no-tutorial controls, clean reset between players, stable under sustained use. Next level: a useful gamer skill (aim, flick, reaction), and a local offline leaderboard on a second monitor. Judges require a full loop (start, play, end/score screen) and proof of booth readiness. Riot-inspired games must use original names, art and assets.

**Bonus ($1,000): Best AI-Powered Workflow Story.** A case study or short video on how JetBrains IDEs, Junie or Air sped up the build. A repo file such as `AI_SHOWCASE.md` qualifies. Judged on how clearly and completely it shows JetBrains tool use.

## Judging (Stage Two, equal weights)

1. Technological Implementation: thorough, skilled use of JetBrains tools; a working, non-trivial build. (First tie-breaker.)
2. Design: a complete, coherent product, not a proof of concept.
3. Potential Impact: a credible case for a real problem and real audience, proven by the demo.
4. Quality of the Idea: creative, novel, different from existing concepts.
5. Presentation: the video shows the project end to end and says the problem, the audience and why it matters.

Judges: Cloud9 CEO, Cloud9 LoL head coach, Cloud9 AGM, Cloud9 VP BD/Tech, Cloud9 eng manager, Cloud9 AI engineer, Cloud9 partnerships and events managers, and JetBrains ML engineer, developers, architect and marketing leads. Rules allow automated AI-driven analysis during judging.

## GRID data (optional for all categories)

Repo: github.com/cloud9esports/stl-hackathon-2026-grid-starter (about 1.4 GB compressed).

- VALORANT: 857 series / 2,081 games (VCT Americas 2025, Masters Toronto, Game Changers across regions 2025–2026). 856 series have an ability supplement with each cast's exact position and aim. Final landing position of an ability is not given. VCT Americas 2025 positions are sampled at 1 Hz, others near 5 Hz.
- LoL: 745 series / 1,741 games (LCK, LEC, LTA North/South, LCS, 2025–2026).
- `meta/` CSVs: teams, players, tournaments, characters, games, rosters.
- Cloud9 appears as "Cloud9" (VCT Americas, 28 VAL series), "Cloud9 GC" (Game Changers) and "Cloud9 Kia" (LCS, 53 LoL series).
- License: hackathon use only. **Never commit data or derived datasets to the project repo**; aggregate results, charts and screenshots are allowed. Data must not be uploaded or mirrored outside the user's machine.

## Last year's winners (cloud9-25.devpost.com)

C9 StratOS (AI coaching report), Spector (VAL+LoL scouting: pick/ban, ability usage, positions), Cloud9 Draft Assistant (real-time draft), Synapse (AI drafter), VLML (VAL data model served through MCP to LLMs), Junie's Arcade (three challenges + leaderboard), Ascend (stacking game). Many non-winning entries were generic "AI draft assistant" or "AI coach" tools.

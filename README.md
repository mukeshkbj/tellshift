# TellShift

[Open the live demo](https://mmhv.tail59dec9.ts.net:8443/)

Which Lotus setup is still worth practising against? TellShift lets a VALORANT coach choose a recurring cast using earlier matches, then reveal later matches to check whether it held up. Built for Category 1 of the Cloud9 × JetBrains Sky's The Limit Hackathon.

## Try it in two minutes

1. Select **Cloud9 GC** and Yunie's Vyse Shear setup with 14 matches in 47 earlier rounds. Inspect the dots and aim wedge near B.
2. Click **Reveal later maps**. Only 2 of 24 later rounds match the setup, but Yunie still used Shear somewhere in 22 of 24. Check the rings near A and C before deciding what to drill. The decline is uncertain.
3. Switch to **:3** and reveal Elab0rate's 16/24 setup. It recurs in 6/12 eligible rounds on one later map. The Chamber map is excluded from the Vyse comparison.
4. Use **Copy jump list** to locate examples in a VOD. Open **Practice card**, edit the suggested drill after reveal and download the 1080 × 1350 PNG.

The circle and wedge match cast origin within 2 m and aim within 15°. Landing positions are unknown. Counts describe these recorded rounds only. The two presets cover six setups on Lotus. Reveal hides later observations in the interface only, and the static bundle contains both periods.

## Reproduce the demo

Tested with Python 3.14, [uv](https://docs.astral.sh/uv/), Node.js 24 and pnpm 10. Start in the TellShift repository root. The licensed [GRID starter data](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter) is distributed separately. If you already have it, skip the clone and set STL_DATA_DIR to its absolute path.

```sh
git clone https://github.com/cloud9esports/stl-hackathon-2026-grid-starter.git ../stl-hackathon-2026-grid-starter
export STL_DATA_DIR="$(cd ../stl-hackathon-2026-grid-starter && pwd)"
cd pipeline
uv sync --locked
uv run pytest -q
uv run python -m tellshift build
cd ../web
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

Open the local URL printed by Vite. For development, use `pnpm dev` in `web/`. If the switcher is empty, check that the pipeline printed four Yunie setups and two Elab0rate setups, then rebuild the web app. Vite embeds the files from `out/lotus/` at build time.

The checked-in outline is derived from player positions. To regenerate it, run `uv run python -m tellshift outline` from `pipeline/` with the same data directory. The tested starter revision is `af2355877299e99b27e247951415e6fb5a40fc82`.

Serve only `web/dist/` on a static host. Keep the starter data, generated presets and build output out of Git.

## Project notes

- [Current methodology and verdict rules](docs/methodology.md)
- [Design history](docs/plans/2026-12-20-tellshift-design.md)
- [JetBrains tooling and review notes](AI_SHOWCASE.md)
- [MIT license for the code](LICENSE). The GRID data and third-party assets retain their own terms.

## Riot Games notices

TellShift was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

TellShift isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.

[Riot fan project policy](https://www.riotgames.com/en/legal) · [Developer policies](https://developer.riotgames.com/policies/general)

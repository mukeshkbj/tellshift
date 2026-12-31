import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Preset, Setup } from './schema'

const appData = vi.hoisted(() => ({
  presets: [] as Preset[],
  outline: {
    map: 'lotus',
    bounds: { min: { x: 0, y: 0 }, max: { x: 100, y: 100 } },
    rings: [[[0, 0], [100, 0], [100, 100], [0, 100]]],
    labels: [{ text: 'A Site', x: 10, y: 20 }, { text: 'B Site', x: 90, y: 90 }],
    source: 'synthetic',
  },
}))

vi.mock('./data', () => ({ presets: appData.presets, outline: appData.outline }))

import App from './App'

function makeSetup(id: string, player: string, frozenK: number): Setup {
  return {
    id,
    player,
    player_id: `${id}-player`,
    agent: 'omen',
    ability: 'dark cover',
    anchor: { x: 10, y: 20, z: 0, yaw: 90, map: 0, round: 5 },
    strip: [],
    frozen: { k: frozenK, n: 10, any: frozenK },
    revealed: {
      k: frozenK,
      n: 10,
      any: frozenK,
      maps: 1,
      label: 'holds',
      label_text: 'Holds',
      delta_pts: null,
      shuffle_p: null,
    },
    rounds: [
      {
        map: 0,
        round: 2,
        hit: true,
        t: null,
        cast: { x: 12, y: 24, z: 0, yaw: 0 },
      },
      {
        map: 1,
        round: 8,
        hit: true,
        t: null,
        cast: { x: 14, y: 26, z: 0, yaw: 0 },
      },
      { map: 0, round: 9, hit: false, t: null, cast: null },
    ],
  }
}

function makePreset(id: string, team: string, setups: Setup[]): Preset {
  return {
    schema: 1,
    id,
    team,
    map: 'lotus',
    bounds: { min: { x: 0, y: 0 }, max: { x: 100, y: 100 } },
    geometry: { radius_cm: 200, yaw_deg: 15 },
    cutoff_index: 0,
    maps: [
      { series_id: 'series-one', date: '2026-01-01', opponent: 'Red Foxes', later: false },
      { series_id: 'series-two', date: '2026-02-01', opponent: 'Blue Jays', later: true },
    ],
    setups,
  }
}

function renderApp() {
  return renderToStaticMarkup(createElement(App))
}

describe('App shell', () => {
  beforeEach(() => {
    appData.presets.splice(0)
  })

  it('selects the first preset and lists every team in the header', () => {
    appData.presets.push(
      makePreset('north', 'Copper Kestrels', [
        makeSetup('low-k', 'Low Player', 2),
        makeSetup('high-k', 'High Player', 7),
      ]),
      makePreset('south', 'Amber Owls', [makeSetup('amber-k', 'Amber Player', 4)]),
    )

    const markup = renderApp()

    expect(markup).toContain('TellShift')
    expect(markup).toMatch(/aria-pressed="true"[^>]*>Copper Kestrels<\/button>/)
    expect(markup).toMatch(/aria-pressed="false"[^>]*>Amber Owls<\/button>/)
    expect(markup).toContain('<aside')
    expect(markup).toContain('<main')
    expect(markup).toContain('aria-label="Lotus outline"')
    expect(markup).toMatch(/aria-pressed="true"[^>]*>Whole map<\/button>/)
    expect(markup).toContain('viewBox="-1990 -1920 4000 4000"')
    expect(markup).toContain('r="45"')
    expect(markup).toContain('stroke-width="18"')
    expect(markup).toContain('font-size="140" letter-spacing="20" text-anchor="middle"')
    expect(markup).toContain('class="setup-row is-selected" type="button" aria-pressed="true"')
    expect(markup).toContain('High Player · Omen Dark cover')
    expect(markup).toContain('7/10 earlier rounds · near A Site')
    expect(markup).toContain('Reveal later maps')
    expect(markup.indexOf('class="setup-detail-heading"')).toBeLessThan(
      markup.indexOf('class="map-toolbar"'),
    )
    expect(markup.indexOf('High Player · Omen Dark cover')).toBeLessThan(
      markup.indexOf('Low Player · Omen Dark cover'),
    )
    expect(markup.match(/data-match-round=/g) ?? []).toHaveLength(1)
    expect(markup).toContain(
      'Cast from here, aimed this way. The wedge is the matching rule: within 2 m and 15°. Dots: earlier rounds that matched.',
    )
  })

  it('shows the preset build instruction when no presets are available', () => {
    const markup = renderApp()

    expect(markup).toContain(
      'No preset files found. Run: cd pipeline &amp;&amp; uv run python -m tellshift build',
    )
    expect(markup).toMatch(/disabled=""[^>]*>Whole map<\/button>/)
  })

  it('includes the two required Riot Games footer statements', () => {
    const markup = renderApp()

    expect(markup).toContain(
      'TellShift was created under Riot Games&#x27; &quot;Legal Jibber Jabber&quot; policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.',
    )
    expect(markup).toContain(
      'TellShift isn&#x27;t endorsed by Riot Games and doesn&#x27;t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.',
    )
  })
})
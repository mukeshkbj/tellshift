import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const appData = vi.hoisted(() => ({
  presets: [] as Array<{ id: string; team: string; setups: unknown[] }>,
  outline: {
    map: 'lotus',
    bounds: { min: { x: 0, y: 0 }, max: { x: 100, y: 100 } },
    rings: [[[0, 0], [100, 0], [100, 100], [0, 100]]],
    labels: [],
    source: 'synthetic',
  },
}))

vi.mock('./data', () => ({ presets: appData.presets, outline: appData.outline }))

import App from './App'

function renderApp() {
  return renderToStaticMarkup(createElement(App))
}

describe('App shell', () => {
  beforeEach(() => {
    appData.presets.splice(0)
  })

  it('selects the first preset and lists every team in the header', () => {
    appData.presets.push(
      { id: 'north', team: 'Copper Kestrels', setups: [{}, {}] },
      { id: 'south', team: 'Amber Owls', setups: [{}] },
    )

    const markup = renderApp()

    expect(markup).toContain('TellShift')
    expect(markup).toMatch(/aria-pressed="true"[^>]*>Copper Kestrels<\/button>/)
    expect(markup).toMatch(/aria-pressed="false"[^>]*>Amber Owls<\/button>/)
    expect(markup).toContain('<aside')
    expect(markup).toContain('<main')
    expect(markup).toContain('aria-label="Lotus outline"')
  })

  it('shows the preset build instruction when no presets are available', () => {
    const markup = renderApp()

    expect(markup).toContain(
      'No preset files found. Run: cd pipeline &amp;&amp; uv run python -m tellshift build',
    )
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
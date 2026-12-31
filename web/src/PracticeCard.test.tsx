import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import fixture from './fixtures/preset.json'
import { PracticeCardArtwork } from './PracticeCard'
import type { Preset } from './schema'

const preset = fixture as Preset
const setup = preset.setups[0]

describe('PracticeCardArtwork', () => {
  it('renders the counts, footer, and empty-instruction placeholder', () => {
    const markup = renderToStaticMarkup(
      createElement(PracticeCardArtwork, {
        preset,
        setup,
        revealed: true,
        instruction: '',
      }),
    )

    expect(markup).toContain('Earlier 1/3')
    expect(markup).toContain('Later 2/3')
    expect(markup).toContain('holds')
    expect(markup).toContain('Write an instruction above')
    expect(markup).toContain(
      'TellShift · GRID data, Game Changers NA 2026 · Not endorsed by Riot Games',
    )
  })
})
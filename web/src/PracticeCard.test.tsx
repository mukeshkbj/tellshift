import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import fixture from './fixtures/preset.json'
import { PracticeCardArtwork, previewScale } from './PracticeCard'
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
    expect(markup).toContain('class="practice-card-rounds-label">Rounds</span>')
    expect(markup).toContain('class="practice-card-rounds-reference"')
    expect(markup).toContain(
      'TellShift · GRID data, Game Changers NA 2026 · Not endorsed by Riot Games',
    )
  })

  it('scales the preview to fit both available width and height', () => {
    expect(previewScale(900, 900)).toBeCloseTo(640 / 1350)
    expect(previewScale(540, 1200)).toBe(0.5)
    expect(previewScale(900, 200)).toBe(0)
  })
})
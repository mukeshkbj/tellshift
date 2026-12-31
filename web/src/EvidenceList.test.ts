import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import fixture from './fixtures/preset.json'
import type { Preset } from './schema'
import EvidenceList, { formatTiming, jumpList } from './EvidenceList'

const preset = fixture as Preset
const setup = preset.setups[0]

describe('EvidenceList helpers', () => {
  it('formats timing as elapsed minutes and seconds around barriers', () => {
    expect(formatTiming(4.2)).toBe('0:04 after barriers')
    expect(formatTiming(-65.2)).toBe('1:05 before barriers')
    expect(formatTiming(null)).toBe('no cast')
  })

  it('copies matched rounds from visible maps only, in map date order', () => {
    expect(jumpList(preset, setup, false)).toBe('scrim-73-a · R6 · 0:04 after barriers')
    expect(jumpList(preset, setup, true)).toBe(
      'scrim-73-a · R6 · 0:04 after barriers\nscrim-73-b · R8 · 0:07 after barriers',
    )

    const reversedPreset = { ...preset, maps: [...preset.maps].reverse() }
    expect(jumpList(reversedPreset, setup, true)).toBe(
      'scrim-73-a · R8 · 0:07 after barriers\nscrim-73-b · R6 · 0:04 after barriers',
    )
  })
})

describe('EvidenceList', () => {
  it('shows round evidence and hides later maps until revealed', () => {
    const hiddenMarkup = renderToStaticMarkup(
      createElement(EvidenceList, { preset, setup, revealed: false }),
    )
    const revealedMarkup = renderToStaticMarkup(
      createElement(EvidenceList, { preset, setup, revealed: true }),
    )

    expect(hiddenMarkup).toContain('Rounds')
    expect(hiddenMarkup).toMatch(
      /<div class="evidence-list-header"><h2[^>]*>Rounds<\/h2><button[^>]*>Copy jump list<\/button><\/div>/,
    )
    expect(hiddenMarkup).toContain('● matched setup')
    expect(hiddenMarkup).toContain('14 Mar · Amber Owls · 1/3')
    expect(hiddenMarkup).toContain('R6')
    expect(hiddenMarkup).not.toContain('Silver Comets')
    expect(hiddenMarkup).not.toContain('R8')
    expect(revealedMarkup).toContain('2 Apr · Silver Comets · 0/4')
    expect(revealedMarkup).toContain('R3')
    expect(revealedMarkup).toContain('R8')
    expect(revealedMarkup).toContain('is-matched')
    expect(revealedMarkup).toContain('is-elsewhere')
    expect(revealedMarkup).toContain('is-no-cast')
    expect(revealedMarkup).toContain('Copy jump list')
  })
})
it('distinguishes an outside-window cast from a missing cast', () => {
  const late = { ...setup.rounds[0], hit: false, cast: null, outside_window: true, t: 33 }
  const markup = renderToStaticMarkup(
    createElement(EvidenceList, {
      preset,
      setup: { ...setup, rounds: [late] },
      revealed: false,
    }),
  )
  expect(markup).toContain('Late · 0:33 after barriers')
})

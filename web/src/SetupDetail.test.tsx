import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import fixture from './fixtures/preset.json'
import type { Preset, Setup } from './schema'

vi.mock('./data', () => ({ presets: [], outline: {} }))

import SetupDetail from './SetupDetail'

const preset = fixture as Preset
const setup = preset.setups[0]

function renderDetail(revealed: boolean, selectedPreset = preset) {
  return renderToStaticMarkup(
    createElement(SetupDetail, {
      preset: selectedPreset,
      setup,
      revealed,
      onReveal: () => undefined,
    }),
  )
}

describe('SetupDetail', () => {
  it('hides later map details and offers the reveal action while unrevealed', () => {
    const markup = renderDetail(false)

    expect(markup).toContain('Mira Vale · Astra Nebula')
    expect(markup).toContain('14 Mar')
    expect(markup).not.toContain('2 Apr')
    expect(markup).toContain('Hidden')
    expect(markup).not.toContain('Silver Comets')
    expect(markup).toContain('Frozen on the first 1 map: 1/3 defense rounds.')
    expect(markup).toContain('Reveal later maps')
  })

  it('shows the revealed label and both counts', () => {
    const markup = renderDetail(true)

    expect(markup).toContain('holds')
    expect(markup).toContain('2 Apr')
    expect(markup.indexOf('14 Mar')).toBeLessThan(markup.indexOf('2 Apr'))
    expect(markup).toContain('1/3 → 2/3')
    expect(markup).toContain('(+0.18 pts)')
    expect(markup).toContain('Any Nebula cast: 2/3 → 2/3')
    expect(markup).not.toContain('Reveal later maps')
  })

  it('shows played agent text for a visible ineligible map', () => {
    const markup = renderDetail(false, { ...preset, cutoff_index: 2 })

    expect(markup).toContain('Played Omen')
    expect(markup).not.toContain('0/4')
  })

  it('sorts maps by date while keeping strip and cutoff indexes aligned', () => {
    const reversedPreset = { ...preset, maps: [...preset.maps].reverse() }
    const markup = renderDetail(false, reversedPreset)
    const revealedMarkup = renderDetail(true, reversedPreset)

    expect(markup).toContain('Silver Comets')
    expect(markup).toContain('1/3')
    expect(markup).toContain('Hidden')
    expect(markup).not.toContain('Amber Owls')
    expect(revealedMarkup.indexOf('14 Mar')).toBeLessThan(revealedMarkup.indexOf('2 Apr'))
    expect(revealedMarkup.indexOf('Played Omen')).toBeLessThan(revealedMarkup.indexOf('1/3'))
  })

  it('uses the real minus sign for negative delta points', () => {
    const negativeSetup = {
      ...setup,
      revealed: { ...setup.revealed, delta_pts: -0.18 },
    }
    const markup = renderToStaticMarkup(
      createElement(SetupDetail, {
        preset,
        setup: negativeSetup,
        revealed: true,
        onReveal: () => undefined,
      }),
    )

    expect(markup).toContain('(−0.18 pts)')
  })

  it('shows only the label when there are no later maps', () => {
    const noLaterSetup = {
      ...setup,
      revealed: { ...setup.revealed, n: 0 },
    }
    const markup = renderToStaticMarkup(
      createElement(SetupDetail, {
        preset,
        setup: noLaterSetup,
        revealed: true,
        onReveal: () => undefined,
      }),
    )

    expect(markup).toContain('holds')
    expect(markup).not.toContain('1/3 → 2/0')
    expect(markup).not.toContain('Any Nebula cast')
  })
})
it('discloses anchor sensitivity and shuffle results only after reveal', () => {
  const selected: Setup = {
    ...setup,
    revealed: {
      ...setup.revealed,
      label: 'sensitive',
      later_range: [0, 2],
      delta_pts: -14,
    },
  }
  const render = (revealed: boolean) =>
    renderToStaticMarkup(
      createElement(SetupDetail, {
        preset,
        setup: selected,
        revealed,
        onReveal: () => undefined,
      }),
    )
  expect(render(false)).not.toContain('map splits')
  expect(render(true)).toContain('0–2 matches')
  expect(render(true)).toContain('27.0% of map splits')
})

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import fixture from './fixtures/preset.json'
import type { Preset } from './schema'

const testOutline = vi.hoisted(() => ({
  map: 'lotus',
  bounds: { min: { x: -1200, y: -5500 }, max: { x: 1800, y: 6550 } },
  rings: [],
  labels: [],
  source: 'synthetic',
}))

vi.mock('./data', () => ({ outline: testOutline }))

import SetupMark, { wedgeEndpoints } from './SetupMark'

describe('wedgeEndpoints', () => {
  it('points both yaw-90 endpoints toward smaller SVG y than the anchor', () => {
    const bounds = { min: { x: -1200, y: -5500 }, max: { x: 1800, y: 6550 } }
    const anchor = { x: 100, y: 200 }
    const endpoints = wedgeEndpoints(anchor, 90, 15, 900, bounds)
    const anchorSvgY = bounds.max.y + bounds.min.y - anchor.y

    expect(endpoints).toHaveLength(2)
    expect(endpoints.every((point) => point.y < anchorSvgY)).toBe(true)
  })
})

describe('SetupMark', () => {
  it('renders later cast rings only when revealed', () => {
    const preset = fixture as Preset
    const setup = {
      ...preset.setups[0],
      rounds: [
        ...preset.setups[0].rounds,
        {
          map: 1,
          round: 10,
          hit: false,
          t: 9.1,
          cast: { x: 390, y: 310, z: 8, yaw: 126 },
        },
      ],
    }
    const renderMark = (revealed: boolean) =>
      renderToStaticMarkup(
        createElement(SetupMark, {
          setup,
          geometry: preset.geometry,
          maps: preset.maps,
          revealed,
        }),
      )

    const hiddenMarkup = renderMark(false)
    const revealedMarkup = renderMark(true)

    expect(hiddenMarkup).not.toContain('r="55"')
    expect(revealedMarkup.match(/r="55"/g) ?? []).toHaveLength(2)
    expect(
      revealedMarkup.match(/<circle(?=[^>]*r="55")(?=[^>]*stroke="var\(--accent\)")[^>]*>/g) ?? [],
    ).toHaveLength(1)
    expect(
      revealedMarkup.match(/<circle(?=[^>]*r="55")(?=[^>]*stroke="var\(--ink\)")[^>]*>/g) ?? [],
    ).toHaveLength(1)
  })
})
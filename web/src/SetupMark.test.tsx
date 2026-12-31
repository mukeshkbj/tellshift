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
          markScale: 1,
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

  it('scales visual marks while preserving world-distance geometry', () => {
    const preset = fixture as Preset
    const setup = preset.setups[0]
    const renderMark = (markScale: number) =>
      renderToStaticMarkup(
        createElement(SetupMark, {
          setup,
          geometry: preset.geometry,
          maps: preset.maps,
          revealed: true,
          markScale,
        }),
      )

    const regularMarkup = renderMark(1)
    const enlargedMarkup = renderMark(2.5)

    expect(regularMarkup).toContain('r="45"')
    expect(enlargedMarkup).toContain('r="112.5"')
    expect(regularMarkup).toContain('r="55"')
    expect(enlargedMarkup).toContain('r="137.5"')
    expect(regularMarkup).toContain('stroke-width="16"')
    expect(enlargedMarkup).toContain('stroke-width="40"')
    expect(regularMarkup).toContain('r="180"')
    expect(enlargedMarkup).toContain('r="180"')
    expect(regularMarkup).toContain('A 900 900')
    expect(enlargedMarkup).toContain('A 900 900')
    expect(regularMarkup).toContain('stroke-width="14" stroke-dasharray="40 30"')
    expect(enlargedMarkup).toContain('stroke-width="35" stroke-dasharray="100 75"')
    expect(regularMarkup).toContain('stroke-width="18"')
    expect(enlargedMarkup).toContain('stroke-width="45"')
    expect(regularMarkup).toContain('r="70"')
    expect(enlargedMarkup).toContain('r="175"')
    expect(regularMarkup).toContain('stroke-width="20"')
    expect(enlargedMarkup).toContain('stroke-width="50"')
  })
})
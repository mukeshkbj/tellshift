import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

const testOutline = vi.hoisted(() => ({
  map: 'lotus',
  bounds: { min: { x: -1200, y: -5500 }, max: { x: 1800, y: 6550 } },
  rings: [
    [
      [-1000, -5000],
      [1500, -5000],
      [1500, 6000],
      [-1000, 6000],
    ],
  ],
  labels: [{ text: 'a site', x: 250, y: 3000 }],
  source: 'synthetic',
}))

vi.mock('./data', () => ({ outline: testOutline }))

import MapView, { toSvg, viewBoxFor } from './MapView'

describe('toSvg', () => {
  const bounds = { min: { x: -1200, y: -5500 }, max: { x: 1800, y: 6550 } }

  it('reflects world y coordinates around the bounds midpoint', () => {
    expect(toSvg({ x: 100, y: 6550 }, bounds)).toEqual({ x: 100, y: -5500 })
    expect(toSvg({ x: 100, y: -5500 }, bounds)).toEqual({ x: 100, y: 6550 })
  })
})

describe('viewBoxFor', () => {
  const bounds = { min: { x: -1200, y: -5500 }, max: { x: 1800, y: 6550 } }

  it('returns the padded whole-map viewBox without focus', () => {
    expect(viewBoxFor(bounds, null)).toBe('-2400 -5800 5400 12650')
  })

  it('returns a 4000 cm square centered on the reflected focus point', () => {
    expect(viewBoxFor(bounds, { x: 100, y: 200 })).toBe('-1900 -1150 4000 4000')
  })
})

describe('MapView', () => {
  it('draws haloed outline labels after overlay children', () => {
    const markup = renderToStaticMarkup(
      createElement(MapView, null, createElement('circle', { 'data-overlay': 'marker' })),
    )

    expect(markup).toContain('viewBox="-2400 -5800 5400 12650"')
    expect(markup).toContain('preserveAspectRatio="xMidYMid meet"')
    expect(markup).toContain('role="img" aria-label="Lotus outline"')
    expect(markup).toContain('fill-rule="evenodd"')
    expect(markup).toContain('fill="var(--ground)"')
    expect(markup).toContain('stroke="var(--rule)"')
    expect(markup).toContain('stroke-width="18"')
    expect(markup).toContain('M -1000 6050 L 1500 6050 L 1500 -4950 L -1000 -4950 Z')
    expect(markup).toContain('font-size="260" letter-spacing="20" text-anchor="middle"')
    expect(markup).toContain('A SITE')
    expect(markup).toContain('stroke="var(--paper)" stroke-width="40" paint-order="stroke"')
    expect(markup.indexOf('data-overlay="marker"')).toBeLessThan(markup.indexOf('A SITE'))
  })

  it('uses smaller labels when focused', () => {
    const markup = renderToStaticMarkup(
      createElement(MapView, { focus: { x: 100, y: 200 } }),
    )

    expect(markup).toContain('viewBox="-1900 -1150 4000 4000"')
    expect(markup).toContain('font-size="140" letter-spacing="20" text-anchor="middle"')
  })
})
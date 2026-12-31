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

import MapView, { toSvg } from './MapView'

describe('toSvg', () => {
  const bounds = { min: { x: -1200, y: -5500 }, max: { x: 1800, y: 6550 } }

  it('reflects world y coordinates around the bounds midpoint', () => {
    expect(toSvg({ x: 100, y: 6550 }, bounds)).toEqual({ x: 100, y: -5500 })
    expect(toSvg({ x: 100, y: -5500 }, bounds)).toEqual({ x: 100, y: 6550 })
  })
})

describe('MapView', () => {
  it('draws the padded outline and labels before overlay children', () => {
    const markup = renderToStaticMarkup(
      createElement(MapView, null, createElement('circle', { 'data-overlay': 'marker' })),
    )

    expect(markup).toContain('viewBox="-1500 -5800 3600 12650"')
    expect(markup).toContain('preserveAspectRatio="xMidYMid meet"')
    expect(markup).toContain('role="img" aria-label="Lotus outline"')
    expect(markup).toContain('fill-rule="evenodd"')
    expect(markup).toContain('fill="var(--ground)"')
    expect(markup).toContain('stroke="var(--rule)"')
    expect(markup).toContain('stroke-width="18"')
    expect(markup).toContain('M -1000 6050 L 1500 6050 L 1500 -4950 L -1000 -4950 Z')
    expect(markup).toContain('font-size="260" letter-spacing="20" text-anchor="middle"')
    expect(markup).toContain('A SITE')
    expect(markup.indexOf('A SITE')).toBeLessThan(markup.indexOf('data-overlay="marker"'))
  })
})
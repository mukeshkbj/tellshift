import { describe, expect, it, vi } from 'vitest'

const testOutline = vi.hoisted(() => ({
  map: 'lotus',
  bounds: { min: { x: -1200, y: -5500 }, max: { x: 1800, y: 6550 } },
  rings: [],
  labels: [],
  source: 'synthetic',
}))

vi.mock('./data', () => ({ outline: testOutline }))

import { wedgeEndpoints } from './SetupMark'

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
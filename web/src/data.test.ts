import { describe, expect, it } from 'vitest'
import presetFixture from './fixtures/preset.json'
import { parsePreset } from './data'

describe('parsePreset', () => {
  it('returns the fixture with its revealed label', () => {
    const parsedPreset = parsePreset(presetFixture)

    expect(parsedPreset.setups[0].revealed.label).toBe(presetFixture.setups[0].revealed.label)
  })

  it('throws when schema is not 1', () => {
    expect(() => parsePreset({ ...presetFixture, schema: 2 })).toThrow()
  })
})
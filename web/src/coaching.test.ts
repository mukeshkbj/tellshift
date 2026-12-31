import { expect, it } from 'vitest'
import fixture from './fixtures/preset.json'
import { coaching, cardRounds } from './coaching'
import type { Preset } from './schema'

const preset = fixture as Preset
const setup = preset.setups[0]

it('reserves a later example only after reveal', () => {
  const rounds = [1, 2, 3].map((round) => ({ ...setup.rounds[0], round })).concat(setup.rounds)
  const s = { ...setup, rounds }
  expect(cardRounds(preset, s, false).every((r) => r.map === 0)).toBe(true)
  expect(cardRounds(preset, s, true).map((r) => r.map)).toEqual([0, 0, 1])
})

it('distinguishes opponent drills from self-scouting and withholds unstable advice', () => {
  expect(coaching(preset, setup).drill).toContain('Pair up')
  expect(coaching({ ...preset, team: 'Cloud9 GC' }, setup).drill).toContain('second')
  expect(
    coaching(preset, { ...setup, revealed: { ...setup.revealed, label: 'sensitive' } }).priority,
  ).toBe('Review first')
  expect(
    coaching(preset, { ...setup, revealed: { ...setup.revealed, label: 'one_map' } }).priority,
  ).toBe('Short drill')
})

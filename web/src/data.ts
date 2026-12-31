import outlineJson from '../../maps/lotus.json'
import type { Outline, Preset } from './schema'

const presetFiles = import.meta.glob<unknown>('../../out/lotus/*.json', {
  eager: true,
  import: 'default',
})

export function parsePreset(value: unknown, file = 'preset'): Preset {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('schema' in value) ||
    value.schema !== 1
  ) {
    throw new Error(`${file}: schema must be 1`)
  }

  if (!('setups' in value) || !Array.isArray(value.setups)) {
    throw new Error(`${file}: setups must be an array`)
  }

  return value as Preset
}

export const presets: Preset[] = Object.entries(presetFiles)
  .map(([file, value]) => parsePreset(value, file))
  .sort((a, b) => a.id.localeCompare(b.id))

export const outline = outlineJson as Outline
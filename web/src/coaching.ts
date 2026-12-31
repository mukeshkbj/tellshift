import type { Preset, Setup } from './schema'

export function selfScout(preset: Preset) {
  return preset.team === 'Cloud9 GC'
}

export function coaching(preset: Preset, setup: Setup) {
  const self = selfScout(preset)
  const { label, k, n, any } = setup.revealed
  const ability = setup.ability
  if (label === 'sensitive') {
    return {
      priority: 'Review first',
      drill: `Compare the ${ability} casts on film before treating this position as a habit.`,
    }
  }
  if (label === 'one_map' || label === 'holds') {
    return {
      priority: label === 'one_map' ? 'Short drill' : 'Prioritise',
      drill: self
        ? `Rehearse a second ${ability} opening so opponents cannot rely on this pattern.`
        : `Pair up to check for ${ability} near this area. Rehearse a fallback if the read is wrong.`,
    }
  }
  if (label === 'declined_uncertain' || label === 'dropped') {
    const common = n > 0 && any / n >= 0.75 && k / n < 0.25
    return {
      priority: 'Monitor',
      drill: common
        ? self
          ? `Review where we now cast ${ability}. Check whether another opening has become predictable.`
          : `Keep a ${ability} check in the plan, but practise clearing other areas too.`
        : `Review recent ${ability} footage before committing a drill to this position.`,
    }
  }
  return {
    priority: 'Review first',
    drill: `Collect more ${setup.agent} defense rounds before drilling this ${ability} setup.`,
  }
}

export function cardRounds(preset: Preset, setup: Setup, revealed: boolean) {
  const hits = setup.rounds.filter((r) => r.hit && (revealed || !preset.maps[r.map].later))
  const earlier = hits.filter((r) => !preset.maps[r.map].later)
  const later = hits.filter((r) => preset.maps[r.map].later)
  const distinct = (rows: typeof hits) =>
    rows.filter((r, i) => rows.findIndex((x) => x.map === r.map) === i)
  // Reserve one earlier example, then prefer independent later maps.
  const picks = [
    ...new Set([
      ...earlier.slice(0, 1),
      ...distinct(later),
      ...distinct(earlier),
      ...later,
      ...earlier,
    ]),
  ]
  return picks.slice(0, 3).sort((a, b) => a.map - b.map || a.round - b.round)
}

import { outline } from './data'
import type { Preset, Setup } from './schema'

interface SetupListProps {
  preset: Preset | null
  selectedSetupId: string | null
  onSelect: (setupId: string) => void
}

export function sortSetups(setups: Setup[]): Setup[] {
  return [...setups].sort((a, b) => b.frozen.k - a.frozen.k)
}

function capitalize(value: string): string {
  return value ? value[0].toUpperCase() + value.slice(1) : value
}

function nearestLabel(setup: Setup): string {
  let nearest = outline.labels[0]
  let nearestDistance = Number.POSITIVE_INFINITY

  for (const label of outline.labels) {
    const distance = Math.hypot(label.x - setup.anchor.x, label.y - setup.anchor.y)
    if (distance < nearestDistance) {
      nearest = label
      nearestDistance = distance
    }
  }

  return nearest?.text ?? 'unknown'
}

function SetupList({ preset, selectedSetupId, onSelect }: SetupListProps) {
  if (!preset) return null

  return (
    <div className="setup-list" aria-label="Setups">
      {sortSetups(preset.setups).map((setup) => {
        const selected = setup.id === selectedSetupId
        return (
          <button
            className={selected ? 'setup-row is-selected' : 'setup-row'}
            type="button"
            aria-pressed={selected}
            key={setup.id}
            onClick={() => onSelect(setup.id)}
          >
            <span className="setup-row-primary">
              {setup.player} · {capitalize(setup.agent)} {capitalize(setup.ability)}
            </span>
            <span className="setup-row-secondary">
              {setup.frozen.k}/{setup.frozen.n} earlier rounds · near {nearestLabel(setup)}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default SetupList
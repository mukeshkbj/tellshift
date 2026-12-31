import { useEffect, useRef, useState } from 'react'
import type { Preset, RoundRow, Setup } from './schema'

interface EvidenceListProps {
  preset: Preset
  setup: Setup
  revealed: boolean
}

interface MapRounds {
  index: number
  map: Preset['maps'][number]
  rounds: RoundRow[]
}

export function formatTiming(t: number | null): string {
  if (t === null) return 'no cast'

  const totalSeconds = Math.floor(Math.abs(t))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds} ${t < 0 ? 'before' : 'after'} barriers`
}

function mapsWithRounds(preset: Preset, setup: Setup, revealed: boolean): MapRounds[] {
  const roundsByMap = new Map<number, RoundRow[]>()
  for (const round of setup.rounds) {
    if (round.map < 0 || round.map >= preset.maps.length) continue
    const rounds = roundsByMap.get(round.map) ?? []
    rounds.push(round)
    roundsByMap.set(round.map, rounds)
  }

  return preset.maps
    .map((map, index) => ({ index, map, rounds: roundsByMap.get(index) ?? [] }))
    .filter(({ map, rounds }) => (revealed || !map.later) && rounds.length > 0)
    .sort((left, right) => left.map.date.localeCompare(right.map.date) || left.index - right.index)
    .map((group) => ({ ...group, rounds: group.rounds.sort((a, b) => a.round - b.round) }))
}

export function jumpList(preset: Preset, setup: Setup, revealed: boolean): string {
  return mapsWithRounds(preset, setup, revealed)
    .flatMap(({ map, rounds }) =>
      rounds
        .filter((round) => round.hit)
        .map((round) => `${map.series_id} · R${round.round} · ${formatTiming(round.t)}`),
    )
    .join('\n')
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`))
}

function markerClass(round: RoundRow): string {
  if (round.outside_window) return 'evidence-marker is-late'
  if (round.hit) return 'evidence-marker is-matched'
  if (round.cast === null) return 'evidence-marker is-no-cast'
  return 'evidence-marker is-elsewhere'
}

function EvidenceList({ preset, setup, revealed }: EvidenceListProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const groups = mapsWithRounds(preset, setup, revealed)

  useEffect(
    () => () => {
      if (copyTimer.current !== null) clearTimeout(copyTimer.current)
    },
    [],
  )

  async function copyJumpList() {
    if (copyTimer.current !== null) {
      clearTimeout(copyTimer.current)
      copyTimer.current = null
    }

    try {
      await navigator.clipboard.writeText(jumpList(preset, setup, revealed))
      setCopyState('copied')
      copyTimer.current = setTimeout(() => {
        setCopyState('idle')
        copyTimer.current = null
      }, 2000)
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <section className="evidence-list" aria-labelledby="evidence-list-heading">
      <div className="evidence-list-header">
        <h2 className="evidence-list-heading" id="evidence-list-heading">
          Rounds
        </h2>
        <button
          className="preset-button map-zoom-button evidence-copy-button"
          type="button"
          onClick={copyJumpList}
        >
          {copyState === 'copied'
            ? 'Copied'
            : copyState === 'failed'
              ? 'Copy failed'
              : 'Copy jump list'}
        </button>
      </div>
      <p
        className="evidence-legend"
        aria-label="● matched setup  ○ other opening cast  + outside window  – no cast"
      >
        <span className="evidence-marker is-matched" aria-hidden="true" />
        <span>matched setup</span>
        <span className="evidence-marker is-elsewhere" aria-hidden="true" />
        <span>other opening cast</span>
        <span className="evidence-marker is-late" aria-hidden="true" />
        <span>outside window</span>
        <span className="evidence-marker is-no-cast" aria-hidden="true" />
        <span>no cast</span>
      </p>
      <div className="evidence-groups">
        {groups.map(({ index, map, rounds }) => {
          const strip = setup.strip[index]
          return (
            <section className="evidence-group" key={map.series_id}>
              <p className="evidence-group-heading">
                {formatDate(map.date)} · {map.opponent} · {strip?.k ?? 0}/{strip?.n ?? 0}
              </p>
              <ul className="evidence-rounds">
                {rounds.map((round) => (
                  <li className="evidence-round" key={`${round.map}-${round.round}`}>
                    <span className={markerClass(round)} aria-hidden="true" />
                    <span className="evidence-round-number">R{round.round}</span>
                    <span className="evidence-round-timing">
                      {round.outside_window
                        ? round.t === null
                          ? 'Timing unknown'
                          : 'Late · ' + formatTiming(round.t)
                        : formatTiming(round.t)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </section>
  )
}

export default EvidenceList

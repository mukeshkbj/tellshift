import { useEffect, useRef } from 'react'
import type { Preset, Setup } from './schema'
import { coaching } from './coaching'
import PracticeCard from './PracticeCard'

interface SetupDetailProps {
  preset: Preset
  setup: Setup
  revealed: boolean
  onReveal: () => void
}

function capitalize(value: string): string {
  return value ? value[0].toUpperCase() + value.slice(1) : value
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`))
}

function formatDelta(value: number): string {
  if (value < 0) return `−${Math.abs(value)} pts`
  return `+${value} pts`
}

function SetupDetail({ preset, setup, revealed, onReveal }: SetupDetailProps) {
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = strip.current
    if (node) node.scrollLeft = revealed ? node.scrollWidth : 0
  }, [preset.id, revealed])
  const earlyHits = setup.strip
    .filter((_, i) => !preset.maps[i]?.later)
    .map((cell) => cell.k)
    .sort((a, b) => b - a)
  const result = setup.revealed
  const advice = coaching(preset, setup)
  const eligible = preset.maps.filter((m, i) => m.later && setup.strip[i]?.eligible)
  const last = eligible.at(-1)
  const excluded = preset.maps.filter((m) => m.later).length - eligible.length
  const mapsInDateOrder = preset.maps
    .map((map, index) => ({ map, index }))
    .sort(
      (left, right) =>
        new Date(left.map.date).getTime() - new Date(right.map.date).getTime() ||
        left.index - right.index,
    )

  return (
    <section className="setup-detail" aria-label="Setup details">
      <h2 className="setup-detail-heading">
        {setup.player} · {capitalize(setup.agent)} {capitalize(setup.ability)}
      </h2>
      <div ref={strip} className="match-strip" aria-label="Match history">
        {mapsInDateOrder.map(({ map, index }) => {
          const hidden = !revealed && index >= preset.cutoff_index
          const stripCell = setup.strip[index]
          const cutoff = index === preset.cutoff_index

          return (
            <div className={`match-strip-entry${cutoff ? ' is-cutoff' : ''}`} key={map.series_id}>
              {cutoff && <span className="match-strip-cutoff-label">Cutoff</span>}
              {hidden ? (
                <div className="match-strip-hidden">Hidden</div>
              ) : (
                <div className="match-strip-cell">
                  <span className="match-strip-date">{formatDate(map.date)}</span>
                  <span className="match-strip-opponent" title={map.opponent}>
                    {map.opponent}
                  </span>
                  {stripCell?.eligible ? (
                    <>
                      <span className="match-strip-count">
                        {stripCell.k}/{stripCell.n}
                      </span>
                      <span className="match-strip-bar" aria-hidden="true">
                        <span
                          className="match-strip-bar-fill"
                          style={{
                            width: `${stripCell.n > 0 ? Math.max(0, Math.min(100, (stripCell.k / stripCell.n) * 100)) : 0}%`,
                          }}
                        />
                      </span>
                    </>
                  ) : (
                    <span className="match-strip-ineligible">
                      {stripCell?.agent_played
                        ? `Played ${capitalize(stripCell.agent_played)}`
                        : 'Did not play'}
                    </span>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
      {revealed ? (
        <>
          <div className="setup-detail-result" role="status">
            <span className="setup-detail-label">{setup.revealed.label_text}</span>
            {setup.revealed.n > 0 && (
              <>
                <p className="setup-detail-counts">
                  {setup.frozen.k}/{setup.frozen.n} → {setup.revealed.k}/{setup.revealed.n}
                  {setup.revealed.delta_pts !== null && (
                    <span> ({formatDelta(setup.revealed.delta_pts)})</span>
                  )}
                </p>
                <p className="setup-detail-any">
                  Any {capitalize(setup.ability)} cast: {setup.frozen.any}/{setup.frozen.n} →{' '}
                  {setup.revealed.any}/{setup.revealed.n}
                </p>
              </>
            )}
          </div>
          <div className="coach-note">
            <strong>{advice.priority}</strong> {advice.drill}
          </div>
          <details className="confidence">
            <summary>
              Why this verdict? · {result.maps} eligible later {result.maps === 1 ? 'map' : 'maps'}
              {last && ' · Last played ' + formatDate(last.date)}
            </summary>
            <p>
              Only defense rounds on {setup.agent} count.{' '}
              {excluded > 0 &&
                `${excluded} later ${excluded === 1 ? 'map excluded' : 'maps excluded'} for another agent or absence. `}
              The setup uses the last cast before barriers and the first in the next 20 seconds. Any
              cast includes the whole round.
            </p>
            {result.label === 'sensitive' && result.later_range && (
              <p>
                Equally frequent earlier positions give {result.later_range.join('–')} matches in{' '}
                {result.n} later rounds. The map shows the most compact earlier group.
              </p>
            )}
            {result.label === 'one_map' && (
              <p>This pattern repeated, but one map cannot establish persistence.</p>
            )}
            {result.shuffle_p !== null && result.delta_pts !== null && result.delta_pts < 0 && (
              <p>
                In {(result.shuffle_p * 100).toFixed(1)}% of map splits, a newly selected setup
                declined at least this much. A clear drop requires at least 10 points, two later
                maps and at most 10% of splits.
              </p>
            )}
            {result.maps === 1 && <p>One eligible map is too few for a map shuffle.</p>}
            {earlyHits.length > 2 && (
              <p>
                The two most frequent earlier maps account for {earlyHits[0] + earlyHits[1]} of{' '}
                {setup.frozen.k} matches.
              </p>
            )}
            {result.label === 'holds' && (
              <p>
                At least three later matches across a sample of two or more eligible maps, retaining
                at least 60% of the earlier rate.
              </p>
            )}
            <p>
              Earlier setups were chosen for high frequency. The change describes this sample and
              may overstate a decline.
            </p>
          </details>
        </>
      ) : (
        <div className="setup-detail-frozen">
          <p>
            Frozen on the first {preset.cutoff_index} {preset.cutoff_index === 1 ? 'map' : 'maps'}:{' '}
            {setup.frozen.k}/{setup.frozen.n} defense rounds.
          </p>
        </div>
      )}
      <div className="setup-detail-actions">
        {!revealed && (
          <button className="reveal-button" type="button" onClick={onReveal}>
            Reveal later maps
          </button>
        )}
        <PracticeCard preset={preset} setup={setup} revealed={revealed} />
      </div>
    </section>
  )
}

export default SetupDetail

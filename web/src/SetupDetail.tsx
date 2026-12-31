import type { Preset, Setup } from './schema'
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
      <div className="match-strip" aria-label="Match history">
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
          <div className="setup-detail-result">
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
          <div className="setup-detail-actions">
            <PracticeCard preset={preset} setup={setup} revealed={revealed} />
          </div>
        </>
      ) : (
        <div className="setup-detail-frozen">
          <p>
            Frozen on the first {preset.cutoff_index} maps: {setup.frozen.k}/{setup.frozen.n} defense
            rounds.
          </p>
          <div className="setup-detail-actions">
            <button className="reveal-button" type="button" onClick={onReveal}>
              Reveal later maps
            </button>
            <PracticeCard preset={preset} setup={setup} revealed={revealed} />
          </div>
        </div>
      )}
    </section>
  )
}

export default SetupDetail
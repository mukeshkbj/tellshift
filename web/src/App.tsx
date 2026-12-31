import { useState } from 'react'
import { selfScout } from './coaching'
import { presets } from './data'
import type { Preset } from './schema'
import MapView from './MapView'
import EvidenceList from './EvidenceList'
import SetupDetail from './SetupDetail'
import SetupList, { sortSetups } from './SetupList'
import SetupMark from './SetupMark'
import './App.css'

function firstSetupId(preset: Preset | null): string | null {
  return preset ? (sortSetups(preset.setups)[0]?.id ?? null) : null
}

function App() {
  const [activePreset, setActivePreset] = useState<Preset | null>(() => presets[0] ?? null)
  const [selectedSetupId, setSelectedSetupId] = useState<string | null>(() =>
    firstSetupId(presets[0] ?? null),
  )
  const [zoomed, setZoomed] = useState(true)
  const [revealed, setRevealed] = useState(false)
  const setups = activePreset ? sortSetups(activePreset.setups) : []
  const selectedSetup = setups.find((setup) => setup.id === selectedSetupId) ?? null

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="wordmark">TellShift</h1>
        <span className="scout-question">Lotus · Defense · Which setup is worth a drill?</span>
        {presets.length > 0 && (
          <div className="preset-switcher" role="group" aria-label="Choose preset">
            {presets.map((preset) => (
              <button
                data-mode={selfScout(preset) ? 'Self-scout' : 'Opponent'}
                className={activePreset === preset ? 'preset-button is-active' : 'preset-button'}
                type="button"
                aria-label={(selfScout(preset) ? 'Self-scout ' : 'Scout opponent ') + preset.team}
                aria-pressed={activePreset === preset}
                key={preset.id}
                onClick={() => {
                  if (activePreset === preset) return
                  setActivePreset(preset)
                  setSelectedSetupId(firstSetupId(preset))
                  setRevealed(false)
                  setZoomed(true)
                }}
              >
                {preset.team}
              </button>
            ))}
          </div>
        )}
      </header>

      <div className="app-layout">
        <aside className="app-aside" aria-label="Selected preset">
          {activePreset && (
            <>
              <h2>
                {selfScout(activePreset) ? 'Self-scout' : 'Scout opponent'} · {activePreset.team}
              </h2>
              <p>
                {selfScout(activePreset)
                  ? 'Which openings could opponents predict?'
                  : 'Which habit should we prepare for?'}
              </p>
              <p className="period">
                {setups.length} setups · {activePreset.maps[0]?.date} –{' '}
                {
                  activePreset.maps[
                    revealed ? activePreset.maps.length - 1 : activePreset.cutoff_index - 1
                  ]?.date
                }
              </p>
            </>
          )}
          <SetupList
            preset={activePreset}
            selectedSetupId={selectedSetupId}
            onSelect={(id) => {
              setSelectedSetupId(id)
              setZoomed(!revealed)
            }}
          />
          {activePreset && selectedSetup && (
            <EvidenceList
              key={JSON.stringify([activePreset.id, selectedSetup.id, revealed])}
              preset={activePreset}
              setup={selectedSetup}
              revealed={revealed}
            />
          )}
        </aside>
        <main className="app-main">
          {presets.length === 0 && (
            <p className="empty-state">
              No preset files found. Run: cd pipeline &amp;&amp; uv run python -m tellshift build
            </p>
          )}
          {activePreset && selectedSetup && (
            <SetupDetail
              preset={activePreset}
              setup={selectedSetup}
              revealed={revealed}
              onReveal={() => {
                setRevealed(true)
                setZoomed(false)
              }}
            />
          )}
          <div className="map-toolbar">
            <button
              className="preset-button map-zoom-button"
              type="button"
              aria-pressed={zoomed}
              disabled={!selectedSetup}
              onClick={() => setZoomed((current) => !current)}
            >
              {zoomed ? 'Whole map' : 'Zoom to setup'}
            </button>
          </div>
          <div className="map-wrapper">
            <MapView focus={zoomed ? (selectedSetup?.anchor ?? null) : null}>
              {activePreset && selectedSetup && (
                <SetupMark
                  setup={selectedSetup}
                  geometry={activePreset.geometry}
                  maps={activePreset.maps}
                  revealed={revealed}
                  markScale={zoomed ? 1 : 2.5}
                />
              )}
            </MapView>
          </div>
          {selectedSetup && (
            <p className="map-caption">
              {revealed
                ? 'Cast from here, aimed this way. The wedge is the matching rule: within 2 m and 15°. Filled dots: earlier matches. Rings: later opening casts (amber = matched, white = elsewhere).'
                : 'Cast from here, aimed this way. The wedge is the matching rule: within 2 m and 15°. Dots: earlier rounds that matched.'}
            </p>
          )}
        </main>
      </div>

      <footer className="app-footer">
        <p>
          TellShift was created under Riot Games&apos; "Legal Jibber Jabber" policy using assets
          owned by Riot Games. Riot Games does not endorse or sponsor this project.
        </p>
        <p>
          TellShift isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions
          of Riot Games or anyone officially involved in producing or managing Riot Games
          properties. Riot Games, and all associated properties are trademarks or registered
          trademarks of Riot Games, Inc.
        </p>
      </footer>
    </div>
  )
}

export default App

import { useState } from 'react'
import { presets } from './data'
import type { Preset } from './schema'
import MapView from './MapView'
import './App.css'

function App() {
  const [activePreset, setActivePreset] = useState<Preset | null>(() => presets[0] ?? null)

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="wordmark">TellShift</h1>
        {presets.length > 0 && (
          <div className="preset-switcher" role="group" aria-label="Choose preset">
            {presets.map((preset) => (
              <button
                className={activePreset === preset ? 'preset-button is-active' : 'preset-button'}
                type="button"
                aria-pressed={activePreset === preset}
                key={preset.id}
                onClick={() => setActivePreset(preset)}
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
              <h2>{activePreset.team}</h2>
              <p>{activePreset.setups.length} setups</p>
            </>
          )}
        </aside>
        <main className="app-main">
          {presets.length === 0 && (
            <p className="empty-state">
              No preset files found. Run: cd pipeline &amp;&amp; uv run python -m tellshift build
            </p>
          )}
          <MapView />
        </main>
      </div>

      <footer className="app-footer">
        <p>
          TellShift was created under Riot Games&apos; "Legal Jibber Jabber" policy using assets owned
          by Riot Games. Riot Games does not endorse or sponsor this project.
        </p>
        <p>
          TellShift isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot
          Games or anyone officially involved in producing or managing Riot Games properties. Riot
          Games, and all associated properties are trademarks or registered trademarks of Riot Games,
          Inc.
        </p>
      </footer>
    </div>
  )
}

export default App

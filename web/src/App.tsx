import { presets } from './data'

function App() {
  return (
    <>
      <h1>TellShift</h1>
      <ul>
        {presets.map((preset) => (
          <li key={preset.id}>
            {preset.team}: {preset.setups.length} setups
          </li>
        ))}
      </ul>
    </>
  )
}

export default App

import { useEffect, useRef, useState, type Ref } from 'react'
import { toPng } from 'html-to-image'
import { jumpList } from './EvidenceList'
import MapView from './MapView'
import SetupMark from './SetupMark'
import type { Preset, Setup } from './schema'
import './PracticeCard.css'

const CARD_WIDTH = 1080
const CARD_HEIGHT = 1350
const PREVIEW_VERTICAL_GUTTER = 260

export function previewScale(width: number, viewportHeight: number): number {
  return Math.max(
    0,
    Math.min(1, width / CARD_WIDTH, (viewportHeight - PREVIEW_VERTICAL_GUTTER) / CARD_HEIGHT),
  )
}

interface PracticeCardArtworkProps {
  preset: Preset
  setup: Setup
  revealed: boolean
  instruction: string
  cardRef?: Ref<HTMLDivElement>
}

export function PracticeCardArtwork({
  preset,
  setup,
  revealed,
  instruction,
  cardRef,
}: PracticeCardArtworkProps) {
  const rounds = jumpList(preset, setup, revealed).split('\n').filter(Boolean).slice(0, 3)

  return (
    <article className="practice-card-artwork" ref={cardRef}>
      <header className="practice-card-meta">
        <span>{preset.team}</span>
        <span>Lotus · defense</span>
      </header>
      <h2 className="practice-card-title">
        {setup.player} · {setup.agent[0]?.toUpperCase()}{setup.agent.slice(1)}{' '}
        {setup.ability[0]?.toUpperCase()}{setup.ability.slice(1)}
      </h2>
      <div className="practice-card-map">
        <MapView focus={setup.anchor} preserveAspectRatio="xMidYMid slice">
          <SetupMark
            setup={setup}
            geometry={preset.geometry}
            maps={preset.maps}
            revealed={revealed}
            markScale={1}
          />
        </MapView>
      </div>
      <div className="practice-card-counts">
        <span>Earlier {setup.frozen.k}/{setup.frozen.n}</span>
        {revealed && (
          <>
            <span>Later {setup.revealed.k}/{setup.revealed.n}</span>
            <span>{setup.revealed.label_text}</span>
          </>
        )}
      </div>
      <p className={`practice-card-instruction${instruction.trim() ? '' : ' is-placeholder'}`}>
        {instruction.trim() || 'Write an instruction above'}
      </p>
      <div className="practice-card-rounds">
        <span className="practice-card-rounds-label">Rounds</span>
        <div className="practice-card-rounds-list">
          {rounds.map((round, index) => (
            <span className="practice-card-rounds-reference" key={`${index}-${round}`}>
              {round}
            </span>
          ))}
        </div>
      </div>
      <footer className="practice-card-footer">
        TellShift · GRID data, Game Changers NA 2026 · Not endorsed by Riot Games
      </footer>
    </article>
  )
}

interface PracticeCardProps {
  preset: Preset
  setup: Setup
  revealed: boolean
}

function PracticeCard({ preset, setup, revealed }: PracticeCardProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [instruction, setInstruction] = useState('')
  const [scale, setScale] = useState(1)
  const [downloadFailed, setDownloadFailed] = useState(false)

  useEffect(() => {
    const preview = previewRef.current
    if (!dialogOpen || !preview) return

    const updateScale = () => setScale(previewScale(preview.clientWidth, window.innerHeight))
    updateScale()
    window.addEventListener('resize', updateScale)

    if (typeof ResizeObserver === 'undefined') {
      return () => window.removeEventListener('resize', updateScale)
    }

    const observer = new ResizeObserver(updateScale)
    observer.observe(preview)
    return () => {
      window.removeEventListener('resize', updateScale)
      observer.disconnect()
    }
  }, [dialogOpen])

  function openDialog() {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    setScale(1)
    setDownloadFailed(false)
    dialog.showModal()
    setDialogOpen(true)
  }

  async function downloadCard() {
    if (!cardRef.current) return

    try {
      const image = await toPng(cardRef.current, {
        pixelRatio: 1,
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
      })
      const link = document.createElement('a')
      link.download = `tellshift-${setup.id}.png`
      link.href = image
      link.click()
      setDownloadFailed(false)
    } catch {
      setDownloadFailed(true)
    }
  }

  return (
    <>
      <button className="preset-button map-zoom-button practice-card-trigger" type="button" onClick={openDialog}>
        Practice card
      </button>
      <dialog
        className="practice-card-dialog"
        ref={dialogRef}
        aria-labelledby="practice-card-dialog-title"
        onClose={() => setDialogOpen(false)}
      >
        {dialogOpen && (
          <div className="practice-card-dialog-content">
            <header className="practice-card-dialog-header">
              <h2 id="practice-card-dialog-title">Practice card</h2>
              <div className="practice-card-dialog-actions">
                <button className="reveal-button practice-card-download" type="button" onClick={downloadCard}>
                  {downloadFailed ? 'Download failed' : 'Download PNG'}
                </button>
                <button
                  className="preset-button map-zoom-button"
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                >
                  Close
                </button>
              </div>
            </header>
            <label className="practice-card-instruction-label" htmlFor="practice-card-instruction">
              Instruction
            </label>
            <textarea
              id="practice-card-instruction"
              rows={3}
              placeholder="e.g. Clear the C-long shear before the first push"
              value={instruction}
              onChange={(event) => setInstruction(event.currentTarget.value)}
            />
            <div className="practice-card-preview" ref={previewRef}>
              <div
                className="practice-card-frame"
                style={{ width: CARD_WIDTH * scale, height: CARD_HEIGHT * scale }}
              >
                <div className="practice-card-scaled" style={{ transform: `scale(${scale})` }}>
                  <PracticeCardArtwork
                    preset={preset}
                    setup={setup}
                    revealed={revealed}
                    instruction={instruction}
                    cardRef={cardRef}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}

export default PracticeCard
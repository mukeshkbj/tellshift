import { useEffect, useRef, useState, type Ref } from 'react'
import { toPng } from 'html-to-image'
import { formatTiming } from './EvidenceList'
import { cardRounds, coaching } from './coaching'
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
  const rounds = cardRounds(preset, setup, revealed)
  const advice = coaching(preset, setup)

  return (
    <article className="practice-card-artwork" ref={cardRef}>
      <header className="practice-card-meta">
        <span>{preset.team}</span>
        <span>Lotus · defense{revealed && ' · ' + advice.priority}</span>
      </header>
      <h2 className="practice-card-title">
        {setup.player} · {setup.agent[0]?.toUpperCase()}
        {setup.agent.slice(1)} {setup.ability[0]?.toUpperCase()}
        {setup.ability.slice(1)}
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
        <span>
          Earlier {setup.frozen.k}/{setup.frozen.n}
        </span>
        {revealed && (
          <>
            <span>
              {setup.revealed.n
                ? `Later ${setup.revealed.k}/${setup.revealed.n}`
                : 'No eligible rounds'}
            </span>
            <span>{setup.revealed.label_text}</span>
          </>
        )}
      </div>
      <p className={`practice-card-instruction${instruction.trim() ? '' : ' is-placeholder'}`}>
        {instruction.trim() || 'Write an instruction above'}
      </p>
      <div className="practice-card-rounds">
        <span className="practice-card-rounds-label">Rounds</span>
        {revealed && setup.revealed.n > 0 && !setup.revealed.k && <span>No later matches</span>}
        <div className="practice-card-rounds-list">
          {rounds.map((round) => (
            <span className="practice-card-rounds-reference" key={`${round.map}-${round.round}`}>
              {preset.maps[round.map].later ? 'Later' : 'Earlier'} ·{' '}
              {preset.maps[round.map].opponent} · {preset.maps[round.map].series_id} · R
              {round.round} · {formatTiming(round.t)}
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
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const draftKey = JSON.stringify([preset.id, setup.id])
  const instruction = drafts[draftKey] ?? (revealed ? coaching(preset, setup).drill : '')
  const [overflow, setOverflow] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const card = cardRef.current
    if (!dialogOpen || !card) return
    const measure = () =>
      setOverflow(card.scrollHeight > card.clientHeight || card.scrollWidth > card.clientWidth)
    measure()
    document.fonts.ready.then(() => {
      if (card.isConnected) measure()
    })
  }, [dialogOpen, instruction])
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
    const card = cardRef.current
    if (!card || busy || !instruction.trim()) return
    setBusy(true)

    try {
      await document.fonts.ready
      if (card.scrollHeight > card.clientHeight || card.scrollWidth > card.clientWidth) {
        setOverflow(true)
        return
      }
      const image = await toPng(card, {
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
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        className="preset-button map-zoom-button practice-card-trigger"
        type="button"
        onClick={openDialog}
      >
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
                <button
                  className="reveal-button practice-card-download"
                  type="button"
                  disabled={busy || overflow || !instruction.trim()}
                  onClick={downloadCard}
                >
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
              disabled={busy}
              onChange={(event) => setDrafts({ ...drafts, [draftKey]: event.currentTarget.value })}
            />
            {overflow && <span role="alert">Shorten the instruction to fit the card.</span>}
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

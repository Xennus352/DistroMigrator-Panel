import { Check, FileText, Laptop, Package, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { homeCopy } from '../content/i18n'
import { cx } from '../lib/cx'
import { useLang } from '../lib/i18n'
import { Worker } from './Worker'

const POSITIONS = [12.5, 37.5, 62.5, 87.5]
const COMPACT_X = [25, 75, 25, 75]
const COMPACT_Y = [43, 43, 89, 89]
const DROP_RADIUS_PX = 60
const FINE_POINTER = '(hover: hover) and (pointer: fine)'

const STATIONS = [
  { pose: 'lean', hat: 'cap', tint: 'paper' },
  { pose: 'reach', hat: 'beanie', tint: 'accent' },
  { pose: 'lean', hat: 'none', tint: 'smudge' },
  { pose: 'lift', hat: 'bucket', tint: 'paper' },
] as const

function StationArt({ index, track }: { index: number; track: number | null }) {
  if (index === 0) {
    return (
      <>

        <Laptop className="ws-object size-6" strokeWidth={1.8} />
        <span className="ws-scanline" />
        <span className="ws-tray" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <Search
          className="ws-tool ws-glass"
          size={14}
          strokeWidth={2.4}
          style={track === null ? undefined : { animation: 'none', transform: `translate(${track}px, 4px) rotate(8deg)` }}
        />
      </>
    )
  }
  if (index === 1) {
    return (
      <>
        <span className="ws-doc" aria-hidden="true">
          <span className="ws-doc-head" />
          <span className="ws-doc-line" />
          <span className="ws-doc-line" />
          <span className="ws-doc-line" />
          <span className="ws-doc-line ws-doc-short" />
          <span className="ws-doc-caret" />
          <span className="ws-tape-roll" />
          <span className="ws-doc-seal">
            <Check size={7} strokeWidth={4} />
          </span>
        </span>
      </>
    )
  }
  if (index === 2) {
    return (
      <>
        <span className="ws-review" aria-hidden="true">
          {[0, 1, 2, 3].map((row) => (
            <span key={row} className="ws-review-row">
              <i>
                <Check size={6} strokeWidth={4} />
              </i>
              <b />
            </span>
          ))}
          <span className="ws-review-sweep" />
        </span>
      </>
    )
  }
  return (
    <>
      <span className="ws-shelf" aria-hidden="true" />
      <Package className="ws-object ws-box size-6" strokeWidth={1.8} />
      <span className="ws-spark" aria-hidden="true">
        <Check size={8} strokeWidth={4} />
      </span>
    </>
  )
}

type WorkshopProps = {
  step: number
  stamped: boolean
  onSelect: (stage: number) => void
  onStamp: () => void
  onHoverChange: (stage: number | null) => void
}

/**
 * The migration workshop: four benches, a crate you can drag and a test sheet
 * that stamps itself when nobody touches it. The stage controls are the scene,
 * and every one of them is a real button with a click alternative to dragging.
 */
export function MigrationWorkshop({ step, stamped, onSelect, onStamp, onHoverChange }: WorkshopProps) {
  const { lang } = useLang()
  const copy = homeCopy[lang]
  const [hover, setHover] = useState<number | null>(null)
  const [dragLeft, setDragLeft] = useState<number | null>(null)
  const [notYet, setNotYet] = useState('')
  const [nudging, setNudging] = useState(false)
  const [puff, setPuff] = useState<{ id: number; left: number } | null>(null)
  const [landing, setLanding] = useState(false)
  const [hopping, setHopping] = useState(false)
  const [compact, setCompact] = useState(false)
  const dragging = dragLeft !== null
  const moved = useRef(false)
  const startX = useRef(0)
  const dragX = useRef(0)
  const pointerId = useRef<number | null>(null)
  const tapStart = useRef<{ x: number; y: number } | null>(null)
  const draggingRef = useRef(false)
  const suppressClick = useRef(false)
  const stage = useRef<HTMLDivElement>(null)
  const notYetTimer = useRef<number | undefined>(undefined)
  const nudgeTimer = useRef<number | undefined>(undefined)
  const puffTimer = useRef<number | undefined>(undefined)
  const landTimer = useRef<number | undefined>(undefined)
  const hopTimer = useRef<number | undefined>(undefined)
  const lastTapAt = useRef(0)
  const finishing = useRef(false)
  const cancelled = useRef(false)

  const setStageHover = (value: number | null) => {
    setHover(value)
    onHoverChange(value)
  }

  useEffect(
    () => () => {
      window.clearTimeout(notYetTimer.current)
      window.clearTimeout(nudgeTimer.current)
      window.clearTimeout(puffTimer.current)
      window.clearTimeout(landTimer.current)
      window.clearTimeout(hopTimer.current)
    },
    [],
  )

  useEffect(() => {
    if (!dragging) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      // The button is still held: drop the visuals now and swallow the coming
      // release so the crate springs home instead of landing.
      cancelled.current = true
      setDragLeft(null)
      setHover(null)
      onHoverChange(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dragging, onHoverChange])

  // A window-level fallback keeps the drag alive when the browser drops a
  // pointermove from the captured element (fast diagonal moves do that).
  useEffect(() => {
    if (!dragging) return
    const move = (event: PointerEvent) => moveDrag(event.clientX)
    const end = (event: PointerEvent) => finishDrag(event.clientX, event.clientY)
    const cancel = () => onCrateCancel()
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', cancel)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', cancel)
    }
  }, [dragging, step, compact, onSelect])

  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)')
    const sync = () => setCompact(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  const crateSpot = (value: number) => {
    const index = Math.min(3, Math.max(0, value - 1))
    return compact ? { left: COMPACT_X[index], top: COMPACT_Y[index] } : { left: POSITIONS[index], top: 79 }
  }

  const hop = () => {
    setHopping(true)
    window.clearTimeout(hopTimer.current)
    hopTimer.current = window.setTimeout(() => setHopping(false), 320)
  }

  // One tap must move the crate once, even when the browser follows a touch
  // with a compatibility click on the same element.
  const tapAdvance = () => {
    const now = Date.now()
    if (now - lastTapAt.current < 300) return
    lastTapAt.current = now
    hop()
    onSelect(Math.min(4, step + 1))
  }

  const nearestStation = (left: number) => {
    let index = 0
    let distance = Number.POSITIVE_INFINITY
    POSITIONS.forEach((position, i) => {
      const gap = Math.abs(position - left)
      if (gap < distance) {
        distance = gap
        index = i
      }
    })
    return { index, distance }
  }

  const onCrateDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    suppressClick.current = false
    if (!window.matchMedia(FINE_POINTER).matches) {
      // Coarse pointers cannot drag without stealing the scroll; remember the
      // press so a clean tap can still send the crate one station forward.
      tapStart.current = { x: event.clientX, y: event.clientY }
      return
    }
    const box = stage.current?.getBoundingClientRect()
    if (!box) return
    console.log('ws:down', event.clientX)
    moved.current = false
    cancelled.current = false
    startX.current = event.clientX
    dragX.current = ((event.clientX - box.left) / box.width) * 100
    pointerId.current = event.pointerId
    draggingRef.current = true
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is a nicety; dragging still works without it.
    }
    setDragLeft(dragX.current)
    setStageHover(step || 1)
  }

  const moveDrag = (clientX: number) => {
    console.log('ws:move', clientX, draggingRef.current, cancelled.current)
    if (!draggingRef.current || cancelled.current) return
    const box = stage.current?.getBoundingClientRect()
    if (!box) return
    if (Math.abs(clientX - startX.current) > 6) moved.current = true
    const next = Math.min(94, Math.max(6, ((clientX - box.left) / box.width) * 100))
    dragX.current = next
    setDragLeft(next)
    setStageHover(nearestStation(next).index + 1)
  }

  const land = (left: number) => {
    setPuff({ id: Date.now(), left })
    setLanding(true)
    window.clearTimeout(puffTimer.current)
    puffTimer.current = window.setTimeout(() => setPuff(null), 520)
    window.clearTimeout(landTimer.current)
    landTimer.current = window.setTimeout(() => setLanding(false), 320)
  }

  const finishDrag = (clientX: number, clientY: number) => {
    console.log('ws:finish', clientX, draggingRef.current, cancelled.current, dragX.current)
    // The element handler and the window fallback both call this for the same
    // physical release; only the first one may resolve the drop.
    if (finishing.current) return
    finishing.current = true
    window.setTimeout(() => {
      finishing.current = false
    }, 0)
    if (cancelled.current) {
      cancelled.current = false
      tapStart.current = null
      pointerId.current = null
      draggingRef.current = false
      setDragLeft(null)
      setStageHover(null)
      return
    }
    const tap = tapStart.current
    tapStart.current = null
    const wasDragging = draggingRef.current
    draggingRef.current = false
    if (!wasDragging) {
      if (tap && Math.abs(clientX - tap.x) < 14 && Math.abs(clientY - tap.y) < 14) {
        suppressClick.current = true
        tapAdvance()
      }
      return
    }
    const box = stage.current?.getBoundingClientRect()
    const x = dragX.current
    pointerId.current = null
    setDragLeft(null)
    setStageHover(null)
    if (!moved.current) {
      suppressClick.current = true
      tapAdvance()
      return
    }
    const { index, distance } = nearestStation(x)
    const outside = !box || clientY < box.top - 24 || clientY > box.bottom + 24
    if (box && !outside && (distance / 100) * box.width <= DROP_RADIUS_PX) {
      land(compact ? COMPACT_X[index] : POSITIONS[index])
      onSelect(index + 1)
    }
  }

  const onCrateUp = (event: React.PointerEvent<HTMLButtonElement>) => finishDrag(event.clientX, event.clientY)

  const onCrateMove = (event: React.PointerEvent<HTMLButtonElement>) => moveDrag(event.clientX)

  const onCrateCancel = () => {
    tapStart.current = null
    pointerId.current = null
    draggingRef.current = false
    setDragLeft(null)
    setStageHover(null)
  }

  const onSheet = () => {
    if (step >= 4) {
      onStamp()
      return
    }
    setNotYet(copy.demoNotYet.replace('{n}', String(4 - step)))
    setNudging(false)
    window.requestAnimationFrame(() => setNudging(true))
    window.clearTimeout(nudgeTimer.current)
    nudgeTimer.current = window.setTimeout(() => setNudging(false), 440)
    window.clearTimeout(notYetTimer.current)
    notYetTimer.current = window.setTimeout(() => setNotYet(''), 2000)
  }

  return (
    <div className="ws" data-step={step} data-hover={hover !== null} data-dragging={dragging} data-stamped={stamped}>
      <div className="ws-stage" ref={stage}>
        <div className="ws-rail" aria-hidden="true" />
        <ol className="ws-stations">
          {STATIONS.map((station, index) => {
            const stageNo = index + 1
            const state = step === stageNo ? 'active' : step > stageNo ? 'done' : 'idle'
            return (
              <li key={stageNo}>
                <button
                  type="button"
                  className="ws-station"
                  data-stage={stageNo}
                  data-state={state}
                  data-hover={hover === stageNo}
                  data-filled={step >= 1}
                  aria-current={step === stageNo ? 'step' : undefined}
                  aria-label={`${copy.demoStages[index]} (${stageNo}/4)`}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'touch') setStageHover(stageNo)
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== 'touch') setStageHover(null)
                  }}
                  onFocus={() => setStageHover(stageNo)}
                  onBlur={() => setStageHover(null)}
                  onClick={() => onSelect(stageNo)}
                >
                  <span className="ws-no">0{stageNo}</span>
                  <span className="ws-art" aria-hidden="true">
                    <StationArt index={index} track={index === 0 && dragging && dragLeft !== null && dragLeft < 34 ? Math.max(-8, Math.min(16, (dragLeft - 12.5) * 0.9)) : null} />
                    {index === 0 || index === 3 ? <Worker pose={station.pose} hat={station.hat} tint={station.tint} size={42} /> : null}
                  </span>
                  <span className="ws-verb" aria-hidden="true">
                    {copy.demoStages[index]}
                  </span>
                  <span className="ws-bubble" aria-hidden="true">
                    {copy.demoStages[index]}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        {puff && <span key={puff.id} className="ws-puff" style={{ left: `${puff.left}%` }} aria-hidden="true" />}

        <button
          type="button"
          className={cx('ws-crate', dragging && 'is-drag', landing && 'is-landing', hopping && 'is-hop', step < 2 && 'is-empty')}
          style={{ left: `${dragLeft ?? crateSpot(step).left}%`, top: `${crateSpot(step).top}%` }}
          aria-label={copy.demoCrate}
          onPointerDown={onCrateDown}
          onPointerMove={onCrateMove}
          onPointerUp={onCrateUp}
          onPointerCancel={onCrateCancel}
          onClick={(event) => {
            if (suppressClick.current) {
              suppressClick.current = false
              return
            }
            if (event.detail === 0) tapAdvance()
          }}
        >
          <Package className="size-2.5" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>

      <button type="button" className={cx('ws-sheet', nudging && 'is-nudge')} onClick={onSheet} aria-label={copy.demoStamp}>
        <span className="ws-sheet-icon" aria-hidden="true">
          <FileText className="size-3.5" strokeWidth={2} />
        </span>
        <span className="ws-sheet-copy">
          <span className="ws-sheet-title">{copy.demoSheet}</span>
          <span className="ws-sheet-bars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </span>
        <span className="ws-sheet-result">{step >= 4 ? '41 / 48' : `${step} / 4`}</span>
        <span className={cx('ws-stamp', stamped && 'is-on')} aria-hidden="true">
          {stamped ? 'PASS' : ''}
        </span>
      </button>

      {notYet && (
        <p className="ws-notyet" role="status">
          {notYet}
        </p>
      )}
    </div>
  )
}

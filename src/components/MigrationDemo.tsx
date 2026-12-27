import { ArrowRight, Check, Download, FileText, Play, RotateCcw, ScanLine } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { homeCopy } from '../content/i18n'
import { cx } from '../lib/cx'
import { useLang } from '../lib/i18n'
import { MigrationWorkshop } from './MigrationWorkshop'

const STAGE_ICONS = [ScanLine, FileText, Check, Download]
const REDUCED = '(prefers-reduced-motion: reduce)'
const STEP_MS = 1900
const RESULT_MS = 2300
const STAMP_DELAY_MS = 600
const RESUME_AFTER_IDLE_MS = 8000

/**
 * The four-stage migration preview. It runs itself in a loop until you press,
 * click or drag something in the workshop; then it waits for you and only eases
 * back into autoplay after a stretch of idle time.
 */
export function MigrationDemo({ paused = false }: { paused?: boolean }) {
  const { lang } = useLang()
  const copy = homeCopy[lang]
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(true)
  const [visible, setVisible] = useState(true)
  const [userDriven, setUserDriven] = useState(false)
  const [stamped, setStamped] = useState(false)
  const [hoverStage, setHoverStage] = useState<number | null>(null)
  const reduced = useRef(false)
  const idle = useRef<number | undefined>(undefined)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const query = window.matchMedia(REDUCED)
    reduced.current = query.matches
    if (query.matches) {
      setAuto(false)
      setStep(4)
      setStamped(true)
    }
    const onVisibility = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.clearTimeout(idle.current)
    }
  }, [])


  // The finale completes by itself so nobody is left with an unfinished scene.
  useEffect(() => {
    if (step !== 4 || stamped) return
    const timer = window.setTimeout(() => setStamped(true), STAMP_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [step, stamped])

  useEffect(() => {
    if (!auto || paused || !visible || hoverStage !== null) return
    const timer = window.setTimeout(() => {
      const next = step >= 4 ? 0 : step + 1
      if (next < 4) setStamped(false)
      setStep(next)
    }, step >= 4 ? RESULT_MS : STEP_MS)
    return () => window.clearTimeout(timer)
  }, [auto, paused, visible, hoverStage, step])

  const claim = () => {
    setAuto(false)
    setUserDriven(true)
    window.clearTimeout(idle.current)
    idle.current = window.setTimeout(() => {
      setUserDriven(false)
      if (!reduced.current) setAuto(true)
    }, RESUME_AFTER_IDLE_MS)
  }

  const goTo = (next: number) => {
    claim()
    if (next < 4) setStamped(false)
    setStep(next)
  }

  const advance = () => goTo(step >= 4 ? 1 : step + 1)

  const stamp = () => {
    claim()
    setStamped(true)
  }

  const tilt = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || !panel.current) return
    const rect = panel.current.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    panel.current.style.setProperty('--ry', `${x * 9}deg`)
    panel.current.style.setProperty('--rx', `${-y * 8}deg`)
  }

  const resetTilt = () => {
    panel.current?.style.setProperty('--ry', '0deg')
    panel.current?.style.setProperty('--rx', '0deg')
  }

  const scanned = step >= 1 ? 48 : 0
  const configs = step >= 2 ? 6 : 0
  const mapped = step >= 3 ? 41 : 0
  const ready = step >= 4 ? 48 : 0
  const stats = [scanned, configs, mapped, ready]
  const progress = [0, 28, 56, 82, 100][step]

  return (
    <div ref={panel} className="demo" onPointerMove={tilt} onPointerLeave={resetTilt}>
      <div className="demo-head">
        <div>
          <p className="demo-live">
            <span className="demo-live-dot" aria-hidden="true" />
            {copy.demoKicker}
          </p>
          <p className="mt-1 font-display text-[1.35rem] leading-none font-black">{copy.demoTitle}</p>
        </div>
        <span className="round border-2 border-ink/20 bg-card px-2.5 py-1 font-mono text-[0.625rem] font-semibold text-graphite">
          {step}/4
        </span>
      </div>

      <div className="demo-screen">
        <MigrationWorkshop step={step} stamped={stamped} onSelect={goTo} onStamp={stamp} onHoverChange={setHoverStage} />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className={cx('demo-file', step >= 2 && 'is-shown')}>
            <FileText className="size-3" strokeWidth={2.5} aria-hidden="true" />
            {copy.demoFile}
          </span>
          <span className="font-mono text-[0.5625rem] text-[var(--color-panel-muted)]">
            {step >= 4 ? '41 / 48 mapped' : step >= 1 ? 'scanning…' : 'idle'}
          </span>
        </div>

        <div className="demo-stages" aria-hidden="true">
          {copy.demoStages.map((stage, index) => {
            const Icon = STAGE_ICONS[index] ?? Check
            const state = step > index + 1 ? 'is-done' : step === index + 1 ? 'is-active' : ''
            return (
              <div key={stage} className={cx('flex items-center gap-1.5 demo-stage', state)}>
                <Icon className="size-3 shrink-0" strokeWidth={2.5} />
                <span className="leading-tight">{stage}</span>
              </div>
            )
          })}
        </div>

        <div className="demo-progress" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="demo-stats">
        {stats.map((value, index) => (
          <div key={copy.demoStats[index]} className="demo-stat">
            <b>{value}</b>
            <span>{copy.demoStats[index]}</span>
          </div>
        ))}
      </div>

      <p className="mt-3 min-h-10 text-[0.8125rem] leading-snug text-graphite" aria-live={userDriven ? 'polite' : 'off'} aria-atomic="true">
        {step === 0 ? copy.demoIdle : copy.demoStatus[step]}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={advance}
          className="round inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-ink bg-ink px-4 text-[0.8125rem] font-bold text-on-ink shadow-[var(--shadow-offset-sm)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
        >
          {step === 0 ? <Play className="size-3.5" strokeWidth={2.6} /> : step >= 4 ? <RotateCcw className="size-3.5" strokeWidth={2.6} /> : <ArrowRight className="size-3.5" strokeWidth={2.6} />}
          {step === 0 ? copy.demoRun : step >= 4 ? copy.demoReplay : copy.demoNext}
        </button>
        <span className="text-[0.6875rem] leading-snug text-pencil">{copy.demoHint}</span>
      </div>
    </div>
  )
}

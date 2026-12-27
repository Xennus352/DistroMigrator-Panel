import { Check, Copy, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { cx } from '../lib/cx'

type State = 'idle' | 'done' | 'error'

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  document.body.removeChild(area)
  if (!ok) throw new Error('Copy failed')
}

export function CopyButton({
  text,
  label = 'Copy',
  className,
  tone = 'light',
  compact,
}: {
  text: string
  label?: string
  className?: string
  tone?: 'light' | 'dark'
  compact?: boolean
}) {
  const [state, setState] = useState<State>('idle')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const run = async () => {
    window.clearTimeout(timer.current)
    try {
      await copyText(text)
      setState('done')
    } catch {
      setState('error')
    }
    timer.current = window.setTimeout(() => setState('idle'), 2200)
  }

  const Icon = state === 'done' ? Check : state === 'error' ? TriangleAlert : Copy
  return (
    <button
      type="button"
      onClick={run}
      aria-label={state === 'done' ? 'Copied' : state === 'error' ? 'Copy failed' : label}
      title={state === 'error' ? 'Clipboard blocked. Select the text and copy it manually.' : label}
      className={cx(
        'round inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border-2 text-[0.75rem] font-bold transition-colors',
        compact ? 'size-8' : 'h-8 px-2.5',
        tone === 'light' ? 'border-ink/20 bg-card text-ink-2 hover:border-ink hover:bg-card-hover' : 'border-panel-line bg-panel-2 text-panel-text hover:border-panel-muted hover:text-white',
        className,
      )}
    >
      <Icon className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
      {!compact && <span aria-hidden="true">{state === 'done' ? 'Copied' : state === 'error' ? 'Failed' : label}</span>}
      <span className="sr-only" aria-live="polite">
        {state === 'done' ? 'Copied to clipboard' : state === 'error' ? 'Copy failed. Select the text and copy it manually.' : ''}
      </span>
    </button>
  )
}

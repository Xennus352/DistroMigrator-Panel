import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'

import { Callout } from '../components/Callout'
import { Doodle } from '../components/Doodle'
import { NextSteps } from '../components/NextSteps'
import { RelatedLinks } from '../components/RelatedLinks'
import { Container, PageHeader, Tag } from '../components/UI'
import { STEPS, WALKTHROUGH, type WalkthroughStep } from '../content/walkthrough'
import { WALKTHROUGH_MY } from '../content/walkthrough-my'
import { nextStepsFor } from '../content/journeys'
import type { DoodleKind } from '../lib/doodles'
import { cx } from '../lib/cx'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { pageCopy, useSiteContent } from '../lib/siteContent'

const KEY = 'distromigrator:walkthrough:v1'

const STEP_ICON: Record<string, DoodleKind> = {
  'check-compatibility': 'check',
  'install-source': 'box',
  scan: 'disk',
  'choose-files': 'folder',
  export: 'doc',
  transfer: 'arrow',
  import: 'folder',
  review: 'check',
  install: 'terminal',
  after: 'doc',
}

function loadProgress(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

function initialStep(done: string[]): string {
  const fromHash = window.location.hash.replace('#', '')
  if (STEPS.some((s) => s.id === fromHash)) return fromHash
  return (STEPS.find((s) => !done.includes(s.id)) ?? STEPS[0]).id
}

export function Walkthrough() {
  const copy = pageCopy(useSiteContent(), 'walkthrough')
  useDocumentTitle()
  const { lang, t } = useLang()
  const labels = lang === 'my' ? WALKTHROUGH_MY : WALKTHROUGH
  const [done, setDone] = useState<string[]>([])
  const [activeId, setActiveId] = useState<string>(STEPS[0].id)
  const cardRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const stored = loadProgress()
    setDone(stored)
    setActiveId(initialStep(stored))
  }, [])

  const activeIndex = Math.max(0, STEPS.findIndex((s) => s.id === activeId))
  const step = STEPS[activeIndex]
  const prev = STEPS[activeIndex - 1]
  const next = STEPS[activeIndex + 1]
  const count = useMemo(() => STEPS.filter((s) => done.includes(s.id)).length, [done])
  const percent = Math.round((count / STEPS.length) * 100)

  const go = (id: string) => {
    setActiveId(id)
    try {
      window.history.replaceState(null, '', `#${id}`)
    } catch {
      // Hash updates are a convenience.
    }
    if (window.matchMedia('(max-width: 1023px)').matches) {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const toggle = (id: string) => {
    setDone((current) => {
      const nextDone = current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
      try {
        localStorage.setItem(KEY, JSON.stringify(nextDone))
      } catch {
        // Progress is a convenience; the guide works without storage.
      }
      return nextDone
    })
  }

  const reset = () => {
    setDone([])
    try {
      localStorage.removeItem(KEY)
    } catch {
      // Ignore storage failures.
    }
  }

  const doneAndNext = () => {
    if (!done.includes(step.id)) toggle(step.id)
    if (next) go(next.id)
  }

  return (
    <Container className="max-w-[1120px]">
      <PageHeader title={copy.title || labels.title} intro={copy.intro || labels.intro} />

      {lang === 'my' && (
        <div className="mb-6 rounded-[var(--radius-md)] border-2 border-accent/40 bg-accent-soft px-4 py-3 text-[0.875rem] leading-relaxed text-ink-2">
          <strong className="text-ink">မှတ်ချက် —</strong> package နာမည်တွေနဲ့ ဖိုင်လမ်းကြောင်းတွေကို မူရင်းအတိုင်း ထားထားပါတယ်။ အသေးစိတ် ရည်ညွှန်းချက်တွေကို{' '}
          <Link to="/docs" className="ink-link font-semibold">
            လမ်းညွှန်များ
          </Link>{' '}
          မှာ အင်္ဂလိပ်လို ဖတ်နိုင်ပါတယ်။
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-10">
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-[var(--radius-md)] border-2 border-ink/15 bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[0.8125rem] font-semibold">
                <span className="font-mono text-[1rem] font-bold text-accent">{count}</span>
                <span className="text-graphite"> / {STEPS.length} {labels.progressLabel}</span>
              </p>
              <button
                type="button"
                onClick={reset}
                disabled={count === 0}
                className="round inline-flex items-center gap-1 rounded-full border-2 border-ink/20 px-2 py-1 text-[0.6875rem] font-bold text-graphite hover:border-ink hover:text-ink disabled:opacity-40"
              >
                <RotateCcw className="size-3" strokeWidth={2.6} aria-hidden="true" />
                {labels.reset}
              </button>
            </div>
            <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full border border-ink/20 bg-paper-2">
              <span className="block h-full bg-accent transition-[width] duration-300" style={{ width: `${percent}%` }} />
            </div>

            <label className="mt-4 block lg:hidden">
              <span className="sr-only">{t('Choose a step', 'အဆင့် ရွေးပါ')}</span>
              <select
                value={activeId}
                onChange={(event) => go(event.target.value)}
                className="w-full rounded-[10px] border-2 border-ink/25 bg-paper px-3 py-2 text-[0.875rem] font-semibold text-ink"
              >
                {STEPS.map((item, index) => (
                  <option key={item.id} value={item.id}>
                    {index + 1}. {lang === 'my' ? (WALKTHROUGH_MY.steps[item.id]?.title ?? item.title) : item.title}
                  </option>
                ))}
              </select>
            </label>

            <ol className="mt-4 hidden flex-col gap-1 lg:flex">
              {STEPS.map((item, index) => {
                const current = item.id === activeId
                const complete = done.includes(item.id)
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => go(item.id)}
                      aria-current={current ? 'step' : undefined}
                      className={cx(
                        'round flex w-full items-center gap-2.5 rounded-[10px] px-2 py-2 text-left transition-colors',
                        current ? 'bg-ink text-on-ink' : 'text-ink-2 hover:bg-ink/6',
                      )}
                    >
                      <span
                        className={cx(
                          'round grid size-6 shrink-0 place-items-center rounded-full border-2 text-[0.6875rem] font-black',
                          complete
                            ? 'border-accent bg-accent text-on-accent'
                            : current
                              ? 'border-on-ink/50 text-on-ink'
                              : 'border-ink/25 text-graphite',
                        )}
                        aria-hidden="true"
                      >
                        {complete ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[0.8125rem] font-semibold">
                        {lang === 'my' ? (WALKTHROUGH_MY.steps[item.id]?.title ?? item.title) : item.title}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        </aside>

        <section ref={cardRef} id={activeId} className="scroll-mt-28" aria-live="polite">
          <StepCard
            step={step}
            index={activeIndex}
            total={STEPS.length}
            checked={done.includes(step.id)}
            onToggle={() => toggle(step.id)}
            lang={lang}
            labels={labels}
          />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => prev && go(prev.id)}
              disabled={!prev}
              className="round inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink/25 bg-card px-4 text-[0.875rem] font-semibold text-ink hover:border-ink disabled:opacity-40"
            >
              <ArrowLeft className="size-4" strokeWidth={2.6} aria-hidden="true" />
              {labels.prevStep}
            </button>

            {next ? (
              <button
                type="button"
                onClick={doneAndNext}
                className="round inline-flex min-h-11 items-center gap-2 rounded-full border-[2.5px] border-ink bg-ink px-4 text-[0.875rem] font-bold text-on-ink shadow-[var(--shadow-offset-sm)] hover:-translate-y-0.5"
              >
                {labels.nextStep}
                <ArrowRight className="size-4" strokeWidth={2.75} aria-hidden="true" />
              </button>
            ) : (
              <Tag tone="accent">{t('Last step', 'နောက်ဆုံးအဆင့်')}</Tag>
            )}
          </div>
        </section>
      </div>

      <section className="mt-10 rounded-[var(--radius-lg)] border-[3px] border-ink bg-paper p-6 md:p-8">
        <h2 className="font-display text-[2rem] leading-none font-black">{labels.finishTitle}</h2>
        <p className="mt-3 max-w-[65ch] text-[1rem] leading-relaxed text-ink-2">{labels.finishBody}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/docs" className="round inline-flex min-h-11 items-center gap-2 rounded-full border-[2.5px] border-ink bg-ink px-5 text-[0.9375rem] font-bold text-on-ink shadow-[var(--shadow-offset-sm)]">
            {labels.finishCta}
            <ArrowRight className="size-4" strokeWidth={2.75} aria-hidden="true" />
          </Link>
          <button type="button" onClick={reset} className="round inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink/25 bg-card px-5 text-[0.9375rem] font-semibold hover:border-ink">
            <RotateCcw className="size-4" strokeWidth={2.5} aria-hidden="true" />
            {labels.reset}
          </button>
        </div>
      </section>

      <NextSteps items={nextStepsFor('/walkthrough')} />
    </Container>
  )
}

function StepCard({
  step,
  index,
  total,
  checked,
  onToggle,
  lang,
  labels,
}: {
  step: WalkthroughStep
  index: number
  total: number
  checked: boolean
  onToggle: () => void
  lang: 'en' | 'my'
  labels: typeof WALKTHROUGH | typeof WALKTHROUGH_MY
}) {
  const local = lang === 'my' ? WALKTHROUGH_MY.steps[step.id] : undefined
  const title = local?.title ?? step.title
  const goal = local?.goal ?? step.goal
  const body = local?.body ?? step.body
  const bullets = local?.bullets ?? step.bullets
  const expect = local?.expect ?? step.expect
  const note = local?.note ? { tone: step.note?.tone ?? ('note' as const), title: local.note.title, text: local.note.text } : step.note
  const where = lang === 'my' ? (WALKTHROUGH_MY.where[step.where] ?? step.where) : step.where
  const whereTone = step.where === 'Target machine' ? 'ok' : step.where === 'Both machines' ? 'ink' : 'accent'

  return (
    <article className={cx('overflow-hidden rounded-[var(--radius-lg)] border-[2.5px] bg-card transition-colors', checked ? 'border-accent/60' : 'border-ink')}>
      <header className="border-b-2 border-ink/10 bg-paper px-5 py-4 md:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <Doodle kind={STEP_ICON[step.id] ?? 'doc'} size={44} className="shrink-0" />
          <p className="font-mono text-[0.6875rem] tracking-[0.1em] text-graphite uppercase">
            {labels.stepLabel(index + 1, total)}
          </p>
          <Tag tone={whereTone} className="ml-auto">
            {labels.whereLabel}: {where}
          </Tag>
        </div>
        <h2 className="mt-3 font-display text-[1.9rem] leading-[0.98] font-black md:text-[2.25rem]">{title}</h2>
        <p className="mt-1.5 text-[0.9375rem] leading-snug text-graphite">{goal}</p>
      </header>

      <div className="flex flex-col gap-4 px-5 py-5 md:px-6 md:py-6">
        <p className="max-w-[70ch] text-[1.0625rem] leading-[1.72] text-ink-2">{body}</p>

        {bullets && (
          <ul className="flex max-w-[70ch] flex-col gap-2">
            {bullets.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[0.9375rem] leading-relaxed text-ink-2">
                <span aria-hidden="true" className="round mt-2 block size-1.5 shrink-0 rounded-full bg-accent" />
                {item}
              </li>
            ))}
          </ul>
        )}

        {note && (
          <Callout tone={note.tone} title={note.title}>
            {note.text}
          </Callout>
        )}

        {expect && (
          <div className="rounded-[var(--radius-md)] border-l-4 border-accent bg-accent-soft/60 px-4 py-3">
            <p className="text-[0.75rem] font-bold tracking-[0.08em] text-accent uppercase">{labels.expectLabel}</p>
            <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-2">{expect}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/10 pt-4">
          <RelatedLinks items={step.related} />
          <label className="round flex min-h-9 cursor-pointer items-center gap-2 rounded-full border-2 border-ink/25 bg-card px-3 text-[0.8125rem] font-semibold select-none hover:border-ink">
            <input type="checkbox" checked={checked} onChange={onToggle} className="size-4 accent-[var(--color-accent)]" />
            {labels.doneLabel}
          </label>
        </div>
      </div>
    </article>
  )
}

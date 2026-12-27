import { CircleCheck, Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

import type { CalloutTone } from '../lib/docs'
import { cx } from '../lib/cx'

const TONES: Record<CalloutTone, { label: string; Icon: typeof Info; box: string; icon: string }> = {
  note: {
    label: 'Note',
    Icon: Info,
    box: 'border-ink/25 bg-paper',
    icon: 'bg-card text-ink',
  },
  warning: {
    label: 'Warning',
    Icon: TriangleAlert,
    box: 'border-alert/60 bg-[var(--color-warning-bg)]',
    icon: 'bg-[var(--color-warning-icon)] text-alert',
  },
  verify: {
    label: 'Verify',
    Icon: CircleCheck,
    box: 'border-accent/50 bg-accent-soft',
    icon: 'bg-card text-accent',
  },
}

export function Callout({ tone, title, children, className }: { tone: CalloutTone; title: string; children: ReactNode; className?: string }) {
  const { label, Icon, box, icon } = TONES[tone]
  return (
    <aside role="note" className={cx('rounded-[var(--radius-md)] border-2 px-4 py-3.5', box, className)}>
      <div className="flex items-start gap-3">
        <span className={cx('round mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-current/25', icon)}>
          <Icon className="size-4" strokeWidth={2.25} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[0.75rem] font-bold tracking-[0.08em] text-graphite uppercase">{label}</p>
          <p className="mt-0.5 font-bold text-ink">{title}</p>
          <div className="mt-1 text-[0.9375rem] leading-relaxed text-ink-2">{children}</div>
        </div>
      </div>
    </aside>
  )
}

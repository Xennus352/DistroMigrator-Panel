import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'

import { cx } from '../lib/cx'
import type { Force } from './Button'

export function Frame({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx('relative overflow-hidden rounded-[var(--radius-frame)] border border-ink/10 bg-paper shadow-[var(--shadow-soft)]', className)} {...rest}>
      {children}
    </div>
  )
}

export function Card({ className, interactive, force, children, ...rest }: HTMLAttributes<HTMLDivElement> & { interactive?: boolean; force?: Force }) {
  return (
    <div
      data-force={force}
      className={cx(
        'relative rounded-[var(--radius-lg)] border border-ink/10 bg-card shadow-[var(--shadow-offset)]',
        interactive &&
          'transition-[transform,box-shadow,border-color] duration-[var(--duration-base)] ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-[var(--shadow-offset-hover)] focus-within:-translate-y-0.5',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}

export function Chip({ active, className, force, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean; force?: Force }) {
  return (
    <button
      type="button"
      data-force={force}
      aria-pressed={active}
      className={cx(
        'round inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1 text-[0.8125rem] font-semibold transition-all duration-[var(--duration-fast)] active:scale-[0.98] disabled:opacity-45',
        active ? 'border-ink bg-ink text-on-ink' : 'border-ink/12 bg-card text-ink-2 hover:border-ink/25 hover:bg-paper hover:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Tag({ children, tone = 'paper', className }: { children: ReactNode; tone?: 'paper' | 'ink' | 'accent' | 'ok' | 'warn'; className?: string }) {
  return (
    <span
      className={cx(
        'round inline-flex min-h-6 items-center rounded-full border px-2.5 py-0.5 text-[0.75rem] font-medium',
        tone === 'paper' && 'border-ink/12 bg-paper text-ink-2',
        tone === 'ink' && 'border-ink bg-ink text-on-ink',
        tone === 'accent' && 'border-accent/25 bg-accent-soft text-accent',
        tone === 'ok' && 'border-ok/25 bg-ok/10 text-ok',
        tone === 'warn' && 'border-alert/25 bg-alert/10 text-alert',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-grid h-6 min-w-6 place-items-center rounded-[6px] border border-ink/15 bg-paper px-1.5 font-mono text-[0.6875rem] font-medium text-graphite">
      {children}
    </kbd>
  )
}

export function Stat({ label, value, className }: { label: string; value: ReactNode; className?: string }) {
  return (
    <div className={cx('min-w-0', className)}>
      <div className="text-[0.75rem] font-medium text-graphite">{label}</div>
      <div className="font-display text-[1.75rem] leading-tight font-bold tracking-tight tabular-nums">{value}</div>
    </div>
  )
}

export function PageHeader({ title, intro, children, className }: { title: string; intro?: string; children?: ReactNode; className?: string }) {
  return (
    <header data-reveal className={cx('mb-10 flex flex-col gap-4 pt-8 md:mb-12 md:flex-row md:items-end md:justify-between md:pt-10', className)}>
      <div className="max-w-2xl">
        <h1 className="page-header-title font-display text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.08] font-bold tracking-[-0.03em] text-ink">{title}</h1>
        {intro && <p className="mt-3 text-[1rem] leading-relaxed text-graphite md:text-[1.0625rem]">{intro}</p>}
      </div>
      {children}
    </header>
  )
}

export function SectionTitle({ children, as: As = 'h2', className }: { children: ReactNode; as?: 'h2' | 'h3'; className?: string }) {
  return <As className={cx('font-display text-[clamp(1.6rem,2.8vw,2.25rem)] leading-[1.12] font-bold tracking-[-0.025em]', className)}>{children}</As>
}

export function Container({ className, children }: { className?: string; children?: ReactNode }) {
  return <div className={cx('mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8', className)}>{children}</div>
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[var(--radius-lg)] border border-dashed border-ink/20 bg-paper/50 px-6 py-12 text-center">
      <p className="font-display text-[1.35rem] leading-tight font-bold">{title}</p>
      {children && <p className="max-w-md text-[0.9375rem] text-graphite">{children}</p>}
      {action}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cx('animate-pulse rounded-[var(--radius-md)] bg-paper-2', className)} />
}

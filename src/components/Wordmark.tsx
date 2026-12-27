import { cx } from '../lib/cx'

/** Horizontal brand lockup: the supplied transparent mark plus the wordmark. */
export function Logo({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  return (
    <span className={cx('inline-flex items-center gap-2', className)}>
      <img
        src="/brand/logo-v2-256.png"
        srcSet="/brand/logo-v2-96.png 96w, /brand/logo-v2-256.png 256w, /brand/logo-v2-512.png 512w"
        sizes="(min-width: 640px) 40px, 34px"
        alt=""
        width={96}
        height={96}
        decoding="async"
        className="brand-logo h-9 w-9 shrink-0 sm:h-10 sm:w-10"
      />
      <span
        className={cx(
          'font-display text-[1.2rem] leading-none font-black tracking-[-0.01em] sm:text-[1.3rem]',
          tone === 'dark' ? 'text-panel-text' : 'text-ink',
        )}
      >
        Distro<span className="text-accent">Migrator</span>
      </span>
    </span>
  )
}

/** The two-line display wordmark, kept for the style guide. */
export function Wordmark({ className, as: As = 'h1' }: { className?: string; as?: 'h1' | 'div' }) {
  return (
    <As className={cx('font-display leading-[0.8] font-black tracking-[-0.01em] text-ink select-none', className)} aria-label="DistroMigrator">
      <span aria-hidden="true" className="block">
        Distro
      </span>
      <span aria-hidden="true" className="block text-accent">
        Migrator
      </span>
    </As>
  )
}

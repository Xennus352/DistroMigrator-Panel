import type { TocEntry } from '../../lib/docs'
import { cx } from '../../lib/cx'

export function TableOfContents({ entries, className, label = true }: { entries: TocEntry[]; className?: string; label?: boolean }) {
  if (entries.length < 2) return null
  return (
    <nav aria-label="On this page" className={cx('text-[0.8125rem]', className)}>
      {label && <p className="text-[0.6875rem] font-bold tracking-[0.12em] text-graphite uppercase">On this page</p>}
      <ul className="mt-2 flex flex-col gap-1 border-l-2 border-ink/15">
        {entries.map((entry) => (
          <li key={entry.id}>
            <a
              href={`#${entry.id}`}
              className={cx(
                '-ml-0.5 block border-l-2 border-transparent py-0.5 leading-snug text-graphite transition-colors hover:border-accent hover:text-ink',
                entry.level === 2 ? 'pl-3 font-medium' : 'pl-6 text-[0.78125rem]',
              )}
            >
              {entry.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Narrow-screen equivalent of the sticky table of contents. */
export function TocDisclosure({ entries }: { entries: TocEntry[] }) {
  if (entries.length < 2) return null
  return (
    <details className="group mb-6 rounded-[var(--radius-md)] border-2 border-ink/20 bg-paper px-4 py-3 xl:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[0.9375rem] font-semibold">
        On this page
        <span aria-hidden="true" className="text-graphite transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <TableOfContents entries={entries} className="mt-3" label={false} />
    </details>
  )
}

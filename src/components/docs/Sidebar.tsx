import { BookOpen } from 'lucide-react'
import { Link, NavLink } from 'react-router'

import { DOC_GROUPS, docHref, docsInGroup } from '../../lib/docs'
import { cx } from '../../lib/cx'

const linkClass =
  'round flex min-h-9 items-center rounded-[10px] px-3 py-1.5 text-[0.9375rem] leading-snug text-ink-2 transition-colors hover:bg-paper-2 aria-[current=page]:bg-ink aria-[current=page]:font-semibold aria-[current=page]:text-on-ink'

export function DocsSidebar({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Guides" className={cx('flex flex-col gap-6', className)}>
      <Link
        to="/walkthrough"
        onClick={onNavigate}
        className="round flex items-center gap-2 rounded-[10px] border-2 border-ink bg-accent-soft px-3 py-2.5 text-[0.9375rem] font-semibold text-ink hover:bg-card-hover"
      >
        <BookOpen className="size-4 text-accent" strokeWidth={2.25} aria-hidden="true" />
        Walkthrough
        <span className="ml-auto font-mono text-[0.625rem] tracking-wide text-accent uppercase">start</span>
      </Link>
      {DOC_GROUPS.map((group) => {
        const docs = docsInGroup(group.id)
        if (!docs.length) return null
        return (
          <div key={group.id}>
            <p className="px-3 text-[0.6875rem] font-bold tracking-[0.12em] text-graphite uppercase">{group.title}</p>
            <ul className="mt-1.5 flex flex-col gap-0.5">
              {docs.map((doc) => (
                <li key={doc.slug}>
                  <NavLink to={docHref(doc)} onClick={onNavigate} className={linkClass}>
                    {doc.title}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}

export function DocsMobileNav() {
  return (
    <details className="group mb-6 rounded-[var(--radius-md)] border-2 border-ink/20 bg-paper px-4 py-3 lg:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[0.9375rem] font-semibold">
        Browse guides
        <span aria-hidden="true" className="text-graphite transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <DocsSidebar className="mt-4" />
    </details>
  )
}

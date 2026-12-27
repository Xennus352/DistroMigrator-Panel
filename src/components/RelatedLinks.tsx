import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import type { RelatedLink } from '../lib/docs'
import { cx } from '../lib/cx'
import { useLang } from '../lib/i18n'

export function RelatedLinks({ items, title, className }: { items: RelatedLink[]; title?: string; className?: string }) {
  const { t } = useLang()
  if (!items.length) return null
  const heading = title ?? t('Related', 'ဆက်စပ်')
  return (
    <nav aria-label={heading} className={cx('flex flex-col gap-2 border-t-2 border-ink/10 pt-4', className)}>
      <span className="text-[0.75rem] font-bold tracking-[0.08em] text-graphite uppercase">{heading}</span>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              to={item.href}
              className="round inline-flex min-h-9 items-center gap-1 rounded-full border-2 border-ink/25 bg-card px-3 text-[0.875rem] font-semibold text-ink-2 transition-colors hover:border-ink hover:bg-card-hover"
            >
              {item.label}
              <ArrowUpRight className="size-3.5 text-accent" strokeWidth={2.5} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import type { RelatedLink } from '../lib/docs'
import { cx } from '../lib/cx'
import { useLang } from '../lib/i18n'

/**
 * The closing handoff on a page. Sits at the bottom of every top-level route so
 * no page is a dead end, and uses the same data for every page.
 */
export function NextSteps({ items, title, className }: { items: RelatedLink[]; title?: string; className?: string }) {
  const { t } = useLang()
  if (!items.length) return null
  const heading = title ?? t('Where to go next', 'နောက် ဘယ်ကို သွားမလဲ')

  return (
    <section aria-labelledby="next-steps" className={cx('mt-14 border-t-2 border-ink/15 pt-6', className)}>
      <h2 id="next-steps" className="font-display text-[1.6rem] leading-none font-black">
        {heading}
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              to={item.href}
              className="round inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 border-ink bg-card px-4 text-[0.875rem] font-semibold text-ink shadow-[var(--shadow-offset-sm)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-accent"
            >
              {item.label}
              <ArrowUpRight className="size-3.5 text-accent" strokeWidth={2.5} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

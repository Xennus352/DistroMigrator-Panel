import { ChevronDown, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router'

import { Callout } from '../components/Callout'
import { Inline } from '../components/docs/Inline'
import { NextSteps } from '../components/NextSteps'
import { RelatedLinks } from '../components/RelatedLinks'
import { Container, EmptyState, PageHeader } from '../components/UI'
import { faqGroups, type FaqItem } from '../content'
import { faqGroupMy, faqMy, pageMeta } from '../content/i18n'
import { nextStepsFor } from '../content/journeys'
import { cx } from '../lib/cx'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { pageCopy, useSiteContent } from '../lib/siteContent'

export function Faq() {
  useDocumentTitle()
  const copy = pageCopy(useSiteContent(), 'faq')
  const { lang, t } = useLang()
  const meta = pageMeta.faq[lang]
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) setOpen(hash.slice(1))
  }, [hash])

  const localized = useMemo(() => {
    return faqGroups.map((group) => {
      const baseItems = group.items.map((item): FaqItem => {
        const translation = lang === 'my' ? faqMy[item.id] : undefined
        return translation ? { ...item, q: translation.q, a: translation.a } : item
      })
      return {
        ...group,
        title: lang === 'my' ? (faqGroupMy[group.id] ?? group.title) : group.title,
        items: baseItems,
      }
    })
  }, [lang])

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    return localized
      .map((group) => ({
        ...group,
        items: q ? group.items.filter((item) => `${item.q} ${item.a} ${group.title}`.toLowerCase().includes(q)) : group.items,
      }))
      .filter((group) => group.items.length > 0)
  }, [localized, query])

  const total = groups.reduce((n, g) => n + g.items.length, 0)

  return (
    <Container className="max-w-[920px]">
      <PageHeader title={copy.title || meta.title} intro={copy.intro || meta.intro} />

      {!query.trim() && (
        <nav aria-label={t('Jump to a group', 'အုပ်စုတစ်ခုသို့ ကျော်ရန်')} className="mb-8 flex flex-wrap gap-2">
          {localized.map((group) => (
            <a
              key={group.id}
              href={`#faq-${group.id}`}
              className="round inline-flex min-h-9 items-center rounded-full border-2 border-ink/25 bg-card px-3 text-[0.8125rem] font-semibold text-ink-2 hover:border-ink hover:text-ink"
            >
              {group.title}
            </a>
          ))}
        </nav>
      )}

      <div className="mb-8 flex flex-col gap-3">
        <label htmlFor="faq-filter" className="text-[0.875rem] font-semibold">
          {t('Filter questions', 'မေးခွန်းတွေ စစ်ရန်')}
        </label>
        <div className="flex items-center gap-2 rounded-[var(--radius-md)] border-[2.5px] border-ink bg-card px-3">
          <Search className="size-4 shrink-0 text-graphite" strokeWidth={2.5} aria-hidden="true" />
          <input
            id="faq-filter"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('winget, checksum, uninstall, backup…', 'winget၊ checksum၊ uninstall၊ backup…')}
            className="h-12 min-w-0 flex-1 bg-transparent text-[1rem] text-ink outline-none placeholder:text-pencil"
          />
          <span className="shrink-0 font-mono text-[0.75rem] text-graphite" aria-live="polite">
            {total} {t('shown', 'ခု')}
          </span>
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyState title={t('No question matches that', 'ဒါနဲ့ ကိုက်တဲ့ မေးခွန်း မရှိပါဘူး')}>
          {t('Try a shorter word, or read the', 'စကားလုံး ပိုတိုတို စမ်းပါ၊ ဒါမှမဟုတ်')}{' '}
          <a className="ink-link" href="/docs">
            {t('guides index', 'လမ်းညွှန်စာရင်း')}
          </a>{' '}
          {t('instead.', 'ကို ဖတ်ပါ။')}
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-10">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`faq-${group.id}`} data-reveal>
              <h2 id={`faq-${group.id}`} className="font-display text-[1.9rem] leading-none font-black">
                {group.title}
              </h2>
              <ul className="mt-4 flex flex-col divide-y-2 divide-ink/10 overflow-hidden rounded-[var(--radius-lg)] border-2 border-ink/20 bg-card">
                {group.items.map((item) => {
                  const isOpen = open === item.id
                  return (
                    <li key={item.id} id={item.id} className="scroll-mt-28">
                      <h3>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`${item.id}-panel`}
                          onClick={() => setOpen(isOpen ? null : item.id)}
                          className={cx('flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-paper-2', isOpen && 'bg-paper-2')}
                        >
                          <span className="text-[1.0625rem] leading-snug font-semibold text-ink">{item.q}</span>
                          <ChevronDown className={cx('mt-0.5 size-5 shrink-0 text-graphite transition-transform', isOpen && 'rotate-180')} strokeWidth={2.5} aria-hidden="true" />
                        </button>
                      </h3>
                      <div id={`${item.id}-panel`} hidden={!isOpen} className="px-5 pb-5">
                        <p className="max-w-[68ch] text-[0.9875rem] leading-[1.7] text-ink-2">{item.a}</p>
                        {item.link && <RelatedLinks items={[item.link]} title={t('Read the full guide', 'အပြည့်အစုံ ဖတ်ရန်')} className="mt-3 border-t-0 pt-2" />}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Callout tone="note" title={t('Still stuck?', 'မရသေးဘူးလား?')} className="mt-12">
        <Inline
          text={
            lang === 'my'
              ? 'WinGet timeout၊ အော့ဖ်လိုင်း စာရင်း၊ ပယ်ခံရတဲ့ backup နဲ့ uninstall ပြန်ပြင်နည်းတွေကို [ပြဿနာဖြေရှင်းရေး လမ်းညွှန်](/docs/troubleshooting) မှာ အသေးစိတ် ဖတ်ပါ။'
              : 'The [troubleshooting guide](/docs/troubleshooting) covers WinGet timeouts, offline inventories, rejected backups and uninstall repair in more detail.'
          }
        />
      </Callout>

      <NextSteps items={nextStepsFor('/faq')} />
    </Container>
  )
}

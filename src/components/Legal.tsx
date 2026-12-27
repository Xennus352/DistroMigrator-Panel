import { ArrowLeft, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'

import type { RelatedLink } from '../lib/docs'
import { Button } from './Button'
import { NextSteps } from './NextSteps'
import { Container } from './UI'
import { useLang } from '../lib/i18n'

const KEY = 'distromigrator:legal:v1'

/** A one-time notice that the terms and privacy policy apply. No tracking. */
export function LegalNotice() {
  const [visible, setVisible] = useState(false)
  const { t } = useLang()
  const { pathname } = useLocation()

  useEffect(() => {
    try {
      setVisible(!localStorage.getItem(KEY))
    } catch {
      setVisible(false)
    }
  }, [])

  useEffect(() => {
    if (pathname === '/terms' || pathname === '/privacy') setVisible(false)
  }, [pathname])

  if (!visible) return null

  const accept = () => {
    try {
      localStorage.setItem(KEY, 'accepted')
    } catch {
      // Dismissing still works without storage.
    }
    setVisible(false)
  }

  return (
    <div className="legal-notice" role="region" aria-label={t('Terms notice', 'သတ်မှတ်ချက် အသိပေးချက်')}>
      <div className="legal-notice-inner">
        <p className="text-[0.875rem] leading-relaxed">
          {t(
            'This site is documentation, not an installer service. You choose and run every installer yourself.',
            'ဒီဆိုက်က လမ်းညွှန်ပါ၊ installer ဝန်ဆောင်မှု မဟုတ်ပါဘူး။ installer တိုင်းကို သင်ကိုယ်တိုင် ရွေးပြီး run ရပါမယ်။',
          )}{' '}
          <Link to="/terms" className="ink-link font-semibold">
            {t('Terms', 'သတ်မှတ်ချက်များ')}
          </Link>{' '}
          <span aria-hidden="true">·</span>{' '}
          <Link to="/privacy" className="ink-link font-semibold">
            {t('Privacy', 'ကိုယ်ရေးမူဝါဒ')}
          </Link>
        </p>
        <Button size="sm" onClick={accept} icon={<Check className="size-4" strokeWidth={3} />}>
          {t('I understand', 'နားလည်ပါပြီ')}
        </Button>
      </div>
    </div>
  )
}

export function LegalPage({
  doc,
  next,
}: {
  doc: { title: string; intro: string; updated: string; summary: string; sections: Array<{ id: string; title: string; body: string[]; bullets?: string[] }> }
  next?: RelatedLink[]
}) {
  const { t } = useLang()
  return (
    <Container className="max-w-[880px]">
      <Link to="/" className="ink-link inline-flex min-h-9 items-center gap-1.5 text-[0.875rem] font-semibold">
        <ArrowLeft className="size-4" strokeWidth={2.5} aria-hidden="true" />
        {t('Back to home', 'ပင်မစာမျက်နှာသို့')}
      </Link>
      <header className="mt-6 border-b-2 border-ink/10 pb-8">
        <p className="font-mono text-[0.75rem] tracking-[0.08em] text-graphite uppercase">{doc.updated}</p>
        <h1 className="mt-3 font-display text-[clamp(2.6rem,6vw,4rem)] leading-[0.94] font-black">{doc.title}</h1>
        <p className="mt-4 max-w-[64ch] text-[1.0625rem] leading-relaxed text-ink-2">{doc.intro}</p>
      </header>

      <aside className="mt-8 rounded-[var(--radius-md)] border-2 border-accent/50 bg-accent-soft px-4 py-3.5 text-[0.9375rem] leading-relaxed text-ink-2">
        <span className="font-bold text-ink">{t('In short: ', 'အတိုချုံး — ')}</span>
        {doc.summary}
      </aside>

      <nav aria-label={t('On this page', 'ဒီစာမျက်နှာမှာ')} className="mt-8 rounded-[var(--radius-md)] border-2 border-ink/15 bg-card p-4">
        <p className="text-[0.75rem] font-bold tracking-[0.1em] text-graphite uppercase">{t('On this page', 'ဒီစာမျက်နှာမှာ')}</p>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">
          {doc.sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-[0.875rem] font-semibold text-ink-2 hover:text-accent hover:underline">
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <article className="doc-prose mt-10 max-w-[72ch]">
        {doc.sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-28">
            <h2>{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.bullets && (
              <ul>
                {section.bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>

      <p className="mt-10 text-[0.875rem] text-graphite">
        {t('Questions? Open an issue in the', 'မေးခွန်းရှိရင် ဒီမှာ မေးနိုင်ပါတယ် —')}{' '}
        <a className="ink-link font-semibold" href="https://github.com/Xennus352/DistroMigrator" target="_blank" rel="noreferrer">
          GitHub repository
        </a>
        .
      </p>

      {next && <NextSteps items={next} />}
    </Container>
  )
}

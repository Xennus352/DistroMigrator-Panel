import { Callout } from '../components/Callout'
import { EnglishNotice } from '../components/EnglishNotice'
import { NextSteps } from '../components/NextSteps'
import { Inline } from '../components/docs/Inline'
import { Card, Container, PageHeader, SectionTitle, Tag } from '../components/UI'
import { changelog } from '../content'
import { pageMeta } from '../content/i18n'
import { nextStepsFor } from '../content/journeys'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { pageCopy, useSiteContent } from '../lib/siteContent'

export function Changelog() {
  useDocumentTitle()
  const copy = pageCopy(useSiteContent(), 'changelog')
  const { lang } = useLang()
  const meta = pageMeta.changelog[lang]
  return (
    <Container className="max-w-[860px]">
      <PageHeader title={copy.title || meta.title} intro={copy.intro || meta.intro} />
      <EnglishNotice />

      <Callout tone="note" title={changelog.noReleaseTitle} className="mb-10">
        {changelog.noReleaseBody}
      </Callout>

      <div className="flex flex-col gap-8">
        {changelog.entries.map((entry) => (
          <article key={entry.version} className="rounded-[var(--radius-lg)] border-[2.5px] border-ink bg-card">
            <header className="flex flex-wrap items-center gap-3 border-b-2 border-ink/10 bg-paper px-5 py-4">
              <h2 className="font-display text-[1.9rem] leading-none font-black">{entry.version}</h2>
              <Tag tone={entry.channel === 'development' ? 'warn' : 'ok'}>{entry.channel === 'development' ? changelog.devLabel : changelog.stableLabel}</Tag>
              <time className="text-[0.875rem] text-graphite">{entry.date}</time>
            </header>
            <div className="px-5 py-5">
              <p className="text-[1rem] leading-relaxed text-ink-2">{entry.summary}</p>
              <h3 className="mt-5 text-[0.75rem] font-bold tracking-[0.1em] text-graphite uppercase">Build notes</h3>
              <ul className="mt-2 flex flex-col gap-2">
                {entry.notes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5 text-[0.9375rem] leading-relaxed text-ink-2">
                    <span aria-hidden="true" className="mt-2 block size-1.5 shrink-0 rounded-full bg-accent" />
                    {note}
                  </li>
                ))}
              </ul>
              <h3 className="mt-5 text-[0.75rem] font-bold tracking-[0.1em] text-graphite uppercase">{changelog.verificationTitle}</h3>
              <ul className="mt-2 flex flex-col gap-2">
                {entry.verification.map((note) => (
                  <li key={note} className="flex items-start gap-2.5 text-[0.9375rem] leading-relaxed text-graphite">
                    <span aria-hidden="true" className="mt-2 block size-1.5 shrink-0 rounded-full bg-pencil" />
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      <Card className="mt-10 p-5">
        <SectionTitle as="h2">Not a release announcement</SectionTitle>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-graphite">
          <Inline text="These are engineering notes for development builds. The available Linux packages and their checksums are on the [downloads page](/downloads)." />
        </p>
      </Card>

      <NextSteps items={nextStepsFor('/changelog')} />
    </Container>
  )
}

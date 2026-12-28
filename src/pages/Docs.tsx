import { ArrowLeft, ArrowRight, Clock } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { ButtonLink } from '../components/Button'
import { Callout } from '../components/Callout'
import { DocBlocks } from '../components/docs/Blocks'
import { Inline } from '../components/docs/Inline'
import { DocsMobileNav, DocsSidebar } from '../components/docs/Sidebar'
import { NextSteps } from '../components/NextSteps'
import { TableOfContents, TocDisclosure } from '../components/docs/Toc'
import { RelatedLinks } from '../components/RelatedLinks'
import { Card, Container, PageHeader, Tag } from '../components/UI'
import { DOC_INTRO } from '../content/docs'
import { pageMeta } from '../content/i18n'
import { JOURNEY, nextStepsFor } from '../content/journeys'
import { DOC_GROUPS, docHref, docsInGroup, getDoc, prevNext, tocFor } from '../lib/docs'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { pageCopy, useSiteContent } from '../lib/siteContent'
import { NotFound } from './NotFound'

function GuidesEnglishNotice() {
  const { lang } = useLang()
  if (lang !== 'my') return null
  return (
    <div className="mb-8 rounded-[var(--radius-md)] border-2 border-accent/40 bg-accent-soft px-4 py-3 text-[0.875rem] leading-relaxed text-ink-2">
      <strong className="text-ink">မှတ်ချက် —</strong> အနက်ရှိုင်းတဲ့ ရည်ညွှန်း လမ်းညွှန်တွေကို တိကျမှုအတွက် အင်္ဂလိပ်လို ထားထားပါတယ်။ လုပ်ငန်းစဉ် တစ်ခုလုံးကို{' '}
      <Link to="/walkthrough" className="ink-link font-semibold">
        လမ်းညွှန်
      </Link>{' '}
      မှာ မြန်မာလို ဖတ်နိုင်ပြီး၊ အမေးများတာတွေကို{' '}
      <Link to="/faq" className="ink-link font-semibold">
        FAQ
      </Link>{' '}
      မှာ ဖြေထားပါတယ်။ package နာမည်တွေက မူရင်းအတိုင်းပါ။
    </div>
  )
}

export function DocsIndex() {
  useDocumentTitle()
  const content = useSiteContent()
  const copy = pageCopy(content, 'docs')
  const { lang } = useLang()
  const meta = pageMeta.docs[lang]
  return (
    <Container>
      <PageHeader title={copy.title || meta.title} intro={copy.intro || meta.intro} />
      {content.some((item) => item.kind === 'guide') && <section className="mb-8"><h2 className="font-display text-xl font-bold">Community guides</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{content.filter((item) => item.kind === 'guide').map((item) => <Link key={item.$id} to={`/docs/${item.slug}`} className="rounded-xl border border-ink/10 bg-card p-4 font-semibold hover:border-ink/30">{String(item.data.title || item.slug)} →</Link>)}</div></section>}
      <GuidesEnglishNotice />

      <div className="grid gap-6 rounded-[var(--radius-lg)] border border-ink/10 bg-accent-soft/50 p-6 md:grid-cols-[1fr_auto] md:items-center md:p-7">
        <div>
          <Tag tone="accent">{DOC_INTRO.startTitle}</Tag>
          <h2 className="mt-2.5 font-display text-[1.5rem] leading-tight font-bold">{lang === 'my' ? 'အဆင့် ၁၀ ဆင့် လမ်းညွှန်' : 'One migration, ten steps'}</h2>
          <p className="mt-1.5 max-w-lg text-[0.9rem] text-graphite">
            {lang === 'my' ? 'Scan မှ Restore အထိ အဆင့်လိုက် လိုက်လုပ်ပါ။' : 'Follow scan, export, review and restore in order.'}
          </p>
        </div>
        <ButtonLink to="/walkthrough" size="md" icon={<ArrowRight className="size-4" strokeWidth={2.2} />}>
          {DOC_INTRO.startCta}
        </ButtonLink>
      </div>

      <section aria-labelledby="guide-sequence" className="mt-8">
        <h2 id="guide-sequence" className="font-display text-[1.25rem] font-bold">
          {lang === 'my' ? 'လမ်းညွှန် အစဉ်' : 'Guide sequence'}
        </h2>
        <ol className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {JOURNEY.map((step, index) => (
            <li key={step.id}>
              <Link
                to={step.to}
                className="group flex h-full items-center gap-3 rounded-[var(--radius-md)] border border-ink/10 bg-card px-4 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[var(--shadow-offset-hover)]"
              >
                <span className="font-mono text-[0.75rem] font-bold text-accent">0{index + 1}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[0.9rem] font-semibold text-ink">{step.label}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <DocsSidebar className="sticky top-24" />
        </aside>
        <div className="flex flex-col gap-10">
          {DOC_GROUPS.map((group) => {
            const docs = docsInGroup(group.id)
            return (
              <section key={group.id}>
                <h2 className="font-display text-[1.45rem] font-bold">{group.title}</h2>
                {docs.length === 0 ? (
                  <p className="mt-4 text-[0.9rem] text-graphite">{DOC_INTRO.emptyGroup}</p>
                ) : (
                  <ul className="mt-4 grid gap-3.5 sm:grid-cols-2">
                    {docs.map((doc) => (
                      <li key={doc.slug}>
                        <Link
                          to={docHref(doc)}
                          className="group flex h-full flex-col rounded-[var(--radius-md)] border border-ink/10 bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[var(--shadow-offset-hover)]"
                        >
                          <span className="flex items-start justify-between gap-3">
                            <span className="font-display text-[1.15rem] font-bold">{doc.title}</span>
                            <ArrowRight className="mt-0.5 size-4 shrink-0 text-accent transition-transform group-hover:translate-x-1" strokeWidth={2.2} aria-hidden="true" />
                          </span>
                          <span className="mt-1.5 flex-1 text-[0.85rem] leading-relaxed text-graphite">{doc.description}</span>
                          <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[0.72rem] text-accent">
                            <Clock className="size-3.5" strokeWidth={2} aria-hidden="true" />
                            {tocFor(doc).length} sections
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )
          })}
        </div>
      </div>

      <NextSteps items={nextStepsFor('/docs')} />
    </Container>
  )
}

export function DocPage() {
  const params = useParams()
  const slug = params['*'] ?? ''
  const doc = getDoc(slug)
  const content = useSiteContent()
  const managed = content.find((item) => item.kind === 'guide' && item.slug === slug.replaceAll('/', '-'))
  useDocumentTitle()

  if (managed) return <Container className="max-w-[850px]"><Link to="/docs" className="text-sm font-semibold text-accent hover:underline">← All guides</Link><h1 className="mt-5 font-display text-4xl font-bold">{String(managed.data.title || managed.slug)}</h1><article className="mt-8 whitespace-pre-wrap leading-relaxed text-ink-2">{String(managed.data.body || '')}</article></Container>
  if (!doc) return <NotFound />

  const toc = tocFor(doc)
  const { prev, next } = prevNext(doc.slug)
  const group = DOC_GROUPS.find((g) => g.id === doc.group)

  return (
    <Container className="max-w-[1240px]">
      <div className="grid gap-10 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)_200px]">
        <aside className="hidden lg:block">
          <DocsSidebar className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto pr-2" />
        </aside>

        <div className="min-w-0">
          <DocsMobileNav />
          <GuidesEnglishNotice />
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[0.8125rem] text-graphite">
            <Link to="/docs" className="hover:text-ink hover:underline">
              Guides
            </Link>
            <span aria-hidden="true">/</span>
            <span>{group?.title}</span>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{doc.title}</span>
          </nav>

          <header className="mt-4 mb-8 max-w-[70ch] border-b-2 border-ink/10 pb-6">
            <h1 className="font-display text-[clamp(2.2rem,5vw,3.2rem)] leading-[0.95] font-black">{doc.title}</h1>
            <p className="mt-3 text-[1.0625rem] leading-relaxed text-graphite">{doc.description}</p>
          </header>

          <TocDisclosure entries={toc} />

          <article className="max-w-[72ch]">
            <DocBlocks blocks={doc.blocks} />
            {doc.related && <RelatedLinks items={doc.related} className="mt-10" />}

            <nav aria-label="Guide pagination" className="mt-12 flex flex-wrap items-stretch justify-between gap-3 border-t-2 border-ink/10 pt-6">
              {prev ? (
                <Link to={docHref(prev)} className="group inline-flex max-w-[48%] flex-col items-start gap-0.5 rounded-[10px] px-2 py-1.5 hover:bg-paper-2">
                  <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-semibold text-graphite">
                    <ArrowLeft className="size-3.5" strokeWidth={2.5} aria-hidden="true" /> Previous
                  </span>
                  <span className="text-[0.9375rem] font-semibold group-hover:underline">{prev.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link to={docHref(next)} className="group inline-flex max-w-[48%] flex-col items-end gap-0.5 rounded-[10px] px-2 py-1.5 text-right hover:bg-paper-2">
                  <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-semibold text-graphite">
                    Next <ArrowRight className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span className="text-[0.9375rem] font-semibold group-hover:underline">{next.title}</span>
                </Link>
              )}
            </nav>
          </article>
        </div>

        <aside className="hidden xl:block">
          <div className="sticky top-24">
            <TableOfContents entries={toc} />
            <Callout tone="note" title="Found a gap?" className="mt-6">
              <Inline text="The guides are written from the current 0.1.0 build. If a step does not match what you see, the [FAQ](/faq) lists the known failure states first." />
            </Callout>
          </div>
        </aside>
      </div>

      <Card className="mt-14 flex flex-wrap items-center justify-between gap-4 p-5 lg:hidden">
        <p className="text-[0.9375rem] font-semibold">Prefer one long guide?</p>
        <ButtonLink to="/walkthrough" variant="paper" size="sm">
          Open the walkthrough
        </ButtonLink>
      </Card>
    </Container>
  )
}

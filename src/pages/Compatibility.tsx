import { ArrowRight, CheckCircle2, Monitor, Package, Terminal } from 'lucide-react'

import { ButtonLink } from '../components/Button'
import { Card, Container, PageHeader, Tag } from '../components/UI'
import { managers } from '../content'
import { pageMeta } from '../content/i18n'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { pageCopy, useSiteContent } from '../lib/siteContent'

export function Compatibility() {
  useDocumentTitle()
  const copy = pageCopy(useSiteContent(), 'compatibility')
  const { lang, t } = useLang()
  const meta = pageMeta.compatibility[lang]

  return (
    <Container className="max-w-[1000px]">
      <PageHeader title={copy.title || meta.title} intro={copy.intro || t('Supported OS families and package managers.', 'ပံ့ပိုးထားသော OS နှင့် package manager များ။')} />

      <div className="grid gap-3.5 sm:grid-cols-2" data-reveal-stagger>
        {managers.map((row) => {
          const isWin = row.family.toLowerCase().includes('windows')
          const isStore = row.family.toLowerCase().includes('store')
          const Icon = isWin ? Monitor : isStore ? Package : Terminal
          return (
            <Card key={row.family} interactive className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-paper text-accent">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-[1.05rem] font-bold text-ink">{row.family}</h2>
                </div>
                <Tag tone="ok">
                  <CheckCircle2 className="mr-1 size-3" aria-hidden="true" />
                  Scan
                </Tag>
              </div>
              <p className="term mt-3 font-mono text-[0.78rem] font-medium">{row.managers}</p>
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-graphite">{row.note}</p>
            </Card>
          )
        })}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink to="/walkthrough" size="md" icon={<ArrowRight className="size-4" strokeWidth={2.2} />}>
          {t('Walkthrough', 'လမ်းညွှန်')}
        </ButtonLink>
        <ButtonLink to="/downloads" variant="paper" size="md">
          {t('Downloads', 'ဒေါင်းလုဒ်')}
        </ButtonLink>
      </div>
    </Container>
  )
}

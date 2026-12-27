import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router'

import { ButtonAnchor } from '../components/Button'
import { Callout } from '../components/Callout'
import { EnglishNotice } from '../components/EnglishNotice'
import { NextSteps } from '../components/NextSteps'
import { Container, PageHeader } from '../components/UI'
import { brand, license } from '../content'
import { pageMeta } from '../content/i18n'
import { nextStepsFor } from '../content/journeys'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function License() {
  useDocumentTitle()
  const { lang } = useLang()
  const meta = pageMeta.license[lang]
  return (
    <Container className="max-w-[760px]">
      <PageHeader title={meta.title} intro={meta.intro} />
      <EnglishNotice />

      <div className="doc-prose">
        {license.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <ButtonAnchor href={brand.repository} target="_blank" rel="noreferrer" className="mt-8" icon={<ExternalLink className="size-4" strokeWidth={2.5} />}>
        {license.linkLabel}
      </ButtonAnchor>

      <Callout tone="note" title="Scope" className="mt-10">
        {license.note} The license text in the repository is the authoritative version; this page does not replace it. Using this site is also
        subject to the{' '}
        <Link to="/terms" className="ink-link font-semibold">
          terms of use
        </Link>{' '}
        and{' '}
        <Link to="/privacy" className="ink-link font-semibold">
          privacy policy
        </Link>
        .
      </Callout>

      <NextSteps items={nextStepsFor('/license')} />
    </Container>
  )
}

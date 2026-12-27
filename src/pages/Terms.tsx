import { LegalPage } from '../components/Legal'
import { legalCopy } from '../content/legal'
import { nextStepsFor } from '../content/journeys'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function Terms() {
  useDocumentTitle()
  const { lang } = useLang()
  return <LegalPage doc={legalCopy[lang].terms} next={nextStepsFor('/terms')} />
}

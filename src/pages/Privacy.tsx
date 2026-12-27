import { LegalPage } from '../components/Legal'
import { legalCopy } from '../content/legal'
import { nextStepsFor } from '../content/journeys'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function Privacy() {
  useDocumentTitle()
  const { lang } = useLang()
  return <LegalPage doc={legalCopy[lang].privacy} next={nextStepsFor('/privacy')} />
}

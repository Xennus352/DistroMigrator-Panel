import { ButtonLink } from '../components/Button'
import { NextSteps } from '../components/NextSteps'
import { Doodle, Person } from '../components/Doodle'
import { Container, Frame } from '../components/UI'
import { nextStepsFor } from '../content/journeys'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function NotFound() {
  useDocumentTitle()
  const { t } = useLang()
  return (
    <Container>
      <Frame className="flex min-h-[520px] flex-col items-center justify-center px-6 py-16 text-center">
        <div aria-hidden="true" className="relative mb-6 flex h-40 w-60 items-end justify-center gap-4">
          <Person size={38} hat="cap" accessory="crate" waddle boil />
          <div className="animate-bob">
            <Doodle kind="doc" size={84} boil />
          </div>
          <Person size={34} tint="smudge" waddle boil delay={0.3} />
        </div>
        <p className="font-display text-[6rem] leading-none font-black">404</p>
        <h1 className="page-header-title mt-2 font-display text-[2.5rem] leading-none font-black">
          {t('This page did not migrate', 'ဒီစာမျက်နှာ မပြောင်းရွှေ့နိုင်ပါဘူး')}
        </h1>
        <p className="mt-3 max-w-md text-graphite">
          {t(
            'The route you asked for is not here. Try the walkthrough or the guides index.',
            'သင်တောင်းထားတဲ့ လမ်းကြောင်း ဒီမှာ မရှိပါဘူး။ လမ်းညွှန် ဒါမှမဟုတ် လမ်းညွှန်စာရင်းကို စမ်းကြည့်ပါ။',
          )}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <ButtonLink to="/">{t('Back to the homepage', 'ပင်မစာမျက်နှာသို့')}</ButtonLink>
          <ButtonLink to="/docs" variant="paper">
            {t('Open the guides', 'လမ်းညွှန်များ ဖွင့်ရန်')}
          </ButtonLink>
        </div>
      </Frame>

      <NextSteps items={nextStepsFor('/404')} />
    </Container>
  )
}

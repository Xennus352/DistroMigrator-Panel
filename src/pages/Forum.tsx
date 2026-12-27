import { ArrowUpRight, MessageSquare, MessageSquarePlus } from 'lucide-react'

import { Card, Container, PageHeader } from '../components/UI'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const issues = 'https://github.com/Xennus352/DistroMigrator/issues'

export function Forum() {
  const { t } = useLang()
  useDocumentTitle(t('Community & Feedback', 'ဖိုရမ်နှင့် အကြံပြုချက်'))

  return (
    <Container className="max-w-[900px]">
      <PageHeader
        title={t('Community & Feedback', 'ဖိုရမ်နှင့် အကြံပြုချက်')}
        intro={t('Ask questions, report problems and suggest improvements in the product’s GitHub Issues.', 'မေးခွန်းများ၊ ပြဿနာများနှင့် အကြံပြုချက်များကို GitHub Issues တွင် တင်နိုင်ပါသည်။')}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-6">
          <MessageSquare className="size-6 text-accent" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-bold">{t('Browse the community', 'ဆွေးနွေးချက်များ ကြည့်ရန်')}</h2>
          <p className="mt-2 text-sm leading-relaxed text-graphite">
            {t('Read existing questions and solutions before starting a new topic.', 'မေးခွန်းအသစ် မတင်မီ ရှိပြီးသား ဆွေးနွေးချက်များကို ဖတ်ရှုပါ။')}
          </p>
          <a className="mt-5 inline-flex items-center gap-2 font-semibold text-accent hover:underline" href={issues} target="_blank" rel="noreferrer">
            {t('Open issues', 'Issues ဖွင့်ရန်')} <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </Card>
        <Card className="p-6">
          <MessageSquarePlus className="size-6 text-accent" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-bold">{t('Start a conversation', 'ဆွေးနွေးချက် စတင်ရန်')}</h2>
          <p className="mt-2 text-sm leading-relaxed text-graphite">
            {t('Use a GitHub account to ask for help or share feedback. Keep backup files and secrets private.', 'အကူအညီတောင်းရန် သို့မဟုတ် အကြံပြုရန် GitHub account သုံးပါ။ Backup ဖိုင်နှင့် လျှို့ဝှက်အချက်အလက်များကို မတင်ပါနှင့်။')}
          </p>
          <a className="mt-5 inline-flex items-center gap-2 font-semibold text-accent hover:underline" href={`${issues}/new`} target="_blank" rel="noreferrer">
            {t('Create an issue', 'Issue အသစ် တင်ရန်')} <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </Card>
      </div>
    </Container>
  )
}

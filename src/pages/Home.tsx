import { ArrowRight, CheckCircle2, Download, FileCode2, Layers, Monitor, ScanSearch, ShieldCheck, Terminal } from 'lucide-react'
import { Link } from 'react-router'

import { ButtonLink } from '../components/Button'
import { CinematicScrollStory } from '../components/CinematicScrollStory'
import { MigrationDemo } from '../components/MigrationDemo'
import { Card, Container, SectionTitle, Tag } from '../components/UI'
import { useLang } from '../lib/i18n'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { pageCopy, useSiteContent } from '../lib/siteContent'

const MANAGERS = ['WinGet', 'Scoop', 'Chocolatey', 'APT', 'Pacman', 'DNF', 'Zypper', 'apk', 'Flatpak', 'Snap', 'Homebrew']

export function Home() {
  useDocumentTitle()
  const { t } = useLang()
  const copy = pageCopy(useSiteContent(), 'home')

  const steps = [
    { icon: ScanSearch, num: '01', label: t('Scan', 'Scan'), sub: t('Read installed apps', 'App များ ဖတ်ရန်') },
    { icon: FileCode2, num: '02', label: t('Export .md', '.md ထုတ်'), sub: t('SHA-256 backup', 'SHA-256 backup') },
    { icon: ShieldCheck, num: '03', label: t('Review', 'စစ်ဆေး'), sub: t('Approve every command', 'Command တိုင်း စစ်ရန်') },
    { icon: Download, num: '04', label: t('Restore', 'ပြန်ထည့်'), sub: t('Install on new OS', 'စက်အသစ်မှာ ထည့်ရန်') },
  ]

  const features = [
    {
      to: '/docs/scan-and-export',
      icon: ScanSearch,
      title: t('Readable Inventory', 'ဖတ်ရလွယ်သော စာရင်း'),
      body: t('Apps, toolchains & configs in one file.', 'App၊ tool နှင့် config များ ဖိုင်တစ်ခုတည်း။'),
    },
    {
      to: '/docs/backup-format',
      icon: FileCode2,
      title: t('Portable Markdown', 'Markdown ဖိုင်'),
      body: t('Versioned JSON + SHA-256. Zero cloud.', 'JSON + SHA-256။ Cloud မလို။'),
    },
    {
      to: '/docs/import-and-restore',
      icon: ShieldCheck,
      title: t('Approved Installs', 'အတည်ပြုပြီးမှ ထည့်'),
      body: t('Preview every command before running.', 'မ run ခင် command တိုင်း ကြိုမြင်ရ။'),
    },
  ]

  const quickGuides = [
    { to: '/walkthrough', icon: Layers, label: t('10-Step Walkthrough', 'အဆင့် ၁၀ ဆင့် လမ်းညွှန်') },
    { to: '/docs/installation/windows', icon: Monitor, label: t('Windows Setup', 'Windows ထည့်သွင်းနည်း') },
    { to: '/docs/installation/linux', icon: Terminal, label: t('Linux Setup', 'Linux ထည့်သွင်းနည်း') },
    { to: '/faq', icon: CheckCircle2, label: t('FAQ & Help', 'မေးလေ့ရှိသည်များ') },
  ]

  return (
    <>
      <CinematicScrollStory />
      {copy.title && <section className="border-b border-ink/10 bg-accent-soft/40 py-8"><Container><h2 className="font-display text-2xl font-bold">{copy.title}</h2>{copy.intro && <p className="mt-2 max-w-[70ch] text-graphite">{copy.intro}</p>}</Container></section>}

      {/* Visual 4-step workflow strip */}
      <section id="after-story" className="scroll-mt-16 border-b border-ink/8 bg-paper/50 py-12">
        <Container>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" data-reveal-stagger>
            {steps.map((step) => {
              const Icon = step.icon
              return (
                <Card key={step.num} interactive className="flex items-center gap-3.5 p-4 sm:p-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
                    <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block font-mono text-[0.65rem] font-semibold text-graphite">{step.num}</span>
                    <span className="block truncate font-display text-[1rem] font-bold text-ink">{step.label}</span>
                    <span className="block truncate text-[0.75rem] text-graphite">{step.sub}</span>
                  </div>
                </Card>
              )
            })}
          </div>
        </Container>
      </section>

      {/* Interactive visual migration simulator */}
      <section className="py-14 sm:py-16">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div data-reveal>
              <Tag tone="accent">{t('Interactive Preview', 'တိုက်ရိုက် စမ်းကြည့်ရန်')}</Tag>
              <SectionTitle className="mt-4">{t('See how migration works.', 'Migration လုပ်ဆောင်ပုံ ကြည့်ပါ။')}</SectionTitle>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-graphite">
                {t('Click any station or drag the crate to preview the workflow.', 'အဆင့်တစ်ခုကို နှိပ်ပါ သို့မဟုတ် crate ကို ဆွဲရွှေ့ကြည့်ပါ။')}
              </p>

              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-ink/10 pt-5">
                <div>
                  <dt className="text-[0.7rem] font-medium text-graphite">{t('Managers', 'Manager')}</dt>
                  <dd className="font-display text-[1.6rem] font-bold tabular-nums">14+</dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] font-medium text-graphite">{t('Backup', 'Backup')}</dt>
                  <dd className="font-display text-[1.6rem] font-bold tabular-nums">1 .md</dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] font-medium text-graphite">{t('Accounts', 'အကောင့်')}</dt>
                  <dd className="font-display text-[1.6rem] font-bold tabular-nums">0</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <ButtonLink to="/downloads" size="md" icon={<ArrowRight className="size-4" strokeWidth={2.2} />}>
                  {t('Download', 'ဒေါင်းလုဒ်')}
                </ButtonLink>
                <ButtonLink to="/docs" variant="paper" size="md">
                  {t('Docs', 'လမ်းညွှန်')}
                </ButtonLink>
              </div>
            </div>

            <div data-reveal>
              <MigrationDemo />
            </div>
          </div>
        </Container>
      </section>

      {/* Core visual feature cards + supported ecosystems */}
      <section className="py-10 sm:py-14">
        <Container>
          <div className="grid gap-4 md:grid-cols-3" data-reveal-stagger>
            {features.map((f) => {
              const Icon = f.icon
              return (
                <Link key={f.to} to={f.to} className="group block h-full">
                  <Card interactive className="flex h-full flex-col p-6">
                    <span className="flex size-10 items-center justify-center rounded-xl border border-ink/10 bg-paper text-accent transition-colors group-hover:border-accent/30 group-hover:bg-accent-soft">
                      <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <h2 className="mt-4 font-display text-[1.2rem] font-bold text-ink">{f.title}</h2>
                    <p className="mt-1.5 flex-1 text-[0.875rem] leading-relaxed text-graphite">{f.body}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-accent">
                      {t('Guide', 'ဖတ်ရန်')}
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                  </Card>
                </Link>
              )
            })}
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <Card className="p-6" data-reveal>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[1.25rem] font-bold">{t('Supported Package Managers', 'ပံ့ပိုးသော Package Manager များ')}</h2>
                <Link to="/compatibility" className="inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-accent hover:underline">
                  {t('Matrix', 'အပြည့်အစုံ')}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {MANAGERS.map((manager) => (
                  <li key={manager} className="term round rounded-full border border-ink/10 bg-paper px-3 py-1 font-mono text-[0.72rem] font-medium">
                    {manager}
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-6" data-reveal>
              <h2 className="font-display text-[1.25rem] font-bold">{t('Quick Start', 'အမြန်စတင်ရန်')}</h2>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {quickGuides.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group flex items-center gap-2.5 rounded-xl border border-ink/10 bg-paper/60 px-3.5 py-2.5 text-[0.8125rem] font-semibold text-ink transition-all hover:-translate-y-0.5 hover:border-ink/25 hover:bg-card"
                    >
                      <Icon className="size-4 shrink-0 text-accent" strokeWidth={2} aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  )
                })}
              </div>
            </Card>
          </div>

          {/* Adaptive Light/Dark CTA banner */}
          <Card className="mt-8 overflow-hidden bg-gradient-to-br from-paper via-card to-accent-soft/40 p-7 sm:p-9" data-reveal>
            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-[clamp(1.4rem,2.6vw,2rem)] leading-tight font-bold tracking-tight text-ink">
                  {t('Ready to migrate cleanly?', 'စနစ်တကျ ပြောင်းရွှေ့ဖို့ အဆင်သင့်ဖြစ်ပြီလား?')}
                </h2>
                <p className="mt-1.5 text-[0.9rem] text-graphite">
                  {t('No uploads. No hidden installs. 100% transparent.', 'Upload မရှိ။ တိတ်တဆိတ် install မရှိ။ အပြည့်အဝ ပွင့်လင်းမြင်သာ။')}
                </p>
              </div>
              <ButtonLink to="/downloads" size="md" icon={<Download className="size-4" strokeWidth={2.2} />} className="shrink-0">
                {t('Get DistroMigrator', 'DistroMigrator ယူရန်')}
              </ButtonLink>
            </div>
          </Card>
        </Container>
      </section>
    </>
  )
}

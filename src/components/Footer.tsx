import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import { brand } from '../content'
import { useLang } from '../lib/i18n'
import { Container } from './UI'
import { Logo } from './Wordmark'

export function Footer() {
  const { t } = useLang()

  const columns = [
    {
      title: t('Product', 'ထုတ်ကုန်'),
      links: [
        { to: '/walkthrough', label: t('Walkthrough', 'လမ်းညွှန်') },
        { to: '/downloads', label: t('Downloads', 'ဒေါင်းလုဒ်') },
        { to: '/compatibility', label: t('Compatibility', 'ကိုက်ညီမှု') },
      ],
    },
    {
      title: t('Resources', 'အထောက်အကူ'),
      links: [
        { to: '/docs', label: t('Docs', 'စာတမ်းများ') },
        { to: '/forum', label: t('Forum & Feedback', 'ဖိုရမ်နှင့် အကြံပြုချက်') },
        { to: '/faq', label: t('FAQ', 'မေးလေ့ရှိသည်များ') },
      ],
    },
    {
      title: t('Legal', 'ဥပဒေရေးရာ'),
      links: [
        { to: '/terms', label: t('Terms', 'သတ်မှတ်ချက်များ') },
        { to: '/privacy', label: t('Privacy', 'ကိုယ်ရေးမူဝါဒ') },
        { to: '/styleguide', label: t('Style tile', 'ဒီဇိုင်းဘုတ်') },
      ],
    },
  ]

  return (
    <footer className="mt-20 border-t border-ink/8 bg-gradient-to-b from-paper/40 to-paper/90">
      <Container className="py-12 md:py-14">
        <div className="grid gap-10 md:grid-cols-[1.15fr_1.4fr] md:items-start">
          <div className="flex flex-col gap-4">
            <Link to="/" className="inline-flex w-fit transition-opacity hover:opacity-85" aria-label="DistroMigrator home">
              <Logo />
            </Link>
            <p className="max-w-xs text-[0.875rem] leading-relaxed text-graphite">
              {t('Portable Markdown software migration for Windows and Linux.', 'Windows နှင့် Linux အတွက် Markdown အခြေပြု app ပြောင်းရွှေ့ကိရိယာ။')}
            </p>
            <a
              href={brand.repository}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex w-fit items-center gap-2 rounded-full border border-ink/10 bg-card/80 px-3 py-1.5 text-[0.8rem] font-medium text-ink shadow-[var(--shadow-offset-sm)] transition-all hover:-translate-y-0.5 hover:border-ink/25"
            >
              <img
                src="/brand/credit-guy-pfp.jpeg"
                alt="Xennus352"
                className="size-5 rounded-full object-cover"
                width={20}
                height={20}
                decoding="async"
              />
              <span>Xennus352</span>
              <ArrowUpRight className="size-3.5 text-graphite transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {columns.map((column) => (
              <nav key={column.title} aria-label={column.title} className="flex flex-col">
                <p className="font-mono text-[0.6875rem] font-semibold tracking-wider text-graphite uppercase">{column.title}</p>
                <ul className="mt-3 flex flex-col gap-2">
                  {column.links.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className="inline-flex items-center text-[0.85rem] font-medium text-ink-2 transition-all hover:translate-x-0.5 hover:text-accent"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-ink/8 pt-6 text-[0.8rem] text-graphite sm:flex-row">
          <span>© {new Date().getFullYear()} DistroMigrator</span>
          <div className="flex items-center gap-5">
            <Link to="/terms" className="transition-colors hover:text-ink">
              {t('Terms', 'သတ်မှတ်ချက်')}
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-ink">
              {t('Privacy', 'ကိုယ်ရေးမူဝါဒ')}
            </Link>
            <a href={brand.repository} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 transition-colors hover:text-ink">
              GitHub
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </Container>
    </footer>
  )
}

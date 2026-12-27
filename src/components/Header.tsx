import { Menu, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

import { useLang } from '../lib/i18n'
import { ButtonLink, IconButton } from './Button'
import { Drawer } from './Overlay'
import { LanguageToggle, ThemeToggle } from './Toggles'
import { Container } from './UI'
import { Logo } from './Wordmark'

export function Header({ onSearch }: { onSearch: () => void }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { t } = useLang()
  useEffect(() => setOpen(false), [pathname])

  // Concise, single-line desktop nav items that never wrap in English or Burmese.
  const desktopNav = [
    { to: '/docs', label: t('Docs', 'လမ်းညွှန်') },
    { to: '/downloads', label: t('Downloads', 'ဒေါင်းလုဒ်'), primary: true },
    { to: '/forum', label: t('Forum', 'ဖိုရမ်') },
    { to: '/compatibility', label: t('Compatibility', 'ကိုက်ညီမှု') },
    { to: '/faq', label: t('FAQ', 'FAQ') },
  ]

  const mobileNav = [
    { to: '/', label: t('Home', 'ပင်မ'), end: true },
    { to: '/walkthrough', label: t('Walkthrough', 'အဆင့်လိုက် လမ်းညွှန်') },
    { to: '/docs', label: t('Guides & Docs', 'လမ်းညွှန်များ') },
    { to: '/downloads', label: t('Downloads', 'ဒေါင်းလုဒ်') },
    { to: '/forum', label: t('Forum & Feedback', 'ဖိုရမ်နှင့် အကြံပြုချက်') },
    { to: '/compatibility', label: t('Compatibility', 'ကိုက်ညီမှု') },
    { to: '/faq', label: t('FAQ', 'မေးလေ့ရှိသည်များ') },
    { to: '/changelog', label: t('Changelog', 'ပြောင်းလဲမှုများ') },
    { to: '/license', label: t('License', 'လိုင်စင်') },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-ink/8 bg-page/80 backdrop-blur-xl supports-[backdrop-filter]:bg-page/72">
      <Container className="flex h-16 items-center justify-between gap-3">
        <Link
          to="/"
          className="round inline-flex h-10 shrink-0 items-center rounded-full pr-1 transition-opacity hover:opacity-85"
          aria-label={t('DistroMigrator, home', 'DistroMigrator — ပင်မ')}
        >
          <Logo />
        </Link>

        <nav aria-label={t('Main', 'ပင်မ မီနူး')} className="hidden items-center gap-1 lg:flex">
          {desktopNav.map((item) =>
            item.primary ? (
              <NavLink
                key={item.to}
                to={item.to}
                className="downloads-nav round mx-0.5 inline-flex h-9 items-center whitespace-nowrap rounded-full border px-3.5 text-[0.8125rem] font-semibold"
              >
                {item.label}
              </NavLink>
            ) : (
              <NavLink key={item.to} to={item.to} className="nav-link whitespace-nowrap">
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onSearch}
            aria-label={t('Search guides', 'လမ်းညွှန် ရှာရန်')}
            className="round inline-flex h-9 items-center gap-2 rounded-full border border-ink/12 bg-paper/70 px-2.5 text-[0.8125rem] font-medium text-graphite transition-colors hover:border-ink/25 hover:bg-paper hover:text-ink sm:px-3"
          >
            <Search className="size-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span className="hidden whitespace-nowrap md:inline">{t('Search', 'ရှာရန်')}</span>
            <kbd className="hidden h-5 shrink-0 items-center rounded-[5px] border border-ink/12 bg-card px-1.5 font-mono text-[0.625rem] font-medium text-graphite md:inline-flex">
              ⌘K
            </kbd>
          </button>
          <ThemeToggle />
          <div className="hidden sm:block">
            <LanguageToggle />
          </div>
          <IconButton aria-label={t('Open menu', 'မီနူး ဖွင့်ရန်')} aria-expanded={open} className="lg:hidden" onClick={() => setOpen(true)}>
            <Menu className="size-4" strokeWidth={2.2} />
          </IconButton>
        </div>
      </Container>

      <Drawer open={open} onClose={() => setOpen(false)} title={t('Navigation', 'မီနူး')}>
        <nav aria-label={t('Mobile', 'မိုဘိုင်း မီနူး')} className="flex flex-col gap-1">
          {mobileNav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="nav-link h-11 px-3.5 text-[0.9375rem]">
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-3 border-t border-ink/10 pt-5">
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>
          <ButtonLink to="/downloads" size="md" className="w-full">
            {t('Download DistroMigrator', 'DistroMigrator ဒေါင်းလုဒ်')}
          </ButtonLink>
        </div>
      </Drawer>
    </header>
  )
}

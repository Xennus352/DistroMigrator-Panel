import { Languages, Moon, Sun } from 'lucide-react'

import { useLang } from '../lib/i18n'
import { useTheme } from '../lib/theme'

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const { t } = useLang()
  const label = theme === 'dark' ? t('Switch to light theme', 'အလင်း theme သို့ ပြောင်းရန်') : t('Switch to dark theme', 'အမှောင် theme သို့ ပြောင်းရန်')
  return (
    <button
      type="button"
      className={`control theme-toggle ${className ?? ''}`}
      aria-label={label}
      title={label}
      onClick={(event) => toggleTheme(event.currentTarget)}
    >
      <span className="tt-icon tt-sun" aria-hidden="true">
        <Sun className="size-[18px]" strokeWidth={2.4} />
      </span>
      <span className="tt-icon tt-moon" aria-hidden="true">
        <Moon className="size-[17px]" strokeWidth={2.4} />
      </span>
    </button>
  )
}

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, toggleLang } = useLang()
  const label = lang === 'my' ? 'Switch to English' : 'မြန်မာဘာသာသို့ ပြောင်းရန်'
  return (
    <button
      type="button"
      className={`lang-toggle ${className ?? ''}`}
      aria-label={label}
      title={label}
      lang={lang === 'my' ? 'en' : 'my'}
      onClick={toggleLang}
    >
      <Languages className="size-4" strokeWidth={2.4} aria-hidden="true" />
      <span aria-hidden="true">{lang === 'my' ? 'EN' : 'မြန်မာ'}</span>
    </button>
  )
}

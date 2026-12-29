import { ArrowRight, BookOpen, Download, MessageSquare, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import { searchDocs } from '../lib/docs'
import { useLang } from '../lib/i18n'
import { Inline } from './docs/Inline'
import { Modal } from './Overlay'

const QUICK_LINKS = [
  { href: '/downloads', label: 'Downloads', desc: 'Windows, Linux & macOS installers + 1-command install', icon: Download },
  { href: '/forum', label: 'Community Forum', desc: 'Live experiences, Q&A, and issue reports', icon: MessageSquare },
  { href: '/docs', label: 'Documentation', desc: 'Migration guides, backup format, and troubleshooting', icon: BookOpen },
  { href: '/compatibility', label: 'Compatibility', desc: 'Supported Linux distros, Windows & package managers', icon: ShieldCheck },
]

const SUGGESTIONS = ['install', 'winget', 'backup', 'restore', 'linux', 'windows']

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<Array<HTMLButtonElement | null>>([])
  const navigate = useNavigate()
  const { t } = useLang()
  const results = useMemo(() => searchDocs(query), [query])

  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  const go = (href: string) => {
    onClose()
    navigate(href)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={t('Search DistroMigrator', 'DistroMigrator ရှာဖွေရန်')}
      description={t('Jump to guides, installation steps, package managers, and pages instantly.', 'လမ်းညွှန်များ၊ install အဆင့်များ၊ package manager များနှင့် စာမျက်နှာများကို အမြန်ရှာဖွေပါ။')}
    >
      <div className="flex flex-col gap-4">
        <label htmlFor="docs-search" className="sr-only">
          {t('Search guides', 'လမ်းညွှန် ရှာရန်')}
        </label>
        <div className="flex items-center gap-3 rounded-xl border border-ink/25 bg-paper px-4 transition-colors focus-within:border-accent">
          <Search className="size-5 shrink-0 text-graphite" strokeWidth={2.25} aria-hidden="true" />
          <input
            ref={inputRef}
            id="docs-search"
            data-autofocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Search Scan, WinGet, DEB, RPM, AppImage, backup format…', 'Scan၊ WinGet၊ DEB၊ RPM၊ backup ပုံစံ ရှာပါ…')}
            autoComplete="off"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                resultsRef.current[0]?.focus()
              }
            }}
            className="h-13 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-pencil sm:text-[1.0625rem]"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); inputRef.current?.focus() }}
              className="rounded-md border border-ink/15 px-2 py-1 text-xs font-semibold text-graphite hover:text-ink"
            >
              Clear
            </button>
          )}
        </div>

        {/* Suggested keywords */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-graphite">
            <Sparkles className="size-3 text-accent" aria-hidden="true" /> Try:
          </span>
          {SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => { setQuery(term); inputRef.current?.focus() }}
              className="rounded-full border border-ink/15 bg-paper px-2.5 py-0.5 text-xs font-medium text-ink-2 transition-colors hover:border-ink/40 hover:text-ink"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="max-h-[55svh] overflow-y-auto pr-1" aria-live="polite">
          {!query.trim() ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {QUICK_LINKS.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => go(item.href)}
                    className="group flex items-start justify-between gap-3 rounded-xl border border-ink/12 bg-paper p-4 text-left transition-colors hover:border-accent/45 hover:bg-paper-2"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-ink/10 bg-card text-accent">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-display text-sm font-bold text-ink">{item.label}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-graphite">{item.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="mt-1 size-4 shrink-0 text-graphite transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ink/20 bg-paper p-6 text-center">
              <p className="text-sm text-graphite">
                {t('No guide matches', 'လမ်းညွှန် မကိုက်ညီပါ')} “{query}”.{' '}
                {t('Try a manager name, an error, or', 'manager နာမည်၊ error ဒါမှမဟုတ်')}{' '}
                <button type="button" className="font-semibold text-accent hover:underline" onClick={() => setQuery('install')}>
                  install
                </button>.
              </p>
            </div>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {results.map((result, i) => (
                <li key={result.href}>
                  <button
                    type="button"
                    ref={(el) => {
                      resultsRef.current[i] = el
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault()
                        const next = e.key === 'ArrowDown' ? i + 1 : i - 1
                        if (next < 0) inputRef.current?.focus()
                        else resultsRef.current[next]?.focus()
                      }
                    }}
                    onClick={() => go(result.href)}
                    className="flex h-full w-full flex-col items-start justify-between gap-1 rounded-xl border border-ink/12 bg-paper px-4 py-3 text-left transition-colors hover:border-accent/45 hover:bg-paper-2 focus-visible:border-accent focus-visible:bg-paper-2"
                  >
                    <span className="font-semibold text-ink">
                      <Inline text={result.title} />
                    </span>
                    <span className="text-xs text-graphite">
                      {result.context} · <span className="font-mono text-[0.7rem]">{result.href}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-3 text-xs text-graphite">
          <span>
            {query.trim() ? `${results.length} matching result${results.length === 1 ? '' : 's'}` : 'Quick navigation & instant guide search'}
          </span>
          <span>
            {t('Press', 'ပိတ်ဖို့')} <kbd className="rounded border border-ink/20 bg-paper px-1.5 py-0.5 font-mono text-[0.7rem]">Esc</kbd> {t('to close', 'နှိပ်ပါ')}
          </span>
        </div>
      </div>
    </Modal>
  )
}
